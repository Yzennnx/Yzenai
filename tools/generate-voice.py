#!/usr/bin/env python3
"""Generate episode narration + word-timed captions from episodes/<slug>/script.json.

Usage:
    python tools/generate-voice.py <episode-slug>

Automatically re-execs under %LOCALAPPDATA%\\AIShortVideos\\chatterbox\\Scripts\\python.exe
when invoked from another Python interpreter.

Reads:
    episodes/<slug>/script.json
        {
          "pitchSemitones": 0.5,
          "lines": [
            { "text": "You spin the wheel.", "pauseAfter": 0.35, "emphasis": ["WHEEL"] }
          ]
        }
        (Also supports "narration": ["Sentence one.", "Sentence two."] or a single string.)
        A line with "at" starts at that picture timestamp in seconds. The voice WAV
        and captions use times relative to "voiceStart" when it is set.

Outputs:
    episodes/<slug>/assets/voice.wav
    episodes/<slug>/assets/captions.json
"""

from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SPOKEN_DIGITS = ("ZERO", "ONE", "TWO", "THREE", "FOUR", "FIVE", "SIX", "SEVEN", "EIGHT", "NINE")


def chatterbox_dir() -> Path:
    local_app = os.environ.get("LOCALAPPDATA")
    if local_app:
        return Path(local_app) / "AIShortVideos" / "chatterbox"
    return Path.home() / ".local" / "share" / "AIShortVideos" / "chatterbox"


def ensure_chatterbox_venv() -> None:
    try:
        import chatterbox.tts_turbo  # noqa: F401
        return
    except ImportError:
        pass

    venv_py = chatterbox_dir() / "Scripts" / "python.exe"
    if venv_py.exists() and Path(sys.executable).resolve() != venv_py.resolve():
        os.execv(str(venv_py), [str(venv_py), *sys.argv])
    raise RuntimeError(f"Chatterbox Nano venv not found at {venv_py}")


def resolve_ffmpeg() -> str:
    env_bin = os.environ.get("FFMPEG_BIN")
    if env_bin and Path(env_bin).exists():
        return env_bin
    local_app = os.environ.get("LOCALAPPDATA")
    if local_app:
        tools_dir = Path(local_app) / "AIShortVideos"
        if tools_dir.exists():
            for child in sorted(tools_dir.iterdir(), reverse=True):
                if child.name.startswith("ffmpeg-") and child.name.endswith("_build"):
                    candidate = child / "bin" / "ffmpeg.exe"
                    if candidate.exists():
                        return str(candidate)
    found = shutil.which("ffmpeg")
    if found:
        return found
    raise FileNotFoundError("FFmpeg not found.")


def normalize_lines(script: dict) -> list[dict]:
    raw = script.get("lines") or script.get("narration") or []
    if isinstance(raw, str):
        raw = [raw]
    lines: list[dict] = []
    for item in raw:
        if isinstance(item, str):
            text = item.strip()
            if text:
                lines.append({"text": text, "pauseAfter": 0.25, "emphasis": []})
        elif isinstance(item, dict) and item.get("text"):
            line = {
                "text": str(item["text"]).strip(),
                "pauseAfter": float(item.get("pauseAfter", 0.25)),
                "emphasis": [str(w).upper() for w in item.get("emphasis", [])],
            }
            if "at" in item:
                line["at"] = float(item["at"])
            lines.append(line)
    return lines


def extract_word_captions(
    wav_path: Path, emphasis_words: set[str], speech_windows: list[float] | None = None,
) -> list[dict]:
    """Run local faster-whisper (if available) to build word-timed caption cues."""
    try:
        from faster_whisper import WhisperModel
    except ImportError:
        local_package = chatterbox_dir().parent / "whisper-review"
        if not (local_package / "faster_whisper").is_dir():
            return []
        sys.path.insert(0, str(local_package))
        from faster_whisper import WhisperModel

    model = WhisperModel("base.en", device="cpu", compute_type="int8", cpu_threads=6)
    segments, _ = model.transcribe(
        str(wav_path),
        word_timestamps=True,
        beam_size=4,
        condition_on_previous_text=False,
        vad_filter=False,
        clip_timestamps=speech_windows or "0",
    )
    words: list[dict] = []
    for seg in segments:
        for w in seg.words or []:
            tok = w.word.strip()
            if tok:
                digit = tok.rstrip(".,!?")
                if len(digit) == 1 and digit in "0123456789":
                    spoken = SPOKEN_DIGITS[int(digit)]
                    if spoken in emphasis_words:
                        tok = spoken.title() + tok[1:]
                words.append({"start": round(float(w.start), 3), "end": round(float(w.end), 3), "word": tok})

    # Group words into punchy 3-5 word short-form caption cues
    cues: list[dict] = []
    chunk: list[dict] = []
    for index, w in enumerate(words):
        chunk.append(w)
        ends_sentence = w["word"][-1:] in ".!?"
        next_word = words[index + 1] if index + 1 < len(words) else None
        ends_phrase = next_word is None or next_word["start"] - w["end"] >= 0.55
        if len(chunk) >= 4 or ends_sentence or ends_phrase:
            text = " ".join(x["word"] for x in chunk).upper()
            matched_emph = [
                x["word"].strip(".,!?;:\"'").upper()
                for x in chunk
                if x["word"].strip(".,!?;:\"'").upper() in emphasis_words
            ]
            cues.append({
                "start": chunk[0]["start"],
                "end": chunk[-1]["end"],
                "text": text,
                "emphasis": sorted(set(matched_emph)),
                "words": chunk,
            })
            chunk = []
    return cues


def main() -> int:
    if len(sys.argv) < 2:
        print("Usage: python tools/generate-voice.py <episode-slug>", file=sys.stderr)
        return 1

    ensure_chatterbox_venv()

    import torch
    import torchaudio
    from chatterbox.tts_turbo import ChatterboxTurboTTS

    slug = sys.argv[1]
    episode_dir = ROOT / "episodes" / slug
    script_path = episode_dir / "script.json"
    assets_dir = episode_dir / "assets"
    assets_dir.mkdir(parents=True, exist_ok=True)

    if not script_path.exists():
        print(f"Missing script file: {script_path}", file=sys.stderr)
        return 1

    script = json.loads(script_path.read_text(encoding="utf-8"))
    lines = normalize_lines(script)
    if not lines:
        print(f"No narration lines found in {script_path}", file=sys.stderr)
        return 1

    cb_dir = chatterbox_dir()
    ckpt_dir = cb_dir / "nano"
    voice_ref = script.get("voiceReference") or str(cb_dir / "voice-reference.wav")
    pitch_semitones = float(script.get("pitchSemitones", 0.5))
    temperature = float(script.get("temperature", 0.8))
    voice_start = float(script.get("voiceStart", 0))

    print(f"Loading Chatterbox Nano from {ckpt_dir} (CPU)...")
    model = ChatterboxTurboTTS.from_local(str(ckpt_dir), device="cpu", nano=True)
    sr = int(getattr(model, "sr", 24000))

    segments_audio: list[torch.Tensor] = []
    speech_windows: list[float] = []
    emphasis_words: set[str] = set()
    cursor = 0
    for idx, line in enumerate(lines, start=1):
        print(f"[{idx}/{len(lines)}] Synthesizing: {line['text']}", flush=True)
        wav = model.generate(
            line["text"],
            audio_prompt_path=voice_ref if Path(voice_ref).exists() else None,
            temperature=temperature,
        )
        if wav.dim() == 1:
            wav = wav.unsqueeze(0)
        if "at" in line:
            target = round((line["at"] - voice_start) * sr)
            if target < cursor:
                raise ValueError(f"Line {idx} at {line['at']}s overlaps earlier narration or starts before voiceStart.")
            if target > cursor:
                segments_audio.append(wav.new_zeros((wav.shape[0], target - cursor)))
            cursor = target
        speech_windows.extend((cursor / sr, (cursor + wav.shape[-1]) / sr))
        segments_audio.append(wav.cpu())
        cursor += wav.shape[-1]
        pause_samples = int(round(max(0.0, line["pauseAfter"]) * sr))
        if pause_samples > 0 and idx < len(lines) and "at" not in lines[idx]:
            segments_audio.append(torch.zeros((wav.shape[0], pause_samples), dtype=wav.dtype))
            cursor += pause_samples
        emphasis_words.update(line["emphasis"])

    full_audio = torch.cat(segments_audio, dim=-1)
    voice_out = assets_dir / "voice.wav"
    captions_out = assets_dir / "captions.json"
    ffmpeg = resolve_ffmpeg()

    with tempfile.TemporaryDirectory() as tmp:
        raw_wav = Path(tmp) / "raw.wav"
        torchaudio.save(str(raw_wav), full_audio, sr)

        # Apply half-semitone pitch lift (default +0.5 st) and resample to 48kHz mono PCM
        ratio = 2.0 ** (pitch_semitones / 12.0)
        atempo = 1.0 / ratio
        af = f"asetrate={sr}*{ratio:.6f},atempo={atempo:.6f},aresample=48000,highpass=f=65,alimiter=limit=0.95"
        cmd = [
            ffmpeg, "-y", "-i", str(raw_wav),
            "-af", af,
            "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le",
            str(voice_out),
        ]
        res = subprocess.run(cmd, capture_output=True, text=True)
        if res.returncode != 0:
            print(res.stderr, file=sys.stderr)
            return res.returncode

    cues = extract_word_captions(voice_out, emphasis_words, speech_windows)
    if not cues:
        raise RuntimeError("No word timings generated. Check the local faster-whisper installation.")
    captions_out.write_text(json.dumps({"slug": slug, "cues": cues}, indent=2) + "\n", encoding="utf-8")
    print(f"Saved voice -> {voice_out}")
    print(f"Saved captions ({len(cues)} cues) -> {captions_out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
