"""Sound guide for the six-second Black Shuck proof."""
import math
import random
import subprocess
import sys
import wave
from array import array
from pathlib import Path

picture, output, ffmpeg, *options = sys.argv[1:]
roulette = options == ["--roulette"]
offset = 4.5 if roulette else 0
rate, seconds = 48000, 6 + offset
mix = array("f", [0.0]) * round(rate * seconds * 2)
rng = random.Random(471)


def add_sound(start, length, sample, pan=0):
    first = round(start * rate)
    for i in range(min(round(length * rate), len(mix) // 2 - first)):
        value = sample(i / rate)
        j = (first + i) * 2
        mix[j] += value * (1 - pan)
        mix[j + 1] += value * (1 + pan)


def room(t):
    tail = max(0, min(1, (5.35 - t) * 2))
    fade = min(1, 12 * t) * tail
    return fade * (.022 * math.sin(2 * math.pi * 59.8 * t)
                   + .012 * math.sin(2 * math.pi * 110.2 * t))


def paw(t):
    return math.exp(-39 * t) * (.29 * math.sin(2 * math.pi * (83 * t - 79 * t * t))
                                + .068 * rng.uniform(-1, 1))


def scrape(t):
    env = min(1, 100 * t) * math.exp(-22 * t)
    return env * (.12 * rng.uniform(-1, 1) + .036 * math.sin(2 * math.pi * 1171 * t))


smooth = 0.0
previous = 0.0


def breath(t):
    global smooth, previous
    n = rng.uniform(-1, 1)
    smooth += .053 * (n - smooth)
    band = smooth - previous
    previous += .010 * (smooth - previous)
    env = max(0.0, math.sin(math.pi * t / .87)) ** 1.38
    pulse = .79 + .21 * math.sin(2 * math.pi * 17.4 * t)
    return env * pulse * (.66 * band + .048 * math.sin(2 * math.pi * 71 * t))


def reel_cue(name, frame, gain):
    library = Path(__file__).resolve().parents[2] / "assets" / "sfx"
    with wave.open(str(library / f"{name}.wav"), "rb") as clip:
        assert (clip.getframerate(), clip.getnchannels(), clip.getsampwidth()) == (rate, 2, 2)
        source = array("h")
        source.frombytes(clip.readframes(clip.getnframes()))
    first = frame * (rate // 30) * 2
    for i, value in enumerate(source[:len(mix) - first], first):
        mix[i] += value * gain / 32768


if roulette:
    def spin_room(t):
        dip = min(1, max(0, (t - 2.91) * 9), max(0, (3.75 - t) * 10))
        return room(t) * (1 - dip) * min(1, max(0, (offset - t) * 7))

    add_sound(0, offset, spin_room)
    for tick in range(0, 34, 3):
        reel_cue("reel-tick", tick, .30)
    for tick in (37, 40, 44, 48, 52, 57, 64, 74, 85):
        reel_cue("reel-tick", tick, .35)
    for tick, gain in ((93, .44), (112, .28), (119, .24)):
        reel_cue("reel-tick", tick, gain)
    reel_cue("reel-lock-threat", 123, .47)
    reel_cue("reel-lock-role", 299, .22)

add_sound(offset, 6, room)
add_sound(offset + 47 / 30, .25, paw, pan=-.16)
add_sound(offset + 74 / 30, .22, scrape, pan=-.16)
add_sound(offset + 123 / 30, .87, breath, pan=-.14)

pcm = array("h", (int(max(-.94, min(.94, x)) * 32767) for x in mix))
subprocess.run([
    ffmpeg, "-v", "error", "-y", "-i", picture,
    "-f", "s16le", "-ar", str(rate), "-ac", "2", "-i", "pipe:0",
    "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
    "-movflags", "+faststart", output,
], input=pcm.tobytes(), check=True)
