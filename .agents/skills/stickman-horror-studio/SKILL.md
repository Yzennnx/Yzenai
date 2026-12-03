---
name: stickman-horror-studio
description: Build stylized horror and What-If episodes using Remotion, SVG, and Three.js on a free local stack. Use when writing scenarios, designing or rigging 2D or 3D cast, staging action, directing sound, or rendering a studio episode.
---

# Stickman Horror Studio

Follow the [production workflow](../../../WORKFLOW.md) for the story and shot order, shared assets, proof commands, and delivery. Use the [asset inventory](../../../assets/stickman/library.json) to find the shared cast, Three.js rigs, sets, and containment roulette. Default to vertical `1080×1920` at 30 fps.

## Core Architecture

1. **Character layer:** Choose authored 2D SVG views or a stylized 3D rig after scanning the shot list. Use [Blender for detailed threat models and textures](../../../WORKFLOW.md#blender-detail-and-threejs-motion), then pose and animate the GLB in Three.js. Test the 3D Runner and Leviathan with `node tools/render-design-proof.mjs runner` and `node tools/render-design-proof.mjs leviathan`. For SVG:
   - **Head:** Shaded white/cream circle (`radialGradient` shadow rim + `#111820` `4px` stroke), optional iconic cap/hair/hood.
   - **Face:** Minimalist high-contrast expressions (`neutral`, `alert`, `dread`, `panic`, `shock`, `determined`, `sweat`) using crisp dot/oval eyes, tilted eyebrows, clean mouth shapes, and animated sliding sweat drops.
   - **Torso & Outfit:** Clean geometric rounded-rectangle jacket/pajama/shirt with stripes or collar + tie so the silhouette is instantly recognizable at phone size.
   - **Limbs:** One straight segment from shoulder to wrist and from hip to ankle. Swing the whole limb from the shoulder or hip. Use hand poses and shoe roll for contact, and head tilt, body lean, and timing for expression.
2. **Environment Layer — 2.5D Layered SVG or Stylized Low-Poly Three.js (`@remotion/three`):**
   - **Major Locations:** Build [rich stylized Three.js sets](../../../references/long-form-camera-voice/README.md#build-rich-3d-backgrounds) with distinctive architecture, textured materials, practical light, and foreground, midground, and background geometry. Reuse the set across wide, action, and POV angles to keep the geography consistent.
   - **Simple Shots and Inserts:** Use multi-layer 2.5D SVG parallax where the camera and action need only a few depth planes.
3. **Horror Cutaways & Diegetic Proof Inserts (SVG Stroke Draw-On):**
   - Use SVG `stroke-dashoffset` / GSAP-style draw-on for clues, carvings, phone alerts, maps, and warnings (e.g. bark carving drawing itself line-by-line, wet handprints stamping onto bridge planks, lights snapping off in windows).
4. **Atmospheric Polish & Captions (Shared Across Every Episode):**
   - Floating glowing fireflies / dust motes, soft radial light pools, dark edge vignette, subtle film grain.
   - Bold centered white captions with **red or yellow emphasis** on key tension words, timed word-for-word to the local Qwen3-TTS voice track + layered horror SFX & sub-bass drones.

## Production Rules

- **Budget is $0:** Run 100% locally with Blender, Node.js, Remotion, Three.js, Qwen3-TTS VoiceDesign on CPU, and FFmpeg. No paid cloud APIs.
- **Shot Pacing:** Start with roughly 2 to 4 seconds per shot. Move the camera to follow the action or reveal information. Lock the frame when a planted foot, reaching hand, change in distance, or brief suspense hold needs to read clearly.
- **Sound-Led Suspense:** Drop music to near-silence before jump beats or whispers; motivate camera turns with off-screen foley (splashes, knocks, sirens, whispers).
- **Write the Scene, Then Direct the Performance and Sound:** Follow the [horror scene and audio production plan](../../../references/long-form-camera-voice/audio-production-plan.md). Write the lead’s objective, physical action, visible consequence, and next decision before planning the cuts. Give each location a story function. Audition the narrator against picture. Use physical recordings for story contacts, give each location a distinct room bed, and let the key foley play clearly when the scene turns.
- **Time Actions Inside the Shot:** Mark the first body movement, each planted foot or prop contact, and when the move resolves. Set those timings before deciding how long the camera stays. Play urgent actions at delivery speed with the audio muted to catch slow steps and long blends. Place intentional holds on anticipation or aftermath and align foley with the contact frames.
- **Give the Killer One Readable Move at a Time:** Check a hold, one foot plant or whole-arm reach, and the consequence. Keep the support boot fixed in the set through the weight shift. In a grip insert, follow the character's attached arm to the contact and match the closed hand to the prop or clothing until release.
- **Design and Write the Signature Scare:** Give each threat a [scary feature with an observable change](../../../WORKFLOW.md#threat-faces-and-reveals). Record it in the character pack and write its trigger, evidence, and consequence into the [scene outline](../../../WORKFLOW.md#write-the-threats-scare-into-the-story). Test the beat on mute at phone size.
- **Block in the 3D Set Before Polish:** Follow the [2D and 3D staging guide](../../../references/long-form-camera-voice/README.md#stage-2d-action-in-a-3d-set). Map both routes and what the killer can see. Mark foot and hand contacts and which geometry hides or reveals the action. Check the hardest move from two planned angles before detailing the set or committing final narration timing.
- **Cover the Story in Picture and Sound:** Use the [La Llorona study](../../../references/long-form-camera-voice/la-llorona-study.md) to plan original scenes. Give each cut a new fact, keep three depth planes when the location needs them, and use matching costume accents in POV. Carry a readable face highlight, midtone, and rim into the final close-up. Build in location sound under voice and foley, with intentional drops where the character listens.
- **Shared Character References:** Check the [character reference library](../../../assets/stickman/characters/README.md), record the version in the plan, and use the [current roster](../../../assets/stickman/roster.json) and [local sound cues](../../../assets/sfx/manifest.json).
- **Mandatory Detail and Motion Review:** Follow the [visual detail standard](../../../WORKFLOW.md#visual-detail-is-mandatory) for characters, props, and backgrounds, and the [five-pass motion review](../../../WORKFLOW.md#motion-review-and-five-pass-limit) for every action.
- **Check Character Construction Before Polish:** Review actual front and three-quarter poses as a pivot diagram, a flat silhouette, and finished art. Check that both arms read in front view and that the working arm remains visible in three-quarter view. Verify one step and one reach. If an action needs a deeper pose, move the body, shift the prop, or choose a cut that preserves the contact.

## 6-Step Connected Studio Loop

1. **Pick Roster & Write the Scenario:** Name the killer and survivor role from `assets/stickman/roster.json` and describe the killer’s signature action. Use the [scenario section of the episode template](../../../templates/episode-plan.md#scenario-before-shot-planning) to write the lead’s urgent objective, how they discover the threat’s behavior, the risky choice they make with that knowledge, and the setup that determines the ending. Read the story through before blocking.
2. **Plan, Get Approval, Block & Script:** Save `episodes/<slug>/plan.md` and record explicit approval before rendering. Then watch a rough cut through the ending, and test the key movement from two angles with the chosen rig. Time narration, emphasis, and sounds in `episodes/<slug>/script.json`.
3. **Voice & Captions:** Set `speaker` and a short performance `direction` on each line. Run `python tools/generate-voice.py <slug>` → `episodes/<slug>/assets/voice.wav` + `captions.json`.
4. **Mix Audio:** Run `python tools/mix-audio.py <slug>` → `episodes/<slug>/assets/master-audio.wav`.
5. **Build & Preview:** Assemble `episodes/<slug>/episode.jsx` from `assets/stickman/library.json` components and run `node tools/render-episode.mjs <slug> --preview`. Include the local voice, timed captions, ambience, and story foley in an episode preview. Review the encoded sound for audibility and the opening, midpoint, and ending pictures at phone size for face color and continuity.
6. **Final Render & Sync:** Run `node tools/render-episode.mjs <slug>` → `episodes/<slug>/exports/<slug>-final.mp4`, inspect, and upload via `node tools/gdrive-sync.mjs <video.mp4>`.
