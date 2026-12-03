# Hachishakusama containment reference

**Version 2 · Review candidate**

The wide, uneven ivory hat and long pale dress preserve the passing roulette silhouette. The dark hair is built from individual locks. The dress uses procedural folds, woven cloth, scuffed hems, and modeled seams. A lowered brim hides the eyes until the chin lifts and the face turns toward the Runner.

The face has sculpted cheekbones, recessed eyes with uneven pupils, a narrow nose, and a slightly open mouth. Keep the gaze trained on the Runner and use a low, cool light to reveal it in stages.

| Asset | Reference |
| --- | --- |
| Editable rig, materials, and pose | [hachishakusama-rig.js](source/hachishakusama-rig.js) |
| Whole silhouette | [Full-height still](stills/full-height.png) |
| Fingertips on pane | [Glass-contact still](stills/glass-contact.png) |
| Face after the lift | [Front close-up](stills/face-v2-reveal.png) · [Three-quarter close-up](stills/face-v2-three-quarter.png) · [Version 1 comparison](stills/eye-reveal.png) |
| Proof and timing | [Export](../../../../episodes/hachishakusama/work/export-archive/hachishakusama-final.mp4) · [Plan](../../../../episodes/containment-window/plan.md#hachishakusama-character-proof) · [Face revision](../../../../episodes/containment-window/plan.md#hachishakusama-face-revision-2) |

Pose the near arm from the shoulder through the elbow and cuff. At f105 the tips meet the curved pane and the sleeve settles over the following frames. The feet are stationary throughout. The rig currently covers a planted reach and chin lift. A rear view and walking cycle still need their own reviews before reuse.

## Blender face study

**Version 3 · Face design approved for the motion proof.** [Review the 7.5-second proof](../../../../episodes/hachishakusama/work/export-archive/hachishakusama-blender-face-proof.mp4).

| Asset | Reference |
| --- | --- |
| Frame 217 close-ups | [Front](stills/face-blender-front.png) · [Low three-quarter](stills/face-blender-three-quarter.png) |
| Editable head | [Blender file](source/hachishakusama-face.blend) · [Blender build script](source/build-blender-head.py) |
| Texture maps | [Color](source/face-textures/skin-color.png) · [Normal](source/face-textures/skin-normal.png) · [Roughness](source/face-textures/skin-roughness.png) |
| Runtime head | [GLB](source/hachishakusama-face.glb) |

The Blender file contains the face mesh, separate globes behind the eyelid openings, a recessed mouth cavity, and two eye pivots. Its three skin maps are packed into the file. The face is generated in Blender from editable shape and texture parameters, and the mesh can be refined directly in the Blender file. To export manual edits, export that file as a binary glTF (`.glb`) with the eye pivot names preserved. The Three.js rig mounts it under the existing hat and hair and drives both pupils toward the Runner with a range limited by the eyelid openings.

To regenerate the source and GLB from the script, run this from the repository root.

```sh
blender -b -t 6 --python-exit-code 1 \
  --python assets/stickman/characters/hachishakusama/source/build-blender-head.py
```

From `tools/remotion`, render the front still with the command below. For the low three-quarter still, set `reviewAngle` to `true` and use `face-blender-three-quarter.png` as the output name. Set `blenderFace` to `false` to render the original head at the same angle.

```sh
node node_modules/@remotion/cli/remotion-cli.js still \
  containment/hachishakusama-proof.jsx HachishakusamaContainment \
  ../../assets/stickman/characters/hachishakusama/stills/face-blender-front.png \
  --frame=217 --gl=angle --public-dir=../../episodes/hachishakusama/assets \
  --props='{"faceStudy":true,"blenderFace":true,"reviewAngle":false}'
```

To render the same head through the containment motion proof from `tools/remotion`, use the dedicated composition.

```sh
node node_modules/@remotion/cli/remotion-cli.js render \
  containment/hachishakusama-proof.jsx HachishakusamaBlenderFace \
  ../../episodes/hachishakusama/exports/hachishakusama-blender-face-proof.mp4 \
  --gl=angle --public-dir=../../episodes/hachishakusama/assets \
  --codec=h264 --audio-codec=aac --pixel-format=yuv420p --crf=18 \
  --license-key=free-license --overwrite
```

## Gaze-first reveal and glass touch

**Scary feature and performance.** Her eyes hide under the brim at rest. When the Runner moves sideways, one eye catches the inspection light and tracks him while her hat and head hold still. The head follows a beat later. The near fingertips stay fixed against the pane as he retreats.

| Asset | Reference |
| --- | --- |
| Motion and timing | [Gaze-first proof](../../../../episodes/hachishakusama/exports/hachishakusama-gaze-first-proof.mp4) · [Approved plan](../../../../episodes/containment-window/plan.md#hachishakusama-gaze-first-reveal-and-glass-touch) |
| Contact at f105 | [Front](stills/gaze-contact-front.png) · [Low three-quarter](stills/gaze-contact-three-quarter.png) |
| Eye before the head turn | [Glint at f150](stills/gaze-first-glint.png) |
| Contact asset | [Editable Blender file](source/hachishakusama-contact.blend) · [GLB](source/hachishakusama-contact.glb) · [Skin, cuff, and nail maps](source/hand-textures) |

The contact GLB supplies the normalized palm, phalanges, knuckles, finger pads, nails, and gathered cuff. Three.js mounts them at the existing reach pivots and holds the fingertip positions from f105. The gaze shifts at f130–155 while the head holds its pose through f158.

Rebuild the contact asset from the repository root.

```sh
blender -b -t 6 --python-exit-code 1 --python tools/build-containment-hands.py -- hachishakusama
```

Use the `HachishakusamaGazeFirst` composition in place of `HachishakusamaBlenderFace` in the render command above. Set the output name to `hachishakusama-gaze-first-proof.mp4`. For f105 stills, set `faceStudy` to `true` and choose `reviewAngle` false for front or true for low three-quarter.
