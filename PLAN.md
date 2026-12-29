> **WRITTEN BY CLAUDE (AI), under Marc Evanstein's guidance.** Not Susie's work.

# Build Plan

Architecture and step-by-step build order for the audio-only navigation
game. See `CLAUDE.md` for the project overview and standing conventions.

## Architecture

Runtime layers, top to bottom:

1. **Input** — `keydown`/`keyup` listeners track which arrow keys are
   held. The game loop reads this state each frame.
2. **Game state** — player `{x, y, heading}`, the `voices` array
   (enemies plus home, each remembering its own position), and a
   `playing` flag. Coordinates are in
   meters in a single 2D floor plane (x left/right, y forward/back).
   Resonance uses a different convention — its floor is the x–z plane
   and +y is up — so game `(x, y)` maps to Resonance `(x, 0, y)`, and
   the Resonance height axis is always 0. Resonance places sources with
   +z as forward, but `setListenerOrientation` computes "right" as
   forward × up, which comes out backwards for those axes, so the game
   passes up as `(0, -1, 0)` (see step 6.3).
3. **Game loop** — `requestAnimationFrame`, dt from the timestamp. Each
   frame: read held keys, update player heading and position, update
   listener position and orientation, update each voice's
   distance-driven parameters, check for a win.
4. **Audio graph** — one shared `AudioContext`. Resonance Audio owns
   the output: `ResonanceAudio` scene → `ctx.destination`. Every
   sounding object is a small synth subgraph whose final node connects
   into a `scene.createSource()`. Most sources are static — their
   position is set once per round with `source.setPosition(x, y, z)`.
   Voices are built by a `makeVoice`-style factory and kept in
   an array, each exposing the same small interface (`setPosition`,
   `getPosition`, `setProximity`, `setActive`, `stop`) so the loop can treat them uniformly — closures,
   not classes. The listener position and orientation update every
   frame.

### Audio graph shape

```
[enemy loop voice] ──► ResonanceAudio.Source ──┐
[enemy loop voice] ──► ResonanceAudio.Source ──┼──► ResonanceAudio scene ──┐
[home voice]       ──► ResonanceAudio.Source ──┘    (room + binaural)      ├──► ctx.destination
[win sound]  ───────────────────────────────────────────────────────────────┘    (not spatialized)
```

The win sound is a one-shot that isn't "in" the room, so it skips
Resonance and goes straight to `ctx.destination`.

### Room model

The room is a large open field rather than an enclosed room:
`scene.setRoomProperties` with 100×100×3 m, `transparent` walls (no
wall reflections), and a `grass` floor and ceiling. An earlier small
room with reflective walls drowned far sources in non-directional
reverb, which made them hard to localize. The open field keeps the
direct sound dominant, and `setMaxDistance(25)` on each source sets
how far away things can be heard. If some sense of enclosure is wanted
later, try partially reflective walls (see "Later" below).

### Listener: moving and rotating

Each frame (remember game `(x, y)` → Resonance `(x, 0, y)`; +y is up):
- `scene.setListenerPosition(player.x, 0, player.y)`
- update listener orientation from `player.heading` (forward vector
  `(cos(heading), 0, sin(heading))`, up vector `(0, -1, 0)`; up is
  negated to work around a Resonance handedness bug, see step 6.3)

Tank controls: left/right rotate `heading`, up/down translate along
`(cos(heading), sin(heading))` in the floor plane. Rotation matters for an audio-only
game — turning the head and hearing how a source's apparent position
shifts is the core binaural localization cue, so the player needs the
ability to do it deliberately.

## Sound design intent

- **Enemies** — sampled, not synthesized: each enemy loops one of the
  rendered ambience loops in `Sounds/` (`ScaryLoop1-3.wav`, made in
  REAPER from field recordings). Proximity raises the loop's
  `playbackRate` from 1× up to 2×, so an approaching enemy speeds up
  (and, since `playbackRate` doesn't time-stretch, rises in pitch up to
  an octave), which adds urgency.
- **Exit door ("home")**: the looped `Sounds/home.mp3`. As you approach,
  a pad (`Sounds/home_averaged.wav`) fades in at three octaves, low then
  middle then high, while the loop fades out. Home blooms, where
  enemies speed up. See step 7.
- **Win sound** — a short one-shot played on reaching home, chosen or
  made by Susie. See step 8.

## Steps

We tackle these one at a time. Each step ends with something audible we
can confirm before moving on.

1. **HTML skeleton + AudioContext bootstrap** *(done)*. `index.html` with a
   Start button and instructions. Clicking Start creates the
   `AudioContext`, instantiates Resonance Audio, plays a single test
   tone through a Resonance source positioned to the player's right,
   and confirms binaural output works.
2. **Room model + listener** *(done)*. Configure room dimensions and materials.
   Add a second test source on the left so the student hears the room
   reflections and the stereo image.
3. **Player movement — translation only** *(done)*. Arrow-key input and the
   game loop. Player state is just `{x, y}` for now; movement maps to
   *world* axes so the coordinates stay obvious (left/right along ∓x,
   up/down along ±y). Broken into small, individually-confirmable
   substeps:

   1. **Meet event listeners (just prints, no game yet).** Add
      `keydown`/`keyup` listeners that only `console.log` which key
      fired and whether it was a press or release. Goal is purely to
      *see* how the browser delivers input: press a key and watch one
      `down` fire, then — if you keep holding — the OS auto-repeat
      starts firing more `down` events at its own cadence; release and
      you get a single `up`. This makes the case for the next substep
      concrete: the raw event stream is irregular and can't drive
      smooth motion on its own.
   2. **Record held keys.** Replace the logs with a `keys = {}` object.
      `keydown` sets `keys[e.key] = true`, `keyup` sets it `false`. The
      handlers do *nothing else* — they only record state. (Convention:
      input handlers never move the player; the loop does.) Confirm by
      logging the object and watching flags flip, including two keys
      held at once.
   3. **Game loop with dt.** Start a `requestAnimationFrame` loop that
      computes `dt` — seconds since the previous frame — from the
      timestamp it's handed. Log dt for a moment to see it settle
      around ~0.016 s. dt is what makes movement speed independent of
      frame rate.
   4. **Move from state × dt.** In the loop, read the held-keys flags
      and update `player.x`/`player.y` by `speed * dt` on the mapped
      world axes. Holding a key now gives smooth continuous motion, and
      two keys held give diagonal movement for free — both consequences
      of reading state each frame rather than moving in the handler.
   5. **Drive the listener.** Each frame call
      `scene.setListenerPosition(player.x, 0, player.y)` (game y → the
      Resonance z/floor axis; Resonance's y is height, always 0).

   Verify against the orbiting saw chord — walking toward and away from
   it should change its loudness and which ear it favours.
4. **Tank controls — rotation and facing-relative movement.** Add
   `heading` to player state; left/right rotate `heading` instead of
   strafing, and each frame update the listener orientation from
   `heading` (forward `(cos(heading), 0, sin(heading))` in the x–z
   floor; up was later changed to `(0, -1, 0)`, see step 6.3). Two
   substeps:

   1. **Rotation + listener orientation** *(done)*. Left/right turn the
      heading and the listener sweeps. Verify by rotating in place — the
      saw chord crosses the stereo field without the player moving.
   2. **Facing-relative movement** *(done)*.
      Up/down currently change `player.y` alone, so movement is locked
      to the world y axis and ignores `heading`; it only *looks* like
      tank controls because the start heading `π/2` happens to point
      along +y, so the two coincide until you turn. Change up/down to
      translate along the facing direction:
      `player.x += Math.cos(heading) * speed * dt` and
      `player.y += Math.sin(heading) * speed * dt` (down negates both).
      Verify by turning ~90° first, then holding up — you should move
      toward whatever you're now facing, not back along +y.

5. **Multiple sources — a voice factory.** Not tied to gameplay yet;
   the goal is to go from one hard-coded source to a small, uniform
   collection we can grow. Broken into substeps:

   1. **Factory instead of globals** *(done)*. Generalize `createSource` into
      `makeVoice(config)` that builds one synth subgraph plus its
      Resonance source and *returns a plain object*, rather than
      assigning module-level `source`/`osc`/… globals. Keep the voices
      in a `voices` array. Rebuild the current saw chord through the
      factory and confirm nothing changed audibly.
   2. **A second voice** *(done)*. Create a second, identical voice at a
      different position. Iterate `voices` each frame for anything
      per-source. Confirm you can localize both at once — one to the
      left, one to the right.
   3. **Agree the shared shape** *(done)*. Give every voice the same tiny
      interface — `setPosition(x, y)`, `setActive(on)`, `stop()` — and
      wire a key (or a button per voice) to toggle `setActive`. Needing
      on/off is what forces the interface to exist; once it does, the
      loop can treat every voice identically. Use factory functions with
      closures, not classes: the returned object closes over its nodes,
      so there is no `this` to lose when a method is passed as a
      callback (see the class-free note in CLAUDE.md).
   4. **Different synthesis behind the same shape** *(done)*. Swap the second
      voice's synthesis for a different technique (e.g. FM, or filtered
      noise) without changing its interface. `makeSawVoice` and
      `makeFmVoice` now return the same shape — the payoff of fixing the
      interface first, and the bridge to the real game voices below,
      which are just specific voice factories.
6. **Enemy loop voice**. This is a new voice factory,
   `makeLoopVoice(buffer)`, which plays a sound file instead of
   synthesizing. It returns the same `setPosition` / `setActive` /
   `stop` shape. Substeps:

   1. **Load and loop one file** *(done)*. `fetch` a loop, turn it into an
      `ArrayBuffer`, `ctx.decodeAudioData` it into an `AudioBuffer`, then
      play it through an `AudioBufferSourceNode` with `loop = true` →
      `source.input`. Place it at a fixed position as a stationary
      enemy. Two new ideas come up here. First, loading is
      *asynchronous* (`async`/`await`), so the voice can't be built
      until the buffer arrives. Second, `fetch` doesn't work from a
      `file://` page, so from now on the game has to be served over
      `http://localhost` (for example `python3 -m http.server` or VS
      Code Live Server). Verify by walking toward and around the loop
      and localizing it.
   2. **All three loops** *(done)*. Load `ScaryLoop1-3.wav` (decode each one once
      and reuse the buffer) and place three stationary enemies at
      different positions. Confirm you can tell them apart and localize
      each.
   3. **Debug minimap** *(done)*. `minimap.js` is a ready-made widget
      that draws a top-down view on a `<canvas>`: the player as a blue
      dot with a heading arrow, enemies in red, and home in gold. The
      game is played by ear, but seeing the positions lets you check
      that what you hear matches where things actually are. The widget
      itself is given. The work is plugging it in, which takes three
      small changes:
      - **HTML structure.** In `index.html`, add
        `<canvas id="minimap" width="320" height="320"></canvas>` where
        the map should appear. Then add `<script src="minimap.js"></script>`
        before `game.js`, the same way the other helper scripts load. The
        widget finds the canvas by its `id`.
      - **`getPosition()` on every voice.** Resonance sources can be
        given a position, but they can't report it back, so each voice
        has to remember its own. Each factory reuses its `position`
        parameter for this: `setPosition` updates it, and `getPosition()`
        returns it as `[x, y]`. A parameter is just a local variable, so
        the returned object closes over it exactly as it closes over its
        audio nodes. This extends the shared interface from step 5.3. Step 6.6 needs `getPosition()` too, to measure distances.
      - **Draw each frame.** In `tick()`, call
        `drawMinimap(player, voices, homeIndex)`. Here `homeIndex` is the
        index of the home voice in `voices`, which is currently `4`.
      - **Fix turning: pass up as `(0, -1, 0)`.** The map showed that
        what we heard didn't match where things were once we turned.
        Resonance contradicts itself. It places sources with +x right,
        +y up and +z forward, so game `(x, y)` is Resonance `(x, 0, y)`.
        But `setListenerOrientation` computes "right" as forward × up,
        which points *left* in those axes, so the soundfield turned the
        wrong way. It was correct only at the starting heading and about
        180° off after a quarter turn. A first attempt, mapping to
        `(x, 0, -y)`, was checked only at the start heading and broke
        the same way. The fix is one line:
        `setListenerOrientation(cos h, 0, sin h, 0, -1, 0)`. Negating up
        makes the cross product point the true right. Side effect:
        above and below are swapped, which is inaudible while every
        source sits at height 0 and the floor and ceiling share a
        material. Forward is still the true forward, so `front-back.js`
        needs no change. This was confirmed by rendering the real
        library offline. (Resonance's own Three.js demo has a related
        bug: what's in front is rendered behind you.)
      Verify by walking and turning, and check at more than one
      heading. A red dot on the right of the map is heard on the right
      at the start *and* after turning 90°. With a sound on your right,
      pressing Left swings it toward the back. As you get closer to a
      red dot, that enemy should get louder.
   4. **Tune the front/back cue** *(done: `cut: 15, corner: 3000`)*. A listening experiment,
      not new code: find a `cut` value for `front-back.js` that makes
      "in front" and "behind" easy to tell apart without making sounds
      behind you feel muffled. Read the front/back aside at the end of
      this plan first, so you can explain what `cut` actually changes:
      how many dB of treble the shelf takes off a sound directly
      behind you.
      - **Set it.** In `setup()`, change `installFrontBack(scene, ctx)`
        to `installFrontBack(scene, ctx, { cut: 8 })`. 8 is the default,
        so nothing changes yet. Reload the page after each change,
        because `setup()` only runs on the first Start.
      - **The test.** Use the minimap to stand about 3 m from one
        enemy, facing it. Listen, then turn 180° so it's directly
        behind you, and listen again. Then do it blind: close your eyes
        while a partner (or you, with the keys) turns you a random
        amount, and say "front" or "back" before opening them.
      - **Sweep.** Try `cut` at 0 (cue off), 8, 14, 20 and 26, and keep
        notes on each: how sure you were, and whether sounds behind you
        started to sound muffled rather than *behind*. Choose the
        smallest value that you get right reliably. If nothing is
        clear, try lowering `corner` from 3500 to around 2500, but not
        below about 2000.
      - **Why this is a design decision.** The cue is fake. Real ears do
        this with the shape of the outer ear, and Resonance's generic
        HRTF does it weakly. A bigger cut is easier to hear but sounds
        less natural, and it stacks with the darkening that
        `air-absorption.js` already does for distant sounds, so check
        far enemies too. Write down the value you chose and why: it's a
        good thing to be able to explain in an interview.
   5. **Review checkpoint: code walkthrough**. No new
      features. `game.js` has grown over many lessons, so before adding
      more we stop and make sure every line is clear.
      `walkthrough/` rebuilds `game.js` in twelve runnable stages, in
      roughly the order we wrote it. Each stage adds one idea, and stage
      12 is the current `game.js`. Run each one at
      `http://localhost:8000/walkthrough/?step=N`, diff it against the
      previous stage, and answer that stage's questions in
      `walkthrough/README.md`. For each stage, the guide (Marc or
      Claude) shows every new block of lines on its own and explains it,
      one block at a time, in order. Susie then explains each block back
      before the next one is shown. Move on only when
      every new line in the stage can be explained without notes. Done
      when the whole of `game.js` can be explained top to bottom,
      interview-style.
   6. **Proximity → playback rate** *(done)*. Each frame, the loop computes the
      player-to-enemy distance and maps it to a `playbackRate` from 1×
      (at or beyond some radius) to 2× (touching). This adds one method
      to the loop voice, e.g. `setProximity(p)` with `p` from 0 to 1.
      The game loop computes `p`, so the voice doesn't need to know
      about the player. Ramp the change with `setTargetAtTime` rather
      than setting `.value` directly, so the rate glides instead of
      stepping. Verify by approaching an enemy: it should speed up
      and rise in pitch smoothly.
7. **Home (exit) voice.** One Resonance source at the home position, so
   home stays a single object in space. Inside it are four looped
   layers, each an `AudioBufferSourceNode` through its own `GainNode`
   (built by `makeBufferLayer`): the main `home.mp3` loop, plus
   `home_averaged.wav` at `playbackRate` 0.5, 1 and 2 (exact octaves).
   As the player approaches, the pad blooms low → mid → high and the
   main loop fades out.
   1. **Declare `p`** *(done)*.
   2. **Per-voice proximity range** *(done)*. `setVoiceProximities`
      reads `voice.far ?? FAR_PROXIMITY`, so a voice can carry its own
      range and fall back to the enemy default.
   3. **`makeBufferLayer` and the three pad layers** *(done)*. Pad gains
      are `p`, `p³` and `p⁷`. Raising `p` to higher powers keeps a layer
      near silent until `p` gets close to 1, so the layers enter in
      order, low first.
   4. **Give home its own range** *(done)*. `homeVoice.far = 8`.
   5. **Fade out the main loop** *(done)*. `home.mp3` goes through
      `makeBufferLayer` and fades with `1 - p³`.
   6. **Tune layer levels** *(done)*.
   7. *(Optional.)* **`stop()` on the layer**, so `makeHomeVoice.stop()`
      doesn't have to reach into `.bufferSourceNode`.
8. **Rounds: random layout, win, play again.** Click Play, find home,
   hear a win sound, and get asked to play again as many times as you
   like. Enemies and home are placed at random each round and don't
   move during the round.
   1. **Screens: title and playing.** Comes first because the minimap
      and status line now live on the playing screen, which stays hidden
      until `showScreen` exists. Susie's art is already built (Marc +
      Claude). `index.html` has three `<section class="screen">`
      elements: title, playing and won. `style.css` holds her design,
      and every animation is a CSS `@keyframes`. `decor.js` builds the
      repeated pieces (stars, sound bars, confetti, fireworks) and
      scales the page to the window. She reads these files but doesn't
      write them. Only one screen shows at a time, and the others carry
      the `hidden` attribute.
      1. **Tour (~20 min).** In DevTools, toggle `hidden` on each
         section by hand. Find one sprite's rule in `style.css` and
         change it, predicting the result first. In `decor.js`, find
         `addBlock` and one place that uses it. Ask why
         `image-rendering: pixelated` is there, and what
         `[hidden] { display: none !important }` fixes.
      2. **`showScreen(id)`.** Loop over
         `document.querySelectorAll('.screen')` and set
         `screen.hidden = screen.id !== id`. Ask her to predict what
         happens if the id has a typo.
      3. **Wire it up.** `start()` shows `playing-screen`. EXIT (`#end`)
         calls `end()` and returns to `title-screen`. Delete the
         leftover step 1 `setStatus` test-tone message. EXIT then Start
         is now an easy way to restart, which is the next step's test.
   2. **Fix restart bugs.** Testing random layouts means clicking
      Start over and over, and restarting doesn't work cleanly yet:
      - Every `start()` calls `requestAnimationFrame(tick)`, so each
        click starts another loop running alongside the old one. Add a
        `playing` flag. `tick` only asks for the next frame while
        `playing` is true, `end()` sets it false, and `start()` only
        calls `requestAnimationFrame(tick)` if a loop isn't already
        running.
      - `lastTime` keeps the previous round's time, so the first `dt`
        of a new round is huge and the player jumps. Reset it at the
        start of each round.
      - `loadAudioBuffers()` runs on every Start and adds duplicate
        buffers each time. Load only once, inside the `ctx == null`
        branch.
      Ask her to predict what each bug does before fixing it, and how to
      confirm it (a `console.log` in `tick`, for example).
   3. **Random positions.** Each voice gets a set distance from the start
      point and a random direction. Every round is then about as hard as
      the last (home is always the same walk away), and "not too close
      to the start" holds automatically, with no draw-and-retry loop.
      Enemies get small distance ranges so layouts don't feel the same
      each round. Home gets a fixed distance.
      1. **`START` and the distance table.** Add a
         `START = { x: 0, y: 0, heading: Math.PI / 2 }` constant, plus
         `ENEMY_DISTANCES = [[3.5, 5], [6, 7.5], [7.5, 9], [9.5, 11]]`
         and `HOME_DISTANCE = 13`. Reset `player` from `START` at the
         top of `start()`. Setting `x`, `y` and `heading` one at a time
         avoids introducing spread syntax.
      2. **`randomBetween(min, max)`.** A one-line warm-up.
      3. **`positionAround(distance, angle)`** returns `[x, y]` that far
         from `START` in that direction. Before she writes it, ask her to
         predict the formula from her forward-movement code in `tick`.
         It's the same `cos`/`sin`.
      4. **`getEnemyPositions()`** loops over `ENEMY_DISTANCES` and
         returns four `[x, y]` pairs (random distance in range, random
         angle). It returns positions, not voices, so placement stays
         separate from sound, and she can run it in the console before
         any audio is involved. In `start()`, pass `enemyPositions[i]`
         to each `makeLoopVoice`, and place home inline with
         `positionAround(HOME_DISTANCE, randomBetween(0, 2 * Math.PI))`.
         Use `range[0]`/`range[1]` rather than destructuring unless she
         asks. Check on the minimap that each Start gives a new layout.
      5. *(Optional.)* **Spread the enemies out.** With independent
         angles, enemies can cluster or overlap. Wait until she hears it.
         The fix is to pick one random `baseAngle` before the loop, then
         use `baseAngle + i * Math.PI / 2 + randomBetween(-0.5, 0.5)`.
         This needs the loop index `i`, so it's a classic `for` loop or
         `forEach((range, i) => ...)`.
   4. **Win check and won screen.** In `tick`, if the player is within
      `WIN_RADIUS` of home, call `win()`. Keep `WIN_RADIUS` at or below
      home's `near`, so the player hears the full bloom just before
      winning. `win()` sets `playing = false`, stops the voices and shows
      `won-screen`. Wire `#play-again` to `start` and `#menu` to show
      `title-screen`.
   5. **Win sound.** Susie finds or makes a short win sound, the same way
      she made the enemy loops. Load it with the other buffers. Play it
      with a new `AudioBufferSourceNode` connected straight to
      `ctx.destination` (it's a game event, not something in the room).
      New idea: buffer source nodes play only once, so make a new one
      every time the sound plays. The decoded buffer gets reused.
   6. **Map toggle.** Give `#minimap` the `hidden` attribute. The M key
      and `#map-button` flip `canvas.hidden`. The game is meant to be
      played by ear, and the map is a debugging aid. Teaching point:
      this is the one key handled directly in `keydown` rather than in
      `tick`. It's a one-off toggle, not a held key, so checking it every
      frame would flicker. Ignore `e.repeat`.
   7. **Handmade title screen.** Susie's Inkscape drawing
      (`images/title.svg`) replaces the old title art. The sound waves
      are four drawings of the same bars, shown one at a time like a
      flipbook. The SVG's text goes right into the page, so our CSS and
      JavaScript can reach any part of the drawing by its ID. All three
      drawn screens work this way: name a part in Inkscape, then find it
      in code.
      1. **Copy the names into the IDs.** The four groups are already
         labeled `sound_waves1` to `sound_waves4`, but a label is only
         for people. CSS looks for the **ID**, which is still something
         like `g2-3`. In Inkscape, open Object Properties for each group,
         type its label into the ID field too, and click Set. Save, close
         Inkscape, then rename the file with
         `git mv images/Title.svg images/title.svg`, because most web
         servers treat `T` and `t` as different letters.
      2. **Put it on the page.** In `index.html`, replace everything in
         `#title-screen` except the credits link with
         `<div class="drawing" id="title-art"></div>`, placed before the
         link so it doesn't cover it. In `decor.js`,
         delete `buildTitleStars` and `buildSoundBars` *and the lines
         that call them*. Ask what happens if a call stays:
         `getElementById` returns `null`, and the error stops every line
         after it, including `fitStage()`. Then have her write
         `loadDrawing(parentId, path)` there. It's the same `fetch` as in
         `loadAudioBuffers`, but with `response.text()`, and the result
         goes into the div's `innerHTML`. In `style.css`, replace the
         `#title-screen` rule and size the drawing:
         ```css
         #title-screen { background: #100817; }
         .drawing, .drawing svg { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }
         ```
         For now, call `loadDrawing('title-art', 'images/title.svg')` at
         the bottom of `decor.js`. Verify: the title shows, and
         `sound_waves1` can be found in the DevTools Elements panel.
         START doesn't work yet, and the console shows an error because
         `#start` is gone. Step 5 fixes both.
      3. **Hide and show one frame.** In `style.css`:
         ```css
         #sound_waves1 { animation: show-wave 0.8s steps(1) infinite; }

         @keyframes show-wave {
           0%        { opacity: 1; }
           25%, 100% { opacity: 0; }
         }
         ```
         `@keyframes` says what happens during one cycle: visible for
         the first quarter, invisible for the rest. The `animation` line
         says who does it, how long a cycle lasts, and that it repeats.
         `steps(1)` makes it jump instead of fading. Verify: one set of
         bars blinks and the other three stay put. Ask her to predict what happens without
         `steps(1)`, then try it.
      4. **Take turns.** Give all four the same animation
         (`#sound_waves1, #sound_waves2, #sound_waves3, #sound_waves4 { ... }`).
         They now blink together. Ask why, and what each frame needs. Then start each
         one at a different point in the cycle:
         ```css
         #sound_waves2 { animation-delay: -0.6s; }
         #sound_waves3 { animation-delay: -0.4s; }
         #sound_waves4 { animation-delay: -0.2s; }
         ```
         A negative delay means "start as if already this far in".
         `sound_waves2` starts 0.6s into a 0.8s cycle, so its turn comes
         0.2s later. Have her work out the other two. Verify: exactly one set
         of bars at any moment.
      5. **Make the drawn button work.** In Inkscape, group the START
         rectangle with its text (Ctrl+G) and give the group the ID
         `start`. The click listener in `game.js` still fails: the script
         runs before the drawing has arrived, so there is no `#start`
         yet. Let her find that in the console. The fix is to wait, as
         with `await loadAudioBuffers()`. Move the `loadDrawing` call
         from `decor.js` and the START listener into one function in
         `game.js`:
         ```js
         async function loadScreens() {
           await loadDrawing('title-art', 'images/title.svg');
           document.getElementById('start').addEventListener('click', start);
         }
         loadScreens();
         ```
         Ask what happens without the `await`. In `style.css`, add
         `#start { cursor: pointer; }` and a `#start:hover` rule of her
         choice, such as `opacity: 0.8`. Verify that START begins a round
         and EXIT comes back.
      6. **Clean up.** Delete the title rules in `style.css` that nothing
         uses now (`.frame`, `.word`, `.drip`, `.bar` and so on). Search
         for each class name first: `.sprite`, `.scanlines` and
         `#credits-link` are still in use.
   8. **Handmade playing screen, with arrows.** Susie's drawing
      (`images/Ingame.svg`) replaces the old playing screen. It has four
      invisible arrows (`arrow_up`, `arrow_down`, `arrow_left`,
      `arrow_right`), and each one appears while its key is held.
      1. **Swap in the drawing.** In `index.html`, replace everything in
         `#playing-screen` except the canvas and `#status` with
         `<div class="drawing" id="playing-art"></div>`, placed first so
         the map draws on top. In `decor.js`, delete `buildNightStars`
         and its call. Load the drawing in `loadScreens`.
      2. **MAP and EXIT.** Same as START: group each one in Inkscape,
         with the IDs `map-button` and `end`, then move their listeners
         into `loadScreens` after the `await`.
      3. **Show one arrow by hand.** In DevTools, add the class `ArrowUp`
         to `#playing-art`, and write the rule that reacts to it:
         ```css
         .ArrowUp #arrow_up { opacity: 1 !important; }
         ```
         Read it aloud: "an `arrow_up` inside something with class
         `ArrowUp`". Let her try it without `!important` first. The
         drawing's own `opacity:0` is an inline style, which normally
         beats a stylesheet. Then she writes the other three.
      4. **Connect the keys.** In `game.js`, write `showHeldArrows()`:
         loop over the four key names, call
         `art.classList.toggle(key, keys[key] === true)`, and call the
         function from `tick`. The loop updates the screen from `keys`,
         just as it updates the player, so the input handlers still only
         record state. Ask why it says `=== true` (a key that has never
         been pressed is `undefined`, not `false`).
      5. **Fade and slide.** Add `transition: opacity 0.15s, transform 0.15s;`
         to the four arrows. Then hold up and right together: all four are
         drawn in the same spot, so they cross. Give each `.Arrow...` rule
         a `transform: translate(x, y)` that slides it outward. Ask her to
         predict the signs (y goes *down* the screen). The numbers are in
         the drawing's 1600×1000 units. (One answer that clears the text:
         up `0, -123px`, down `0, 37px`, left `-80px, -43px`,
         right `80px, -43px`.)
      6. *(Optional.)* **Curved turn arrows.** Left and right turn the
         player in place rather than moving sideways, so curved arrows
         would describe them better. Susie can redraw those two in
         Inkscape, keeping the same IDs.
   9. **Handmade win screen, with an explosion.** Susie's drawing
      (`images/win.svg`) replaces the old win screen, and BOOM! bursts
      outward when it appears.
      1. **Swap in the drawing.** She does this one alone, including the
         buttons (IDs `play-again` and `menu`). Delete `buildConfetti`,
         `buildFireworks` and their calls.
      2. **Group BOOM.** The `boom` path already has a `transform` (its
         tilt), and a CSS `transform` would replace it. In Inkscape,
         select BOOM, group it (Ctrl+G), and give the *group* the ID
         `boom` after renaming the path to `boom_letters`. The path keeps
         its tilt and the group does the growing.
      3. **Grow.** Start with two keyframes:
         ```css
         #boom { animation: boom 0.7s ease-out; }

         @keyframes boom {
           0%   { transform: scale(0); }
           100% { transform: scale(1); }
         }
         ```
         To see it without playing a round, run
         `showScreen('won-screen')` in the console. BOOM flies in from the
         top left corner. Ask why: an SVG part scales around the whole
         drawing's corner. Fix it by adding `transform-box: fill-box;` and
         `transform-origin: center;` to `#boom`.
      4. **Make it explode.** Growing past full size and settling back
         makes it a burst. She adds keyframes in between and tunes them by
         eye, for example 45% at `scale(1.4)` and 65% at `scale(0.9)`.
         A little `rotate` adds a shake.
      5. **Check that it replays.** Win twice. Un-hiding an element
         restarts its CSS animations, so no JavaScript is needed.
      6. **Clean up.** Delete the playing and win rules in `style.css`
         that nothing uses now, searching for each name first.
      7. *(Optional.)* **Keyboard and screen reader support.** A real
         `<button>` can be reached with Tab, pressed with Enter or Space,
         and is announced by screen readers. A drawn group gets none of
         that, which matters for an audio game. Give each button group
         `role="button"`, `tabindex="0"` and an `aria-label` (with
         `setAttribute` in `loadScreens`, so Inkscape can't lose them),
         plus a `keydown` listener for Enter and Space.

That's the target for the portfolio version.

## Stretch goals (later, if time allows)

Roughly in order of payoff for the effort:

- **Lose condition.** Touching an enemy ends the round with a lose
  sound. It's the same distance check as the win.
- **Tremolo on the home pad** that deepens as you approach (an LFO into
  the pad gain, as in `makeSawVoice`).
- **Intro cue on Start**, a short sound or spoken line that helps
  orient the player.
- **Enemy movement.** Simple velocities that bounce off the room
  bounds. Then check that you can still find home through the moving
  enemies.
- **Health and heartbeat.** Being near an enemy drains health. A
  heartbeat (a ~50 Hz sine thump) speeds up and gets rougher as health
  drops. Health at zero means you lose.
- **Room tuning.** Try partly reflective walls to give a sense of
  being enclosed.

## Aside: faked air absorption (drop-in, independent of the steps)

Real air swallows high frequencies over distance, so far sources sound
*duller*, not just quieter — a strong distance cue. Resonance's distance
model is a single broadband gain and misses this. `air-absorption.js`
fakes it by splicing a high-shelf filter in front of every source and
deepening its treble cut with distance (a fixed corner, so nothing
sweeps and there's no filter whistle to hear). It's deliberately kept out of the
main build order — it's plumbing we wish Resonance had, not a concept
the game code should carry — so the game code never sees it.

Two lines to wire it in, both invisible to the rest of `game.js`:

1. **Import** — add `<script src="air-absorption.js"></script>` in
   `index.html`, *before* `game.js` so the function exists when `setup()`
   runs.
2. **Install** — call `installAirAbsorption(scene, ctx)` once inside
   `setup()`, right after the scene is created and *before* any
   `createSource()` calls (so every source gets patched). The rolloff
   distance is read from each source's own `setMaxDistance`, so it needs
   no configuring. A third options argument tunes the rest: `cut` (dB of
   treble cut at max distance — how *much* it darkens), `curve` (how
   *fast* it darkens), `fadeStart` (fraction of max distance where it
   begins fading to silence), and `reverbFar` (reverb send level at max
   distance), e.g. `installAirAbsorption(scene, ctx, { cut: 30, curve: 2 })`.

The module also fixes a spatialization quirk: Resonance keeps a source's
reverb send at full level regardless of distance inside the room, so a far
source stays wrapped in as much (non-directional) reverb as a near one, its
direct sound drowns, and turning toward it stops working. `reverbFar` thins
the reverb send with distance so far sources dry out and stay localizable.
And `reverbCut` darkens the shared reverb tail with a fixed high-shelf, since
the tail's long many-bounce paths lose highs regardless of source distance.

After that, `createSource`, `setPosition`, and `.connect(source.input)`
work exactly as before; the darkening-with-distance just happens.

## Aside: faked front/back cue (drop-in, independent of the steps)

Front/back is the brittlest direction for binaural hearing — the "cone of
confusion." Left/right timing and level differences are nearly identical
for a source in front and its mirror behind, so ears resolve front/back
with outer-ear (pinna) spectral coloring and with head movement. Tank
rotation already supplies the head-movement cue for free; `front-back.js`
supplies the missing spectral one, faking a weak generic HRTF's blind spot:
it splices a light high-shelf (higher corner than the air shelf, ~3.5 kHz)
in front of every source and deepens its cut as the source swings *behind*
the listener, so "behind" sounds duller than "in front." Same
transparent-monkeypatch style as air absorption, kept out of the numbered
steps for the same reason.

Wiring, again invisible to `game.js`:

1. **Import** — add `<script src="front-back.js"></script>` in `index.html`
   before `game.js`.
2. **Install** — call `installFrontBack(scene, ctx)` in `setup()` after the
   scene is created and before any `createSource()`. It also reads facing,
   so it wraps `setListenerOrientation` (already called each frame). It
   composes with `air-absorption.js`: each module prepends its own filter to
   `source.input`, so a source feeds front-back → air shelf → Resonance.
   Options: `corner`, `cut` (dB behind you), `smoothing`.

Both modules read the listener each frame through the setters `game.js`
already calls, so neither adds anything to the game loop.
