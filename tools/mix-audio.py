#!/usr/bin/env python3
"""Mix episode voice track + SFX cues from episodes/<slug>/script.json via local FFmpeg.

Usage:
    python tools/mix-audio.py <episode-slug>

Reads:
    episodes/<slug>/script.json
        {
          "duration": 60.0,
          "voiceVolume": 1.0,
          "bed": { "file": "assets/sfx/roulette-preview-mix.wav", "start": 0.0, "volume": 0.75 },
          "sfx": [
            { "id": "lever-pull", "at": 0.2, "volume": 0.9 },
            { "file": "assets/sfx/sub-boom.wav", "at": 2.65, "volume": 1.0 }
          ]
        }
    episodes/<slug>/assets/voice.wav (optional if voice-free preview)
    assets/sfx/manifest.json (resolves SFX by id)

Outputs:
    episodes/<slug>/assets/master-audio.wav (48kHz stereo 16-bit PCM, loudness-safe)
"""

from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SFX_MANIFEST = ROOT / "assets" / "sfx" / "manifest.json"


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
    raise FileNotFoundError("FFmpeg not found. Expected %LOCALAPPDATA%\\AIShortVideos\\ffmpeg-*_build\\bin\\ffmpeg.exe or ffmpeg on PATH.")


def load_sfx_map() -> dict[str, Path]:
    if not SFX_MANIFEST.exists():
        return {}
    data = json.loads(SFX_MANIFEST.read_text(encoding="utf-8"))
    mapping: dict[str, Path] = {}
    for item in data.get("sounds", []):
        sid = item.get("id")
        rel = item.get("file")
        if sid and rel:
            mapping[sid] = ROOT / rel
    return mapping


def resolve_cue_path(cue: dict, episode_dir: Path, sfx_map: dict[str, Path]) -> Path:
    if "file" in cue:
        p = Path(cue["file"])
        if p.is_absolute():
            return p
        ep_rel = episode_dir / p
        if ep_rel.exists():
            return ep_rel
        return ROOT / p
    if "id" in cue and cue["id"] in sfx_map:
        return sfx_map[cue["id"]]
    raise FileNotFoundError(f"Cannot resolve SFX cue: {cue}")


def main() -> int:
    if len(sys.argv) < 2:
        print("Usage: python tools/mix-audio.py <episode-slug>", file=sys.stderr)
        return 1

    slug = sys.argv[1]
    episode_dir = ROOT / "episodes" / slug
    script_path = episode_dir / "script.json"
    assets_dir = episode_dir / "assets"
    assets_dir.mkdir(parents=True, exist_ok=True)
    output_path = assets_dir / "master-audio.wav"

    if not script_path.exists():
        print(f"Missing script file: {script_path}", file=sys.stderr)
        return 1

    script = json.loads(script_path.read_text(encoding="utf-8"))
    sfx_map = load_sfx_map()
    ffmpeg = resolve_ffmpeg()

    inputs: list[tuple[Path, float, float]] = []  # (path, start_sec, volume)

    voice_path = assets_dir / "voice.wav"
    if voice_path.exists():
        voice_vol = float(script.get("voiceVolume", 1.0))
        voice_start = float(script.get("voiceStart", 0.0))
        inputs.append((voice_path, voice_start, voice_vol))

    bed = script.get("bed")
    if isinstance(bed, dict):
        bed_path = resolve_cue_path(bed, episode_dir, sfx_map)
        inputs.append((bed_path, float(bed.get("start", 0.0)), float(bed.get("volume", 0.7))))

    for cue in script.get("sfx", []):
        cue_path = resolve_cue_path(cue, episode_dir, sfx_map)
        start_s = float(cue.get("at", cue.get("start", 0.0)))
        vol = float(cue.get("volume", 0.85))
        inputs.append((cue_path, start_s, vol))

    if not inputs:
        print("No audio inputs found (neither voice.wav nor SFX cues in script.json).", file=sys.stderr)
        return 1

    cmd = [ffmpeg, "-y"]
    filter_parts: list[str] = []
    mix_labels: list[str] = []

    for idx, (path, start_s, vol) in enumerate(inputs):
        if not path.exists():
            print(f"Missing audio file: {path}", file=sys.stderr)
            return 1
        cmd.extend(["-i", str(path)])
        delay_ms = max(0, int(round(start_s * 1000)))
        label = f"s{idx}"
        chain = f"[{idx}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,volume={vol:.4f}"
        if delay_ms > 0:
            chain += f",adelay={delay_ms}|{delay_ms}"
        chain += f"[{label}]"
        filter_parts.append(chain)
        mix_labels.append(f"[{label}]")

    duration = script.get("duration")
    peak = script.get("masterPeak")
    limiter = "alimiter=limit=0.95:attack=3:release=50"
    if peak is not None:
        limiter = f"alimiter=limit={float(peak):.4f}:attack=3:release=50:level=false"
    if len(mix_labels) == 1:
        post = f"{mix_labels[0]}{limiter}"
    else:
        joined = "".join(mix_labels)
        post = f"{joined}amix=inputs={len(mix_labels)}:duration=longest:dropout_transition=0:normalize=0,{limiter}"

    if duration is not None:
        dur_f = float(duration)
        post += f",apad=whole_dur={dur_f:.3f},atrim=0:{dur_f:.3f}"

    post += "[out]"
    filter_parts.append(post)

    cmd.extend([
        "-filter_complex", ";".join(filter_parts),
        "-map", "[out]",
        "-ar", "48000",
        "-ac", "2",
        "-c:a", "pcm_s16le",
        str(output_path),
    ])

    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode != 0:
        print(result.stderr, file=sys.stderr)
        return result.returncode

    print(f"Mixed master audio -> {output_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
