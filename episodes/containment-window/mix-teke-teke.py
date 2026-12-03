"""Mix the nine-second containment proof with local reel cues and guide foley."""
import math
import random
import subprocess
import sys
import wave
from array import array
from pathlib import Path

picture, output, ffmpeg, *options = sys.argv[1:]
recorded = options == ["--recorded"]
library = Path(__file__).resolve().parents[2] / "assets" / "sfx"
rate = 48000
duration = 9
mix = array("f", [0.0]) * (rate * duration * 2)


def add_cue(name, frame, gain, folder=library):
    with wave.open(str(folder / f"{name}.wav"), "rb") as clip:
        assert (clip.getframerate(), clip.getnchannels(), clip.getsampwidth()) == (rate, 2, 2)
        source = array("h")
        source.frombytes(clip.readframes(clip.getnframes()))
    start = frame * (rate // 30) * 2
    for index, sample in enumerate(source[:len(mix) - start], start):
        mix[index] += sample * (gain / 32768)


for tick in range(0, 34, 3):
    add_cue("reel-tick", tick, .30)
for tick in (37, 40, 44, 48, 52, 57, 64, 74, 85):
    add_cue("reel-tick", tick, .35)
for tick, level in ((93, .44), (112, .28), (119, .24)):
    add_cue("reel-tick", tick, level)
add_cue("reel-lock-threat", 123, .50)
add_cue("reel-lock-role", 235, .61)

for i in range(rate * duration):
    t = i / rate
    desk = max(0.0, 1 - max(0.0, t - 5.2) * 2.8)
    quiet = min(1.0, max(0.0, (t - 2.91) * 9), max(0.0, (3.75 - t) * 10))
    tail = 0 if recorded else .44 * min(1.0, max(0.0, (t - 7.12) * 3))
    fade = min(1.0, t * 9, (duration - t) * 6)
    hum = fade * (desk * (1 - quiet) + tail) * (.026 * math.sin(2 * math.pi * 59.8 * t)
                                                + .013 * math.sin(2 * math.pi * 118 * t))
    mix[i * 2] += hum
    mix[i * 2 + 1] += hum

rng = random.Random(27)


def guide_hit(frame, decay, gain, frequency, *, bright=0.0, pan=0.0):
    previous = 0.0
    start = frame * (rate // 30) * 2
    length = min(int(rate * .3), (len(mix) - start) // 2)
    for index in range(length):
        t = index / rate
        noise = rng.uniform(-1, 1)
        grit = noise - previous
        previous = noise
        resonant = math.sin(2 * math.pi * frequency * t)
        shimmer = math.sin(2 * math.pi * frequency * 1.415 * t)
        sample = gain * math.exp(-decay * t) * (.34 * grit + .62 * resonant + bright * shimmer)
        mix[start + 2 * index] += sample * (1 - pan)
        mix[start + 2 * index + 1] += sample * (1 + pan)


if recorded:
    add_cue("teke-breach-foley", 124, 1, Path(__file__).resolve().parent / "assets")
else:
    for hit in ((143, 55, .26, 132), (158, 43, .29, 118), (181, 23, .38, 68)):
        guide_hit(*hit)
    guide_hit(181, 52, .39, 3650, bright=.44)
    guide_hit(185, 24, .24, 187)
    for index, frame in enumerate((184, 189, 194, 201, 209, 217, 225, 238)):
        guide_hit(frame, 28, .109 - index * .009, 2311 + index * 221,
                  bright=.37, pan=.49 * (-1) ** index)

pcm = array("h", (int(max(-.93, min(.93, sample)) * 32767) for sample in mix))
subprocess.run([
    ffmpeg, "-v", "error", "-y", "-i", picture,
    "-f", "s16le", "-ar", str(rate), "-ac", "2", "-i", "pipe:0",
    "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
    "-movflags", "+faststart", output,
], input=pcm.tobytes(), check=True)
