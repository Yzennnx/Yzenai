"""Build deterministic scratch audio for the catwalk animation proof."""

from pathlib import Path
import wave

import numpy as np
from scipy.signal import butter, sosfilt


RATE = 48_000
TIME = np.arange(23 * RATE) / RATE
RNG = np.random.default_rng(640)


def noise(low, high):
    white = RNG.standard_normal(TIME.size)
    signal = sosfilt(butter(3, (low, high), fs=RATE, btype="bandpass", output="sos"), white)
    return signal / max(signal.std(), 0.001)


def decay(at, attack, fall):
    elapsed = np.maximum(0, TIME - at)
    return np.minimum(1, elapsed / attack) * np.exp(-elapsed / fall)


def tone(hz):
    return np.sin(2 * np.pi * hz * TIME)


water = noise(140, 1200)
air = noise(430, 2950)
grind = noise(270, 2870)
flow = .015 * water * (.87 + .13 * tone(.56))
flow += .021 * water * decay(6, .45, 3)
flow += .057 * water * decay(16.75, .31, 1.82) + .055 * air * decay(19.36, .06, .54)
main = np.maximum(0, TIME - 4.71)
wind = np.minimum(main, 1.09)
motor_phase = 2 * np.pi * 56 * (np.minimum(TIME, 4.71) + wind - wind ** 2 / 2.18)
motor = .062 * (np.sin(motor_phase) + .37 * np.sin(2 * motor_phase)) * np.clip(1 - main / 1.09, 0, 1)
backup = np.clip((TIME - 12.38) / .48, 0, 1) * np.clip((21.12 - TIME) / .12, 0, 1)
motor += backup * .045 * (tone(50) + .31 * tone(101)) * (.80 + .20 * tone(2.4))
for at in [12.03, 12.20, 12.42]:
    motor += (.079 * tone(88) + .059 * grind) * decay(at, .009, .155)
score = .025 * (tone(46.5) + .38 * tone(68)) * decay(8.4, 2.6, 15)
score *= 1 - .91 * decay(16.32, .28, 1.62)
steel = .031 * (grind + .32 * tone(605)) * decay(8.28, .12, .61)
steel += .061 * (grind + .46 * tone(732)) * decay(16.88, .24, .85)
steel += (.087 * grind + .095 * tone(112) + .042 * tone(407)) * decay(18.7, .008, .37)
steel += (.17 * tone(56) + .086 * water) * decay(19.45, .018, .57)
steps = np.zeros_like(TIME)
for at in [9.76, 10.14, 10.51, 10.88, 11.26, 11.74, 22.32, 22.55, 22.81]:
    steps += (.049 * grind + .055 * tone(139)) * decay(at, .004, .074)

mono = flow + motor + score + steel + steps
width = .004 * noise(210, 1450)
stereo = np.column_stack((mono - width, mono + width)) * np.clip((TIME - 3.98) / .12, 0, 1)[:, None]
assert np.isfinite(stereo).all() and 0.2 < np.max(np.abs(stereo)) < 1
out = Path(__file__).parent / "assets" / "basin-effects.wav"
out.parent.mkdir(exist_ok=True)
with wave.open(str(out), "wb") as file:
    file.setparams((2, 2, RATE, 0, "NONE", "not compressed"))
    file.writeframes((stereo * 32767).astype("<i2").tobytes())
