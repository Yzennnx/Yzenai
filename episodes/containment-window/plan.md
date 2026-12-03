# Containment Window — Teke Teke roulette proof

**Status:** Revision 9, the haunted 3D face, is rendered for style review. Revision 8 is the comparison.
**Plan approval:** The user approved the revision 8 timing and revision 9 facial redesign in chat on 2026-12-02. Production design approval remains pending.
**Format:** 9 seconds, vertical 1080 × 1920 at 30 fps. Review exports use 540 × 960 with stereo guide audio.
**Scope:** Ten threats and one Empty slot. This is a reusable intro proof. Teke Teke is the only threat with a complete breach animation.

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

The first command renders [revision 9](exports/teke-teke-haunted-face-proof.mp4). The comparison command reproduces [revision 8](exports/teke-teke-two-pass-proof.mp4). The effects-off command writes to ignored `work/`. The launcher supports `BROWSER_BIN`, `FFMPEG_BIN`, and `PYTHON_BIN` for local binaries. The verified review exports used the existing Playwright Chrome Headless Shell.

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

**Review export:** [Black Shuck containment proof](exports/black-shuck-containment-proof.mp4). FFprobe verified 180 decoded video frames, 6.000 seconds, 540 × 960 at 30 fps, H.264 and AAC stereo. The audio uses original synthesized guide sounds. Peak measured −9.0 dBFS. Playback with sound remains pending.

| Motion pass | Range | Check and result |
| --- | --- | --- |
| 1 | f0–179 | Inspected the wide entrance, paw transition, shoulder transfer, and fog reveal. Coat clumps stood too far out under the close light and the broad nose distracted from the eye. |
| 2 | f0–179 | Laid the clumps flatter and refined the muzzle. Verified the f47 forepaw anchor stays fixed through f179 and inspected the revised cuts, fog buildup, and clear eye. |

**Reproduction:** `node episodes/containment-window/render.mjs --black-shuck`. The verified run used the existing Playwright Chrome Headless Shell via `BROWSER_BIN`. [Shared Black Shuck pack](../../assets/stickman/characters/black-shuck/README.md) contains the reusable rig, materials, and contact and design stills.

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

**Review export:** [Black Shuck roulette](exports/black-shuck-roulette-proof.mp4). Verified 315 decoded frames, 10.500 seconds, 540 × 960 at 30 fps, H.264 with AAC stereo. Guide mix peak was −7.3 dBFS. Playback with sound remains pending.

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

**Review exports:** [Baseline take](exports/black-shuck-voice-baseline.mp4) and [directed take](exports/black-shuck-voice-directed.mp4). The video stream matches the existing proof in both exports. Both contain 315 frames and 10.5 seconds of stereo AAC. The baseline measured −20.6 LUFS and −2.5 dBTP. The directed take measured −20.9 LUFS and −3.3 dBTP. The final mixes transcribed both scripted lines in their intended windows. Automated checks verified the narration stems are silent throughout the fake stop and rollback, and from 0:06.0 onward. The audition is ready for a listening review.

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

**Review export:** [Recorded foley and stronger voice](exports/black-shuck-roulette-recorded-audio.mp4). The video stream matches the original 315-frame proof. The 10.5-second stereo AAC mix measured −17.2 LUFS integrated and −3.9 dBTP. Both lines transcribed in their intended windows, and measured foley onsets matched the lock, paw plant, scrape, and fog cues. The synthetic narration was generated locally using the existing Chatterbox reference. The question and name use different takes, pacing, pitch offsets (+0.7 and −0.45 semitones), and the same light compression.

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

**Review export:** [Sparse foley and reactive narration](exports/black-shuck-roulette-sparse-audio.mp4). The video stream matches the original 315-frame proof. The 10.5-second stereo AAC export measured −18.1 LUFS integrated and −4.2 dBTP. Measured foley onsets were 4.107 seconds for the lock, 6.070 seconds for the forepaw, and 8.550 seconds for the breath. The foley stem is silent during the fake-stop hold and between the paw decay and the exhale. A continuous ventilation bed runs under those holds. Both lines transcribed in their intended windows. The mix is ready for listening review.

This pass uses the previously credited CC0 ratchet, latch, pavement paw, dog breath, and ventilation recordings. A continuous ratchet stroke was crossfaded into a loop, slowed through the forward reel, and reused briefly for the rollback. The paw is one softened recorded contact. The shoulder transfer and role title play over the room bed. A fresh local Chatterbox Nano voice audition used seed 103 for the opening and seed 71 for the reaction. Working stems are in `work/sparse-audio/`.

### Black Shuck alternate narrator audition

The user requested a more natural voice on the same roulette. Keep the approved 10.5-second picture, sparse foley, two lines, and gaps through the fake stop and after the reveal. Audition a different local voice with its natural pitch, a conversational opening, and a short reaction before the name. Match the previous audition’s overall level for comparison.

**Review export:** [Kokoro voice audition](exports/black-shuck-roulette-kokoro-voice.mp4). This pass uses Kokoro v1.0 `am_puck` with its native pitch and a short editorial pause after “Oh.” The picture stream matches the original 315 frames, and the sparse foley and room stems sum into the new mix at their original gain and timing. Both lines transcribed in their intended windows. The stereo AAC export measured −19.4 LUFS integrated and −3.0 dBTP, 1.3 LU below the preceding audition. [Kokoro ONNX model release](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.1)

A second [alternate Chatterbox voice audition](exports/black-shuck-roulette-chatterbox-alternate.mp4) uses the local checkpoint’s built-in voice at native pitch. It uses the same picture and stems and measured −19.6 LUFS integrated and −3.3 dBTP.

### Black Shuck human narration audition

The user requested a real human voice over the current roulette. Keep the 10.5-second picture and approved sparse foley. Use the [recording reference](exports/black-shuck-roulette-recording-reference.mp4) for timing. The reference contains the reel, room tone, lock, paw, and breath. The human mix is pending a recording from the user or a reader who agrees to its use.

| Picture time | Read |
| --- | --- |
| Around 0:00.5 | “Come on… give me an empty one.” Say it like you’re hoping the reel will listen. |
| Just after the real latch at 0:04.1 | “Oh. Black Shuck.” React first, then say the name. Finish before the paw lands at 0:06.07. |

Record a voice-only take against the reference in headphones. Keep both lines in one take so the reaction follows the same thought.

### Black Shuck original deep narrator revision

The user asked to return to the earlier deep narrator and improve that read. Use the original Chatterbox Nano studio voice reference from the sparse foley cut. Keep the two lines, 10.5-second picture, and approved effects. Audition connected takes at the voice’s native pitch. Open conversationally around 0:00.5, pause through the false stop and rollback, then read “Oh. Black Shuck.” after the true latch and finish before the paw plant. Keep the name forward in the mix and let the hound’s actions finish the cut.

**Review export:** [Original deep narrator revision](exports/black-shuck-roulette-deep-voice.mp4). The revision pairs a new opening take (seed 48) with the earlier clear reveal take (seed 71), both at native pitch. The lines occupy 0.53–2.62 and 4.45–5.85 seconds. The final export matches the original 315-frame picture and uses the existing room and foley stems. The stereo mix measured −18.2 LUFS and −2.1 dBTP. Working stems are in `work/deep-voice/`.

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

**Review export:** [Black Shuck roulette with Runner reveal](exports/black-shuck-roulette-runner-reveal.mp4). The MC uses the local Kokoro `am_puck` voice for this audition. The narrator uses the existing deep Chatterbox voice. Carry recorded room tone under the ending and use the existing sparse foley through the hound close-up. Transcription verified both MC lines and the narrator line in the export. FFprobe verified 345 frames, 11.5 seconds, 540 × 960 at 30 fps, H.264 and stereo AAC. The mix measured −18.6 LUFS and −3.3 dBTP.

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

**Review export:** [Longer Runner reveal with Japanese MC](exports/black-shuck-roulette-runner-reveal-japanese.mp4). The audition uses the local Kokoro `jm_kumo` Japanese voice with authored phonemes and two burned-in English translations. The deep English narrator reuses the role line at 0:13.06–0:13.83. The reel, lock, paw, and breath use the sparse foley mix. The export contains 435 frames at 30 fps, 540 × 960, 14.5 seconds, H.264 and stereo AAC, with −20.5 LUFS integrated and −3.5 dBTP. Japanese performance and pronunciation await listening review.

**Motion review:** Inspected the wide hold, foot plants, increasing hand and body tremor, waist-up push, and final face framing. The light dips reach their minima at f362 and f397. The reveal occupies f315–434. The new picture source is `BlackShuckRunnerRevealLong` in `tools/remotion/containment/index.jsx`. Working picture, captions, and stems are in `work/runner-reveal-long/`.

### English MC dialogue with Japanese voice timbre

The user clarified that the MC speaks English. Keep the approved four-second reveal, sparse foley, and English role narration. Test the existing local Japanese `jm_kumo` voice preset with English phonemization and the original two English lines. Keep the speech natural in pace, with a private first thought and a brief reaction before the hound's name. Use English dialogue captions in the same windows as the speech.

**Review export:** [English MC with Japanese voice timbre](exports/black-shuck-roulette-runner-reveal-english-mc.mp4). Kokoro `jm_kumo` speaks English at native pitch. The opening uses the ellipsis take and the reaction uses the sentence break take. The MC lines occupy 0:00.51–0:02.17 and 0:04.43–0:05.38. The original video stream, including captions, is identical to the Japanese-language cut. The room, foley and deep narrator were carried over from the earlier mix. Verified 435 frames, 14.5 seconds, stereo AAC, all three English lines, −19.6 LUFS, and −3.5 dBTP.

### Qwen3-TTS VoiceDesign MC audition

The user approved testing Qwen3-TTS VoiceDesign on the existing 14.5-second roulette. Replace the two English MC lines and retain the picture, captions, sparse foley, and deep narrator. Use one original youthful Japanese male voice speaking clearly in English. Direct the opening as a quiet wish that gathers pace on “empty one.” After the latch, let “Oh” escape as an involuntary reaction, then settle into a clear “Black Shuck.” Keep both lines within their existing picture windows. [Qwen3-TTS VoiceDesign documentation](https://github.com/QwenLM/Qwen3-TTS)

**Review export:** [Qwen3-TTS VoiceDesign MC audition](exports/black-shuck-roulette-runner-reveal-qwen-mc.mp4). The local CPU run used the 1.7B Q4_K_M VoiceDesign GGUF via `qwen-tts` at `f1a1a05`. Both lines came from one take (seed 41). The edit places them at 0:00.50–0:02.16 and 0:04.40–0:05.67, shortening the pause between “Oh” and the name while keeping both lines at their generated speed. The second caption holds through 0:05.73. The deep narrator, foley, and four-second Runner reveal are carried over from the previous cut. Verified 435 frames, 14.5 seconds, stereo AAC, both blink timings, and three spoken lines. The level-matched export measured −19.9 LUFS and −3.5 dBTP. Working files and written voice direction are in `work/qwen-audition/`.

### Qwen MC fear and deep narrator revision

The user approved keeping Qwen for the MC, increasing his fear slightly, improving the deep narrator, and making Qwen the studio's default generator. Use the approved 14.5-second picture and sparse foley. The opening MC line is a quietly anxious wish. His breath catches on “Oh” at the real lock, and he names Black Shuck under his breath. The distinct deep English narrator reads “You’re the Runner” with deliberate stress on “Runner” during the second light dip, then gives the face time to hold. Audition an original deep Qwen voice with the established narrator direction. Verify the default voice command with both roles and the existing caption and audio outputs.

**Review export:** [Two Qwen voices](exports/black-shuck-roulette-qwen-two-voices.mp4). The MC and deep narrator are generated by the default episode command from [script.json](script.json). The deep narrator is a new VoiceDesign performance. The same 435-frame picture, English on-screen captions, and sparse recording bed carry through from the prior cut. The new stereo export is 14.5 seconds, measured −17.9 LUFS and −3.4 dBTP, and all three lines transcribed in their intended windows. The MC take adds a small “uh” before “oh” at the lock.

**Reproduction:** Run `python tools/generate-voice.py containment-window`, then `python tools/mix-audio.py containment-window`. The current episode script uses `assets/roulette-bed.flac` for the existing sparse foley and room tone. The review MP4 combines `assets/master-audio.wav` with the previous Qwen MC proof’s picture stream. Local setup is documented in [WORKFLOW.md](../../WORKFLOW.md#local-qwen-voice-setup).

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
