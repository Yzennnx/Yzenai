# The Mimic

Reference pack v0.1.0 · Review candidate for roster slot `mimic`.

The full silhouette is upright and narrow, with a tilted head, a worn charcoal coat, and long fingers. Keep the uneven brow, recessed pale eyes, mottled skin, and one-sided mouth movement consistent across shots. Use the dark mirror and bruised-blue pod lighting when recreating this containment setup.

## Signature action

The Mimic repeats the Runner's first two taps seven frames late at 30 fps. It leads the third tap while the Runner's finger is still short of the pane. The Mimic holds its fingertip at the contact point and tightens one corner of its mouth as the Runner backs away. The gesture is the scare. Hold both hands in the same shot long enough to see the order change.

## Reuse

- [Editable Blender model](source/mimic-character.blend) and [build script](source/build-blender-mimic.py). Rebuild with `blender -b -t 4 -P assets/stickman/characters/mimic/source/build-blender-mimic.py`.
- [Runtime GLB](source/mimic-character.glb), [face texture maps](source/face-textures/), and [hand and cuff texture maps](source/hand-textures/).
- [Three.js rig and contact timing](source/mimic-rig.js) and [Remotion proof composition](../../../../tools/remotion/containment/mimic-proof.jsx). The GLB includes the eye pivots, the `CornerTighten` shape key, and the `TapTip` anchor.
- [Front contact at f143](stills/tap-reversal-front.png), [low three-quarter contact at f143](stills/tap-reversal-three-quarter.png), and [mouth hold at f210](stills/mouth-hold.png).
- [Plan and review](../../../../episodes/containment-window/plan.md#the-mimic-containment-proof) and [eight-second proof](../../../../episodes/containment-window/exports/mimic-tap-reversal-proof.mp4). Rebuild the proof with `node episodes/containment-window/render.mjs --mimic` from the project root. The render uses the saved recorded Foley mix.

The [roulette proof](../../../../episodes/containment-window/exports/mimic-roulette-tap-reversal-proof.mp4) shows the same model and mirror in the selected pod before cutting to the tap exchange.

Profile and rear views, locomotion, and a glass breach still need reference before use.
