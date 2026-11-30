# Horror scene and audio production plan

Pilot this workflow on the 1:25 *It Learned Your Walk* rewrite. Use the [La Llorona study](la-llorona-study.md) for story progression, delivery, and suspense timing. Build the episode with original scenes, performances, and recordings, plus licensed music or foley where needed.

## What the first episode exposed

The synthesized narrator was intelligible after the mix revision, but the performance stayed at much the same pace and intensity as the Runner’s situation changed. The generated knocks and steps were placed accurately, but they sounded similar across materials and distances. The hallway tone established a mood. It had too little movement to build anticipation, mark relief, or make the return of the sound feel like a reversal.

The first cut had many shots, but the Runner spent most of the episode waiting in one hallway. In the reference, each location changes what the lead can do. The river blocks a route, the carving supplies a warning, the bridge exposes the threat’s progress, and the village takes away a place to hide. Give our locations that same kind of story purpose.

In the reference, the narrator moves between observation, listening, and urgent action. Location sound gives the viewer something to listen to between lines. A few physical sounds have enough space to redirect the character and the camera. Build those functions into the script and mix before animating a full episode.

## 1. Write scenes before writing shots

Start with the [scenario section of the episode template](../../templates/episode-plan.md#scenario-before-shot-planning). Trace the clue from the first time the audience sees or hears it to the decision it enables. Give each scene a consequence the lead carries forward. If a failed attempt supplies no information, cost, or new choice, combine it with another beat or give it a consequence.

For each scene, finish this sentence. **“The Runner wants ___, so they ___, but ___ happens. Now they have to ___.”** Use an action the audience can see, such as testing a latch, shoving a cart, or holding a door shut. End the scene with a consequence that changes the next objective, route, or tactic.

1. Give the lead an immediate destination and show where it is. Introduce the threat’s pattern through something the lead does, then let the lead test it or use it.
2. Give each location an obstacle or opportunity that belongs there. Mark the entry, exit, key prop, practical light, and one acoustic landmark. Reuse a set when the route or the meaning of a familiar object changes.
3. Pick a visible clue and write its before-and-after state. Give the audience time to see the baseline. Let the lead react with a decision. Bring back a clue, prop, or sound at the ending so the payoff draws on something the audience already knows.
4. Break the scene into roughly 2–4 second shots. Choose the framing for the information it supplies. A wide establishes the route, a close-up proves contact or change, a reaction shows the decision, and the next angle follows through. Allow a longer hold when viewers have a specific sound to count or visible change to look for.
5. For each shot, write the exact action, contact or cue time, what the audience should learn, and what makes the next cut necessary. Mark intentional spaces for narration, ambience, foley, and score.

### Scene outline for the 1:25 pilot

| Time | Location and objective | Action, evidence, and next decision |
| --- | --- | --- |
| 0:00–0:05 | Roulette | The Mimic lands. Cut into the Runner already trying to get out. |
| 0:05–0:21 | Blue maintenance corridor. Get to the stairs. | Knock twice. Three knocks answer and the latch turns before contact. The Runner takes the service passage. |
| 0:21–0:40 | Bright laundry room. Clear a route across the wet floor. | Shove a cart out of the way. Two matching steps and one extra answer the Runner. A fresh print appears beyond the last planted shoe. The Runner takes the cart into the loading bay to draw the sound away. |
| 0:40–1:02 | Deep loading bay. Reach the pedestrian exit. | Release the brake and send the cart over two seams. The third clack comes from the strip curtain. When it parts, the Runner takes the open route. |
| 1:02–1:25 | Amber service yard. Get the exit shut and regain safety. | Hold the door until the catch seats. After a short release, the same two wheel clacks sound behind the Runner outside. The third sound is the latch opening. Turn back toward the door for the ending. |

### Example shot breakdown for the cart trick

| Time | Framing and action | What the audience learns | Sound and narration |
| --- | --- | --- | --- |
| 0:40–0:44 | Wide holds the cart, curtain, and exit in one frame. The Runner looks from one to the other. | There is a route past the curtain if the sound moves away. | A copied step carries over from the laundry room. |
| 0:44–0:48 | Cuff and brake insert, then the Runner leans their weight into the push. | The Runner starts the sound deliberately. | The brake clicks. Leave space for the wheels. |
| 0:48–0:52 | Track low as the cart hits two seams. Keep the curtain visible beyond it. | The audience can see and count both impacts. | Drop the score before the two wheel clacks. |
| 0:52–0:55 | Hold on the curtain. Its bottom edge goes from still to parted. | The extra clack came from the curtain. The trick appears to work. | Third clack from that direction, followed by vinyl rustle. |
| 0:55–0:59 | Wide reset. The Runner crosses the foreground while the curtain is still moving. | Their choice buys a short window to escape. | Brief fabric and shoe sounds. |
| 0:59–1:02 | The Runner slips through the pedestrian exit. Cut to the yard with their hand still on the door. | The next space is outside, and the door is still within reach. | Shift from bay resonance to exterior air across the cut. |

Block the scene with 2D key poses and simple 3D geometry. Use the [staging guide](README.md#stage-2d-action-in-a-3d-set) to find where the layout changes the lead's choices, where the killer can see them, and where each foot or hand makes contact. Watch it muted first. Check that the destination, choice, contact, and consequence are visible. Then time the recorded cue and directed read against those frames. Use the set layout to place off-screen sound and changes in room tone when a door closes or the lead crosses into a different space. If the same information repeats across cuts, combine the shots or use the space for a new action.

## 2. Direct and audition the narrator

Write spoken lines in short thoughts. Mark the intention, stress word, start and latest finish, and the space that belongs to sound. Keep direction beside the line in the plan. Give the local synthesizer the spoken words only.

| Beat | Delivery | What gets the space |
| --- | --- | --- |
| Discovery | Observational, as if noticing something ordinary. “You knock twice.” | Leave room to hear and count the reply. |
| Recognition | Slow down and let the count land. “Three came back.” | Hold before the Runner decides to move. |
| Decision | Give the action one clear thought. “You release the brake.” | Open a gap for the click, then hand the sequence to the wheels and curtain. |
| False safety | Let the voice release. “The door catches. You stop pulling.” | Trust the latch and the yard bed. When the pattern returns outside, give it the final line. |

Prepare three samples from the same script and picture windows. Include the first discovery, the decision to move, and the apparent relief.

1. Use the current local Chatterbox Nano voice as the baseline. Then audition a directed edit with shorter thought groups, deliberately placed pauses, and two takes of pivotal lines. Compare the reads at the same playback level.
2. If the studio narrator can record a fresh reference, make a clean, naturally paced take in a quiet room. Use a voice the studio has permission to record and reuse. Compare the current half-semitone lift with unshifted output after the performance works.
3. If a studio reader is available, record a short directed human take as a second option. Choose one consistent narrator for the episode. Use the local Chatterbox route when a human take is unavailable.

Use the existing `script.json` `at` fields for picture-locked entries. Assemble selected takes before aligning captions. If repeated auditions become slow, extend the local voice tool to regenerate selected lines while keeping their absolute timestamps. Add that change when rehearsing the pilot exposes the need.

## 3. Capture or source real foley

Record what the camera shows. A phone recorder and practical objects are enough for a first pass. Keep the original recording, record several clean variations, and capture 20–30 seconds of room tone in the same setup. Start close enough to hear the texture, then take a second recording across the room or through the door for perspective. Check each take for clipping, mic handling, and accidental speech or music.

| Sound | Practical recording |
| --- | --- |
| Door and latch | Knuckles on wood from each side, a slow latch turn, a hard pull, and the catch seating. Record the handle separately from the door thud. |
| Footsteps | The same shoes on concrete and tile, with a heel plant, slow weight shift, shuffle, and quicker retreat. Record a separate close take for the extra step. |
| Cart | Brake release, wheel roll, and two distinct wheel strikes over actual seams or a safe equivalent. |
| Strip curtain | A vinyl sheet or shower curtain splitting, brushing clothing, and settling. Capture a soft and a sharp pass. |
| Location sound | Record appliance rumble, indoor ventilation, a larger room’s air tone, and an outdoor yard as separate beds. |

Fill gaps with individual recordings from [Freesound](https://freesound.org/help/faq/). Search by material and action, such as “metal latch close field recording” or “rubber caster concrete joint.” Prefer CC0 recordings. Use CC BY when the required credit can go in the published description. Skip noncommercial files for an episode that may be monetized. Save the exact asset URL, creator, license, credit, and any edits. Audition each recording in the scene before selecting it. [CC0 deed](https://creativecommons.org/publicdomain/zero/1.0/) · [CC BY 4.0 deed](https://creativecommons.org/licenses/by/4.0/)

Record the normal and threatening versions of the recurring cue as part of the same session where possible. Preserve enough of the transient to recognize the pattern. Change the distance, reflections, or material as the threat changes position. Keep generated sound design for abstract transitions and create major physical contacts from recordings.

## 4. Score the turn in each scene

Keep room tone, foley, and score as separate inputs. A bed tells us where we are. The score tells us the situation has changed. The scare cue gives a story event a precise sound.

| Picture window | Room and foley | Score direction |
| --- | --- | --- |
| 0:05–0:21 · Corridor | Ventilation and close knocks. The third reply has a different door-side perspective. | Sparse low texture. Pull it down before the extra knock so the audience can count. |
| 0:21–0:40 · Laundry | Appliance resonance, wet tile steps, and the fresh print. | Introduce a slow pulse as the Runner realizes the threat is in the room. Leave the footprint cue clear. |
| 0:40–1:02 · Loading bay | Cart brake, two wheel strikes, then the reply and the strip curtain. | Build during the push, then drop to room tone for the clack pattern. Let the escape carry the release. |
| 1:02–1:25 · Yard | Open air and a clean door catch. The cart pattern returns in the new acoustic space. | Let the relief breathe. Bring back one recognizable texture after the returning cue, then cut with the picture. |

Try two score treatments against the same cart excerpt. First, edit an original bed from recorded fan resonance and a stretched metal ring, with a quiet midrange texture that survives a phone speaker. Second, audition a licensed dark ambient cue as a time-saving alternative. For example, [Incompetech’s free Creative Commons option](https://music.kevin.macleod.incompetech.com/music/royalty-free/licenses/) requires credit. Check the selected track and use its generated credit. Choose the treatment that leaves the wheel strikes easiest to count.

## 5. Integrate in the existing pipeline

1. **Write the scene progression and spot the sound together.** Draft the objective, action, consequence, and next decision first. Add voice intention, an audible landmark for each location, off-screen cue direction, and score entry or exit when breaking the scene into shots. Keep the cart pattern on the timeline in both locations so its rhythm can be checked.
2. **Collect assets and choose takes.** Keep the selected audio in `episodes/<slug>/assets/` and record each downloaded asset in the episode plan or an accompanying credits file. Add reusable sounds to the shared SFX manifest only when they are useful beyond this episode.
3. **Make a 15–20 second sound proof before animating the whole episode.** Use rough picture from the cart push through the door catch. Compare directed reads and both score options at matched playback level. Keep the actual wheel strikes, room change, and latch in the proof. The Runner’s choice and the cart rhythm should make sense with captions hidden.
4. **Build the episode mix.** Use the local voice and FFmpeg mixer. Keep voice centered and forward, automate score level at the important cues, and check the foley in mono and on phone speakers. Cue volumes and timing can live in `script.json`. For a score that needs fades across several cuts, edit a picture-length WAV locally and feed it to the existing mixer as its own input. Keep the clean stems or source files so the mix can be revised.
5. **Check the encoded preview and log what worked.** Listen to one spoken beat, one evidence cue, and the ending at ordinary phone volume with captions hidden. Confirm the voice is intelligible, the knock or clack count is clear, the bed changes when the space changes, and the score yields before the reveal. Check the peak and loudness after encoding. Record the selected voice take, reason for the score choice, and any cue the review changed. Carry the proven choices into the next episode.
