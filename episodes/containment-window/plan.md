# Containment Window — Teke Teke roulette proof

**Status:** The [Blender face and glass breach proof](#teke-teke-blender-face-and-glass-breach) is ready for review. Revisions 9 and 8 are retained for comparison.
**Plan approval:** The user approved the revision 8 timing and revision 9 facial redesign in chat on 2026-12-02. Production design approval remains pending.
**Format:** 9 seconds, vertical 1080 × 1920 at 30 fps. Review exports use 540 × 960 with stereo guide audio.
**Scope:** Ten threats and one Empty slot. This is a reusable intro proof. Teke Teke is the only threat with a complete breach animation.

Superseded proofs and audio auditions are stored locally under each episode's `work/export-archive/`. The latest proof for each character and the current two-voice Qwen roulette remain in `exports/`. Reproduction commands write new exports when run.

## Shared design and source

- [Character reference pack](../../assets/stickman/characters/teke-teke/README.md) holds the current and comparison stills, materials, contacts, design status, and missing angle coverage.
- [Roster](../../assets/stickman/roster.json) is the source of pod order and names. Passing characters have distinct silhouettes. The Mimic has a head tilt for this fake stop.
- [Remotion containment composition](../../tools/remotion/containment/index.jsx) uses one continuous 3D scene for the pods, characters, panes, floor, and shards. The selector, pod names, and Runner reveal are 2D overlays. The series banner is omitted.
- The user-supplied `U_lSzV9R.mp4` informed the sliding row and lit pods. The studio uses original models, lettering, and cues.
- Teke Teke accounts differ in appearance. The upper-body ghost and rapid elbow-driven approach are the anchors for this interpretation. [Japanese legend variants](https://yokai.jp/yokai/teketeke). The [Army Soldier’s Manual, figure 3-20](https://www.first.army.mil/Portals/102/STP%2021-1-SMCT.pdf#page=110) informed alternating forearm support. The ghost's motion and design are original.

## Visual direction

The 3D row uses cold overhead lights, red room lights, floor mist, scuffed steel, dark seals, and curved glass that reflects moving lights. Carry the drain, sill, and pane geometry through the front wide, low frontal crawl, and tight head-on impact. Keep glass reflections out of the main eye line.

Use the revision 9 face for the current review: longer jaw, deeper sockets, separate damp hair locks, one cloudy eye, and one small focused pupil. Skin stays matte and mottled. The worn uniform, red tie, textured seams, and blood marks keep their continuity. At f124–134, the lowered head lifts its gaze. At f163–175, one corner of her mouth draws into a crooked smile. She tucks her chin at the shoulder hit and resumes looking forward after the catch.

## Timed sequence

| Frames at 30 fps | Camera and picture | Sound |
| --- | --- | --- |
| f0–32 | One fast pass through the full row. A second Black Shuck pod enters at matching speed. | Fast ratchet and hum. |
| f33–93 | Second pass progressively brakes. The center selector stops 10% into the Mimic pane from its leading edge, short of center. | Ticks spread apart. Soft false click at f93. |
| f94–107 | Hold on the false stop while the Mimic tilts its head. | Let the motor fade. |
| f108–123 | Roll back and settle on Teke Teke at center. | Reverse ticks, full lock at f123. |
| f124–134 | Hold on Teke Teke’s full silhouette and gaze under the pod light. | Lock decays to room tone. |
| f135–167 | Low frontal crawl. The left elbow plants at f143 and the right at f158. Show both contacts and the torso advancing. | Two dry taps aligned to the plants. |
| f168–218 | Tight front view. Shoulder contacts and flexes the intact pane at f180, leaving a smear. At f181 the hole opens and shards fly outward. She catches herself over the sill. | Glass snap on f181, then frame rattle and debris. |
| f219–269 | Return wide with the hole, blood, resting shards, and hands still in place. Runner appears at f235. | Role lock and debris tail. |

## Render and review

Run from the repository root after installing the [local Remotion project](../../tools/remotion/README.md):

```bash
node episodes/containment-window/render.mjs
node episodes/containment-window/render.mjs --comparison
node episodes/containment-window/render.mjs --blocking
```

The first command renders [revision 9](work/export-archive/teke-teke-haunted-face-proof.mp4). The comparison command reproduces [revision 8](work/export-archive/teke-teke-two-pass-proof.mp4). The effects-off command writes to ignored `work/`. The launcher supports `BROWSER_BIN`, `FFMPEG_BIN`, and `PYTHON_BIN` for local binaries. The verified review exports used the existing Playwright Chrome Headless Shell.

**Verified review:** 270 decoded video frames, 9.000 seconds, 540 × 960, 30 fps, H.264 and AAC stereo. Revision 9 carried the same audio stream as revision 8. Guide sounds come from the local sound library and original synthesized hum, taps, glass, and debris. Stereo playback review is pending.

**Visual review:** Inspected the join between passes, Mimic hold, real lock, shoulder contact, glass break, and Runner. Compared the face close-up and front wide under scene lighting. Refined the crown locks after the first face preview. The face stills are saved as a candidate in the shared pack. Use the [five-pass motion review](../../WORKFLOW.md#motion-review-and-five-pass-limit) for further adjustments.

**Archive:** Revisions 1–7 and intermediate picture exports were retired from the checkout. Their source, render history, and MP4s were backed up outside the repository before cleanup.

## Black Shuck character proof

**Approval:** Approved by the user in chat. This is a six-second character proof in the existing 3D containment room. Start with the hound silhouette in the current reel and build a detailed reusable character rig.

**Design:** A large black hound with a low head, high shoulders, long paws, and one amber eye. Give the coat layered clumps, uneven lengths, and a subtle damp rim so it reads as fur in the dark. Use muted color and roughness variation around the muzzle, pads, and claws. Show the whole hound in the wide. [Bungay church legend reference](https://stmaryschurchbungay.co.uk/history/)

| Time | Picture | Sound |
| --- | --- | --- |
| 0:00–0:02 | Front wide. Floor mist hides the paws at first. The eye catches the pod light, then the hound takes one slow step and its full silhouette emerges. | Room tone and one paw plant. |
| 0:02–0:04 | Low three-quarter close-up. The planted forepaw takes its weight as the shoulder rolls forward. Its muzzle stops just inside the curved pane. | Claws scrape once, then quiet. |
| 0:04–0:06 | Tight view through the pane. Its breath clouds the glass from inside. The cloud thins and the single eye is suddenly close and staring straight ahead. The hound holds still. | One low breath, then silence. |

Keep the planted paw fixed through the weight transfer. Put the breath and condensation on the glass so the mask stays attached across the cut. At phone size, the hound, paw plant, and breath reveal must read on mute. Apply the five-pass motion review. Save the rig, material source, full-body and contact stills, and proof timing in `assets/stickman/characters/black-shuck/` as a review candidate.

### Black Shuck render and review

**Review export:** [Black Shuck containment proof](work/export-archive/black-shuck-containment-proof.mp4). FFprobe verified 180 decoded video frames, 6.000 seconds, 540 × 960 at 30 fps, H.264 and AAC stereo. The audio uses original synthesized guide sounds. Peak measured −9.0 dBFS. Playback with sound remains pending.

| Motion pass | Range | Check and result |
| --- | --- | --- |
| 1 | f0–179 | Inspected the wide entrance, paw transition, shoulder transfer, and fog reveal. Coat clumps stood too far out under the close light and the broad nose distracted from the eye. |
| 2 | f0–179 | Laid the clumps flatter and refined the muzzle. Verified the f47 forepaw anchor stays fixed through f179 and inspected the revised cuts, fog buildup, and clear eye. |

**Reproduction:** `node episodes/containment-window/render.mjs --black-shuck`. The verified run used the existing Playwright Chrome Headless Shell via `BROWSER_BIN`. [Shared Black Shuck pack](../../assets/stickman/characters/black-shuck/README.md) contains the reusable rig, materials, and contact and design stills.

### Black Shuck Blender forepaw and shoulder revision

**Plan approval:** Approved by the user in chat. Revise the existing six-second standalone containment proof at 1080 × 1920, 30 fps. The low three-quarter weight-transfer shot earns the detail pass. Use the [current Black Shuck pack](../../assets/stickman/characters/black-shuck/README.md) and its front and contact stills as the comparison.

**Blender asset.** Sculpt the lead left forepaw with separated toes, tapering claws, broad worn pads, and fur that ends naturally over the toes. Match the existing ankle pivot and sole plane. Model a few directional shoulder clumps that follow the rise of the shoulder and lie flatter as they run down the leg. Bake finer fur and pad detail into maps. Keep the hound's high shoulder, low head, single amber eye, and established scale. Save the editable `.blend`, textures, and runtime `.glb` in the character pack's `source/` folder.

**Three.js action.** Drive the meshes from the existing paw and shoulder transforms. The left forepaw lands at f47 at `[-0.216, 0, 0.662]` in pod coordinates. Let the toes settle over the planted pads while the shoulder continues forward. Keep the contact anchor fixed through f179. Hold the muzzle just short of the intact curved pane and preserve the breath and eye reveal.

| Time | Picture and action | Sound |
| --- | --- | --- |
| 0:00–0:02 | Front wide. Mist clears the lead paw as it lands at f47. The full body stays readable. | Low room tone and one recorded paw plant aligned to contact. |
| 0:02–0:04 | Low three-quarter. The shoulder rolls over the planted paw. The claws catch a narrow rim of light as the muzzle approaches the glass. | One brief claw scrape at f74, then quiet. Reuse the recorded paw and scrape sources from the earlier sound audition. |
| 0:04–0:06 | Tight eye and muzzle. Condensation blooms and clears on the intact pane. The amber eye holds in silence. | Keep the breath cue aligned to the fog, then let it decay. |

Compare matched phone-size stills at f47 for the front silhouette and f75 for the low three-quarter transfer. Verify the paw anchor numerically across f47–179 and check visually for a gap or penetration at the pads, claws that slide, and clumps that separate from the shoulder during motion. Apply the [five-pass motion review](../../WORKFLOW.md#motion-review-and-five-pass-limit). Save the stills in the character pack and the separate video as `work/export-archive/black-shuck-blender-paw-shoulder-proof.mp4`.

**Scary feature and performance.** The hooked claws catch the light under load. One scrape interrupts the quiet as the shoulder moves forward over the planted paw. The hound then holds the amber stare as the breath clears.

**Review export:** [Blender forepaw and shoulder proof](work/export-archive/black-shuck-blender-paw-shoulder-proof.mp4). Verified 180 decoded frames, 6.000 seconds, 1080 × 1920, 30 fps, H.264, and stereo AAC. The first stills showed shoulder clumps that looked like scales, so the clumps were narrowed, flattened, and blended into the coat. The first motion review found one toe edge intersecting the grate. The final geometry check verified five pads at the sole plane and toe and claw clearance at full compression. A frame-by-frame rig check verified the f47–179 anchor and forward shoulder weight transfer. The [character pack](../../assets/stickman/characters/black-shuck/README.md#blender-forepaw-and-shoulder-candidate) has the source and both reviewed views.

**Foley:** The edited [stereo stem](assets/black-shuck-paw-foley.wav) uses the CC0 recordings from the [earlier audition](#black-shuck-recorded-foley-and-stronger-voice). The paw plant lands at f47, the scrape at f74, and the exhale begins at f123 as condensation starts. The encoded mix measures −26.1 LUFS integrated and −2.9 dBTP, with the room bed allowed to decay under the final eye hold.

### Black Shuck Blender face and fang reveal

**Plan approval:** Approved by the user in chat. Revise the face in the existing six-second Black Shuck containment proof at 1080 × 1920, 30 fps. Use the [forepaw and shoulder candidate](../../assets/stickman/characters/black-shuck/README.md#blender-forepaw-and-shoulder-candidate) as the baseline. Keep the planted forepaw, shoulder transfer, and intact glass. Keep the single visible amber eye on his left.

**Blender face.** Sculpt a heavier brow, recessed eye socket, and a leaner canine muzzle with a continuous lip line. Seat two long, slightly curved upper canines in the gumline. Add shorter, irregular teeth behind them so the visible fang has context. Give the enamel a worn ivory tone and subtle roughness variation. Model the lower jaw, dark mouth interior, and a left upper-lip lift so the teeth can be concealed at rest and revealed gradually. Match the existing head pivot and scale. Save the editable `.blend`, texture maps, and `.glb` in the Black Shuck character pack.

**Scary feature and performance.** As his own breath clears from the glass, the eye holds on the viewer and one corner of the upper lip draws back. The near canine appears first. A small jaw opening reveals the shorter teeth behind it. The rest of the head stays nearly still. Three.js drives the lip and lower jaw from the frame and keeps the nose and teeth behind the curved pane throughout.

| Frames at 30 fps | Picture and sound |
| --- | --- |
| f0–59 | Keep the wide approach and the recorded paw plant at f47. The mouth rests closed. |
| f60–119 | Keep the low three-quarter shoulder transfer and scrape at f74. The muzzle stops just inside the glass. |
| f120–154 | Frame the eye and mouth together. The recorded exhale starts at f123 and condensation briefly hides most of the muzzle. When the fog begins clearing, hold on the eye. |
| f155–168 | Lift the left lip and part the jaw slightly. Let the near fang catch the pod light before the smaller teeth emerge. The breath tails into silence. |
| f169–179 | Hold the fang and amber stare together through the end. |

Render matched front and low three-quarter stills at f165 under the pod lights and compare them with the baseline at phone size. Review the closed mouth before the reveal, the fang rooted in the gum as the lip passes it, and the silhouette of the teeth against the mouth. Check both angles for lip-tooth intersection, jaw alignment, and clearance from the pane. Review the full beat on mute and apply the [five-pass motion review](../../WORKFLOW.md#motion-review-and-five-pass-limit). Save the stills in the character pack and the separate motion proof as `exports/black-shuck-blender-fang-proof.mp4`.

**Review export:** [Black Shuck fang proof](exports/black-shuck-blender-fang-proof.mp4). Verified 180 decoded frames, six seconds, 1080 × 1920, 30 fps, H.264 and stereo AAC. The decoded audio matches the recorded mix from the forepaw proof. A frame-by-frame check verified the planted forepaw and at least .133 scene units between the head geometry and the curved pane throughout the proof.

**Review and fixes:** The first stills showed an overbright eye and visible tooth roots. The revised sculpt seats the teeth deeper and shades the amber eye separately from the overhead glare. The motion review adjusted the jaw opening to clear the hooked tips and recessed the lower mouth surface. Compared the result with the baseline in the front and low three-quarter views at f165 and checked the closed mouth, fog, lift, and final hold on the export. The [character pack](../../assets/stickman/characters/black-shuck/README.md#blender-face-and-fang-candidate) has the reviewed stills, editable Blender source, baked maps, and runtime GLB.

## Black Shuck selected roulette cut

**Approval:** Approved by the user in chat on 2026-12-02.
**Format:** 10.5 seconds at 30 fps. Use the existing 3D containment room, the 4.5-second selection, and the full six-second Black Shuck performance.

Use the detailed [Black Shuck rig and materials](../../assets/stickman/characters/black-shuck/README.md) in both passes and after lock. Reuse the approved forepaw motion and breath reveal. Keep the ten threats and Empty in their existing circular order. Change the starting point on the loop so the second pass approaches Black Shuck and its next neighbor, Hachishakusama, at the end of the slowdown. The detailed hound must remain in the selected pod as the camera cuts closer.

| Frames at 30 fps | Picture | Sound |
| --- | --- | --- |
| f0–32 | Fast first pass. The 3D pods glide past the fixed selector in one continuous row. | Quick regular ticks and room hum. |
| f33–93 | Second pass slows, passes the detailed Black Shuck, and brakes 10% into Hachishakusama's pane from its leading edge. | Ticks spread apart, then a soft detent click. |
| f94–107 | Hold the fake stop short of center. Let Hachishakusama's hat tip briefly under the pod light. | Motor fades into a short pause. |
| f108–134 | Roll back to Black Shuck. Center its nameplate and light the hound at the real lock, f123. | Light reverse clicks and the full lock cue. |
| f135–194 | Continue in the same pod. The hound steps forward and the lead forepaw lands at f182. Its full form stays visible in the fog. | Paw plant and low room tone. |
| f195–254 | Cut low to the shoulder transfer. Keep the forepaw fixed and stop the muzzle just short of the curved glass. | One claw scrape at f209, then quiet. |
| f255–314 | Tight eye and muzzle view. Breath at f258 clouds the pane and clears to the stare. Show **Runner** at f299, clear of the eye. The glass stays intact. | One breath, a soft role cue, then silence. |

Verify the pass join, leading-edge stop, nameplate, model continuity, planted paw, and condensation at phone size. Apply the five-pass motion review. Keep the existing standalone proof and Teke Teke proof available for comparison. Save a separate Black Shuck selection export.

### Black Shuck selection render and review

**Review export:** [Black Shuck roulette](work/export-archive/black-shuck-roulette-proof.mp4). Verified 315 decoded frames, 10.500 seconds, 540 × 960 at 30 fps, H.264 with AAC stereo. Guide mix peak was −7.3 dBFS. Playback with sound remains pending.

- **Motion pass 1:** Inspected both roulette passes, the leading-edge Hachishakusama stop, Black Shuck lock, paw plant, condensation, and role reveal. The revision 9 Teke Teke model appears in both passes. The selected hound uses the shared detailed rig before and after lock, and the existing f47 paw anchor carries into the combined cut at f182.
- **Export check:** Inspected the same beats in the full-resolution review render. The hound stays in the selected pod and the pane remains intact during the breath and eye reveal.

**Reproduction:** `node episodes/containment-window/render.mjs --black-shuck-roulette`. The verified render used the existing Playwright Chrome Headless Shell through `BROWSER_BIN`.

### Black Shuck voice audition

The user approved trying the proposed narration on the current roulette in chat. Use the existing 10.5-second picture and guide effects for both auditions. Compare a straight read and a directed read of the same words with the existing local Chatterbox Nano voice and its +0.5 semitone lift.

| Picture time | Narration and sound |
| --- | --- |
| 0:00.3–0:02.8 | “I think it’s slowing down.” Use one connected, conversational thought in the directed take. |
| 0:02.8–0:04.4 | Leave space for the fake stop, rollback, and real lock at 0:04.1. |
| 0:04.4–0:05.9 | “Black Shuck.” Give the directed take a lower, quieter delivery and clear the forepaw contact at 0:06.07. |
| 0:06.0–0:10.5 | Let the existing paw plant, claw scrape, breath, and role cue finish the cut. |

Match the voice level between takes and keep the picture identical for this audio audition.

**Review exports:** [Baseline take](work/export-archive/black-shuck-voice-baseline.mp4) and [directed take](work/export-archive/black-shuck-voice-directed.mp4). The video stream matches the existing proof in both exports. Both contain 315 frames and 10.5 seconds of stereo AAC. The baseline measured −20.6 LUFS and −2.5 dBTP. The directed take measured −20.9 LUFS and −3.3 dBTP. The final mixes transcribed both scripted lines in their intended windows. Automated checks verified the narration stems are silent throughout the fake stop and rollback, and from 0:06.0 onward. The audition is ready for a listening review.

### Black Shuck recorded foley and stronger voice

**Approval:** The user approved this audio revision in chat. Use the existing 10.5-second Black Shuck picture. Audition recorded contact and breath with a fresh local voice take.

| Picture time | Audio direction |
| --- | --- |
| 0:00.4–0:02.8 | “Which one are you stuck with?” Give the question a confident lift and lower the reel beneath the words. |
| 0:03.1–0:04.4 | Give the false stop some space, then land the recorded metal latch at the true lock at 0:04.1. |
| 0:04.4–0:05.9 | “Black Shuck.” Read the name firmly, with a low finish and enough level to carry on a phone speaker. |
| 0:06.07 | Put one recorded canine footfall on the forepaw plant. Add a soft contact layer if needed for weight. |
| 0:06.97 | Time a brief, dry recorded scrape to the shoulder shift. |
| 0:08.60–0:10.50 | Match one recorded canine exhale to the glass fogging. Let the role cue close the cut. |

**Review export:** [Recorded foley and stronger voice](work/export-archive/black-shuck-roulette-recorded-audio.mp4). The video stream matches the original 315-frame proof. The 10.5-second stereo AAC mix measured −17.2 LUFS integrated and −3.9 dBTP. Both lines transcribed in their intended windows, and measured foley onsets matched the lock, paw plant, scrape, and fog cues. The synthetic narration was generated locally using the existing Chatterbox reference. The question and name use different takes, pacing, pitch offsets (+0.7 and −0.45 semitones), and the same light compression.

**Foley credits:** Public high-quality preview files, each listed as CC0 by Freesound. Source audio and working stems are in `work/recorded-audio/`.

| Recording | Edit |
| --- | --- |
| [01-Dog_walking.wav by 14FPanskaBartakova_Tereza](https://freesound.org/people/14FPanskaBartakova_Tereza/sounds/420194/) | Trimmed a single paw contact and layered a low-pass, slowed copy for weight. |
| [Metal scrape on concrete by Rvgerxini](https://freesound.org/people/Rvgerxini/sounds/488901/) | Filtered and trimmed a short scrape for the shoulder shift. |
| [Dog Heavy Breathing 1_1 by Joao_Janz](https://freesound.org/people/Joao_Janz/sounds/483702/) | Isolated and slightly lengthened one breath for the pane close-up. |
| [Metal case with latches by Eoghan_HS](https://freesound.org/people/Eoghan_HS/sounds/875288/) | Cut two separate contacts for the true lock and the role cue. |
| [Ratchet Wrench Slow Multiple by Rudmer_Rotteveel](https://freesound.org/people/Rudmer_Rotteveel/sounds/591528/) | Alternated three clicks at the existing reel timings. |
| [Room tone air conditioning equipment 3 by mbezzola](https://freesound.org/people/mbezzola/sounds/652475/) | Filtered the recorded ventilation bed and lowered it under speech and around the false stop. |

### Black Shuck sparse foley and reactive narration

**Approval:** The user approved the sparse foley and livelier read in chat. Audition the new audio against the existing 315-frame Black Shuck roulette.

| Picture time | Approved audio direction |
| --- | --- |
| Opening spin | Record or use a continuous mechanical roll. Follow the reel speed, then let the roll settle into room tone at the fake stop. Read “Come on… give me an empty one” as one quick, hopeful thought. |
| 0:03.6–0:04.1 | Bring back a brief mechanical roll for the rollback, then land one solid catch at the true lock. |
| 0:04.4–0:05.9 | “Oh. Black Shuck.” Let the surprise interrupt the read, then land the name firmly. Use a human scratch read if available or audition fresh local Chatterbox takes. |
| 0:06.07 | Match a single recorded pad contact to the forepaw plant and soften it for the wide shot through the pane. Let the contact decay into room tone as the shoulder loads the planted paw. |
| Around 0:08.6 | Start one recorded nasal exhale just before the visible fog and let it trail naturally. Maintain the room bed through the close-up and let the eye reveal end the cut. |

**Review export:** [Sparse foley and reactive narration](work/export-archive/black-shuck-roulette-sparse-audio.mp4). The video stream matches the original 315-frame proof. The 10.5-second stereo AAC export measured −18.1 LUFS integrated and −4.2 dBTP. Measured foley onsets were 4.107 seconds for the lock, 6.070 seconds for the forepaw, and 8.550 seconds for the breath. The foley stem is silent during the fake-stop hold and between the paw decay and the exhale. A continuous ventilation bed runs under those holds. Both lines transcribed in their intended windows. The mix is ready for listening review.

This pass uses the previously credited CC0 ratchet, latch, pavement paw, dog breath, and ventilation recordings. A continuous ratchet stroke was crossfaded into a loop, slowed through the forward reel, and reused briefly for the rollback. The paw is one softened recorded contact. The shoulder transfer and role title play over the room bed. A fresh local Chatterbox Nano voice audition used seed 103 for the opening and seed 71 for the reaction. Working stems are in `work/sparse-audio/`.

### Black Shuck alternate narrator audition

The user requested a more natural voice on the same roulette. Keep the approved 10.5-second picture, sparse foley, two lines, and gaps through the fake stop and after the reveal. Audition a different local voice with its natural pitch, a conversational opening, and a short reaction before the name. Match the previous audition’s overall level for comparison.

**Review export:** [Kokoro voice audition](work/export-archive/black-shuck-roulette-kokoro-voice.mp4). This pass uses Kokoro v1.0 `am_puck` with its native pitch and a short editorial pause after “Oh.” The picture stream matches the original 315 frames, and the sparse foley and room stems sum into the new mix at their original gain and timing. Both lines transcribed in their intended windows. The stereo AAC export measured −19.4 LUFS integrated and −3.0 dBTP, 1.3 LU below the preceding audition. [Kokoro ONNX model release](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.1)

A second [alternate Chatterbox voice audition](work/export-archive/black-shuck-roulette-chatterbox-alternate.mp4) uses the local checkpoint’s built-in voice at native pitch. It uses the same picture and stems and measured −19.6 LUFS integrated and −3.3 dBTP.

### Black Shuck human narration audition

The user requested a real human voice over the current roulette. Keep the 10.5-second picture and approved sparse foley. Use the [recording reference](work/export-archive/black-shuck-roulette-recording-reference.mp4) for timing. The reference contains the reel, room tone, lock, paw, and breath. The human mix is pending a recording from the user or a reader who agrees to its use.

| Picture time | Read |
| --- | --- |
| Around 0:00.5 | “Come on… give me an empty one.” Say it like you’re hoping the reel will listen. |
| Just after the real latch at 0:04.1 | “Oh. Black Shuck.” React first, then say the name. Finish before the paw lands at 0:06.07. |

Record a voice-only take against the reference in headphones. Keep both lines in one take so the reaction follows the same thought.

### Black Shuck original deep narrator revision

The user asked to return to the earlier deep narrator and improve that read. Use the original Chatterbox Nano studio voice reference from the sparse foley cut. Keep the two lines, 10.5-second picture, and approved effects. Audition connected takes at the voice’s native pitch. Open conversationally around 0:00.5, pause through the false stop and rollback, then read “Oh. Black Shuck.” after the true latch and finish before the paw plant. Keep the name forward in the mix and let the hound’s actions finish the cut.

**Review export:** [Original deep narrator revision](work/export-archive/black-shuck-roulette-deep-voice.mp4). The revision pairs a new opening take (seed 48) with the earlier clear reveal take (seed 71), both at native pitch. The lines occupy 0.53–2.62 and 4.45–5.85 seconds. The final export matches the original 315-frame picture and uses the existing room and foley stems. The stereo mix measured −18.2 LUFS and −2.1 dBTP. Working stems are in `work/deep-voice/`.

### Two voices and animated Runner reveal

**Plan approval:** Approved by the user in chat. This revision replaces the bottom Runner badge at f299 with a one-second character reveal after the Black Shuck close-up. Target an 11.5-second vertical roulette proof at 30 fps.

Reuse the [shared Runner design](../../assets/stickman/characters/README.md) and [tailored 3D rig](../../assets/stickman/runner-3d.js), source blob `4b6eb3e3445b935e4b8a0211c33365db6490bf10`. Stage the Runner on the viewer side of the containment glass. He wants an empty draw and realizes he's been assigned to face Black Shuck. Match his eyeline to the hound across the cut. Keep the blazer, fringe, and proportions consistent. Light the face and hands with the existing containment palette, with enough separation to read the expression and material detail on a phone.

| Picture time | Picture and performance | Audio |
| --- | --- | --- |
| 0:00–0:04.10 | Existing reel, fake stop, and rollback. | **MC**, in a distinct, younger-sounding conversational voice at about 0:00.5: “Come on… give me an empty one.” Leave the fake stop clear. |
| 0:04.10–0:10.50 | Existing lock, paw plant, breath on glass, and eye hold. Keep the last close-up clear of the role badge. | **MC**, after the lock: “Oh. Black Shuck.” Keep the recorded latch, paw, and exhale clear. The deep narrator can start “You’re the Runner” just before the cut if the read needs room. |
| f315–322 · 0:10.50–0:10.77 | Cut to the MC head to shoes in a near-front three-quarter view. Start a gentle push in. His feet are planted, knees tense, and hands and shoulders already tremble. | Carry room tone across the cut. |
| f323–325 · 0:10.77–0:10.87 | First light blink. Dim the practical light and move to a waist-up framing while it is darkest. | Carry the line through the blink. |
| f326–334 · 0:10.87–0:11.17 | Light returns on the waist-up view. Ease the camera nearer. Show the raised shoulders, shaking hands, and wide eyes. | Keep the deep narrator steady and close. |
| f335–337 · 0:11.17–0:11.27 | Second light blink. Dim the practical light and move to a tight face framing while it is darkest. | Time the word “Runner” across the final reveal. |
| f338–344 · 0:11.27–0:11.50 | Light returns on the frightened face. Hold the gaze toward the pod and let the chin tremble before cutting out. | Let the line resolve by the cut. |

Audition the MC separately so the two speakers are easy to distinguish. Keep the MC's voice close and reactive and the narrator's delivery steady. The same pose and eyeline continue through both light dips. Review the one-second sequence muted at phone size to check that all three framings and the shiver read at playback speed. Then check the timing of the narrator's line in the mix.

**MC performance reference:** Use Brad Swaile’s English-dub Light Yagami as acting reference for an original Runner voice. In “Rebirth,” Light names what he sees, pauses, then responds in a complete thought. Later in the same encounter, his speech breaks into shorter questions as he asks what will happen to him. Carry that pattern into the Runner's turn from restrained hope to uncertainty. [VIZ casting announcement](https://www.comipress.com/press-release/2007/09/04/2595) · [Timed English-dub scene transcript](https://editpacks.org/i/1197/light-yagami-clip)

Audition a distinct local voice with a youthful speaking register. Give “Come on… give me an empty one” a quiet, private rhythm with a little lift on “empty.” After the latch, let “Oh” come out on a short breath, then say “Black Shuck” clearly as he recognizes the hound. Use the studio’s deep Chatterbox voice for “You’re the Runner” over the final reveal.

**Review export:** [Black Shuck roulette with Runner reveal](work/export-archive/black-shuck-roulette-runner-reveal.mp4). The MC uses the local Kokoro `am_puck` voice for this audition. The narrator uses the existing deep Chatterbox voice. Carry recorded room tone under the ending and use the existing sparse foley through the hound close-up. Transcription verified both MC lines and the narrator line in the export. FFprobe verified 345 frames, 11.5 seconds, 540 × 960 at 30 fps, H.264 and stereo AAC. The mix measured −18.6 LUFS and −3.3 dBTP.

**Motion review:** Pass one exposed crossed limb anchors in the wide view and an eye cropped in the last close-up. Pass two checked all 30 reveal frames after correcting the anchors and widening the final shot. The foot plants hold through the shiver. Both eyes read on the last shot. The exposure bottoms at f324 and f336, where the two framing changes happen.

**Picture source:** `BlackShuckRunnerReveal` in `tools/remotion/containment/index.jsx`. The review export combines frames 0–298 of the earlier picture with a fresh render of f299–344. The new ending and separate voice tracks are in `work/runner-reveal/`.

### Longer Runner reveal and Japanese MC voice

**Plan approval:** Approved by the user in chat. Extend the final Runner reveal from one to four seconds, for a 14.5-second vertical cut at 30 fps. Use the same Runner rig and containment reverse angle. Keep both dips in the practical light and give the shiver time to build between them. The user also approved a Japanese voice audition.

| Picture time | Picture and audio |
| --- | --- |
| 0:00.5, during the spin | **MC, Japanese:** 「頼む……何も出ないでくれ。」 Caption: “Come on… give me an empty one.” Keep it low and private. |
| After the true lock at 0:04.10 | **MC, Japanese:** 「あっ……ブラック・シャック。」 Caption: “Oh… Black Shuck.” Let recognition break his composure. End the line before the paw plant. |
| 0:10.50–0:12.00 | Start the slow push from head to shoes. Hold his feet in place as the tremor starts in a hand and spreads into his knees and shoulders. Carry the room tone from the hound shot. |
| 0:12.00–0:12.17 | First light dip. Change to waist-up framing at the darkest point. |
| 0:12.17–0:13.17 | Continue the push. His shoulders rise with a caught breath and his gaze stays on the hound. |
| 0:13.17–0:13.33 | Second light dip. Move to the face close-up. |
| 0:13.33–0:14.50 | Light returns on his eyes, and his chin trembles. The deep English narrator begins “You’re the Runner” around the second dip. Hold the face after the line. |

Use Mamoru Miyano’s Japanese Light Yagami as the acting reference. Audition an original local Japanese voice for this pass. Direct a controlled, youthful opening and a short break in composure at the lock. The existing deep English narrator delivers the role line. Use the English MC captions around the spoken lines, with the final face clear for the hold. [Nippon TV cast](https://www.ntv.co.jp/deathnote/index.html)

**Review export:** [Longer Runner reveal with Japanese MC](work/export-archive/black-shuck-roulette-runner-reveal-japanese.mp4). The audition uses the local Kokoro `jm_kumo` Japanese voice with authored phonemes and two burned-in English translations. The deep English narrator reuses the role line at 0:13.06–0:13.83. The reel, lock, paw, and breath use the sparse foley mix. The export contains 435 frames at 30 fps, 540 × 960, 14.5 seconds, H.264 and stereo AAC, with −20.5 LUFS integrated and −3.5 dBTP. Japanese performance and pronunciation await listening review.

**Motion review:** Inspected the wide hold, foot plants, increasing hand and body tremor, waist-up push, and final face framing. The light dips reach their minima at f362 and f397. The reveal occupies f315–434. The new picture source is `BlackShuckRunnerRevealLong` in `tools/remotion/containment/index.jsx`. Working picture, captions, and stems are in `work/runner-reveal-long/`.

### English MC dialogue with Japanese voice timbre

The user clarified that the MC speaks English. Keep the approved four-second reveal, sparse foley, and English role narration. Test the existing local Japanese `jm_kumo` voice preset with English phonemization and the original two English lines. Keep the speech natural in pace, with a private first thought and a brief reaction before the hound's name. Use English dialogue captions in the same windows as the speech.

**Review export:** [English MC with Japanese voice timbre](work/export-archive/black-shuck-roulette-runner-reveal-english-mc.mp4). Kokoro `jm_kumo` speaks English at native pitch. The opening uses the ellipsis take and the reaction uses the sentence break take. The MC lines occupy 0:00.51–0:02.17 and 0:04.43–0:05.38. The original video stream, including captions, is identical to the Japanese-language cut. The room, foley and deep narrator were carried over from the earlier mix. Verified 435 frames, 14.5 seconds, stereo AAC, all three English lines, −19.6 LUFS, and −3.5 dBTP.

### Qwen3-TTS VoiceDesign MC audition

The user approved testing Qwen3-TTS VoiceDesign on the existing 14.5-second roulette. Replace the two English MC lines and retain the picture, captions, sparse foley, and deep narrator. Use one original youthful Japanese male voice speaking clearly in English. Direct the opening as a quiet wish that gathers pace on “empty one.” After the latch, let “Oh” escape as an involuntary reaction, then settle into a clear “Black Shuck.” Keep both lines within their existing picture windows. [Qwen3-TTS VoiceDesign documentation](https://github.com/QwenLM/Qwen3-TTS)

**Review export:** [Qwen3-TTS VoiceDesign MC audition](work/export-archive/black-shuck-roulette-runner-reveal-qwen-mc.mp4). The local CPU run used the 1.7B Q4_K_M VoiceDesign GGUF via `qwen-tts` at `f1a1a05`. Both lines came from one take (seed 41). The edit places them at 0:00.50–0:02.16 and 0:04.40–0:05.67, shortening the pause between “Oh” and the name while keeping both lines at their generated speed. The second caption holds through 0:05.73. The deep narrator, foley, and four-second Runner reveal are carried over from the previous cut. Verified 435 frames, 14.5 seconds, stereo AAC, both blink timings, and three spoken lines. The level-matched export measured −19.9 LUFS and −3.5 dBTP. Working files and written voice direction are in `work/qwen-audition/`.

### Qwen MC fear and deep narrator revision

The user approved keeping Qwen for the MC, increasing his fear slightly, improving the deep narrator, and making Qwen the studio's default generator. Use the approved 14.5-second picture and sparse foley. The opening MC line is a quietly anxious wish. His breath catches on “Oh” at the real lock, and he names Black Shuck under his breath. The distinct deep English narrator reads “You’re the Runner” with deliberate stress on “Runner” during the second light dip, then gives the face time to hold. Audition an original deep Qwen voice with the established narrator direction. Verify the default voice command with both roles and the existing caption and audio outputs.

**Review export:** [Two Qwen voices](exports/black-shuck-roulette-qwen-two-voices.mp4). The MC and deep narrator are generated by the default episode command from [script.json](script.json). The deep narrator is a new VoiceDesign performance. The same 435-frame picture, English on-screen captions, and sparse recording bed carry through from the prior cut. The new stereo export is 14.5 seconds, measured −17.9 LUFS and −3.4 dBTP, and all three lines transcribed in their intended windows. The MC take adds a small “uh” before “oh” at the lock.

**Reproduction:** Run `python tools/generate-voice.py containment-window`, then `python tools/mix-audio.py containment-window`. The current episode script uses `assets/roulette-bed.flac` for the existing sparse foley and room tone. The review MP4 combines `assets/master-audio.wav` with the previous Qwen MC proof’s picture stream. Local setup is documented in [WORKFLOW.md](../../WORKFLOW.md#local-qwen-voice-setup).

## Hachishakusama character proof

**Plan approval:** Approved by the user in chat. Target 7.5 seconds, vertical, 30 fps. Create a separate character proof in the existing containment room.

**Threat and role:** Hachishakusama (`tall` in roster `2.0.0`) and the Runner. The Runner is checking whether her pod is secure before walking past it. A scuffed inspection seam gives him a place to check the glass. Her fingertips reach that seam while her feet remain steady, and her face turns up toward his eyeline. He backs away from the seam. End on the realization that she was already tracking him from beneath the hat brim.

**Design:** Use the [current roulette silhouette](../../tools/remotion/containment/containment-roster.js) as the starting reference. She has a broad ivory hat, a long pale dress, dark untidy hair, and a tall silhouette that nearly fills the pod. Build a new articulated 3D rig with woven hat fibers, cloth seams and hem wear, layered hair, asymmetrical face planes, and separately posed fingers. Keep the hat’s silhouette consistent with her false-stop appearance. The new rig and materials will form the first Hachishakusama reference pack.

| Time | Picture | Sound |
| --- | --- | --- |
| 0:00–0:02.20 | Wide from near the Runner’s shoulder. Show her full height against the door frame, with the brim hiding her eyes. His light catches the scuffed glass seam. | Ventilation bed. The Qwen MC quietly says, “I can’t see her eyes.” |
| 0:02.20–0:04.30 | Low three-quarter cut. She lifts one arm and rests the fingertips against the inside of the pane. The long sleeve settles after the contact. | A brief cloth rustle and one soft recorded glass contact. |
| 0:04.30–0:07.50 | Creep in at the level of the brim. Her chin lifts a few degrees, letting the pod light catch her eyes already fixed on the Runner. His shoulder withdraws from the edge of frame. | Leave the eye reveal to room tone and a soft retreating shoe scuff. |

Check floor contact, finger-to-glass contact, sleeve continuity, and the hat shadow at phone size in a wide and close angle. Keep the last shot clear enough to recognize both eyes. Review the proof using the five-pass limit. Save the reusable rig, pose, and stills with the character pack after review.

**Review export:** [Hachishakusama containment proof](../hachishakusama/work/export-archive/hachishakusama-final.mp4). Verified 225 frames at 1080 × 1920, 30 fps, 7.5 seconds, H.264 and stereo AAC. The mix measured −20.2 LUFS and −3.9 dBTP. The Qwen MC’s line transcribed as scripted and the captions appear over the wide shot. The Runner's retreat in the last close-up is conveyed by the withdrawing inspection light and shoe scuff, with his shoulder outside the close framing.

**Motion review:** The first pass exposed the eyes too early in the reach shot and left the neck looking disconnected. The second narrowed the reach framing, lowered the brim, and connected the neck. The final pass checked the hat crown and collar, the planted pose, the reach and sleeve settle, and both eyes on the final hold. A numeric check confirmed the animated fingertips stay inside the pane and hold their contact from f105 through f224. [Version 1 character reference](../../assets/stickman/characters/hachishakusama/README.md)

**Recorded foley:** The mix uses the following CC0 recordings. Short excerpts were trimmed, filtered, and timed to the shot.

- [Room tone air conditioning equipment 3 by mbezzola](https://freesound.org/people/mbezzola/sounds/652475/)
- [Clothing Ruffle 03-1 by WhiteFire43](https://freesound.org/people/WhiteFire43/sounds/641381/)
- [Tapping on glass by EugeneEverett](https://freesound.org/people/EugeneEverett/sounds/596517/)
- [Shoes scrapes on concrete by LPA134](https://freesound.org/people/LPA134/sounds/329514/)

**Reproduction:** Run `python tools/generate-voice.py hachishakusama`, `python tools/mix-audio.py hachishakusama`, and `node tools/render-episode.mjs hachishakusama --entry=tools/remotion/containment/hachishakusama-proof.jsx --gl=angle`.

### Hachishakusama face revision 2

**Plan approval:** Approved by the user in chat. Revise the face and its close-up lighting in the existing 7.5-second proof. The user flagged the current face as awkward and asked for a stronger scare. At f217, the separate rounded nose, heavy eye rings, and flat mouth line read as floating features on a mask. Her sideways pupils give her a bored expression at the payoff.

**Scare direction:** She looks as if she has been watching the Runner from the moment he approached. Give her a long, angular face, hollow temples, pronounced cheek planes, and a narrow jaw that joins the neck. Blend a slim, uneven nose into the face. Sink both eyes into the sockets, model thin lids, and aim uneven pupils toward the Runner's marked position. Cut a slight asymmetric mouth opening into the lower face, with the jaw nearly still. Use a thin, cool reflection to reveal the eyes under the brim with enough fill to see both. Preserve the broad hat silhouette and the existing chin-lift timing.

Review the before-and-after face under the pod lighting at phone size. Check both eyes, nose, jaw, neck, and the transition from the hidden face to the held gaze in the close-up and low three-quarter shot. Save versioned face stills with the rig and record the results against the [threat face review](../../WORKFLOW.md#threat-faces-and-reveals).

The first review caught a broken mouth edge, a pinched chin, and an iris that appeared to sit in front of the eyelid. The second pass rounded the chin and fitted the mouth and lids to the face surface. The third pass reduced the mouth curve and softened the eye contrast so the stare emerges under the brim. The revised reveal was checked at phone size in the front and three-quarter views. Fingertip contact stayed fixed on the pane from f105 through f224. The [character pack](../../assets/stickman/characters/hachishakusama/README.md) includes the before-and-after stills and editable rig.

The [revised export](../hachishakusama/work/export-archive/hachishakusama-final.mp4) runs 7.5 seconds at 1080 × 1920 and 30 fps with H.264 picture and stereo AAC. The audio measured −20.2 LUFS integrated with a −3.9 dBTP peak.

### Hachishakusama Blender face study

**Plan approval:** Approved by the user in chat. The deliverables are two 1080 × 1920 PNG close-ups of the same Blender-sculpted head in the Three.js containment room. Compare them with the current [front](../../assets/stickman/characters/hachishakusama/stills/face-v2-reveal.png) and [three-quarter](../../assets/stickman/characters/hachishakusama/stills/face-v2-three-quarter.png) stills. The comparison will guide a separate decision about an animated proof.

**Face direction.** Make the held stare feel deliberate, as if she was already watching the Runner from beneath the brim. Sketch the front and profile to place the brow, cheekbones, and jaw. Sculpt the eyelids around the eyes, give the nose visible nostrils, and shape the lips around a narrow, uneven opening. Set one eye slightly deeper and give the other a fine lower-lid crease. Aim both eyes at the Runner and keep the expression nearly still. Use muted, mottled color at the temples and chin, restrained skin relief, and roughness variation around the nose and lips. Keep the ivory hat, dark hair, and dress silhouette from the existing rig.

**Build and stage locally.** Sculpt and paint in Blender. Export a head-only GLB with baked color, normal, and roughness textures. Mount it at the existing head pivot and render both stills locally in Three.js and Remotion. Use the same reveal pose at frame 217, Runner eyeline, pod lighting, and crop scale for both versions. If the hat shadow swallows the eyes, adjust the cool fill and rerender both old and new heads with that setting for a fair comparison.

| Still | What to check at phone size |
| --- | --- |
| Front close-up | Both eyes read under the brim. The eyelids, nose, and lips have depth, and the fixed gaze carries the scare. |
| Low three-quarter close-up | The angle reveals the cheekbone, nostril, mouth corner, and jaw-to-neck transition. The eye on the far side stays seated, and the gaze still tracks the same point. |

Save the editable `.blend`, authored texture maps, and runtime `.glb` under `assets/stickman/characters/hachishakusama/source/`. Save the new stills as `stills/face-blender-front.png` and `stills/face-blender-three-quarter.png` in the same character pack. Record how to reproduce the pose and camera settings, then compare both pairs against the [threat face review](../../WORKFLOW.md#threat-faces-and-reveals). The study passes when the features read as part of one face, the skin responds to the pod light, and the expression stays unsettling from both angles.

**Review stills:** [Front](../../assets/stickman/characters/hachishakusama/stills/face-blender-front.png) · [Low three-quarter](../../assets/stickman/characters/hachishakusama/stills/face-blender-three-quarter.png). Both are verified at 1080 × 1920. The first pass exposed the eye globes outside the lid openings and let the mouth cavity poke through the lip. The revised mesh covers both spheres outside the openings and seats the cavity behind the lips. Both versions were compared at phone size with a shared pose, lens, and pod lighting. The study camera orbits about 38° from the front camera around the same point to keep the crop scale. The three-quarter view shows the new nostril and cheek depth. The brow and far eye remain visible in shadow, and the gaze follows the Runner's direction with its range limited by the lids. The head remains a still-study candidate. The [character pack](../../assets/stickman/characters/hachishakusama/README.md#blender-face-study) includes the Blender source, GLB, maps, and reproduction commands.

### Hachishakusama Blender motion revision

**Plan approval:** The user approved the Blender face detail and explicitly requested a revised render in chat. Use the saved 7.5-second character proof and its approved shot order, camera, blocking, and sound. This revision swaps in the head from the approved Blender study.

Use the existing wide shot at f0–65, reach at f66–128, and slow brim reveal at f129–224. Three.js drives the articulated reach, finger contact at f105, head turn, eye direction, and Runner retreat. Keep the gaze limited by the existing eyelids and use the approved Qwen dialogue, captions, room tone, and foley. Review the eye concealment before the reveal, eye seating during the chin lift, neck and collar overlap, fingertip contact, and final held stare. Check every action with the five-pass limit. Export as `episodes/hachishakusama/work/export-archive/hachishakusama-blender-face-proof.mp4`.

**Review export:** [Blender face motion proof](../hachishakusama/work/export-archive/hachishakusama-blender-face-proof.mp4). Reviewed the reach and cut into the brim lift, where the eyes emerge after the nose and mouth. The pupils remain seated at the final hold. Numeric checks covered both eye pivots across all 225 frames and confirmed the fingertips stay fixed at the pane from f105 through f224. The export decodes as H.264 and stereo AAC at 1080 × 1920, 30 fps, 7.5 seconds. Its decoded audio matches the previous proof, measuring −20.2 LUFS integrated and −3.9 dBTP. The [character pack](../../assets/stickman/characters/hachishakusama/README.md#blender-face-study) has the reproduction command.

### Threat revisions and roulette assembly

Use the existing character packs as the basis for two further revisions. Each revision gets its own approved still and motion plan.

- **Teke Teke:** Sculpt the gaunt face, cloudy eye, uneven mouth, and folded eyelids in Blender. Compare front and low three-quarter close-ups. Three.js keeps the low crawl, alternating planted elbows, and shoulder impact on the curved glass. Check that wet hair clears the eyes at the reveal and that the pane breaks at shoulder contact.
- **Black Shuck:** Follow the [forepaw and shoulder revision](#black-shuck-blender-forepaw-and-shoulder-revision) with the [Blender face and fang reveal](#black-shuck-blender-face-and-fang-reveal).

Review the roster's ten threats individually, then assemble the shared roulette with those ten and the Empty safe slot. Use the current roulette for slot scale, full-body framing, and timing checks during character production. For the lineup proof, verify that every threat reads during the fast passes, the slow approach and fake stop, and the final lock. Build the selected threat's reveal or breach from its approved contact and motion proof. Save and approve the lineup proof plan before rendering it.

### Teke Teke Blender face and glass breach

**Plan approval:** Approved by the user in chat. Revise the Teke Teke selection proof at 1080 × 1920, 30 fps, and 9 seconds. Use the [revision 9 character pack](../../assets/stickman/characters/teke-teke/README.md#revision-9-face-candidate) for the comparison. Keep the two passes, leading-edge Mimic fake stop, and lock at f123. The revision starts with Teke Teke's reveal after lock.

**Blender face.** Keep the established low upper-body silhouette, wet dark hair, uniform, red tie, and blood continuity. Sculpt a narrow jaw, hollow cheeks, eyelids that wrap the eyes, and lips with real volume. Give one eye a cloudy cornea and the other a small, focused pupil. Her gaze lifts first, then one corner of her mouth tightens into a slight crooked smile. Leave both eyes readable between the hanging locks. Use mottled skin color and fine relief around the eyes and lips, with distinct roughness for damp hair, skin, and dried marks. Export the head with named eye pivots and a mouth shape key, and fit it to the existing Three.js head pivot. Three.js drives the gaze, mouth, chin tuck, and hair through the crawl and impact.

**Face review.** Render front and low three-quarter stills at f175 under the pod lights at matched scale. Compare them with revision 9 at phone size. The front should make the mismatched eyes and expression readable. The three-quarter should show the cheek, mouth corner, and jaw joining the neck with the far eye still seated. Save the editable `.blend`, texture maps, and runtime `.glb` under the [Teke Teke pack](../../assets/stickman/characters/teke-teke/README.md) in `source/`. Save the two face views and a contact sheet in `stills/`.

| Frames at 30 fps | Picture and action | Sound |
| --- | --- | --- |
| f124–134 | Hold the full silhouette at lock. Her focused eye finds the viewer as the chin rises. | Let the lock decay into room tone. |
| f135–167 | Low frontal crawl. Show the left elbow plant at f143 and right at f158, then the torso advancing over each planted support. | Two short recorded cloth-and-floor contacts aligned to the plants. |
| f168–179 | Cut tight to a near-frontal angle that holds the face, lead shoulder, and pane in the same shot. The mouth corner tightens, the chin tucks, and the shoulder leads the lunge. | Let the room tone carry the wind-up. |
| f180–181 | Hold the camera across contact and break. At f180, the shoulder reaches the pane, the glass flexes locally, and the smear and first cracks appear at the contact point. At f181 the opening tears outward from that point and the fragments catch the pod light. | One tight contact tick at f180 and the recorded glass snap at f181. |
| f182–218 | Let the shoulder follow through the opening before she catches herself on the sill. Show irregular fragments with edge thickness and reflections. Carry the crack pattern into the retained rim, with the blood smear staying on the glass and marked fragments. | Brief frame rattle and a few debris drops aligned to visible landings. |
| f219–269 | Return wide to show the hands, damaged pod, and settled glass. The Runner reveal begins at f235. | Keep the existing role cue and let the last fragments settle underneath. |

Keep the curved pane, crack origin, opening, and shards in the same set coordinates across angles. Verify in consecutive frames that the shoulder reaches the glass before the opening appears, the head and hands clear the intact pane, the shards clear her silhouette on impact, and her hands carry weight on the sill without sliding. Review the whole crawl and breach on mute at delivery speed under the [five-pass limit](../../WORKFLOW.md#motion-review-and-five-pass-limit), then check the sound against picture. Save the separate review export as `work/export-archive/teke-teke-blender-breach-proof.mp4`. Retain revision 9 for comparison.

**Recorded foley.** The edited [stereo stem](assets/teke-breach-foley.wav) begins at f124. Both elbow contacts combine excerpts of [Shoes scrapes on concrete by LPA134](https://freesound.org/people/LPA134/sounds/329514/) and [Clothing Ruffle 03-1 by WhiteFire43](https://freesound.org/people/WhiteFire43/sounds/641381/). The f180 tick uses [Tapping on glass by EugeneEverett](https://freesound.org/people/EugeneEverett/sounds/596517/) and the f181 break uses [Glass.ogg by egomassive, from a Craig Smith recording](https://freesound.org/people/egomassive/sounds/536763/). The f184 rattle comes from [Metal case with latches by Eoghan_HS](https://freesound.org/people/Eoghan_HS/sounds/875288/). The fragment drops at f193, f201, and f208 come from [Glass Shattering and Falling by 221Beimesche](https://freesound.org/people/221Beimesche/sounds/336425/). The bed uses [Room tone air conditioning equipment 3 by mbezzola](https://freesound.org/people/mbezzola/sounds/652475/). These recordings are CC0. Retain the reel and role cues from the existing mix.

**Review export:** [Blender face and glass breach](work/export-archive/teke-teke-blender-breach-proof.mp4). Verified 270 frames, 9.000 seconds, 1080 × 1920, 30 fps, H.264 and stereo AAC. The mix measured −18.8 LUFS integrated and −4.4 dBTP. The [character pack](../../assets/stickman/characters/teke-teke/README.md#blender-face-and-glass-breach-candidate) includes the source, matched stills, and contact sheet.

**Three motion passes.** The first showed large fragments crossing the face over f181–188 and an opaque smear at contact. The second moved large pieces to the sides and softened the transfer. It also exposed a light scalp gap during the chin tuck. The third adjusted the fit of the hair cap and recessed the mouth interior. The final check verified that the new head and hands clear the intact pane, the elbow supports stay planted, the shoulder touches the bowed glass at f180 and follows through at f181, and both hands hold their positions on the sill from f196. Small fragments still pass in front of the face briefly during the release.

### Teke Teke hand detail and silent lunge

**Plan approval:** Approved by the user in chat. Build on the [Blender face and breach proof](work/export-archive/teke-teke-blender-breach-proof.mp4). Keep the 9-second, 1080 × 1920, 30 fps roulette timing, lock, glass contact at f180, break at f181, and Runner role reveal. The crawl and sill catch earn the Blender pass for hands and cuffs.

**Scary feature and trigger.** Her hooked nails catch the pod light as the elbow crawl stops. At rest, the fingers lie low along the floor. During the pause, one hand curls against the floor and the corner of her mouth tightens while the focused eye stays locked on the viewer. The Runner hears the rhythm stop, and the shoulder strike turns the inspection into a retreat. Let the camera recoil briefly after contact to show that consequence.

| Frames at 30 fps | Picture and sound |
| --- | --- |
| f135–161 | Establish the alternating crawl and the recorded elbow hits at f143 and f158. |
| f162–169 | Hold the right elbow planted. The other hand curls as the room tone carries a beat of silence after the crawl. Keep the shoulder loaded for the lunge. |
| f170–179 | Frame the curled hand, shoulder, and face across the close approach. Let the lopsided smile register before the chin tucks and the shoulder drives forward. |
| f180–218 | Hold the contact and break together. Recoil after the opening forms, then show the fingers taking weight on the sill. Keep the recorded glass snap at f181. |

Sculpt tendon relief, compressed knuckles, uneven hooked nails, and cuff folds in Blender. Fit them to the existing hand and forearm pivots. In Three.js, keep the elbow anchors, glass contact, and final hand catch stable while driving the curl and follow-through. Verify nail attachment, floor and sill clearance, support through the pause, and the expression in a front and low three-quarter review. Review on mute and with the recorded cues using the five-pass limit. Save the editable assets and stills in the Teke Teke pack and export `exports/teke-teke-silent-lunge-proof.mp4`.

**Review export:** [Teke Teke silent lunge](exports/teke-teke-silent-lunge-proof.mp4). Verified 270 decoded frames, 9.000 seconds, 1080 × 1920, 30 fps, H.264 and stereo AAC. The decoded recorded mix matches the breach proof. The right elbow and torso hold across f162–169, the nearest nail approaches the floor within .001 scene units, and both wrists hold from f196 onward. The shoulder still flexes the glass at f180 before the f181 break. Widened the lower left opening and extended it to the sill so the hands clear the retained glass. Saved the [contact source and both review angles](../../assets/stickman/characters/teke-teke/README.md#silent-lunge-and-hand-contact).

### Hachishakusama gaze-first reveal and glass touch

**Plan approval:** Approved by the user in chat. Build on the [Blender face motion proof](../hachishakusama/work/export-archive/hachishakusama-blender-face-proof.mp4). Keep the 7.5-second, 1080 × 1920, 30 fps proof, existing Qwen line, wide opening, and fingertip contact at f105. The reach insert earns the Blender pass for the near hand and sleeve cuff.

**Scary feature and trigger.** The Runner shifts sideways to see under the hat. Her gaze follows the new position first, then her head turns after a delay. One eye catches a small reflection beneath the brim before the rest of her face is revealed. Her fingers stay planted while the Runner realizes she had been watching and backs away.

| Frames at 30 fps | Picture and sound |
| --- | --- |
| f0–65 | Establish the full silhouette and hidden eyes. Keep the Runner's Qwen line and existing captions. |
| f66–128 | Show the sleeve gather at the wrist and the fingertips reach the curved glass at f105. Align the existing glass tap to the contact. |
| f129–158 | The Runner shifts sideways. Let the inspection-light sweep show the move. Reveal a narrow glint from the nearer eye as it tracks him while her head stays still. |
| f159–184 | Follow with the delayed chin lift and head turn. Let the second eye appear and hold on him. |
| f185–224 | Carry the existing retreat and shoe scuff. Hold the stare with the near hand fixed on the pane. |

Sculpt the long fingers, nail beds, skin creases, and a gathered cuff in Blender. Fit them to the existing rig and drive the hand, gaze, and chin lift in Three.js. Keep each fingertip inside the glass with a stable contact point from f105 through the ending. Check the brim hides the eyes before the glint, the gaze leads the head turn, and the finger and cuff shapes read in front and low three-quarter views. Review on mute and with sound using the five-pass limit. Save the editable assets and stills in the Hachishakusama pack and export `../hachishakusama/exports/hachishakusama-gaze-first-proof.mp4`.

**Review export:** [Hachishakusama gaze-first reveal](../hachishakusama/exports/hachishakusama-gaze-first-proof.mp4). Verified 225 decoded frames, 7.500 seconds, 1080 × 1920, 30 fps, H.264 and stereo AAC. The original Qwen line, captions, and recorded mix carry through. The first pass hid the early glint and let the palm touch through the pane. The revised brim position exposes a small reflection in shadow. The eye turns about .19 radians between f130 and f155 while the head angle holds. The fingertip centers remain fixed from f105, and the revised hand geometry stays behind the pane. Saved the [contact source, both review angles, and glint still](../../assets/stickman/characters/hachishakusama/README.md#gaze-first-reveal-and-glass-touch).

## The Mimic containment proof

**Plan approval:** Approved by the user in chat. Build an eight-second standalone proof at 1080 × 1920 and 30 fps. The Mimic is roster slot `mimic` in version `2.0.0` and already appears at the false stop in the Teke Teke roulette. Use the [passing silhouette](../../tools/remotion/containment/containment-roster.js) as the starting point for the full-body rig. This proof develops its signature action in the same containment room.

**Scenario and scare.** The Runner tests the pane before passing. The Mimic returns two taps a fraction of a second late, at the same spot from inside the glass. The Runner brings his hand back for another tap and hesitates. The Mimic moves first, taps the spot, then leaves its fingers there while one corner of its mouth tightens. The Runner pulls back and abandons the inspection. Hold both hands in the same shot at the reversal so the audience can see who moves first.

**Design.** Keep the upright dark silhouette and slight head tilt. Sculpt an uneven brow, recessed pale eyes, a mouth that can tighten on one side, and long fingers with distinct joints and textured nail beds. The face and hand close-ups earn the Blender detail pass. Give the skin subdued mottling and the cuffs worn folds. Use the existing dark mirror as a background landmark and keep its reflections subdued near the hands. In Three.js, drive the delayed copy, finger contacts, and mouth shape from the frame. Anchor the two hands to opposite sides of the same curved pane.

| Frames at 30 fps | Picture and action | Sound |
| --- | --- | --- |
| f0–59 | Wide over the Runner's shoulder. Show the Mimic's full silhouette and the inspection seam. The Runner raises his hand toward the pane. | Low room tone and a restrained recorded sleeve rustle. |
| f60–119 | Low three-quarter with both hands in view. Runner taps at f72 and f96. The Mimic copies at f79 and f103, hitting the same point from inside. | Align each recorded glass tap to contact. Give the inside taps a slightly duller tone. |
| f120–179 | Hold the angle across the reversal. The Runner begins the next reach at f132. The Mimic taps at f143 while the Runner's fingertip is still short of the pane, then leaves its fingers on the glass. | One inside tap at f143, followed by the room bed. |
| f180–239 | Cut close as the Mimic holds its gaze and one mouth corner tightens. The Runner drops his hand and steps back into frame edge. | A soft retreating shoe scuff, then quiet. |

Review front and low three-quarter stills under the pod lights. Check that the copied gesture reads from both views, the Runner's halted finger stays visibly short of the glass, and the Mimic's finger stays anchored after its final tap. Verify that the lead change at f143 reads on mute at phone size and that the expression stays unsettling through the hold. Apply the [five-pass motion review](../../WORKFLOW.md#motion-review-and-five-pass-limit). Save the editable Blender files, maps, GLB, Three.js pose source, and reviewed stills in the shared Mimic pack. Export the separate proof as `exports/mimic-tap-reversal-proof.mp4`.

**Review export.** [The Mimic tap reversal](exports/mimic-tap-reversal-proof.mp4) has 240 decoded frames at 30 fps, runs 8.000 seconds at 1080 × 1920, and contains H.264 picture and stereo AAC. Reuse [Mimic reference pack v0.1.0](../../assets/stickman/characters/mimic/README.md) once the design is approved.

**Motion and framing review.** The first still put the Runner's head over the contact. Moving the camera to the other side opened the view and initially cropped the Runner's fingertip. Reframing the shot brought both hands into view, and scuffs on the glass mark where the taps meet. In the final check, both hand meshes stayed on their respective sides through all 240 frames. At f143 the Runner's fingertip was .110 scene units short of the pane, and the Mimic's contact anchor stayed fixed through f239. The Runner's retreat is visible mainly through his sleeve at the frame edge as the camera pushes in. Saved front and low three-quarter references at f143 and the mouth hold at f210.

**Recorded foley.** The [eight-second stereo stem](assets/mimic-tap-foley.wav) uses room tone, sleeve movement, five taps, and a shoe scuff. Each tap peaks within its marked picture frame. The inside taps are low-passed so they sound more muffled through the pane. The mix measured −25.9 LUFS integrated and −1.7 dBTP. CC0 sources include [Room tone air conditioning equipment 3 by mbezzola](https://freesound.org/people/mbezzola/sounds/652475/), [Clothing Ruffle 03-1 by WhiteFire43](https://freesound.org/people/WhiteFire43/sounds/641381/), [Tapping on glass by EugeneEverett](https://freesound.org/people/EugeneEverett/sounds/596517/), and [Shoes scrapes on concrete by LPA134](https://freesound.org/people/LPA134/sounds/329514/).

## The Mimic roulette and tap reversal

**Plan approval:** Approved by the user in chat.

Make a 12.5-second vertical proof at 1080 × 1920 and 30 fps. Use roster v2.0.0 with all ten threats and Empty. Keep the fast opening pass, gradual slowdown on the second pass, and short rollback. Put The Mimic at the true stop and the adjacent Empty pod at the false stop. Use [Mimic v0.1.0](../../assets/stickman/characters/mimic/README.md) in the roulette and at the pane, matching the dark mirror, charcoal coat, and tilted head. Keep the established pod labels and leave the title area clear.

The Runner hopes for Empty. When the reel rolls back to The Mimic, he approaches the selected pane to test it. Two copied taps establish a delay. At the third tap, The Mimic moves first, and the Runner abandons the inspection. Cut from the locked pod to the Runner's shoulder so the viewer stays oriented and the tap exchange has room to play out. A gradual camera move would show more of the containment room and delay the first action.

| Frames at 30 fps | Picture | Sound |
| --- | --- | --- |
| f0–92 | Show two passes as the full-body pods skim by, then brake into the leading tenth of the Empty pane. | Existing reel foley and the anxious English Qwen MC opening about hoping for Empty. |
| f93–122 | Hold short of Empty's center, then roll back toward The Mimic. | Let the reel settle. Save the lock sound for the true stop. |
| f123–134 | Lock on The Mimic, with its silhouette and pod label readable. | Recorded lock. Start a short deep Qwen read of “The Mimic” at the lock, with captions carrying across the cut. |
| f135–194 | Cut over the Runner's shoulder into the tap proof. Keep the mirror in view and show him raise his hand. | Carry ventilation through the cut. Let the narrator finish before the sleeve rustle. |
| f195–314 | Keep both hands in the low three-quarter frame. The Runner taps at f207 and f231. The Mimic copies at f214 and f238, then leads at f278 while the Runner's finger is short of the glass. | Carry the existing tap recordings and hold the quiet after the third tap. |
| f315–374 | Hold the Mimic's gaze and tightening mouth while the Runner backs away. | Existing shoe scuff and room tone. |

Reuse the current roulette motion and the existing eight-second tap timing. Verify the Empty overshoot, the real lock, the matching character and camera handoff, all five foley onsets, and the mouth hold at phone size. Follow the [five-pass motion review](../../WORKFLOW.md#motion-review-and-five-pass-limit). Save the combined proof as `exports/mimic-roulette-tap-reversal-proof.mp4`.

**Review export.** [The Mimic roulette and tap reversal](exports/mimic-roulette-tap-reversal-proof.mp4). Verified 375 decoded frames, 12.5 seconds, 1080 × 1920 at 30 fps, H.264 and stereo AAC. Rebuild it with `node episodes/containment-window/render.mjs --mimic-roulette` from the project root.

**Motion and sound review.** The first review checked both passes, the false stop one tenth into Empty, the rollback and lock at f123, the same dark mirror across the f135 cut, and both hands through the reversal. The export's lock transient peaks at 4.109 seconds, and all five tap peaks fall inside their intended frames. The saved [mix](assets/mimic-roulette-audio.wav) overlaps the roulette room tone with the start of the tap scene. It reuses the anxious Qwen MC opening and adds a deep local Qwen narrator reading “The Mimic.” Local transcription confirmed both lines. The mix measured −17.5 LUFS integrated and −1.0 dBTP. The [caption cues](assets/mimic-roulette-captions.json) hold the reveal across the cut.

## Mothman containment proof

**Plan approval:** Approved by the user in chat.

Recommend Mothman next. The current `moth` slot in roster v2.0.0 establishes the upright body, broad dark wings, and red eyes. The wing reveal will give the roulette a full-body silhouette and a scare the audience can read from across the room. Build an original nine-second standalone character proof at 1080 × 1920 and 30 fps.

**Scenario and scare.** The Runner is heading for the far door, following a cold stripe of light from a caged service lamp behind the pod. An amber stripe on the floor marks a side aisle. As he draws level with the glass, Mothman plants one claw on the inner sill and slowly unfolds its wings across the light. The stripe disappears from the Runner's path while the lamp is still on. In the new shadow, two recessed red eyes turn to follow him. He checks his step and takes the amber side aisle.

**Design and motion.** Keep the passing model's broad wing shape and charcoal palette so it reads as the same character. In Blender, sculpt the deep eye sockets, rough layered face, hooked toes, and the folded wing roots. Give the wings uneven ribbing, worn edges, and separate roughness and relief so the pale rim light catches their structure. Use a scratched inner sill, chipped lamp cage, and layered glass scuffs in the existing 3D room. In Three.js, pose the planted foot and shoulder load, unfold each wing from its own pivot, and change the spill based on where the wing crosses the lamp beam. Hold the red eyes small enough to keep the sockets and face readable.

| Frames at 30 fps | Picture and action | Sound |
| --- | --- | --- |
| f0–74 | Wide from behind the Runner. Establish the far door, cold stripe, amber side aisle, and Mothman's narrow folded silhouette. The Runner takes a step toward the door. | Recorded ventilation, a soft lamp hum, and the Runner's step. |
| f75–124 | Low three-quarter insert. Show one hooked foot settle on the inner sill at f98. The shoulder loads as the near wing starts to peel away from the body. | One recorded claw-on-metal contact at f98, then a restrained dry rustle from the wing root. |
| f125–189 | Front three-quarter holds the full spread and the stripe in the same shot. The near wing cuts off the stripe around f160. The caged lamp remains visible at the edge, and the two eyes turn toward the Runner. | A short wing sweep, followed by room tone. Keep the hum under the shadow change. |
| f190–269 | Return to the wide with a slight push. The Runner halts and takes the amber side aisle while the eyes track his movement. End with Mothman holding its stance inside the pod. | A shoe scuff on the stop and one retreating footstep. Let the Foley carry the short character proof. |

Review folded and spread silhouettes at phone size. Save front and low three-quarter stills, plus a close-up of the eyes and wing-root detail. Check the planted foot, folding joints, wing edge and glass clearance, the position of the shadow, and the Runner's change of route on mute. Review the recorded cues against the export and follow the [five-pass motion review](../../WORKFLOW.md#motion-review-and-five-pass-limit). Save the editable Blender model, GLB, texture maps, Three.js pose source, and stills in `assets/stickman/characters/mothman/` as candidate v0.1.0. Export `exports/mothman-wing-reveal-proof.mp4` after approval.

**Review export.** [Mothman wing reveal](exports/mothman-wing-reveal-proof.mp4). Verified 270 decoded frames, 9.000 seconds, 1080 × 1920 at 30 fps, H.264 and stereo AAC. The [v0.1.0 character pack](../../assets/stickman/characters/mothman/README.md) holds the editable Blender and Three.js sources, maps, and review stills. Rebuild with `node episodes/containment-window/render.mjs --mothman`.

**Four motion passes.** The first exposed an overextended Runner sidestep and rigid-looking wing grooves. The second shortened the steps and softened the wing surface. The third widened the opening to include the far door and added light to separate the far wing from the pod. The fourth tightened the red eye shapes and filled the knee seam visible in the contact shot. The claw stays at the sill surface from f98 to the end. Neither wing crosses the glass or the pod's side or rear walls. All nine floor-light samples are clear at the opening and blocked by f157, with the caged lamp still on. In the ending, the Runner turns toward the amber side aisle and leaves at the right edge.

**Recorded foley.** The claw contact peaks inside f98. The [stereo stem](assets/mothman-wing-foley.wav) measured −24.8 LUFS integrated and −2.9 dBTP in the export. The wing sounds use edited fabric recordings. The CC0 recordings are [Room tone air conditioning equipment 3 by mbezzola](https://freesound.org/people/mbezzola/sounds/652475/), [Metal case with latches by Eoghan_HS](https://freesound.org/people/Eoghan_HS/sounds/875288/), [Clothing Ruffle 03-1 by WhiteFire43](https://freesound.org/people/WhiteFire43/sounds/641381/), and [Shoes scrapes on concrete by LPA134](https://freesound.org/people/LPA134/sounds/329514/).

### Mothman solo wing reveal

**Plan approval:** Approved by the user in chat.

Revise the nine-second proof around Mothman alone. Frame the pod from an empty observation aisle. Reuse [Mothman v0.1.0](../../assets/stickman/characters/mothman/README.md), the scuffed pane, the caged lamp, and the inner sill. Clear the route markers so the cold stripe of light is the only thing the opening asks the viewer to follow.

Mothman stands folded at the back of the pod. It plants a claw on the sill and unfurls into the lamp beam, taking away the light that outlined its body. In the dark, its eyes turn straight toward the lens. After a hold, it curls one wing back just enough to let a thin stripe return. That light catches the claw already hooked over the sill as the head leans toward the glass above it. The planted claw sets up how close the face can get, and the returning light reveals it.

| Frames at 30 fps | Picture and action | Sound |
| --- | --- | --- |
| f0–74 | Slow front push from the empty aisle. Hold the caged lamp, its floor stripe, and the folded full-body silhouette together. A small shoulder shift is the first movement. | Ventilation and the steady lamp hum. |
| f75–124 | Low three-quarter insert holds the sill as the claw plants at f98. Show the toes take weight and the wing root begin to open. | One recorded metal tick on contact, then a dry rustle. |
| f125–189 | Cut wide for the full wing spread. Hold the floor stripe in frame as the near wing blocks it around f157. The lamp remains lit behind the wing. Leave enough rim light to see the spread. | A short, heavy wing sweep. The hum continues through the change in light. |
| f190–269 | Let the red eyes settle on the lens. Pull one wing edge back around f225 so the first returning sliver lights the hooked claw. A slow push up from claw height brings the leaning face into view at the glass. Hold the stare through the cut. | A small wing fold, then room tone and hum. |

Keep the 1080 × 1920, 30 fps framing and build the performance in Three.js. Use the existing recorded room tone, claw contact, and wing Foley. Check that the light disappears and returns because of the wing, the claw stays planted, the face and wings clear the pane, and the final lean reads on mute. Use the [five-pass motion review](../../WORKFLOW.md#motion-review-and-five-pass-limit). Export the revised cut as `exports/mothman-solo-wing-reveal-proof.mp4` after approval.

**Review export.** [Mothman solo wing reveal](exports/mothman-solo-wing-reveal-proof.mp4). Verified 270 decoded frames over 9.000 seconds at 1080 × 1920 and 30 fps, with H.264 and stereo AAC. Rebuild with `node episodes/containment-window/render.mjs --mothman-solo`.

**Motion and sound review.** The solo cut has an empty observation aisle. The f98 claw remains planted as the wing blocks the original stripe by f157. By f228 the fold has cleared the beam again. The narrower return highlights the talons before the camera rises to the stare. The numerical check found positive clearance between the head and glass across the entire lean, and the shot review confirmed that both eyes remain in frame. The claw cue peaks 18.4 ms into f98. The [solo Foley mix](assets/mothman-solo-wing-foley.wav) uses the existing lamp, metal, and cloth recordings and measures −25.7 LUFS integrated and −3.0 dBTP.
