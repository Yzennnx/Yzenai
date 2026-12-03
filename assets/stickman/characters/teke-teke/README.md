# Teke Teke — 3D front-view reference

**Version:** Containment proof revision 8
**Status:** Review candidate. These stills document the current design and timing. Record explicit design approval here before adopting this as the production master.

## Design and continuity

- Low upper-body silhouette with bent elbows bearing weight. The torso advances between alternating elbow plants.
- Dark wet hair in separate locks, a pale muted face with a shaped brow and jaw, and a worn desaturated uniform with a light collar and red tie. Keep the eye opening, collar shape, sleeve lengths, and relative hand size consistent between views.
- Use the rig at its authored scale and save any episode scale variant in that episode's plan. Skin, cloth, hair, and blood use separate procedural color and bump detail with distinct roughness. The cool overhead pod light and red room light belong to the scene.
- Blood on the cuff, knuckles, and leading shoulder is the state of this proof. The smear and stained shards persist after contact. Record whether those marks carry into an episode as part of its continuity.
- **Available views:** front wide, low front crawl, and tight frontal contact. A clean turnaround, side and rear views, and non-breach action proofs are still needed before producing shots that depend on them.

## Reference stills

| Still | Source frame | Use |
| --- | --- | --- |
| [Front silhouette](stills/front-silhouette.png) | 132 | Character proportions in the curved pod and shape at reveal. |
| [Face and materials](stills/front-materials.png) | 175 | Hair layers, skin breakup, cloth folds, seams, hands, and marks under pod lighting. |
| [Crawl and breach contact sheet](stills/crawl-breach-contact-sheet.png) | 143, 158, 180, 199 | Left and right elbow plants, shoulder against the pane, and the settled pose behind the final role reveal. |

## Editable source and proof

- [Three.js rig](source/teke-rig.js) builds the body, articulated hands, hair, and uniform. It generates the color and bump textures for skin, cloth, trim, hair, and blood. The pose function controls the planted elbows, torso, hair, and shoulder strike.
- [Haunted face](source/teke-haunted-face.js) sculpts the eye sockets and jaw and animates the eyes, crooked smile, and teeth. Use `haunted: true` for the revision 9 candidate and `haunted: false` to reproduce revision 8.
- In a Three.js scene, call `buildTekeTeke(scene, {haunted: true})` once. Call `poseTekeTeke(rig, characterFrame)` for each frame. The roulette passes the character's local frame, which is the video frame minus 90.
- [3D pod, glass, and debris](../../../../tools/remotion/containment/containment-room-scene.js) define the set contacts. [Remotion composition](../../../../tools/remotion/containment/index.jsx) registers `TekeTekeTwoPass`.
- [Episode plan and render command](../../../../episodes/containment-window/plan.md#render-and-review). The source render is `episodes/containment-window/work/export-archive/teke-teke-two-pass-proof.mp4`. Frames 135–233 show the crawl through the breach at 30 fps.
- Character art, procedural textures, and reference stills are project originals. [Pose and story references used for the proof](../../../../episodes/containment-window/plan.md).

## Revision 9 face candidate

This variant uses a longer jaw, deeper orbital shading, one cloudy eye and an asymmetrical smile. It retains the earlier uniform, rig scale, and crawl contact. Treat it as under review until the user approves it for production.

- [Front wide at lock](stills/rev9-haunted-front.png) · source frame 132 under the cold pod spot.
- [Face close-up](stills/rev9-haunted-closeup.png) · source frame 175 under the same light as the breach.
- [Face mesh and animation source](source/teke-haunted-face.js) · [revision 9 proof and command](../../../../episodes/containment-window/plan.md#render-and-review).

## Blender face and glass breach candidate

The Blender head uses modeled eyelid openings, a cloudy cornea on one eye, a focused pupil on the other, and a `CrookedSmile` shape key. Three.js mounts the head at the existing pivot and drives the expression, gaze, chin tuck, and hair. The elbows stay planted during the crawl. The lead shoulder flexes the pane at f180, and the hole and shards appear at f181. Both hands settle on the sill at f196.

| Asset | Reference |
| --- | --- |
| Matched face stills at f175 | [Front](stills/blender-face-front.png) · [Low three-quarter](stills/blender-face-three-quarter.png) |
| Crawl, contact, and release | [Contact sheet](stills/blender-breach-contact-sheet.png) |
| Blender source and maps | [Editable file](source/teke-teke-face.blend) · [Build script](source/build-blender-head.py) · [Color](source/face-textures/skin-color.png) · [Normal](source/face-textures/skin-normal.png) · [Roughness](source/face-textures/skin-roughness.png) |
| Runtime and proof | [GLB](source/teke-teke-face.glb) · [9-second proof](../../../../episodes/containment-window/work/export-archive/teke-teke-blender-breach-proof.mp4) · [Plan](../../../../episodes/containment-window/plan.md#teke-teke-blender-face-and-glass-breach) |

The editable file has the texture maps packed. Preserve `EyeAim_L`, `EyeAim_R`, and the `CrookedSmile` shape key when exporting edits to GLB. To regenerate the Blender file and GLB and render the proof locally, run from the repository root:

```sh
blender -b -t 6 --python-exit-code 1 --python assets/stickman/characters/teke-teke/source/build-blender-head.py
node episodes/containment-window/render.mjs --teke-blender
```

For the two stills, use the `TekeTekeBlenderBreach` composition in `tools/remotion/containment/index.jsx` at frame 175 with `faceStudy` set to `front` or `three-quarter`. Use the same prop on `TekeTekeHauntedFace` for the matched revision 9 comparison.

## Silent lunge and hand contact

**Scary feature and performance.** Her elbow rhythm stops. One hand curls its hooked nails against the floor while the focused eye stays fixed and a crooked smile starts to form. She lunges shoulder-first. The camera recoils after the break and both hands settle on the sill.

| Asset | Reference |
| --- | --- |
| Motion and timing | [Silent lunge proof](../../../../episodes/containment-window/exports/teke-teke-silent-lunge-proof.mp4) · [Approved plan](../../../../episodes/containment-window/plan.md#teke-teke-hand-detail-and-silent-lunge) |
| Frame 168 review | [Front](stills/silent-lunge-front.png) · [Low three-quarter](stills/silent-lunge-three-quarter.png) |
| Contact asset | [Editable Blender file](source/teke-teke-contact.blend) · [GLB](source/teke-teke-contact.glb) · [Skin, cuff, and nail maps](source/hand-textures) |

The GLB supplies four finger pivots, nails, and the gathered cuff. Three.js drives the curl, preserves the right elbow during the pause, and fixes both wrists after f196.

```sh
blender -b -t 6 --python-exit-code 1 --python tools/build-containment-hands.py -- teke-teke
node episodes/containment-window/render.mjs --teke-silent-lunge
```

For the two stills, use `TekeTekeSilentLunge` at f168 with `faceStudy` set to `contact-front` or `contact-three-quarter`.
