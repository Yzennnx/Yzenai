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
- [Episode plan and render command](../../../../episodes/containment-window/plan.md#render-and-review). The source render is `episodes/containment-window/exports/teke-teke-two-pass-proof.mp4`. Frames 135–233 show the crawl through the breach at 30 fps.
- Character art, procedural textures, and reference stills are project originals. [Pose and story references used for the proof](../../../../episodes/containment-window/plan.md).

## Revision 9 face candidate

This variant uses a longer jaw, deeper orbital shading, one cloudy eye and an asymmetrical smile. It retains the earlier uniform, rig scale, and crawl contact. Treat it as under review until the user approves it for production.

- [Front wide at lock](stills/rev9-haunted-front.png) · source frame 132 under the cold pod spot.
- [Face close-up](stills/rev9-haunted-closeup.png) · source frame 175 under the same light as the breach.
- [Face mesh and animation source](source/teke-haunted-face.js) · [revision 9 proof and command](../../../../episodes/containment-window/plan.md#render-and-review).
