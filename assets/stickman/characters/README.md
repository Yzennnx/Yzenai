# Shared character references

Use a stable lowercase roster ID for each character folder. Start here when planning a returning character. Follow the [studio workflow](../../../WORKFLOW.md#reuse-the-designs) for reuse and the [mandatory visual detail standard](../../../WORKFLOW.md#visual-detail-is-mandatory) for the render.

Each pack needs both visual references and an editable source. Stills show what the design should look like. The rig or editable art, materials, and pose code let the next episode reproduce it.

| Character | Reference | Status |
| --- | --- | --- |
| Black Shuck | [Containment reference pack](black-shuck/README.md) | Review candidate |
| Hachishakusama | [Containment reference pack](hachishakusama/README.md) | Review candidate |
| Mothman | [Containment reference pack](mothman/README.md) | Review candidate |
| The Mimic | [Containment reference pack](mimic/README.md) | Review candidate |
| Teke Teke | [Front-view reference pack](teke-teke/README.md) | Review candidate |
| Runner | [Rig](../runner-3d.js) · [proportions](../designs/runner-3d-proportions.png) · [face acting](../../../references/studio-design/close-up-acting-reference.png) | Shared design |
| Leviathan | [Rig](../leviathan-3d.js) · [design sheet](../designs/leviathan-design.png) · [front drawing](../designs/leviathan-front.svg) | Shared design |

## What goes in each pack

| Location | Contents |
| --- | --- |
| `characters/<id>/README.md` | Version and approval status, model or art source, scale and proportions, silhouette, palette and materials, outfit and markings, scary feature and how it behaves, available angles, movement and contact examples, render command, credits, and missing coverage. |
| `characters/<id>/stills/` | Clear versioned design and pose references. Include the full form, close facial and material details, front, profile, and three-quarter views when available, and the important contact frames. Mark any missing view in the profile. |
| `characters/<id>/source/` | The character's editable rig or art, materials, and pose code. For Blender assets, keep the editable `.blend`, baked maps, and runtime `.glb` together. Import the runtime asset from the pack and link to the exact source for any shared assets. |
| `characters/<id>/proofs/` | Short, dedicated reusable motion or pose proofs when needed. For a full roulette or episode export, keep the video under its episode and record the path and time range in the profile. |

## Publish a reference after review

1. Save stills from the reviewed render with the source revision, frame numbers, and lighting notes. Separate lasting design details from temporary episode states such as fresh damage, wetness, or stains.
2. Record who approved the design and which version is ready to reuse. Keep candidate styles visibly labeled until approved. Retain a previous approved version when changing proportions, clothing, markings, or rig behavior so old episodes can still be reproduced.
3. In each episode plan, link the exact pack version. Check the recurring silhouette, scale, palette, outfit, surfaces, and persistent markings in the actual shot. Plan any missing pose, view, or prop contact before animation.
