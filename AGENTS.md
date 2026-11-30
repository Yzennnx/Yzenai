# AI Workflow for Animated Stickman Horror & What-If Shorts

Apply this workflow to all work in this project folder. Read [PROJECT_SPEC.md](PROJECT_SPEC.md) and the `.agents/skills/stickman-horror-studio/SKILL.md` skill before planning or producing an episode. Start each new episode from [templates/episode-plan.md](templates/episode-plan.md).

Use the [Nightmare Roulette study](references/long-form-camera-voice/source-study.md), [La Llorona study](references/long-form-camera-voice/la-llorona-study.md), and [camera, pacing, and voice guide](references/long-form-camera-voice/README.md) as the creative reference for both shorts (45–90 seconds) and long episodes (3–5 minutes).

Use the [horror scene and audio production plan](references/long-form-camera-voice/audio-production-plan.md) to write scenes, direct narration, source foley, and score the picture. Establish the lead’s objective and actions before breaking the scene into shots. Audition the voice against picture and plan where real location sound, story cues, and score enter, change, or drop out.

Default to vertical and use the current 1:15 minimum for a full episode unless the user sets another target.

## Budget & $0 Local Stack

The project budget is **$0**. Use only free local tools—skip paid services, subscriptions, trials, and metered/credit-based APIs.

- **Animation & Compositing (Remotion + 2D SVG/GSAP + 3D Three.js):**
  - **Characters (`<Stickman />`):** Pure 2D vector SVG stickmen (shaded round head, high-contrast dot eyes/brows/mouth/sweat, geometric outfit torso, clean rounded-cap stick limbs) animated cleanly in React/Remotion with `spring()`/`interpolate()` and GSAP patterns. Zero 3D human rigs, zero Blender, zero OpenToonz.
  - **Environments and Props:** Build [reusable 3D sets](references/long-form-camera-voice/README.md#build-rich-3d-backgrounds) and physical props in local Three.js for major locations. Stage the 2D characters, prop contacts, shadows, and foreground occlusion against the same camera and set. Use SVG for graphics, character art, and proof overlays.
  - **Proof & Clue Cutaways:** SVG stroke draw-on animations (carvings, phone alerts, maps, warning signs, wet handprints).
- **Voice & Audio:** Local Chatterbox Nano CPU narrator under `%LOCALAPPDATA%\AIShortVideos\chatterbox\` (`Scripts\python.exe`, `nano\`, `voice-reference.wav`, half-semitone pitch lift). Mix dialogue, horror drones, and foley locally with FFmpeg (`%LOCALAPPDATA%\AIShortVideos\ffmpeg-*\bin\ffmpeg.exe`).
- **Delivery & Sync:** Render via local Remotion (`tools/remotion/`) at 30 fps (9:16 `1080×1920` for shorts, or 16:9 `1920×1080` when planned for long-form), burn in bold white captions with red/yellow emphasis, and upload verified MP4s to Google Drive via `node tools/gdrive-sync.mjs <video.mp4>`.

## Shared Studio Backbone & Inventory

Before designing or coding a new episode, read the machine-readable studio inventory so every episode reuses the connected pipeline:
- **Component & Capability Inventory:** [assets/stickman/library.json](assets/stickman/library.json) (shared components `Stickman.jsx`, `SurvivalRoulette.jsx`, `KillerArt.jsx`, `AtmosphereOverlay.jsx`, supported poses, expressions, roles, and pipeline scripts).
- **Killer & Role Roster:** [assets/stickman/roster.json](assets/stickman/roster.json) (13 roulette killers/threats + `runner` and 6 `fighterClasses`).
- **Sound Effects Manifest:** [assets/sfx/manifest.json](assets/sfx/manifest.json) (crisp local WAV roulette/horror cues + 5.5s `roulette-preview-mix.wav` bed).

## 6-Step Connected Production Loop

1. **Pick Roster & Write the Scenario:** Check [EPISODES.md](EPISODES.md) and [assets/stickman/roster.json](assets/stickman/roster.json). Name the killer and survivor role. Before timing scenes, write the lead's immediate objective and what makes it urgent, the killer's behavior and how the lead discovers it, the risky choice that uses that discovery, and the earlier clue or prop that pays off in the ending. Give the killer a signature move that changes the lead's options. Read the story from start to finish before planning shots. Each scene's result should change the lead's next action.
2. **Plan, Block & Author `script.json`:** Create `episodes/<episode-slug>/plan.md` from [templates/episode-plan.md](templates/episode-plan.md). For each scare, write the lead's goal, expected route or tactic, what changes, and the resulting decision. Write what each shot reveals before choosing its angle. Map both routes, cover, props, sightlines, and camera positions. Test the hardest scare with a 6–10 second rough cut using simple 3D geometry and the actual 2D characters. Use the blocking to time contact, reveal, reaction, and sound, then write `script.json` with narration lines, emphasis words, and SFX cues from [assets/sfx/manifest.json](assets/sfx/manifest.json) or episode recordings.
3. **Generate Voice & Captions:** Run `python tools/generate-voice.py <episode-slug>` to synthesize full sentences via local Chatterbox Nano (`%LOCALAPPDATA%\AIShortVideos\chatterbox\`) and write `assets/voice.wav` + word-timed `assets/captions.json`.
4. **Mix Master Audio:** Run `python tools/mix-audio.py <episode-slug>` to layer `assets/voice.wav`, horror beds, and `assets/sfx/manifest.json` cues via local FFmpeg into `assets/master-audio.wav`.
5. **Build & Preview Early:** Assemble `episodes/<episode-slug>/episode.jsx` using shared components from [assets/stickman/library.json](assets/stickman/library.json), then run `node tools/render-episode.mjs <episode-slug> --preview` for a fast 15–20s opening preview. Include audible narration, synced captions, room tone or score, and story foley in the first shared episode preview. Review the exported MP4 on mute and with sound. Explicitly label a requested silent rig or blocking study as such.
6. **Full Render, Verify & Deliver:** Run `node tools/render-episode.mjs <episode-slug>` to export `episodes/<episode-slug>/exports/<episode-slug>-final.mp4`, verify duration/dimensions/H.264+AAC/captions, upload via `node tools/gdrive-sync.mjs <video.mp4>`, include ready-to-paste social copy (`#WhatHappensNext` + episode tags), and log the episode in [EPISODES.md](EPISODES.md).

## Episode Preview Checks

- After writing the full story, scan it for events the audience must see happen, especially changes in clues and props. List the character views the shot list calls for and draw missing 2D views before blocking. For a front threat reveal, frame the full face with both sides of the silhouette readable.
- Watch the 6–10 second scare test muted at phone size and normal speed before detailing the set. Check that you can see the goal, what blocks it, when the lead notices, and what they do next. Scrub the same action from two angles to verify ground contact, perspective, and foreground occlusion. See the [2D and 3D staging guide](references/long-form-camera-voice/README.md#stage-2d-action-in-a-3d-set).

- Check the major action shots in motion on mute before the full render. Scrub the anticipation, contact, weight transfer, and recovery. A hand should stay on a prop while weight transfers through it, and a support foot should stay planted while the body passes over it. Compare adjacent locations in a wide frame so new scenes have distinct landmarks, foreground depth, and obstacles.
- Use one straight segment from shoulder to wrist and hip to ankle. Build actions from steps, whole-arm reaches, and torso leans. Before polish, check the front and three-quarter rig, sleeve visibility, and one planted foot or prop contact at phone size.
- Block how the lead starts, accelerates, stops, and changes direction. Time the travel to the foot plants, prop contacts, and weight shifts. Preview the full transition from two relevant angles at delivery speed before reusing the movement.

- Give each cut a distinct story job. Establish the route, reveal evidence, show when the lead notices, or follow their decision. Combine shots that repeat the same information unless the hold builds anticipation. Give each location a landmark, a distinct palette, and a foreground object that helps hide or reveal the action. Review the opening, a middle proof shot, and the ending for continuity.
- Author a shaded face palette for each practical light state. Verify at phone size that face highlight, midtone, rim, and expression still separate in later shots. Match the outfit accent and cuff across wide, close, and POV framing.
- Keep dialogue forward and key foley clear in the actual export. Measure loudness and peaks, then review the speaking beats and intentional quiet holds. An AAC stream alone does not prove the export is audible or that the planned narration made it into the mix.
- Give each location a distinct recording or room tone. Use recorded or licensed foley for named physical actions, keep credits with the episode, and check that the score leaves room for the cue that changes the scene. When trying a new narrator or score direction, audition a short sound proof before committing it to the whole episode.
