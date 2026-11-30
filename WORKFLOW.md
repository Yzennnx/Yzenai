# What Happens Next? Production workflow

Start a new story with [the episode plan](templates/episode-plan.md) and [the timing script](templates/script.json). Use [the studio skill](.agents/skills/stickman-horror-studio/SKILL.md) while building and [the camera study](references/long-form-camera-voice/README.md) when planning coverage. The default is 9:16, 1080 × 1920, 30 fps, with a minimum runtime of 1:15.

## Folder layout

| Folder | What belongs there |
| --- | --- |
| [assets/stickman](assets/stickman) | Shared 2D and 3D cast, roulette designs, poses, and contact animation. Start with the [asset inventory](assets/stickman/library.json) and [roster](assets/stickman/roster.json). |
| [assets/sets](assets/sets) | Reusable intake basin, water shader, valve gallery, shaft, and rooftop set geometry. |
| [assets/sfx](assets/sfx) | Shared roulette cues and their manifest. Keep episode-specific recordings and licenses with the episode. |
| [references](references) | Creative studies and the [Runner's visual references](references/studio-design). |
| [templates](templates) | Story, scene, shot, design, and timing templates. |
| [episodes](episodes) | Active project folders. Each holds its own plan, script, composition, assets, and exports. |
| [tools](tools) | Local proof render, narration, audio mix, final render, and Drive sync commands. |

## Write and prove the story

1. **Write the ending before the shot list.** Name the threat and lead. Give the lead a visible destination, a reason it matters now, and a choice they can make. Give the threat one identifiable behavior that changes the lead's options.
2. **Make the next scene happen because of the previous one.** For each scene, write the lead's action, what the threat does, what the audience sees or hears, and what the lead decides as a result. If two scenes both amount to a damaged exit, give one a discovery or a decision that matters later. The lead should get to use what they learn.
3. **Put important changes on screen.** Example from the waterworks test: show the pump running and coasting to a stop, then show the water still rising. Later, repeat the same three startup knocks while the creature turns and opens a route. Frame the cause, the change, and the response. Hold on the shot that supplies the evidence. Routine travel can play in a single shot or across a cut.
4. **Scan the finished story for camera and art needs.** Mark the angle that makes each event readable. A rear three-quarter shows the route, a side view shows physical contact, a front or close shot shows an eye or decision, and overhead shows the geography. Map both characters and prop contacts before drawing the final views. Keep recognizable landmarks and screen direction between shots.
5. **Watch a rough cut through the ending before polishing.** Block simple geometry and key poses for the full scene order. Watch once muted and once with the guide mix. A viewer should be able to tell where the lead is going, why they change course, and how their choice earns the ending. Fix unclear scenes or transitions at this stage.

## Reuse the designs

- **3D Runner** uses the lean school-uniform model with the tailored blazer, small angular head, brown swept fringe, and four facial expressions. The [proportion sheet](assets/stickman/designs/runner-3d-proportions.png) shows the fitted blazer and the head-size comparison. The [face acting reference](references/studio-design/close-up-acting-reference.png) and [body reference](references/studio-design/body-proportions-reference.png) record the visual direction. Show the pupils move before the head follows. Use the 12° tilt when it communicates listening or doubt.
- **Runner motion** uses separate walk and sprint timing. In the [catwalk motion example](assets/stickman/runner-action.mjs), the walk stays near upright with shorter strides and one foot supporting the body. The sprint has a push-off, longer strides, a brake, and a planted pivot. Use [world-space blocking](assets/stickman/walk-blocking.js) and `poseRunnerBlocking` for other routes and prop contact. Use `poseRunner3D` with its authored trolley and rail coordinates in the intake proof.
- **3D Leviathan** uses the [armored model](assets/stickman/leviathan-3d.js). Keep a taller shoulder, wedge-shaped skull, small recessed eyes, and raised dorsal plates. The caught railing sits at one side. Check for a visible join between skull and shoulder. Let the head hit or turn first, then let the body and wake follow. The original [2D design](assets/stickman/designs/leviathan-design.svg) and [front drawing](assets/stickman/designs/leviathan-front.svg) are available for optional 2D coverage.
- **2D cast** uses [Stickman](assets/stickman/Stickman.jsx), [angle-specific Runner art](assets/stickman/runner-angle-view.jsx), and [Shadow Man](assets/stickman/shadow-man.jsx). Anchor both shoes and the working hand in set coordinates, then project them through the camera. Author a separate view wherever the character's silhouette or limb overlaps change.
- **Waterworks sets** use [intake-basin.js](assets/sets/intake-basin.js), [waterworks-gallery.js](assets/sets/waterworks-gallery.js), and [basin-water.js](assets/sets/basin-water.js). The gallery returns the gate, lever, reset lamp, ladder, hatch, and exterior scene. Attach hands and feet to the props' transformed coordinates. Use `updateRoofRain(outside, seconds)` for the exterior rain, and animate a wake that follows the creature.

After installing the local JavaScript dependencies with `npm ci --prefix tools/remotion`, render the two independent silent tests from the project root:

```powershell
node tools/render-design-proof.mjs runner
node tools/render-design-proof.mjs leviathan
```

The tests write to `.cache/design-proofs/`. The Runner test covers the side and rear walk plus a reaction close-up. The Leviathan test covers gate contact, the shoulder emerging, and a high-angle turn. Check at playback speed and phone size. A hand should stay on a moving prop, a support shoe should stay fixed through a weight shift, and the threat should read as a volume from the side as well as overhead.

## Build, mix, verify

1. Create `episodes/<slug>/`. Copy [episode-plan.md](templates/episode-plan.md) to `plan.md` and [script.json](templates/script.json) to `script.json`. Replace the sample words and cues with the approved scene timings.
2. Set up `episode.jsx` with a Remotion composition ID that matches `composition` in `script.json`. Keep the 3D scene deterministic from the current frame as in [design-proof.jsx](tools/remotion/design-proof.jsx). Create and store local scene textures and recorded cues under the episode's `assets/`. Place the finished `CaptionTrack` over the picture and use `staticFile('master-audio.wav')` for the mixed track. Pass `--gl=angle` to the episode render tool for a Three.js scene.
3. Use the local [voice and sound plan](references/long-form-camera-voice/audio-production-plan.md). Direct the narrator around the action, leave room for evidence and deliberate silence, and record or license the physical Foley. Keep the score separate from room sound and the evidence cue. Mark synthesized effects as guide audio when sharing a test.
4. Run the pipeline from the project root. The voice tool uses the local Chatterbox Nano installation and the mixer uses the local FFmpeg installation. Use the opening preview and the rough cut to check timing before the full episode.

```powershell
python tools/generate-voice.py <slug>
python tools/mix-audio.py <slug>
node tools/render-episode.mjs <slug> --preview --gl=angle
node tools/render-episode.mjs <slug> --gl=angle
```

5. Check the actual export for H.264, AAC stereo, runtime, 1080 × 1920, 30 fps, readable captions, and audio loudness and peaks. Review the hook, middle reveal, and ending on a phone-sized view. Upload the verified MP4 with `node tools/gdrive-sync.mjs <path-to-mp4>` and add the episode to [EPISODES.md](EPISODES.md).
