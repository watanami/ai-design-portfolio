# Final project plan — Hallucination Hysteria
Date: November 26, 2026. Phase 1 review checkpoint. No game code changed.
Owner: Micah Watanabe. Branch: final-project. Publication waits for a message beginning “Publish”.

## Direction and scope
One night in three parts: making the last change, finding the way home, and returning to the work after sleep. The Walker tries to stay conscious of the surroundings and remember things that should be familiar. Exhaustion is established; no medical cause or supernatural explanation is confirmed. Music and visible arrows remain reliable. Every arrow is real.

Six stages: Prologue / studio 11:58 p.m. → Chapters 1–3 / street, bus stop, room 2:47 a.m. → Chapter 4 / dream 4:12 a.m. → Chapter 5 / studio 4:30 p.m. Two new mechanics are visual combo-clock feedback and ordinarily scored unison notes. No extra mechanics, characters, branching quests or new portfolio design.

The original three Normal/Hard charts, timing windows and score rules will be frozen as baseline fixtures before refactoring. Original chapter narrative remains in screens.md, except the proposed Clear-to-dream bridge below. No original MP3 is replaced.

## Baseline and current issues
Read brief.md, screens.md, art-prompts.md and test-log.md. Latest main was cloned into final-checkout because both older local repositories had Git object/index read timeouts. All 19 baseline checks pass. Current game opens from the repository-root server on port 8010.
The historic brief and test-log contain superseded claims (no instructions, older penalties, unpublished status); the running implementation and latest user direction take precedence.
Screenshot export attempt failed with EPERM. Four new baseline captures remain pending: title, gameplay, results card, process section. Do not relabel existing November 17 pictures as newly captured evidence.
Known requested issues: extra-press hints overwrite scored banner; hold completion lacks a distinct cue; pause and Start may fall below laptop fold. These remain Phase 2–3 changes, not fixes claimed in this checkpoint.

## Stage design and chart targets
Counts below are player note-head targets for roughly 64 seconds, provisional until music selection and downbeat verification. Holds count once, not once per sustain tick. Easy removes off-beat heads, retains a balanced subset on whole chart beats and shortens holds to at most one beat. Easy uses the same ±70 ms Perfect / ±150 ms Good windows, +3/+2 hit rewards and +2 completed hold; proposed miss penalty −3 in street and −2 elsewhere. Normal/Hard original penalties remain −6 street and −4 bus stop/room.

| Stage | Easy | Normal | Hard | Holds and breathing room |
|---|---|---|---|---|
| New prologue | 30–40 | 60–75 | 80–95 | Normal 2–4 one-beat holds after first phrase; Hard 4–6; Easy 0–2. First 8 beats sparse; 2-beat gaps between 8-beat phrases. No simultaneous demands. |
| Original chapters | Approximately half each original chart, whole beats only | Exact existing chart | Exact existing chart | Easy fewer/shorter holds; original modes untouched |
| New dream | 45–55 | 90–110 | 120–140 | Normal 4–6 holds, up to 2 beats; Hard 6–8. A 2-beat rest at each scene transition. Easy 2–3 short holds. |
| New daylight studio | 50–60 | 100–120 | 135–155 | Normal 4–6 holds, Hard 6–8; Easy 2–3 short holds. Teach unison using single taps before any hold. 2-beat breath every 16 beats. |

New Normal/Hard stages use −4 misses. Hard adds modest eighth-note connections, never changes the timing window, and never requires impossible same-lane holds. Avoid triplets and sixteenth-note bursts in this one-week scope.

### Prologue cues
Opponent: Cursor. Barely perceptible hallucination baseline 0.03; subtle monitor glare, beat blink, small blink drift confined to scenery, wall-clock stutter in final phrase. Notes never drift. No new mechanic. Instructions after three story pages, then four-second player-side countdown. Reuse gentle hit/miss language. All first encounters, including direct “Start from”, receive preparation.

### Dream cues
Opponent: Echo, with subtitle identifying the current remembered caller. Studio → street → shelter → room cycles on 16 chart-beat boundaries; 2-beat crossfade, never random per-frame switching. Pastel lavender/peach/mint, soft bloom, sparse drifting particles and low-amplitude slow ripples distinguish sleep from the dark sharp night effects. Preload all four images; cache scenery and cap particles.
Scene clock = 2:47 a.m. plus current successful-note combo in minutes. One hit increments once; holds do not add extra clock minutes at completion. Miss resets combo/clock and produces a brief shake. Extra early/late presses do neither. Clock has no scoring role; HUD still identifies dream time as 4:12 a.m. Label scene clock “Dream time” so its separate meaning is clear.
Dawn tint increases gently with combo, capped around 60; never covers arrows. Reduced motion disables shake, ripples and particle travel and uses discreet scene changes with static pastel treatment. The clock number still updates.

### Daylight cues
Same studio composition, warm natural light; weakest hallucination baseline 0.01. Opponent: Critique, doubts rather than a new literal person. Unison begins with 2 isolated notes after opening phrases, rises to roughly 25%, then 50%, then 100% in last two phrases. Caller and player note heads arrive together on these marked phrases. Shared glow and a soft harmony on successful player input; no new scoring event or doubled rewards. A missed unison is one miss. On Easy, retained notes preserve their unison identity. No shift of the player target time. Reduced motion uses a static paired accent.
Keep a few ordinary screen-glare cues; no night-strength distortion.

## Exact proposed text
Three short pages before each chapter; Continue and Skip story remain. Dialogue waits for explicit action. Replace {name} with the chosen name, default Walker. Narrative text stays outside active gameplay.

### Title
Heading: “One more change.”
Text: “11:58 p.m. A project you cannot put down. Keep the beat through the night.”
Optional name label unchanged. Difficulty: Easy / Normal / Hard (Normal selected).

### Before prologue
1. **Almost finished.** “11:58 p.m. You have been working on this project for days. One last change, then you can go home.”
2. **The cursor waits.** “It blinks beside the work. You try to remember what you meant to change. The beat in your headphones helps you keep your place.”
3. **Make the last change.** “The screen swims for a moment. Follow the arrows and stay with the rhythm. Then save, close the project, and leave.”

### After prologue, before Chapter 1
These three transition pages precede the existing three street pages; Skip story skips the transition and chapter narrative but preserves instructions if needed.
1. **Did you save?** “Your hand leaves the keyboard. You remember making the change. You cannot remember saving it.”
2. **A missing stretch of night.** “The studio is gone. You are outside with your headphones on. How long have you been walking?”
3. **2:47 a.m.** “The walk home should take ten minutes. First, notice where you are.”
For pacing, propose showing these three transition pages IN PLACE OF the original three street pages when arriving from the prologue, while direct Chapter 1 selection retains screens.md. This avoids six consecutive cards; Micah to approve.

### Original Chapters 1, 2 and 3
Exact three-page texts in screens.md retained for direct entry. Chapter 2 begins “Did you pass this stop already?”; Chapter 3 begins “How did you get here?”. The full source text is included at the end of this document for review.

### Home Clear bridge (three pages)
1. **The room settles.** “The last pattern ends. You look away from the mirror, then back. Your reflection follows.”
2. **I made it home.** “You still cannot remember every turn. But you are here. You set the headphones beside the bed.”
3. **You close your eyes.** “The room goes quiet. Somewhere in the dark, the same rhythm begins again.”
This changes only the narrative bridge, removing morning light to make the 4:12 a.m. dream coherent. Original room scoring and Clear threshold (>50) remain.

### Before Chapter 4
1. **4:12 a.m.** “You are asleep. The studio, the street, the shelter: the night returns in pieces.”
2. **The Echo remembers.** “You hear patterns you have answered before. Each scene dissolves before you can decide whether you remember it correctly.”
3. **The clock is stuck.** “It reads 2:47 again. Each note you match moves it forward. A miss takes it back. Keep following the arrows.”

### Before Chapter 5
1. **4:30 p.m.** “Daylight fills the studio. The desk is where you left it. You open the project to find out whether the change is still there.”
2. **The Critique begins.** “The doubts sound familiar. Did you save it? Did you get it right? You look at the work, one part at a time.”
3. **You can answer together.** “Sometimes the Critique sings with you. Both arrows arrive together and glow as a pair. Match your arrow as usual.”

### Final Clear: Rest (three pages)
1. **It is still there.** “The project opens. The last change is saved. You recognize the choice you made.”
2. **Enough for today.** “You can see things you might change another time. You do not have to change them now.”
3. **Rest.** “You close the project. This time, you remember. At home, you set down your headphones and finally let yourself sleep.”
Button: “Play the night again” → prologue title; Faded Dream.

### Final Lost: One more change (three pages)
1. **You keep looking.** “The project is open, but you cannot stop checking it. Every answer turns into another doubt.”
2. **Just one more.** “Afternoon light leaves the window. You tell yourself you will stop after the next change.”
3. **11:58 p.m.** “The cursor blinks. Your headphones are still on. One more change.”
Button: “Start the night again” → prologue title; muffled prologue music. No automatic forced restart.
The original room Lost sequence in screens.md stays intact and returns to the street. Early clarity-zero failure remains an explicit Restart Stage, separate from scored narrative endings.

## Flow, menus and endings
Start defaults to Prologue. “Start from” native select grouped:
- Part I · Before the walk: New · Prologue — The studio / 11:58 p.m.
- Part II · The walk home: Chapter 1 — The street; Chapter 2 — The Stranger; Chapter 3 — Your room.
- Part III · After the walk: New · Chapter 4 — The dream / 4:12 a.m.; New · Chapter 5 — The studio / 4:30 p.m.
Compact title controls retain optional name, Normal default and prominent Start within 1440×900. Keyboard focus remains visible. Each stage yields a results card. Chapters 1/2 and prologue/dream advance after completion unless clarity reaches zero; room branches to original Lost or home Clear bridge; final studio branches >50 Rest / ≤50 One more change.
Direct stage selection starts a fresh 50 clarity with the selected difficulty and relevant story. It never silently carries a prior combo.

## Feedback implementation plan (Phase 2)
- Separate scored banner state from per-lane input hints. PERFECT / GOOD with EARLY or LATE qualification / MISS + combo are scored outcomes. An unscored extra press only shows a small anchored lane cue; keep it outside incoming-note travel and clip within panel.
- Completed hold triggers a short soft completion tone and HELD near its target, once only, without replacing the last scored banner or incrementing combo. Interrupted holds never receive completion feedback.
- Quiet top-bar Pause button visible in Playing/Paused, hover/focus brighter; preserve P/Esc and footer control.
- Easy deterministic whole-beat subset, balanced lanes, shorter sparse holds and reduced miss costs. Do not edit the original generators to implement Easy filtering.
- Stage records own art, opponent, countdown, tail, loop, baseline distortion, miss cost, chart pattern, scene cues, story pages, mechanics and next/ending routes. Stable stage IDs avoid confusing chapter number with array position.
- Preserve original audio starts, endings and final tail, and hash serialized Normal/Hard note arrays as regression fixtures. No numeric “stage >= 2” score rules.

## Music shortlist
No new tracks downloaded. Micah chooses one per new level before acquisition or charting. All excerpts below are PROVISIONAL listening windows, not audited phrase cuts or confirmed downbeats. I have checked source metadata/descriptions, not auditioned or beat-mapped these excerpts. Verify first strong downbeat, beat drift over ≥32 bars, phrase boundaries and volume after selection. Tracks under about 70 BPM use a double-time chart grid without changing playback speed.

### Prologue
| Track / artist and source | License | Listed BPM | Proposed excerpt | Fit |
|---|---|---|---|---|
| [Liturgy Of The Street / Shane Ivers](https://www.silvermansound.com/free-music/liturgy-of-the-street) | CC BY 4.0, source verified | 90 | 0:24–1:28 | First choice: measured urban groove bridges studio and street |
| [Saturated Drops / Shane Ivers](https://www.silvermansound.com/free-music/saturated-drops) | CC BY 4.0, verified | 110 | 0:24–1:28 | Thinking/work atmosphere with slight textural instability |
| [Tape Star / Shane Ivers](https://www.silvermansound.com/free-music/tape-star) | CC BY 4.0, verified; already local | 103 | 0:24–1:28 | Soft analogue texture, easy musical continuity |

### Dream
| Track / artist and source | License | Listed BPM | Proposed excerpt | Fit |
|---|---|---|---|---|
| [Diaphanous / Shane Ivers](https://www.silvermansound.com/free-music/diaphanous) | CC BY 4.0 supplied in brief; track-page verification blocked | 50, official master list; grid 100 | 0:32–1:36 | First mood choice: floaty/glitch texture; approval and license recheck required |
| [Slide Kilter / Shane Ivers](https://www.silvermansound.com/free-music/slide-kilter) | CC BY 4.0, verified | 87 | 0:32–1:36 | Ethereal layers with a clearer grounded pulse |
| [Posteriosis / Shane Ivers](https://www.silvermansound.com/free-music/posteriosis) | CC BY 4.0; recheck license before reuse; already local | 114 | 0:32–1:36 | Spacey texture, stronger groove if dream feels too slow |
| [Dream Culture / Kevin MacLeod](https://www.incompetech.com/music/royalty-free/index.html?isrc=USUAN1300046) | CC BY 4.0, verified on composer page | 70 | 0:24–1:28 | Outside-source alternative: watery piano and reverse effects; consider a 140 grid after listening |

### Daylight studio
| Track / artist and source | License | Listed BPM | Proposed excerpt | Fit |
|---|---|---|---|---|
| [Cruise Control / Shane Ivers](https://www.silvermansound.com/free-music/cruise-control) | CC BY 4.0, verified | 105 | 0:24–1:28 | First choice: warm piano/bass and enough motion for unison |
| [Chasing Tales / Shane Ivers](https://www.silvermansound.com/free-music/chasing-tales) | CC BY 4.0, verified | 77 | 0:32–1:36 | Warm, reflective bass-led finish |
| [Lazy Daze / Shane Ivers](https://www.silvermansound.com/free-music/lazy-daze) | CC BY 4.0 supplied in brief; track-page verification blocked | 66, official master list; grid 132 | 0:24–1:28 | Cosy relief; double-time chart avoids sluggish play |
| [Carefree / Kevin MacLeod](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1400037) | CC BY 4.0, verified on composer page | 96 | 0:24–1:28 | Outside-source comparison: bright acoustic relief, possibly too cheerful for this story |

Source metadata checked November 26. [Silverman official master list](https://www.silvermansound.com/master-list) backs listed tempos where track pages were blocked. Outside-source search found no stronger verified prologue option; keep shortlist manageable.
Shane credit format: Music: [Track] by Shane Ivers - https://www.silvermansound.com. Add linked CC BY 4.0 and disclose excerpting/filtering. Kevin format: “[Track]” Kevin MacLeod (incompetech.com), licensed under Creative Commons By Attribution 4.0, with the license link. Preserve all existing credits. Endings reuse Faded Dream and filtered prologue track. Do not use NC/ND or paid-only sources.

## Art prompts and review
Use existing art-prompts.md format. Phase 1 test generated with OpenAI image generation; not yet accepted game art. Keep original and WebP, plus every later rejected version.

### studio-night-v1 — style test prompt
Use case: stylized-concept. Asset: wide 16:9 background for Hallucination Hysteria. Realistic cinematic digital painting, restrained matte natural surfaces, simplified believable detail, no glossy sheen. Modest design studio at 11:58 p.m.; fixed eye-level wide camera behind young adult Walker seated lower center-right at simple desk, charcoal hoodie, orange-accent over-ear headphones, face hidden. Desk with monitor and keyboard, blank project papers; window left with dark city; modest wall clock without readable numbers. Abstract project shapes on screen, no text/logos. Navy, amber desk lamp, subtle violet screen glare. Calm dark low-detail upper regions on both sides for arrow panels. No UI, arrows, gore or monsters. Believable grounded furniture, gentle brushwork, sparse objects, no excessive grain. Stable composition for same-camera daylight edit.

### studio-day-v1 — planned edit prompt
Edit accepted night image only: preserve camera, desk, monitor, chair, window, wall clock, papers, Walker identity/pose/clothes/headphones and every furniture position. Change illumination and exterior to 4:30 p.m. warm natural daylight. Matte believable materials, softer low-contrast wall behind arrows, no readable screen text/logos, no face visible. Ordinary calm room; minimal uncanny screen glare. Do not introduce objects or redesign the room. Original image serves as exact layout reference.

### Dream treatment
Reuse accepted studio plus existing street/shelter/room WebPs, rendered effects only. No extra generated environments. Static pastel fallback for reduced motion.
Test-image review: composition preserves calm upper areas, face hidden, navy/amber/violet palette. Clock is approximate artwork, not a reliable literal time readout; render story time in UI. Approval pending. Some plant/books remain; simplify only if Micah finds them distracting.

## Checkpoints and acceptance
Phase 2 STOP: data-driven stages, four feedback fixes and complete prologue. Phase 3 STOP: dream, daylight, six-stage menu and both final endings. Phase 4 STOP: final project page at 1440 and 390 widths. Apply Micah feedback at each gate.
New tests: original Normal/Hard deep-equality fixtures; all six Easy charts (whole-beat heads, fewer notes/holds, same windows); scored banner survives extra inputs; hold cue once; combo-clock increment/reset without score side effects; unison one score; six-stage routing including both Lost loops; results between stages; pause/restart/skip/direct-entry/reduced-motion/hidden-tab behavior; default Normal; failure freezes notes.
Browser checks later: 1440×900 and 1280×800 top-bar pause; Start visible at 1440×900; 390px no empty top band or horizontal overflow; no console errors; every image/music/link. Synthetic audio tests cannot establish audibility, physical latency or comfort.
Phase 4 keeps all credits, adds Google Font licenses, selected music and Micah decisions. Earlier notes collapsed. Short timeline, genuine before/after evidence, rejected art and candidate music choices. Playtest/reflection placeholders stay explicitly pending. Optional clip deferred to protect the one-week scope. Outside game folder only the specified three menu labels and proposal link; approved audio downloads/README are the explicit asset exception.
STOP here for Micah's story, art and music choices. Do not start Phase 2.

## Original story text for comparison (unchanged baseline)

# Current on-screen story

Title: 2:47 a.m. A ten-minute walk home. Keep the beat.

## Before level 1

### Another late night.
You have barely slept in days. You left your project behind, but cannot remember whether you saved the last change.

### You should know this street.
You walk this way all the time. Tonight, you cannot remember which turn comes next. You try to notice each sign before it slips from your mind.

### Stay with the beat.
The lights seem to move when you look away. You keep your attention on the music and the arrows. One beat, one step. Keep track of where you are.

## Before level 2

### Did you pass this stop already?
The shelter looks familiar. You cannot remember whether you just walked past it or only imagined doing so. Stop. Look around. Keep listening.

### You should know that voice.
Someone on the bench seems to say your name. You search for a face, a place you met, anything. Nothing comes. The harder you try, the less certain you feel.

### Do not lose your place.
The figure points down the street. You cannot tell whether it is helping or whether anyone is there. Keep your rhythm while you try to remember the way home.

## Before level 3

### How did you get here?
You are in your room, but the walk from the bus stop is missing. You try to retrace it. The stairs. The door. Nothing stays clear.

### You should recognize yourself.
Your reflection looks back, then seems to move before you do. You know it should follow you. You watch again, trying to hold on to what you know.

### One thing at a time.
Trying to remember everything only makes the room feel further away. Stay with the next arrow. Then the next beat. Do not let the Reflection pull you out of your own rhythm.

## Clear ending

### The room settles.
The last pattern ends. You look away from the mirror, then back. Your reflection follows. You can keep your attention on the room for a little longer.

### You are here.
You still cannot remember every turn you took. You still do not know what was real. But you can notice the morning light and feel the headphones in your hands.

### I made it home.
You do not have to solve the whole night now. You stayed with the beat long enough to get here. For now, you can stop trying and rest.

## Lost ending

### You lose your place.
The Reflection keeps singing. You cannot remember which phrase you were answering, or how long you have been standing here.

### The street again.
You blink. The room is gone. The clock reads 2:47. You try to remember the walk home, but the memories will not stay in order.

### Was any of it real?
You cannot be sure where you are. The music is still playing. Find the next beat, and try to hold on to your surroundings again.
