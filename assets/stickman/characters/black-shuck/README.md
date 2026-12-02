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
