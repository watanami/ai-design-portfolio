# Final project log

## November 26, 2026 — Baseline and Phase 1
- Micah specified one night in three parts, three added levels, dream combo-clock, final unison, Easy and four feedback fixes. These are Micah’s decisions.
- Fresh latest-main checkout needed because original and publication checkouts timed out reading Git metadata. Created local final-project.
- Read brief, screens, art prompts and test log. Identified obsolete historical notes; preserved them.
- Ran all 19 baseline checks successfully; audio is mocked, so no volume or device latency claim. Local root server on port 8010 opens game in Codex. Screenshot saving blocked by EPERM; four captures pending.
- Created full plan, exact proposed story, original story appendix, chart targets, music shortlist with provisional listening windows, art prompts and validation matrix. No music downloaded or beat grids claimed verified.
- Generated studio-night-v1 with OpenAI image generation. Original retained; pending Micah approval. Day version will edit approved image for matched framing.
- Proposed removing morning-light wording from home Clear bridge because the dream starts at 4:12 a.m. Proposed replacing street introduction on full-night runs with prologue transition to avoid six cards. Both await Micah review.
- Stop after Phase 1. No gameplay edits; no push, PR or publication.

## November 26, 2026 — Phase 2 preview checkpoint

- Micah authorized implementation for preview and selected Liturgy Of The Street. Implemented only Phase 2; dream, daylight/unison, final endings and final portfolio presentation remain later checkpoints.
- Adopted the studio-night test art for preview. Added the Cursor's beat blink with slight late-stage drift, a restrained scene distortion baseline and a small wall-clock stutter. Every gameplay arrow remains real and independent of scene effects.
- Moved stage identity, art, scene cue, story, loop/tail, countdown, instructions, hallucination strength, miss cost, pattern and next/ending route into stage settings. The stage selector is generated from the same settings. Stable original indices preserve old charts.
- Saved original charts and music windows in original-charts.json before refactoring. Original Normal/Hard arrays compare exactly; original hit windows, rewards and penalties are unchanged.
- Prologue uses the selected 90 BPM track, excerpt 24.03–88.03 seconds. Waveform measurements confirm the pulse and approximate downbeat; see audio README. Listening comfort and physical input latency are not established by these measurements.
- Player note heads / holds: prologue Easy 32/0, Normal 64/3, Hard 85/3. Street Easy 59/0; Stranger Easy 48/2; room Easy 71/4. Easy uses whole beats, about half the original heads, holds at most one beat and lower miss costs. Normal remains the default.
- Scored PERFECT/GOOD/MISS banner persists independently of extra-press timing hints. TOO EARLY/TOO LATE and HELD use a small strip above each target; they do not replace the scored banner. Completing a hold adds its existing +2 once, with a soft sine completion tone, without incrementing combo.
- Added quiet top-bar Pause/Resume, retaining P/Esc and the footer control. Browser testing caught and fixed a stretched button caused by the existing header grid.
- Full-night entry: three prologue pages, instruction screen, four-second countdown, prologue, results, three transition pages into the street. Direct street entry keeps its original three pages and instructions. Room Lost still returns to the street. Current original room endings remain until Phase 3.
- Browser: title/studio art, new difficulty/stage options, story, skip-to-instructions, countdown, real MP3 decoding, top Pause/Resume, P key, failure/restart checked. Desktop 1440×900 and 1280×800 viewport requests and phone-width inspection completed; browser zoom changes effective CSS dimensions. Phone view had no horizontal page overflow. Existing reserved phone header band remains scheduled for Phase 3.
- No browser error/warning logs observed. Screenshot saving again failed with EPERM; no new screenshot is claimed saved.
- Automated checks: 26 passing, including original-chart fixtures, all Easy chart constraints, scored-banner separation, hold completion, full synthetic prologue runs in all three modes, original progression, failure, pause and endings. Audio is mocked in these checks; browser playback loading was checked separately. Human rhythm/volume playtest remains pending.
- Local preview: http://127.0.0.1:8010/hallucination-hysteria-game/ . No push, PR, merge or publication.

- Local repository repair: large Git pack files had become macOS dataless placeholders and timed out. Preserved unreadable originals under .git and restored small commit/tree objects with on-demand blob retrieval. Existing final-project and main history were retained; no branch was reset or pushed.

## November 26, 2026 — Phase 3 started
- Micah approved the prologue and authorized the remaining levels. Selected Diaphanous for the dream and Cruise Control for daylight.
- Removed the HELD rectangle; enlarged the mint word with a subtle shadow. Increased the three opening form labels from 14px to 16px.

## November 27, 2026 — Phase 3 preview checkpoint
- Added the dream and daylight studio, completing the six-stage route. Dream scenes dissolve over two seconds; the combo clock advances on matched note heads and resets on misses. Arrow timing remains independent of scenery.
- Daylight phrases increasingly pair caller and player notes, ending in unison. Each player note is scored once. Added the home-to-dream bridge, Rest ending, and recurring-night Lost ending.
- Added approved Diaphanous and Cruise Control recordings, credits and approximate waveform-aligned excerpts. Added matching daylight studio art generated from the night composition; retained the original PNG and optimized WebP.
- HELD is now larger mint text without a rectangle. Opening labels increased to 16px. Removed the unused mobile header band.
- 29 automated checks pass, including original-chart regression, holds, pause/failure, both new stages on all difficulties, unison pairing and both final routes. Audio is mocked in these checks.
- Browser verified dream/daylight entry, story skip, real recording loading, backgrounds and rendered notes. No error/warning logs observed. Phone viewport request 390x844 produced effective CSS width433 with document width416: no horizontal overflow. Musical feel, perceived volume and physical input latency still need Micah's playtest.
- Earlier Week 3 process content remains clearly labeled historical pending Phase 4. No publication; stop here for preview feedback.
