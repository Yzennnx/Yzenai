# What Happens Next? Production workflow

Start a new story with [the episode plan](templates/episode-plan.md) and [the timing script](templates/script.json). Use [the studio skill](.agents/skills/stickman-horror-studio/SKILL.md) while building and [the camera study](references/long-form-camera-voice/README.md) when planning coverage. The default is 9:16, 1080 × 1920, 30 fps, with a minimum runtime of 1:15.

## Folder layout

| Folder | What belongs there |
| --- | --- |
| [assets/stickman](assets/stickman) | Shared 2D and 3D cast, roulette designs, poses, and contact animation. Start with the [asset inventory](assets/stickman/library.json) and [roster](assets/stickman/roster.json). |
| [assets/stickman/characters](assets/stickman/characters/README.md) | Versioned character reference packs with approved design sheets, reusable source links, material references, and movement proofs. |
| [assets/sets](assets/sets) | Reusable intake basin, water shader, valve gallery, shaft, and rooftop set geometry. |
| [assets/sfx](assets/sfx) | Shared roulette cues and their manifest. Keep episode-specific recordings and licenses with the episode. |
| [references](references) | Creative studies and the [Runner's visual references](references/studio-design). |
| [templates](templates) | Story, scene, shot, design, and timing templates. |
| [episodes](episodes) | Active project folders. Each holds its own plan, script, composition, assets, and exports. |
| [tools](tools) | Shared local voice, mix, render, and transfer commands. The [Remotion project](tools/remotion/README.md) contains the current [containment proof](tools/remotion/containment/index.jsx). |
| `episodes/<slug>/work/` | Reproducible scratch renders and intermediate picture. This folder is ignored by Git. |

## Write and prove the story

**Plan approval is required before rendering.** Save the story through its ending, timed shot list, camera handoffs, and narration and sound cues in `episodes/<slug>/plan.md`. Share it with the user and record their explicit approval in the plan before rendering any episode blocking proof, rough cut, preview, or final export. If the story, reveal, or camera sequence materially changes, update the plan and get approval again before rendering the changed sequence.

1. **Write the ending before the shot list.** Name the threat and lead. Give the lead a visible destination, a reason it matters now, and a choice they can make. Give the threat one identifiable behavior that changes the lead's options.
2. **Make the next scene happen because of the previous one.** For each scene, write the lead's action, what the threat does, what the audience sees or hears, and what the lead decides as a result. If two scenes both amount to a damaged exit, give one a discovery or a decision that matters later. The lead should get to use what they learn.
3. **Put important changes on screen.** Example from the waterworks test: show the pump running and coasting to a stop, then show the water still rising. Later, repeat the same three startup knocks while the creature turns and opens a route. Frame the cause, the change, and the response. Hold on the shot that supplies the evidence. Routine travel can play in a single shot or across a cut.
4. **Scan the finished story for camera and art needs.** Mark the angle that makes each event readable. A rear three-quarter shows the route, a side view shows physical contact, a front or close shot shows an eye or decision, and overhead shows the geography. Map both characters and prop contacts before drawing the final views. Keep recognizable landmarks and screen direction between shots.
5. **Watch a rough cut through the ending before polishing.** Block simple geometry and key poses for the full scene order. Watch once muted and once with the guide mix. A viewer should be able to tell where the lead is going, why they change course, and how their choice earns the ending. Fix unclear scenes or transitions at this stage.

### Write the threat's scare into the story

For every new horror story, write a signature scare into the scene outline before assigning shots. Give each threat a recognizable action that fits its design. Write what triggers the action, what the lead first sees or hears, and what changes in the lead's next choice. Let an early clue establish the behavior so a later scene can repeat it with greater stakes or change its timing. Write the chosen feature into the action and name the beat that reveals it. A delayed smile can reveal recognition, a claw scrape can give away position, and a brief glimpse of teeth can turn a quiet breath into a warning. Test whether the action and consequence read in the blocking at phone size before polishing the character.

### Horror camera and narration

- Use the lead's first-person POV for walking and running. Keep any threat glimpse in this view to 1–2 seconds. Let the flashlight light the route or catch a passing detail. Use a separate angle for a deliberate threat reveal.
- Cut the threat's movement across distinct angles, usually 1–4 seconds each. For a chase, a face close-up can show the expression change, a foot insert can land the impact, and a full-body angle can show the threat gaining ground. Carry the same movement, direction, and location across those cuts.
- Return to the lead's POV as they react or choose their next move. Use a brief third-person shot when the viewer needs to see the lead's reaction, distance from the threat, or escape route.
- Direct the approved local narrator toward a deep, close, restrained delivery. Keep the words clear at phone volume. Give the reveal and key footsteps room to land without narration.

## Reuse the designs

Before posing, drawing, or rendering a returning character, open its [shared reference pack](assets/stickman/characters/README.md) and record the pack version in the episode plan. Reuse the saved rig or approved 2D views and check the intended camera angles against the pack. Keep proportions, silhouette, palette, outfit construction, and the location of persistent markings consistent. Save episode-specific changes in the episode plan as variants with a reason and frame range.

When a character proof is ready for review, save a compact set of reference stills under `assets/stickman/characters/<id>/stills/` and update that character's `README.md`. Save character-owned rigs, materials, editable art, and pose code under `source/` and have compositions import that source directly. If a source file is shared across characters, link to its exact path in the profile. Record the pose or action proof, materials, angles, scale, source credits, and render command. Mark the pack ready for reuse only after the design is approved. Record any missing view or contact before animating a shot that needs it. Keep full episode and roulette exports in their episode folder and link the relevant times from the profile.

- **3D Runner** uses the lean school-uniform model with the tailored blazer, small angular head, brown swept fringe, and four facial expressions. The [proportion sheet](assets/stickman/designs/runner-3d-proportions.png) shows the fitted blazer and the head-size comparison. The [face acting reference](references/studio-design/close-up-acting-reference.png) and [body reference](references/studio-design/body-proportions-reference.png) record the visual direction. Show the pupils move before the head follows. Use the 12° tilt when it communicates listening or doubt.
- **Runner motion** uses separate walk and sprint timing. In the [catwalk motion example](assets/stickman/runner-action.mjs), the walk stays near upright with shorter strides and one foot supporting the body. The sprint has a push-off, longer strides, a brake, and a planted pivot. Use [world-space blocking](assets/stickman/walk-blocking.js) and `poseRunnerBlocking` for other routes and prop contact. Use `poseRunner3D` with its authored trolley and rail coordinates in the intake proof.
- **3D Leviathan** uses the [armored model](assets/stickman/leviathan-3d.js). Keep a taller shoulder, wedge-shaped skull, small recessed eyes, and raised dorsal plates. The caught railing sits at one side. Check for a visible join between skull and shoulder. Let the head hit or turn first, then let the body and wake follow. The original [2D design](assets/stickman/designs/leviathan-design.svg) and [front drawing](assets/stickman/designs/leviathan-front.svg) are available for optional 2D coverage.
- **2D cast** uses [Stickman](assets/stickman/Stickman.jsx), [angle-specific Runner art](assets/stickman/runner-angle-view.jsx), and [Shadow Man](assets/stickman/shadow-man.jsx). Anchor both shoes and the working hand in set coordinates, then project them through the camera. Author a separate view wherever the character's silhouette or limb overlaps change.
- **Waterworks sets** use [intake-basin.js](assets/sets/intake-basin.js), [waterworks-gallery.js](assets/sets/waterworks-gallery.js), and [basin-water.js](assets/sets/basin-water.js). The gallery returns the gate, lever, reset lamp, ladder, hatch, and exterior scene. Attach hands and feet to the props' transformed coordinates. Use `updateRoofRain(outside, seconds)` for the exterior rain, and animate a wake that follows the creature.

After installing the local JavaScript dependencies with `npm ci --legacy-peer-deps --prefix tools/remotion`, render the two independent silent tests from the project root:

```powershell
node tools/render-design-proof.mjs runner
node tools/render-design-proof.mjs leviathan
```

The tests write to `.cache/design-proofs/`. The Runner test covers the side and rear walk plus a reaction close-up. The Leviathan test covers gate contact, the shoulder emerging, and a high-angle turn. Check at playback speed and phone size. A hand should stay on a moving prop, a support shoe should stay fixed through a weight shift, and the threat should read as a volume from the side as well as overhead.

### Containment roulette proof

The current review path is the 3D containment room with the ten-threat roster, Empty, two passes, a leading-edge Mimic fake stop, and the Teke Teke breach. Use the [roulette plan](episodes/containment-window/plan.md) for exact cue frames and design status. The [local Remotion guide](tools/remotion/README.md) has the proof and Studio commands.

Keep rendered review copies in `episodes/<slug>/exports/` and reproducible intermediate picture in `work/`. Retain the latest reviewed proof and any named comparison used by a character reference pack. Put shared character evidence in the reference library.

## Visual detail is mandatory

Characters, props, and backgrounds must have readable surface detail and material variation in delivered renders. Smooth, uniform surfaces that make skin, cloth, steel, wood, or concrete look like plastic or unfinished geometry fail review. Intentional smooth materials such as glass still need readable thickness, reflections, edges, and signs of use appropriate to the scene.

| Surface | What to build |
| --- | --- |
| Character | Keep a clear silhouette and build the facial planes, fingers or claws, hair masses and individual locks, garment seams, and contact folds. Use mottled color and subtle relief on skin, directional weave on cloth, and material-specific roughness. Anchor blood, stains, damage, and outfit details to the same surface across poses and views. |
| Prop | Show how it is made and handled. Add bevels, joints or seals, fasteners, grip wear, and edge scuffs where relevant. Make metal, rubber, glass, and fabric light differently. Match hands, shadows, and any damage to the prop through camera cuts. |
| Background | Give each main location foreground, middle, and far layers, a recognizable landmark, and a visible source of light. Break up large surfaces with construction seams, varied wear, texture scale, and shadows where objects meet. Keep the story action clear against that detail. |

**Render the look locally.** For Three.js, combine modeled forms and edge shapes with color, roughness, and bump or normal detail. Save authored maps with the source or keep procedural map generators deterministic. Light with a motivated key, enough fill for the detail to read, and contact shadows. For authored 2D, use layered color and shadow, textured brush or SVG marks, and angle-specific highlights. Place wear where the material gets handled or meets another surface.

**Review before the full render.** Inspect a close-up and a wide or second angle under the actual scene light at phone size. Check that detail reads in motion, materials separate, and the face, action, and silhouette stay clear. Flat proxy geometry and plain materials are fine for blocking proofs. Fix any surface that still looks uniformly smooth or unfinished before rendering the final episode. Record the reviewed stills and fixes in the episode plan.

### Blender detail and Three.js motion

Use local Blender to sculpt and texture detailed 3D threat faces, bodies, and any props that need close-up geometry. Block silhouette and facial planes first. Refine eyelids, lips, folds, and other forms that need real depth, then bake fine detail into color, normal, and roughness maps. Save the editable `.blend`, textures, and exported `.glb` in the character pack or shared prop source. Keep the approved scale, pivot positions, and consistently named nodes for parts that move. Add expression shapes when the shot calls for a change in the face.

Name the close-up or physical contact that earns a Blender detail pass in the saved shot plan. Prioritize hands, paws, and claws that carry weight or touch a prop. Add cloth folds, hair or coat clumps, and individual prop details when they improve the silhouette or make a contact easier to read. Validate the replacement in that shot with the actual light, pose, and contact surface before adopting it. Check the whole silhouette and the hand or paw anchor as well as the close-up.

Load the GLB into the Three.js rig before rendering starts. Drive gaze, body poses, locomotion, and prop or glass contacts from the Remotion frame. Three.js also stages the set, lights, camera, and effects. Review a matched front and three-quarter still under the actual shot lighting, then check the asset through its planned action at delivery speed. The [Hachishakusama Blender study](assets/stickman/characters/hachishakusama/README.md#blender-face-study) shows the source-to-render path.

### Threat faces and reveals

For every new or revised threat, record at least one **scary design feature and how it behaves** in the character pack and the saved plan. Choose it for the character's silhouette, behavior, and story. A lopsided smile, sharp teeth glimpsed when a lip lifts, hooked claws exposed under weight, a fixed gaze, or a faceless silhouette can each carry a different scare. Define the resting state and the change the camera catches. Build the eye sockets, lids, nose, and mouth into the same facial form. Make the silhouette, planes, and expression carry the scare, then use skin, hair, and light to reinforce it.

Review the chosen feature from the planned reveal angle and a second angle under the actual shot lighting. Look at the frames just before and after the reveal at phone size, then watch the full scare beat on mute. Check for detached-looking features, a rounded mask shape, outlined eyes, a pasted-on mouth, or an expression that reads as bored, friendly, or comic by accident. Verify that claws and teeth have believable attachment and contact when used. If the design or action fails to communicate the intended scare, correct the geometry, posing, timing, framing, or lighting and recheck the cut. Save the before-and-after review with the character pack and record which cue reads clearly.

The [Teke Teke reference pack](assets/stickman/characters/teke-teke/README.md) shows the current local example: a textured Three.js character, scuffed pods, and a curved pane with a break and debris anchored in the same scene.

## Motion review and five-pass limit

1. **Pass 1: Scan every action.** Review the rough cut or motion previews at delivery speed and phone size on mute. Cover every action, including small gestures, prop handling, and movements that span a cut. Scrub anticipation, contact, weight transfer, release, and recovery when something looks off.
2. **Mark the exact defect.** Record the shot, frame or time range, and first visible problem. Look for limbs that disappear or look cut off, arms or legs that stretch or collapse, joints that bend oddly, floating hands, slipping feet, prop penetration, and pose or contact jumps across cuts. Check framing and foreground overlap when a limb disappears. A deliberate crop should still make the action and body connection readable.
3. **Fix and recheck.** Repair the pose, geometry, framing, contact, or timing that caused the defect. Render the affected range and inspect it again at the same speed, including the cuts immediately before and after it. Log what changed and what still needs work. Each review pass can cover several fixes.
4. **Stop after five total motion review passes per video, including the initial scan.** Finish early if the actions read clearly. If anything still looks awkward on pass five, use the best reviewed cut, note the remaining shots and defects in the plan, and finish the video. Continue the usual export checks for playback, audio, captions, and delivery.

## Build, mix, verify

1. Create `episodes/<slug>/`. Copy [episode-plan.md](templates/episode-plan.md) to `plan.md` and [script.json](templates/script.json) to `script.json`. Replace the sample words and cues with the approved scene timings.
2. Set up `episode.jsx` with a Remotion composition ID that matches `composition` in `script.json`. Keep the 3D scene deterministic from the current frame as in [design-proof.jsx](tools/remotion/design-proof.jsx). Create and store local scene textures and recorded cues under the episode's `assets/`. Place the finished `CaptionTrack` over the picture and use `staticFile('master-audio.wav')` for the mixed track. Pass `--gl=angle` to the episode render tool for a Three.js scene.
3. Use the local [voice and sound plan](references/long-form-camera-voice/audio-production-plan.md). Direct the narrator around the action, leave room for evidence and deliberate silence, and record or license the physical Foley. Keep the score separate from room sound and the evidence cue. Mark synthesized effects as guide audio when sharing a test.
4. Run the pipeline from the project root. The voice tool uses [local Qwen3-TTS VoiceDesign](#local-qwen-voice-setup) and the mixer uses local FFmpeg. Use the opening preview and the rough cut to check timing before the full episode.

```powershell
python tools/generate-voice.py <slug>
python tools/mix-audio.py <slug>
node tools/render-episode.mjs <slug> --preview --gl=angle
node tools/render-episode.mjs <slug> --gl=angle
```

5. Check the actual export for H.264, AAC stereo, runtime, 1080 × 1920, 30 fps, readable captions, and audio loudness and peaks. Review the hook, middle reveal, and ending on a phone-sized view. Upload the verified MP4 with `node tools/gdrive-sync.mjs <path-to-mp4>` and add the episode to [EPISODES.md](EPISODES.md).

### Local Qwen voice setup

All synthesized voices use local Qwen3-TTS VoiceDesign. Install the [`qwen-tts` CPU executable and its runtime libraries](https://github.com/fr4j4/qwen-tts-cpp-server) in `.cache/qwen-tts/bin/`. Put `qwen-talker-1.7b-voicedesign-Q4_K_M.gguf` and `qwen-tokenizer-12hz-Q4_K_M.gguf` in `.cache/qwen-tts/models/`. Both files are available from the [GGUF model distribution](https://huggingface.co/Serveurperso/Qwen3-TTS-GGUF/tree/main). Set `QWEN_TTS_DIR` for a shared installation or `QWEN_TTS_BIN` for a custom executable path. Use Python with `faster-whisper` installed, or install `uv` so the command can load the caption dependency. The first caption run needs the local Whisper `base.en` model.

In `script.json`, choose `speaker` as `narrator` or `mc` and add a short `direction` that describes how the speaker reacts in that moment. Untagged lines use the narrator. Use `at` for the cue start and optional `end` for the latest finish before a sound or cut. Keep recurring characters on the same speaker profile and audition the takes together. The command writes `assets/voice.wav` and `assets/captions.json` for the existing mix and render tools. Use `captionAliases` to fix a recurring transcription error in a proper name.

On Linux, build the CPU executable with CMake and place it alongside the runtime libraries. `hf download` is provided by `huggingface_hub`.

```bash
git clone --recurse-submodules https://github.com/fr4j4/qwen-tts-cpp-server.git .cache/qwen-tts/runtime
cmake -S .cache/qwen-tts/runtime -B .cache/qwen-tts/build -DCMAKE_BUILD_TYPE=Release -DGGML_CUDA=OFF
cmake --build .cache/qwen-tts/build --target qwen-tts
mkdir -p .cache/qwen-tts/bin .cache/qwen-tts/models
cp -a .cache/qwen-tts/build/qwen-tts .cache/qwen-tts/build/libggml*.so* .cache/qwen-tts/bin/
hf download Serveurperso/Qwen3-TTS-GGUF qwen-talker-1.7b-voicedesign-Q4_K_M.gguf qwen-tokenizer-12hz-Q4_K_M.gguf --local-dir .cache/qwen-tts/models
```
