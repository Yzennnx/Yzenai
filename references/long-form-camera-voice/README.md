# Camera, pacing, and voice

Production guide for 45–90-second shorts and 3–5-minute episodes of *What Happens Next?* The accompanying [source study](source-study.md) covers the full supplied *Nightmare Roulette* video, with a timestamped breakdown, four short excerpts, and four frame sheets. Use the guide to apply the storytelling techniques with our own lead, environments, plots, compositions, and voice.

## What to study first

| Source range | Technique | Apply it to an original shot |
| --- | --- | --- |
| 0:17.46–0:24.63 | A third-person reaction establishes the lead, a hand-level insert reveals a clue, and the cut back shows the response. [Watch](excerpts/01-prop-point-of-view.mp4) | Show our lead's hand entering their own view of a prop. Return to a face or body pose that shows what the clue changed. |
| 0:24.63–0:37.33 | A familiar signal changes, the lead hears something, and a subjective turn reveals empty space. [Watch](excerpts/02-silence-and-turn.mp4) | Establish a repeating sound with a visible source. Give its interruption a reaction shot. Let the lead look, then hold just long enough for the viewer to search the same frame. |
| 1:34.90–1:47.50 | A rear third-person view measures the gap, then a close view holds when the distance reaches its limit. [Watch](excerpts/03-distance-and-hold.mp4) | Tie scale changes and any readout to real changes in the scene. Ease into the closest framing and leave room before the decisive line. |
| 2:42.63–2:58.39 | A calm overhead setup turns into a reveal as the earlier prop returns through sound. [Watch](excerpts/04-false-safety-and-callback.mp4) | Show apparent relief in calmer framing. Bring back a story-specific clue, then reveal what it means in the new place. |

## Build the scene before choosing the angle

For each scare, write what the lead wants, what they expect will work, what breaks that expectation, and their next decision. In the shot list, fill in what the audience learns before naming an angle. A new camera position earns its place when it shows a new fact, makes a physical action legible, or lets a specific suspense cue build.

Start with a simple overhead map showing the lead, the important objects, the direction of travel, and where each camera sits. Label one or two landmarks that survive the cut. In the reference, road markings, lamps, and the crossing pole orient us from across-road, side, high, and rear views. Our scene can use its own fixed landmarks, such as a handrail, numbered doors, or a cracked tile.

| Camera mode | Use when | Continuity check |
| --- | --- | --- |
| **First-person POV** | The lead notices, reaches for, inspects, or searches for something. Show a hand, sleeve, eyeline, or head turn that makes the ownership of the view clear. | Keep the camera at the expected eye height and on the right side of the landmark. Match the reaching hand, sleeve, grip, and direction with the third-person shot. |
| **Third-person wide or medium** | The viewer needs to see the body, balance, route, other figure, or change in distance. Useful just before and after a subjective insert. | Keep the character's pose, support, and screen direction consistent. If either character crosses the axis, use a visible move or a readable wide to establish the new relationship. |
| **Rear or over-the-shoulder** | The viewer needs to look down the lead's sightline while still seeing the lead and the far subject in the same picture. | Leave enough foreground shoulder or head to establish who is watching. Keep the target readable in depth. |
| **Reaction close-up** | A discovery changes what the lead thinks or does. It can hold through a pause. | Give the audience one readable change in gaze, jaw, grip, or posture. Cut close enough to see it on a phone. |
| **Detail insert** | A prop or physical clue matters right now. Show the connection between cause and result. | Establish its position in a wider shot, match contact frames, then show what changed when returning to the main action. |
| **Overhead or wide reset** | A reversal, move, or location change makes the geometry harder to follow. | Let the viewer locate the lead, destination, and obstacle before the next tight angle. |
| **Memory, possible outcome, or internal cutaway** | An explanation adds hidden information that the present scene cannot show. | Give the cutaway its own clear treatment. Resume the present scene on the same action, posture, and prop state. |

A practical sequence is **place → notice → proof → reaction → new action**. Use only the views that the moment needs. As an example, a wide shows our lead beside a door, their POV finds a mark on the handle, a close-up shows their eyes move toward the next door, and a side view shows them try it. The same environment produces four meaningful images by changing the job of the camera.

## Zooming, looking-around POV, and intensifying motion

Apply these camera and motion-intensification techniques from the [Nightmare Roulette study](source-study.md#zooming-looking-around-pov-and-intensifying-motion) to original scenes using our **Stickman Horror Studio** pipeline ([.agents/skills/stickman-horror-studio/SKILL.md](../../.agents/skills/stickman-horror-studio/SKILL.md) — 2D SVG `<Stickman />` + 2.5D SVG parallax & stylized Three.js `@remotion/three` environments in Remotion):

- **Rule of 3 Depth Planes:** Stage almost every non-close-up shot with **Foreground (dark foliage, doorframe, pillar, or soft vignette)** + **Midground (2D SVG `<Stickman />`)** + **Background (layered 2.5D SVG parallax or low-poly Three.js corridor/bridge/street with fog & glowing lights)** to eliminate flat staging.
- **Viewpoint Variety (3rd-Person → 1st-Person POV → Reaction Close-Up):** Alternate between wide/medium 2.5D establishing shots, first-person Three.js/SVG POV discoveries (looking down a bridge, hallway, or prop), SVG stroke draw-on clue inserts, and tight stickman horror close-ups.

- **Zoom grammar (give every zoom a story job):**
  - *Stepped push-in cuts:* Step from wide → medium → tight ECU across 2–4 cuts as the narrator names escalating details, closing physical distance on each noun.
  - *Slow creeping push-in (`5–15%`):* Keep tension holds alive by creeping slowly toward the lead's eyes or the threat instead of locking on a dead still frame.
  - *Off-center ECU punch-in:* Punch tightly onto one eye, sweat drop, scar, or prop detail off-center so it reads unmistakably on a phone screen.
  - *Relief pull-back → dread pan:* Loosen framing for a brief false-safety exhale, then pan smoothly off-center into empty darkness to reveal the real danger just outside the safe zone.
- **Looking-around POV & subjective camera:**
  - *Horror travel and threat coverage:* Use lead POV for walking and running. Keep a threat sighting in that view to 1–2 seconds. Use a dedicated angle for a deliberate threat reveal and keep the POV flashlight on the route. See the [horror camera and narration rules](../../WORKFLOW.md#horror-camera-and-narration).
  - *Audio cue → eye-dart → whip-pan:* Show a quick sideways eye-dart and sweat drop on a sound cue, cut to a fast horizontal POV pan with subtle handheld tilt, and hold 1.5–2.5 seconds on the empty space so the viewer searches the frame with the lead.
  - *Downward prop POV:* Anchor the lead's cream-cuffed right hand in the lower-right foreground (`pov-pipe-grip`, `pov-flashlight` for lighting the route, `pov-door-lock`, `pov-shield-face`) so the audience immediately reads first-person ownership before returning to a third-person reaction.
  - *Over-the-shoulder (OTS) corridor depth:* Hold the lead's back of head and shoulder in lower-right foreground while the threat closes distance down a lighted axis.
- **Motions that intensify cutout actions:**
  - *Micro-acting inside holds:* Layer sequential cues — eye-dart, sweat drop pop-in, `12°` head tilt, breath rise, metallic glint sweep — so held beats feel cinematic without over-animating.
  - *Foreground parallax wipes:* Pass dark poles, doorframes, or pillars *in front of* the lead faster than the background during walks and sprints to amplify speed.
  - *Rhythmic POV beat cuts:* Compress urgent travel or lockdown sequences into crisp ~1-second tactile POV inserts (`door lock → light switch → brace/shield`) locked to hard foley snaps.
  - *Full-extension arcs on forceful strikes:* Straighten the striking arm cleanly through the impact arc (e.g., 1-handed melee `slash`) before snapping back into guard, paired with a brief impact shake or punch-in.

## Build rich 3D backgrounds

- Start with the route the lead takes and one landmark the viewer can track across camera angles. Give the set a foreground obstruction, a clear plane for the action, and a background that shows where the space continues. Use real geometry for doorframes, counters, stairs, and other shapes the character moves behind or interacts with.
- Give each location a distinct palette and surface treatment. Use subtle texture on walls and floors, readable material differences on key props, and light motivated by visible lamps, signs, windows, or machinery. Use contact shadows where feet or props meet surfaces and keep enough contrast around the shaded SVG characters to read their faces and poses on a phone.
- Plan one detail per location that earns a close-up, such as a rail vibrating or a wet shoe landing on a stripe. Use the wide views to emphasize distance, cover, and paths through the set. Reserve the killer's clearest silhouette or face detail for the reveal that needs it.
- Preview a wide view and a second angle or short camera move from the same set. Check that the landmark stays recognizable, nearer objects move faster across the frame, and characters pass behind foreground geometry at the right depth. Use layered SVG for simpler inserts and close-ups.

## Stage 2D action in a 3D set

**Write the route into the story.** Start with the lead's destination, what blocks the direct route, and which obstacle or prop creates another option. Give the killer a simple move that changes what the lead can see or reach. A bay divider can hide the killer, a rail can funnel the lead toward its end, and a service door can offer an exit the killer watches.

**Map both performances.** Sketch the floor plan with entries, exits, elevations, sightlines, and where the lead and killer stand when the scene turns. Mark the character's direction of travel and the objects they touch. Block with 3D boxes and a few expressive 2D poses. For each urgent move, time the anticipation, contact or weight transfer, and recovery inside the shot. A killer can wait in cover and move abruptly into view while the lead uses a fuller sequence of poses to respond.

**Keep the characters attached to the set.** Place feet, hand targets, and prop pivots in set coordinates. Project those anchors through the same camera used by the environment when compositing the 2D rigs. Scale the character from the camera view at its position. Keep a support foot fixed in the set until it lifts, and keep a grasping hand on the handle as the handle moves. Use contact shadows and the set's foreground geometry or a matching mask to hide the appropriate parts of the silhouette. Pick authored front, three-quarter, side, or rear poses as the view changes. Reframe or cut when the camera move outruns the available pose views.

**Choose angles by what changes on screen.**

| Angle | Use it to show | Check on the cut |
| --- | --- | --- |
| Establishing wide or overhead | The destination, route, and threat's position relative to the lead. | Keep a recognizable landmark and clear travel direction. |
| Side or three-quarter action | Weight transfer, a fast dodge, or a hand working a prop. | Both the approaching pose and the contact should read. |
| Tracking or dolly | A route through the set, or a reveal as a wall, post, or other obstruction clears. | Character scale, planted feet, and overlap should behave as the camera moves. |
| POV or detail | A latch, blocked exit, or threat the lead can now see. | Match the sightline, hand, and prop state in the surrounding shots. |
| Locked frame or reaction | A threat entering the frame, a change in distance, or the lead deciding what to do. | Hold long enough to read the change and move on once it lands. |

**Review before committing.** Cut 6–10 seconds around the hardest scare with simple set geometry, light values, and the actual 2D rigs. Include the setup and response as well as the contact. At phone size and normal speed, watch muted and check where the lead is going, what stops them, when they notice, and what they do next. Scrub the contact from two angles to check planted feet, hands, and foreground overlap. Fix the geography, camera, or pose before adding materials and lighting. Then align the recorded cue and narration to the picture and check again in the rough cut.

**Example from the car wash.** A wide angle establishes the catwalk, guide rail, and service exit. The Stalker takes one step from behind a bay post, blocking the straight approach. A low three-quarter angle shows the Runner plant a foot, lean into the turn, and run around the end of the rail. A close-up shows the service handle turn before the wide shows the Runner cross the threshold. Build each move from straight-limb swings. Use the set and camera to make the change of direction read.

## Pace the story

For a **45–90-second short**, keep the same camera logic in a compact sequence. Let the first image establish the premise, show the event early, and use the clearest consequences to reach the payoff. In a roughly one-minute cut, spend the first few seconds on the hook and visible event, the middle on cause and effect, and the last few seconds on the callback or answer. Give a discovery one first-person view and its impact a third-person reaction when both help the story. Use a close insert when it advances the same action. Leave a brief hold for the strongest image or cue.

For a **3–5-minute episode**, plan roughly **6–8 story beats** as a starting point. Give each beat a visible change that creates the next question, decision, or consequence. Place the premise on screen early. Then progress from noticing the anomaly to testing it, paying a cost, choosing an action, and discovering what the outcome means. A repeated setup earns its next cut when the prop, position, condition, or interpretation changes.

- Use **2–5 seconds** as an initial timing range for many action shots. Let a short insert land quickly when it answers a specific question. Let an important reaction or empty sightline hold when the viewer has something to search for or a sound to wait for.
- Plan several camera setups for each major location. A long story can reuse a small set of locations, with wide, side, rear, and close compositions plus a handful of independent prop layers. Build separate spaces when the story moves or needs a clear visual change.
- Give the first half a reversal. It should change what the lead is trying to do, so the next stretch has a new purpose. Give the last section a decision and consequence, then a payoff that answers or changes the meaning of the opening.
- Introduce clocks, distances, counts, or state labels at the point they help the viewer judge change. Link them to shot events and caption emphasis. Reserve a short pause after a reveal or decisive line so the image can register.
- In the rough cut, flag shots where the camera changes but the viewer learns the same thing again. Trim the repetition, choose a better reaction, or replace it with a new action. Keep longer holds that carry a clear question and a readable change.

### A four-minute planning example

This is an original example showing how to distribute beats. The premise is a fictional apartment where each exit returns the lead to the same landing.

| Time | Visible progression | Suggested viewpoint changes |
| --- | --- | --- |
| 0:00–0:12 | The lead opens the apartment door and steps onto the landing. A second door opens back on the same welcome mat. | Third-person setup → first-person reveal → quick reaction. |
| 0:12–0:40 | The lead tests where they are. They crease a paper marker and leave it under the mat. | Hand-level detail → side view of placing it → overhead reset. |
| 0:40–1:15 | A different exit leads to the same mat. The marker now has a second crease. | First-person search → matching close-up of the marker → third-person reaction. |
| 1:15–1:55 | After several attempts, the sequence reverses. The lead hears a door close behind them before they touch the handle. | Third-person wide for where the lead is standing → sound-led turn → hold on the suspect door. |
| 1:55–2:40 | The lead changes the test and wedges the door open. The visible landing empties while the lead stays at the threshold. | Foot-and-door contact → wider geography → face reaction. |
| 2:40–3:25 | The lead follows the one exit that changes the view and appears to reach a normal staircase. | Wide body action → point-of-view reveal → wider check that the route is different. |
| 3:25–4:00 | At the bottom, the original mat is waiting. The marker has been creased again. | Calm third-person descent → matching marker close-up → final silent reaction. |

The mat, door handles, stairs, and paper marker can be built as independent layers. Important motion previews would cover the first return, the marker placement, the sound-led turn, the door contact, and the final discovery. Each beat supplies the next question for the narration.

## Direct the voice and sound together

Use the approved series narrator and the local Qwen3-TTS VoiceDesign workflow. For a short, time the hook, a change in pace after the event, and the last line. For a four-minute first draft, start around **450–550 words** and adjust once the narration and pauses are timed. Use second person for immersive actions when it fits the premise. Build the read around a few changes in purpose.

| Delivery cue | What to write in the plan | What to hear or see in the edit |
| --- | --- | --- |
| **Opening** | Short direct hook, stressed premise word, first visible action. | The viewer knows where to look before the line ends. |
| **Observation** | Plain language and one concrete detail at a time. | The named object comes into frame on or near its spoken cue. |
| **Suspense** | Shorter phrases, an exact pause where a cue leads, then the next line. | Space for a sound, movement, or reaction while the narration rests. |
| **Explanation** | One clear cause or rule explained across one or two sentences. | A diagram, insert, or change in the scene makes the cause readable. |
| **Decision** | Less connective wording, stronger action verbs, and a conscious pace change. | Separate short shots show the choice and consequence. |
| **Ending** | A brief release, the sound or image that returns, and a pause after the last line. | The cue gets noticed before the source is revealed. The final image has a moment to land. |

Keep tone, stress, and hold notes beside the script. For example, write *“The handle moves by itself.”* Mark **moves** for stress, then leave about half a second of picture and room tone before the cut. Generate the complete sentence as speech and place the pause on the edit timeline. Audition two opening reads and keep the approved take. For later chapters, render complete sentences or thought groups, record the chosen file and gap, and align captions to the final spoken timing.

Write a simple sound cue list with the on-screen trigger, frame, and intended role. Bring a recurring sound in clearly the first time. Later, start it before the reveal to motivate a turn, or carry it briefly across the cut to connect two views. Duck ambience enough for speech and use headroom for important effects. Review the mix alongside the picture, especially the speech pauses and the last cue.

## Production and review

1. **Outline, map, and storyboard.** Identify the first event, each new question, and the payoff. Use an overhead map and annotate the first-person camera, third-person reset, eye direction, and visible anchors at each switch.
2. **Test the hardest scare.** Review the 6–10 second blocking cut before polishing the set or committing final narration timing. Use shorter key-pose or motion tests to isolate a contact or viewpoint handoff when needed.
3. **Time the voice.** For a short, verify the timed shot list and the 15–20 second opening preview with narration, captions, and sound. For a long episode, build a full-length rough cut with key poses, simple movement, and scratch or selected narration. Watch from the opening through the payoff and time the chapters before rendering detailed animation.
4. **Build with the existing local tools.** Pose the shared SVG lead in Remotion and use original environments and props. Break complex motion into short ranges for review. Feed the mixed local audio and timed captions into the episode composition. Use FFmpeg to check audibility, levels, and technical delivery. Review the [La Llorona study](la-llorona-study.md) for the face palette, proof inserts, and sound-led holds.
5. **Check the final format.** Use the reference aspect ratio of 9:16 by default and record the intended aspect ratio in the plan. On mute at phone size, check that viewers can identify where the lead is, whose eyes they are looking through, which prop matters, and what changed. With sound, check that lines, effects, pauses, and captions line up. Review the whole cut again after a timing change at a chapter boundary or payoff.

The workflow and episode template link this guide so future episodes can follow the same process. The source excerpts and overviews are local study assets. Use original shots and characters in exported episodes.
