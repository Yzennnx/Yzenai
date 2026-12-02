#!/usr/bin/env python3
"""Generate Qwen3-TTS dialogue + word-timed captions from episodes/<slug>/script.json.

Usage:
    python tools/generate-voice.py <episode-slug>

Uses local Qwen3-TTS VoiceDesign through qwen-tts. See WORKFLOW.md for setup.

Reads:
    episodes/<slug>/script.json
        {
          "pitchSemitones": 0,
          "lines": [
            { "text": "You spin the wheel.", "speaker": "narrator", "direction": "Uneasy", "pauseAfter": 0.35 }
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

import importlib.util
import json
import os
import shutil
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SPOKEN_DIGITS = ("ZERO", "ONE", "TWO", "THREE", "FOUR", "FIVE", "SIX", "SEVEN", "EIGHT", "NINE")


SAMPLE_RATE = 48000
VOICE_PROFILES = {
    "narrator": (
        53,
        "A deep, resonant adult male English storyteller, close and conversational. "
        "Grounded horror delivery, clear consonants, with shifts in pace and stress as the thought changes.",
    ),
    "mc": (
        41,
        "One young adult Japanese man speaking clear natural English with a subtle Japanese cadence. "
        "A close, conversational middle-register voice with a little breath in it. Underplayed anime drama.",
    ),
}


def ensure_caption_dependencies() -> None:
    if importlib.util.find_spec("faster_whisper") is not None:
        return
    uv = shutil.which("uv")
    if uv and not os.environ.get("YZENAI_VOICE_UV"):
        env = {**os.environ, "YZENAI_VOICE_UV": "1"}
        raise SystemExit(subprocess.call([
            uv, "run", "--no-project", "--with", "faster-whisper", "python", *sys.argv,
        ], env=env))
    raise RuntimeError("Install faster-whisper for local word-timed captions.")


def qwen_installation() -> tuple[Path, Path, Path]:
    directory = Path(os.environ.get("QWEN_TTS_DIR", ROOT / ".cache/qwen-tts")).expanduser()
    binary_name = "qwen-tts.exe" if os.name == "nt" else "qwen-tts"
    binary = Path(os.environ.get("QWEN_TTS_BIN", directory / "bin" / binary_name)).expanduser()
    talker = directory / "models/qwen-talker-1.7b-voicedesign-Q4_K_M.gguf"
    codec = directory / "models/qwen-tokenizer-12hz-Q4_K_M.gguf"
    for path in (binary, talker, codec):
        if not path.is_file():
            raise FileNotFoundError(f"Missing local Qwen VoiceDesign file: {path}. See WORKFLOW.md for setup.")
    return binary.resolve(), talker.resolve(), codec.resolve()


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
            line["speaker"] = item.get("speaker", "narrator")
            line["direction"] = str(item.get("direction", "")).strip()
            for field in ("at", "end"):
                if field in item:
                    line[field] = float(item[field])
            lines.append(line)
    return lines


def extract_word_captions(
    wav_path: Path, emphasis_words: set[str], speech_windows: list[float] | None = None,
    aliases: dict[str, str] | None = None,
) -> list[dict]:
    """Run local faster-whisper (if available) to build word-timed caption cues."""
    from faster_whisper import WhisperModel
    import numpy as np

    model = WhisperModel("base.en", device="cpu", compute_type="int8", cpu_threads=6)
    audio = np.frombuffer(decode_audio(resolve_ffmpeg(), wav_path, 16000), dtype="<f4")
    segments, _ = model.transcribe(
        audio,
        word_timestamps=True,
        beam_size=4,
        condition_on_previous_text=False,
        vad_filter=False,
        hotwords=" ".join(sorted(emphasis_words)) or None,
        clip_timestamps=speech_windows or "0",
    )
    words: list[dict] = []
    for seg in segments:
        for w in seg.words or []:
            tok = w.word.strip()
            if tok:
                spoken = tok.rstrip(".,!?")
                if aliases and spoken.lower() in aliases:
                    tok = aliases[spoken.lower()] + tok[len(spoken):]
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


def decode_audio(ffmpeg: str, wav: Path, rate: int) -> bytes:
    return subprocess.check_output([
        ffmpeg, "-v", "error", "-i", str(wav), "-ar", str(rate), "-ac", "1", "-f", "f32le", "-",
    ])


def synthesize_line(installation, ffmpeg: str, line: dict, out: Path, limit: int | None, pitch: float):
    import numpy as np

    speaker = line.get("speaker", "narrator")
    if speaker not in VOICE_PROFILES:
        raise ValueError(f"Unknown speaker {speaker!r}. Use narrator or mc.")
    seed, voice = VOICE_PROFILES[speaker]
    direction = " ".join(filter(None, (voice, line.get("direction"))))
    binary, talker, codec = installation
    env = {**os.environ}
    env.setdefault("GGML_BACKEND", "CPU")
    env.setdefault("QWEN_N_THREADS", "4")
    if sys.platform.startswith("linux"):
        env["LD_LIBRARY_PATH"] = os.pathsep.join(filter(None, (str(binary.parent), env.get("LD_LIBRARY_PATH"))))
    result = subprocess.run([
        str(binary), "--model", str(talker), "--codec", str(codec), "--lang", "English",
        "--seed", str(seed), "--max-new", "768", "--instruct", direction, "-o", str(out),
    ], input=line["text"], text=True, env=env, capture_output=True)
    if result.returncode:
        raise RuntimeError(result.stderr.strip() or "Qwen3-TTS synthesis failed.")

    signal = np.frombuffer(decode_audio(ffmpeg, out, SAMPLE_RATE), dtype="<f4")
    width = SAMPLE_RATE // 200
    block_audio = signal[:len(signal) // width * width].reshape(-1, width)
    if not block_audio.size or not np.isfinite(block_audio).all() or np.max(np.abs(block_audio)) < .001:
        raise ValueError(f"Qwen generated no usable audio for {line['text']!r}.")
    rms = np.sqrt(np.mean(block_audio ** 2, axis=1))
    audible = np.flatnonzero(rms > max(rms) * .028)
    signal = signal[max(0, audible[0] * width - 480):(audible[-1] + 1) * width + 840]
    speed = max(1, len(signal) / limit) if limit is not None else 1
    if speed > 1.4:
        raise ValueError(f"Dialogue does not fit its cue. Shorten the text or extend the window: {line['text']!r}.")
    ratio = 2 ** (pitch / 12)
    filters = f"asetrate={SAMPLE_RATE}*{ratio:.8f},atempo={speed / ratio:.8f},aresample={SAMPLE_RATE},highpass=f=65"
    processed = subprocess.check_output([
        ffmpeg, "-v", "error", "-f", "f32le", "-ar", str(SAMPLE_RATE), "-ac", "1", "-i", "pipe:0",
        "-af", filters, "-f", "f32le", "-",
    ], input=signal.tobytes())
    audio = np.frombuffer(processed, dtype="<f4")[:limit].copy()
    audio *= min(10 ** (-19 / 20) / np.sqrt(np.mean(audio ** 2)), .64 / np.max(np.abs(audio)))
    fade = min(480, len(audio) // 2)
    audio[:fade] *= np.linspace(0, 1, fade)
    audio[-fade:] *= np.linspace(1, 0, fade)
    return np.rint(audio * 32767).astype("<i2").tobytes()


def main() -> int:
    if len(sys.argv) != 2:
        print("Usage: python tools/generate-voice.py <episode-slug>", file=sys.stderr)
        return 1

    slug = sys.argv[1]
    episode = ROOT / "episodes" / slug
    script_path = episode / "script.json"
    if not script_path.is_file():
        print(f"Missing script file: {script_path}", file=sys.stderr)
        return 1
    script = json.loads(script_path.read_text(encoding="utf-8"))
    lines = normalize_lines(script)
    if not lines:
        print(f"No dialogue lines found in {script_path}", file=sys.stderr)
        return 1

    ensure_caption_dependencies()
    ffmpeg = resolve_ffmpeg()
    installation = qwen_installation()
    voice_start = float(script.get("voiceStart", 0))
    pitch = float(script.get("pitchSemitones", 0))
    speech_windows = []
    emphasis_words: set[str] = set()
    cursor = 0
    with tempfile.TemporaryDirectory() as tmp:
        temp = Path(tmp)
        voice_out = temp / "voice.wav"
        with wave.open(str(voice_out), "wb") as voice:
            voice.setparams((1, 2, SAMPLE_RATE, 0, "NONE", "not compressed"))
            for index, line in enumerate(lines):
                target = round((line["at"] - voice_start) * SAMPLE_RATE) if "at" in line else cursor
                if target < cursor:
                    raise ValueError(f"Line {index + 1} overlaps earlier dialogue or starts before voiceStart.")
                limit = None
                if "end" in line:
                    limit = round((line["end"] - voice_start) * SAMPLE_RATE) - target
                    if limit <= 0:
                        raise ValueError(f"Line {index + 1} must end after it starts.")
                print(f"[{index + 1}/{len(lines)}] Qwen {line.get('speaker', 'narrator')}: {line['text']}", flush=True)
                audio = synthesize_line(installation, ffmpeg, line, temp / f"line-{index}.wav", limit, pitch)
                voice.writeframesraw(bytes((target - cursor) * 2))
                voice.writeframesraw(audio)
                cursor = target + len(audio) // 2
                speech_windows.extend((target / SAMPLE_RATE, cursor / SAMPLE_RATE))
                emphasis_words.update(line["emphasis"])
                if index + 1 < len(lines) and "at" not in lines[index + 1]:
                    pause = max(0, round(line["pauseAfter"] * SAMPLE_RATE))
                    voice.writeframesraw(bytes(pause * 2))
                    cursor += pause

        aliases = {key.lower(): value for key, value in script.get("captionAliases", {}).items()}
        cues = extract_word_captions(voice_out, emphasis_words, speech_windows, aliases)
        if not cues:
            raise RuntimeError("No word timings generated. Check the local faster-whisper installation.")
        assets = episode / "assets"
        assets.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(voice_out, assets / "voice.wav")
        (assets / "captions.json").write_text(json.dumps({"slug": slug, "cues": cues}, indent=2) + "\n", encoding="utf-8")
    print(f"Saved voice and {len(cues)} caption cues to {assets}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
