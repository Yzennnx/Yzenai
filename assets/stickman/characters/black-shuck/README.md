# Black Shuck — containment reference

**Version:** Containment proof 1
**Status:** Review candidate. Awaiting design approval for production reuse.

## Design and continuity

A large, low-headed black hound with a raised shoulder line, long paws, and a single visible amber eye on its left side. The coat uses layered directional clumps over procedural color and bump textures. The muzzle, nose, pads, and claws use material-specific color and roughness. Keep the eye, shoulder height, paw proportions, and coat direction consistent across views.

The left forepaw touches down at f47 and stays at `[-0.216, 0, 0.662]` in pod coordinates through the end of the proof. The shoulders continue forward over the planted paw. The final eye reveal takes place through intact glass. Condensation belongs to the pane and the pod lighting belongs to the scene.

**Available angles:** Front wide, low three-quarter, and close frontal eye and muzzle. Profile and rear turnaround views, a complete walk cycle, and other action proofs still need review before use.

## Stills and editable source

| Still | Frame | Use |
| --- | --- | --- |
| [Full form](stills/full-form.png) | 47 | Raised back, full silhouette, paw placement, and scale relative to the pod. |
| [Paw contact](stills/paw-contact.png) | 75 | Plant and forward weight transfer under cold pod light. |
| [Eye and muzzle](stills/eye-and-muzzle.png) | 165 | Eye position, coat clumps, nose and muzzle materials after the breath clears. |

- [Rig and material generators](source/black-shuck-rig.js). Call `buildBlackShuck(scene)` once and `poseBlackShuck(rig, characterFrame)` per frame. `blackShuckPaw()` exposes paw targets for stage contact.
- [Containment proof composition](../../../../tools/remotion/containment/black-shuck-proof.jsx) includes the pod, camera, paw shadows, and condensation. [Render and review notes](../../../../episodes/containment-window/plan.md#black-shuck-render-and-review) include the output and command.
- Character model, textures, and guide sounds are original to the project. [Folklore reference](https://stmaryschurchbungay.co.uk/history/).

- [Black Shuck selected roulette](../../../../episodes/containment-window/plan.md#black-shuck-selection-render-and-review) reuses the same rig during the spin and after lock.

## Blender forepaw and shoulder candidate

**Scary feature and performance.** The hound keeps the hooked foreclaws low during the approach. The outlines catch the pod light as the lead paw settles under his weight. One scrape breaks the quiet. The shoulder continues forward over the fixed paw, then the single eye holds behind the clearing condensation.

| Asset | Reference |
| --- | --- |
| Revised proof | [Six-second containment proof](../../../../episodes/containment-window/work/export-archive/black-shuck-blender-paw-shoulder-proof.mp4) · [Approved plan](../../../../episodes/containment-window/plan.md#black-shuck-blender-forepaw-and-shoulder-revision) |
| Matched frames | [Front at f47](stills/blender-paw-shoulder-front.png) · [Low three-quarter at f75](stills/blender-paw-shoulder-three-quarter.png) |
| Editable detail | [Blender file](source/black-shuck-paw-shoulder.blend) · [Build script](source/build-blender-paw-shoulder.py) · [Fur and pad maps](source/contact-textures) |
| Runtime | [GLB](source/black-shuck-paw-shoulder.glb) · [Three.js rig and contact motion](source/black-shuck-rig.js) |

The Blender file packs the textures and exports `LeadForepaw`, `LeadShoulder`, and `ToeSettle`. The rig mounts the forepaw at the original anchor and the shoulder clumps on the torso. The toes compress over pads at the sole plane while the left paw remains at `[-0.216, 0, 0.662]` from f47 through f179.

To regenerate the source and render the proof from the repository root:

```sh
blender -b -t 6 --python-exit-code 1 --python assets/stickman/characters/black-shuck/source/build-blender-paw-shoulder.py
node episodes/containment-window/render.mjs --black-shuck-blender
```

## Blender face and fang candidate

**Scary feature and performance.** The single amber eye holds as the mist clears. The left upper lip retreats first, exposing the near canine, then the hinged jaw opens enough to show the sharp tips against the dark mouth. The head and planted forepaw stay steady through the hold.

| Asset | Reference |
| --- | --- |
| Fang reveal | [Six-second proof](../../../../episodes/containment-window/exports/black-shuck-blender-fang-proof.mp4) · [Approved plan](../../../../episodes/containment-window/plan.md#black-shuck-blender-face-and-fang-reveal) |
| Matched frame 165 stills | [Front close-up](stills/blender-fang-front.png) · [Low three-quarter close-up](stills/blender-fang-three-quarter.png) |
| Editable head | [Blender file](source/black-shuck-fang-head.blend) · [Build script](source/build-blender-fang-head.py) · [Muzzle, nose, and enamel maps](source/fang-textures) |
| Runtime | [GLB](source/black-shuck-fang-head.glb) · [Three.js rig](source/black-shuck-rig.js) |

The Blender file packs the maps. Preserve `FangHead`, `JawHinge`, and the `LeftLipLift` shape key on export. The Three.js rig mounts the face at the existing head pivot and animates the upper lip and lower jaw independently.

```sh
blender -b -t 6 --python-exit-code 1 --python assets/stickman/characters/black-shuck/source/build-blender-fang-head.py
node episodes/containment-window/render.mjs --black-shuck-fang
```

Use `BlackShuckBlenderFang` in `tools/remotion/containment/black-shuck-proof.jsx` at f165 for the stills. Set `faceReview` to `front` or `three-quarter`. Use `BlackShuckBlenderPawShoulder` with the same prop for the baseline comparison.
