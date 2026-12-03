# Mothman

Reference pack v0.1.0 · Review candidate for roster slot `moth`.

Keep the upright charcoal silhouette, narrow folded stance, large scalloped wings, layered throat scales, and two recessed ruby eyes. The wings show raised ribs and an uneven edge in pale side light. Both talons have hooked tips and textured pads for contact shots.

## Signature action

Mothman plants one claw on the inner sill and unfolds toward a practical light. The wing cuts the floor light while the lamp stays on. In the solo reveal the eyes turn toward the lens. One wing draws back, and the returning light picks out the planted claw before the head leans forward.

## Reuse

- [Editable Blender model](source/mothman-character.blend), [build script](source/build-blender-mothman.py), [runtime GLB](source/mothman-character.glb), and [texture maps](source/textures/). Rebuild with `blender -b -t 4 -P assets/stickman/characters/mothman/source/build-blender-mothman.py` from the project root.
- [Three.js rig](source/mothman-rig.js) and [Remotion composition](../../../../tools/remotion/containment/mothman-proof.jsx). The model exposes independent wing and eye pivots. The pose source drives the talon contact and spread. The composition tests rays from the lamp to the floor against the moving wings.
- [Front spread](stills/wing-reveal-front.png), [low three-quarter spread](stills/wing-reveal-three-quarter.png), and [eye and wing-root detail](stills/wing-reveal-face.png) from f178.
- [Revised plan and motion review](../../../../episodes/containment-window/plan.md#mothman-solo-wing-reveal), [solo wing reveal](../../../../episodes/containment-window/exports/mothman-solo-wing-reveal-proof.mp4), and [closing stare at f262](stills/solo-stare.png). Rebuild with `node episodes/containment-window/render.mjs --mothman-solo`.

Profile and rear views, flight, and roulette integration still need review.
