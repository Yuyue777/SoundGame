// WRITTEN BY CLAUDE (AI), under Marc Evanstein's guidance. Not Susie's work.
// The 'game' snippets quote game.js, which is mostly Susie's code.

// The flashcard bank. Each card has:
//   topic  which filter it belongs to
//   kind   'game' = copied from Lost & Sound, 'variation' = changed on purpose
//   code   the snippet ("// ..." marks skipped lines)
//   original  variations only: the matching code from the game, shown beside it
//   ask    one or two questions
//   answer the explanation, as short paragraphs; `backticks` become code
const CARDS = [

  // ---------- Game loop & movement ----------
  {
    topic: 'Game loop', kind: 'game',
    code: `if (keys['ArrowUp']) {
  player.x += speed * dt * Math.cos(player.heading);
  player.y += speed * dt * Math.sin(player.heading);
}`,
    ask: ['If `heading` is `Math.PI / 2`, which changes: `x`, `y`, or both?', 'What do cos and sin do here?'],
    answer: ['Only `y` (apart from a tiny rounding error). cos(π/2) is 0 and sin(π/2) is 1.',
      'cos and sin split one step along the heading into its x part and its y part. That way "forward" always means the way the player is facing.'],
  },
  {
    topic: 'Game loop', kind: 'variation',
    code: `const speed = 3;

if (keys['ArrowUp']) {
  player.x += speed * Math.cos(player.heading);
  player.y += speed * Math.sin(player.heading);
}`,
    original: `const speed = 3; // meters per second
// ...
if (keys['ArrowUp']) {
  player.x += speed * dt * Math.cos(player.heading);
  player.y += speed * dt * Math.sin(player.heading);
}`,
    ask: ['What does removing `dt` change?', 'How would the game feel on a 60 Hz screen, and on a 120 Hz screen?'],
    answer: ['The player moves 3 meters per frame instead of 3 meters per second.',
      'At 60 frames per second that is 180 meters per second, and at 120 it is 360. Multiplying by `dt` makes the speed the same on every computer.'],
  },
  {
    topic: 'Game loop', kind: 'game',
    code: `const t = now / 1000;
const dt = lastTime == null ? 0 : t - lastTime;
lastTime = t;`,
    ask: ['What does `dt` measure, and in what unit?', 'Why is there a special case for `null`?'],
    answer: ['`dt` is the time since the previous frame, in seconds. `now` arrives in milliseconds, so it is divided by 1000.',
      'On the first frame there is no previous frame to subtract, so `dt` is 0. `== null` is true for both `null` and `undefined`.'],
  },
  {
    topic: 'Game loop', kind: 'variation',
    code: `if(!playing){
  playing = true;
  requestAnimationFrame(tick);
}`,
    original: `if(!playing){
  playing = true;
  lastTime = null;
  requestAnimationFrame(tick);
}`,
    ask: ['What is `lastTime = null` for in the original?', 'You wait 30 seconds on the win screen, then play again while holding Up. What happens?'],
    answer: ['It makes the first frame of a new game use a `dt` of 0, because there is no previous frame to compare with.',
      'Here, `lastTime` still holds the last frame of the old game, so the first `dt` is about 30. The player jumps 3 × 30 = 90 meters in one frame.'],
  },
  {
    topic: 'Game loop', kind: 'game',
    code: `const turnspeed = 2;
// ...
if (keys['ArrowLeft']) {
  player.heading += turnspeed * dt;
}`,
    ask: ['Why does turning left add to the heading instead of subtracting?', 'About how long does a full circle take?'],
    answer: ['Angles grow counterclockwise from the +x axis, and counterclockwise is a left turn.',
      'A full circle is 2π radians. At 2 radians per second it takes π seconds, about 3.1.'],
  },
  {
    topic: 'Game loop', kind: 'variation',
    code: `if (keys['ArrowLeft']) {
  player.x -= speed * dt;
}
if (keys['ArrowRight']) {
  player.x += speed * dt;
}`,
    original: `if (keys['ArrowLeft']) {
  player.heading += turnspeed * dt;
}

if (keys['ArrowRight']) {
  player.heading -= turnspeed * dt;
}`,
    ask: ['What do the left and right keys do now?', 'If the player faces -y (backward), does the left key still feel like left?'],
    answer: ['They slide the player along the x axis instead of turning. The heading never changes.',
      'No. Facing -y, moving toward -x is a move to the player\'s right. The code ignores `heading`, so it only feels correct when facing +y.'],
  },
  {
    topic: 'Game loop', kind: 'game',
    code: `window.addEventListener('keydown', (e) => {
  keys[e.key] = true;
});

window.addEventListener('keyup', (e) => {
  keys[e.key] = false;
});`,
    ask: ['Why not move the player directly inside the `keydown` handler?'],
    answer: ['A held key fires `keydown` once, pauses, then repeats at a rate set by the computer. Movement would stutter, and holding two keys would not work well.',
      'Here the handlers only remember which keys are down. `tick` reads that every frame, so movement is smooth.'],
  },
  {
    topic: 'Game loop', kind: 'variation',
    code: `window.addEventListener('keydown', (e) => {
  keys[e.key] = true;
});

// (no keyup listener)`,
    original: `window.addEventListener('keydown', (e) => {
  keys[e.key] = true;
});

window.addEventListener('keyup', (e) => {
  keys[e.key] = false;
});`,
    ask: ['You tap the Up arrow once. What does the player do?'],
    answer: ['The player walks forward forever. `keys[\'ArrowUp\']` becomes `true` and nothing ever sets it back to `false`.'],
  },
  {
    topic: 'Game loop', kind: 'variation',
    code: `if (keys['ArrowUp']) {
  moveForward(dt);
} else if (keys['ArrowLeft']) {
  player.heading += turnspeed * dt;
}`,
    original: `if (keys['ArrowUp']) {
  player.x += speed * dt * Math.cos(player.heading);
  player.y += speed * dt * Math.sin(player.heading);
}
// ...
if (keys['ArrowLeft']) {
  player.heading += turnspeed * dt;
}`,
    ask: ['What happens when the player holds Up and Left together?', 'How does your version avoid this?'],
    answer: ['The player only walks forward. `else if` is skipped once the first condition is true.',
      'Your version uses separate `if` statements, so each key is checked on its own and the player can walk in a curve.'],
  },
  {
    topic: 'Game loop', kind: 'game',
    code: `if(playing){
  requestAnimationFrame(tick);
}`,
    ask: ['What does `requestAnimationFrame` do?', 'How does the loop stop when the game ends?'],
    answer: ['It asks the browser to call `tick` once, just before the next screen refresh. Each `tick` must ask again to keep the loop going.',
      '`win()` and `end()` set `playing` to `false`, so `tick` does not ask for another frame.'],
  },
  {
    topic: 'Game loop', kind: 'variation',
    code: `function tick(now) {
  // ...
  if(playing){
    requestAnimationFrame(tick());
  }
}`,
    original: `function tick(now) {
  // ...
  if(playing){
    requestAnimationFrame(tick);
  }
}`,
    ask: ['What is different about how `tick` is passed?', 'What happens when this runs?'],
    answer: ['`tick()` calls the function right now. `tick` without parentheses hands the function over so the browser can call it later.',
      'Each call to `tick` immediately calls another one and never finishes, so you get "Maximum call stack size exceeded".'],
  },
  {
    topic: 'Game loop', kind: 'game',
    code: `if(!playing){
  playing = true;
  lastTime = null;
  requestAnimationFrame(tick);
}`,
    ask: ['Why check `!playing` before asking for a frame?'],
    answer: ['If a loop is already running, asking again would start a second one. For example, someone could double-click Start while the sounds are loading.',
      'Two loops would do all the work twice every frame.'],
  },
  {
    topic: 'Game loop', kind: 'game',
    code: `if (distanceToVoice(homeVoice) <= WIN_RADIUS){
  win();
}

drawMinimap(player, voices, 4);

if(playing){
  requestAnimationFrame(tick);
}`,
    ask: ['On the winning frame, does `drawMinimap` still run after `win()`?', 'Does `tick` run again after that?'],
    answer: ['Yes. Calling `win()` does not exit `tick`. When `win()` returns, the next line runs as usual.',
      'No. `win()` set `playing` to `false`, so no new frame is requested.'],
  },

  // ---------- Objects & functions ----------
  {
    topic: 'JavaScript', kind: 'game',
    code: `const START =  { x: 0, y: 0, heading: Math.PI / 2};
// ...
player =  {...START};`,
    ask: ['What do the three dots do?', 'Why not just write `player = START`?'],
    answer: ['`{...START}` makes a new object and copies the properties of `START` into it.',
      '`player = START` would give the same object a second name, so moving the player would also change the starting position.'],
  },
  {
    topic: 'JavaScript', kind: 'variation',
    code: `const START = { x: 0, y: 0, heading: Math.PI / 2 };

player = START;
player.x += 5;
console.log(START.x);`,
    original: `const START =  { x: 0, y: 0, heading: Math.PI / 2};
// ...
player =  {...START};`,
    ask: ['What is printed?', 'Shouldn\'t `const` prevent that?'],
    answer: ['5. `player` and `START` are two names for one object.',
      '`const` only stops you from assigning a different value to the name `START`. The properties inside the object can still change.'],
  },
  {
    topic: 'JavaScript', kind: 'game',
    code: `function  randomBetween(min, max){
  let result;
  result =  Math.random() * (max - min )+ min;
  return result;
}`,
    ask: ['What values can `randomBetween(6, 7.5)` return?', 'Why multiply by `(max - min)`?'],
    answer: ['Any number from 6 up to, but not including, 7.5.',
      '`Math.random()` gives 0 up to 1. Multiplying by `(max - min)` stretches that to the right width, and adding `min` slides it to the right place.'],
  },
  {
    topic: 'JavaScript', kind: 'variation',
    code: `function randomBetween(min, max){
  return Math.random() * max + min;
}

randomBetween(3.5, 5);`,
    original: `function  randomBetween(min, max){
  let result;
  result =  Math.random() * (max - min )+ min;
  return result;
}`,
    ask: ['What range does this really give?', 'Why does the original subtract `min` before multiplying?'],
    answer: ['From 3.5 up to 8.5. The random part is 0 to 5, and then 3.5 is added.',
      '`max - min` is the width of the range, 1.5 here. The random part then covers only that width, so the result stays between 3.5 and 5.'],
  },
  {
    topic: 'JavaScript', kind: 'game',
    code: `function positionAround(distance, angle){
  const x  = START.x +distance* Math.cos(angle);
  const y = START.y + distance* Math.sin(angle);
  return [x, y]
}`,
    ask: ['`START` is at (0, 0). What does `positionAround(13, Math.PI)` return?', 'If you keep `distance` fixed and try every angle, what shape do you get?'],
    answer: ['`[-13, 0]`, apart from a tiny rounding error in y. cos(π) is -1 and sin(π) is 0.',
      'A circle around the start. That is why home is always 13 meters away but in a different direction each game.'],
  },
  {
    topic: 'JavaScript', kind: 'game',
    code: `function getEnemyPositions(){
  positions = [];

  for (const distanceRange of ENEMY_DISTANCES){
    // ...
    positions.push(position);
  }
  return positions;
}`,
    ask: ['`positions` has no `const` or `let`. Does the code still run?', 'Why is it better to add `const`?'],
    answer: ['Yes, in a normal script. JavaScript quietly creates a global variable called `positions`. In strict mode or a module it would throw an error.',
      'A global can be changed by accident from anywhere. `const positions = [];` keeps it inside the function. `push` still works, because `const` only blocks reassigning.'],
  },
  {
    topic: 'JavaScript', kind: 'game',
    code: `const xDistance = voicePosition[0] - player.x;
const yDistance = voicePosition[1] - player.y;
return Math.hypot(xDistance,yDistance);`,
    ask: ['If `xDistance` is 3 and `yDistance` is -4, what is returned?', 'Why does the minus sign not matter?'],
    answer: ['5. `Math.hypot` is the Pythagorean theorem: √(3² + (-4)²) = √25.',
      'Squaring removes the sign. A voice 4 meters behind is just as far as one 4 meters ahead.'],
  },
  {
    topic: 'JavaScript', kind: 'game',
    code: `const far = voice.far ?? FAR_PROXIMITY;
const near = voice.near ?? NEAR_PROXIMITY;`,
    ask: ['What does `??` do?', 'Only the home voice has `far` set (to 8). What do enemies use?'],
    answer: ['It uses the left side unless that is `null` or `undefined`. In that case it uses the right side.',
      'Enemies have no `far` property, so `voice.far` is `undefined` and they get `FAR_PROXIMITY`, which is 3.'],
  },
  {
    topic: 'JavaScript', kind: 'variation',
    code: `voice.near = 0;

const a = voice.near || NEAR_PROXIMITY;
const b = voice.near ?? NEAR_PROXIMITY;`,
    original: `const near = voice.near ?? NEAR_PROXIMITY;`,
    ask: ['`NEAR_PROXIMITY` is 0.5. What are `a` and `b`?'],
    answer: ['`a` is 0.5 and `b` is 0.',
      '`||` rejects every falsy value, and 0 is falsy. `??` rejects only `null` and `undefined`, so a real setting of 0 is kept.'],
  },
  {
    topic: 'JavaScript', kind: 'game',
    code: `// far = 3, near = 0.5
p = (far - distance) / (far - near);`,
    ask: ['What is `p` when `distance` is 1.75?', 'What is `p` at the two edges, 3 and 0.5?'],
    answer: ['(3 - 1.75) / (3 - 0.5) = 1.25 / 2.5 = 0.5. The player is halfway through the transition.',
      'At 3 it is 0, and at 0.5 it is 1. That matches the `if` branches on each side, so there is no sudden jump.'],
  },
  {
    topic: 'JavaScript', kind: 'variation',
    code: `if(distance >= far){
  p = 0;
}else if(distance <= near){
  p = 1;
}else{
  p = (distance - near) / (far - near);
}`,
    original: `if(distance >= far){
  p = 0;
}else if(distance <= near){
  p = 1;
}else{//transition region
  p = (far - distance) / (far - near);
}`,
    ask: ['What does the changed line in the last branch do to `p`?', 'What would you hear as you walk toward an enemy?'],
    answer: ['It turns `p` backward: it gives almost 1 near the `far` edge and almost 0 near the `near` edge.',
      'The enemy would suddenly speed up at the far edge, slow down as you got closer, then suddenly speed up again when you were very close.'],
  },
  {
    topic: 'JavaScript', kind: 'game',
    code: `voices.forEach((voice) => voice.stop());`,
    ask: ['Say in words what this line does.', 'Why can one line stop enemies and home, even though they are built differently?'],
    answer: ['For each item in `voices`, call its `stop` method.',
      'Every voice function returns an object with the same method names. The caller does not need to know that home has four layers inside and an enemy has one.'],
  },
  {
    topic: 'JavaScript', kind: 'variation',
    code: `function makeVoice(position) {
  return {
    position: position,
    setPosition(x, y){ position = [x, y]; },
    getPosition(){ return position; },
  };
}
const v = makeVoice([0, 0]);
v.setPosition(5, 5);`,
    original: `function makeLoopVoice(buffer, position = [0,0], volume = 0.5) {
  // ...
  return {
    setPosition(x, y){
      source.setPosition(x, 0, y);
      position = [x, y];
    },

    getPosition(){
      return position;
    },
    // ...
  };
}`,
    ask: ['What is `v.getPosition()`? What is `v.position`?', 'Why are they different?'],
    answer: ['`v.getPosition()` is `[5, 5]`, but `v.position` is still `[0, 0]`.',
      'The property was filled in once, when the object was made. `setPosition` changes the variable inside the function, and `getPosition` reads that same variable. A function that remembers a variable like this is called a closure.'],
  },

  // ---------- Page & screens ----------
  {
    topic: 'Page & screens', kind: 'game',
    code: `for (const key of ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']) {
  art.classList.toggle(key, keys[key] === true);
}`,
    ask: ['What does the second argument of `toggle` do?'],
    answer: ['It decides the result instead of flipping: `true` makes sure the class is there, `false` makes sure it is not.',
      'So the drawing has the class `ArrowUp` exactly while that key is held, and the CSS lights up the matching arrow.'],
  },
  {
    topic: 'Page & screens', kind: 'variation',
    code: `// called every frame
art.classList.toggle(key, keys[key]);`,
    original: `art.classList.toggle(key, keys[key] === true);`,
    ask: ['The game just loaded and Up has never been pressed. What is `keys[\'ArrowUp\']`?', 'What would you see on the screen?'],
    answer: ['`undefined`, because nothing has been stored for that key yet.',
      'Passing `undefined` is like leaving the argument out, so `toggle` flips the class every frame and the arrow flickers. `=== true` turns `undefined` into `false`.'],
  },
  {
    topic: 'Page & screens', kind: 'game',
    code: `function showScreen(id){
  for(const page of document.querySelectorAll('.screen')){
    if(page.id === id){
      page.hidden = false;
    }else{
      page.hidden = true;
    }
  }
}`,
    ask: ['What does `querySelectorAll(\'.screen\')` return?', 'Why loop over every screen instead of just showing one?'],
    answer: ['All elements with the class `screen`: the title, playing and win screens.',
      'The other screens must be hidden too. With the loop you never need to know which screen was showing before.'],
  },
  {
    topic: 'Page & screens', kind: 'variation',
    code: `function showScreen(id){
  for(const page of document.querySelectorAll('.screen')){
    page.hidden = page.id !== id;
  }
}`,
    original: `function showScreen(id){
  for(const page of document.querySelectorAll('.screen')){
    if(page.id === id){
      page.hidden = false;
    }else{
      page.hidden = true;
    }
  }
}`,
    ask: ['Does this do the same thing as your version?', 'What kind of value is `page.id !== id`?'],
    answer: ['Yes. A screen is hidden exactly when its id is not the one we want.',
      'It is a boolean, `true` or `false`, so it can be stored directly in `hidden` without an `if`.'],
  },
  {
    topic: 'Page & screens', kind: 'variation',
    code: `showScreen('win-screen');`,
    original: `showScreen('won-screen');`,
    ask: ['What does the player see?', 'Will there be an error in the console?'],
    answer: ['An empty dark page. No screen matches the id, so every screen gets hidden.',
      'No error. Comparing two different strings is perfectly legal, which makes typos like this hard to spot.'],
  },
  {
    topic: 'Page & screens', kind: 'game',
    code: `function toggleMinimap(){
  const minimap = document.getElementById('minimap');
  minimap.hidden = !minimap.hidden;
}`,
    ask: ['What does `!` do here?', 'The map is hidden. What is `minimap.hidden` after two clicks?'],
    answer: ['`!` means "not". It turns `true` into `false` and `false` into `true`.',
      '`true`, hidden again. The first click shows the map and the second hides it.'],
  },
  {
    topic: 'Page & screens', kind: 'game',
    code: `document.getElementById('play-again').addEventListener('click', start);
document.getElementById('menu').addEventListener('click',() => showScreen('title-screen'));`,
    ask: ['Why does the second line need `() =>` but the first does not?'],
    answer: ['`addEventListener` needs a function to call later. `start` already is one.',
      '`showScreen` needs an argument, so it is wrapped in a small new function that calls it with `\'title-screen\'` when the click happens.'],
  },
  {
    topic: 'Page & screens', kind: 'variation',
    code: `document.getElementById('menu')
  .addEventListener('click', showScreen('title-screen'));`,
    original: `document.getElementById('menu').addEventListener('click',() => showScreen('title-screen'));`,
    ask: ['When does `showScreen` run?', 'What happens when you click the menu button?'],
    answer: ['Immediately, when this line runs, because of the parentheses.',
      'Nothing. `showScreen` returns `undefined`, so no function was given to the listener.'],
  },

  // ---------- Loading & async ----------
  {
    topic: 'Loading & async', kind: 'game',
    code: `async function loadDrawing(parentId, path){
  const parent = document.getElementById(parentId);
  const response = await fetch(path);
  const svgArt = await response.text();
  parent.innerHTML = svgArt;
}`,
    ask: ['What does each `await` wait for?', 'What does the last line do?'],
    answer: ['The first waits for the server to start answering. The second waits for the whole file to arrive as text.',
      'It puts the SVG text inside the parent element. The browser turns it into real elements, so CSS and `getElementById` can reach the shapes.'],
  },
  {
    topic: 'Loading & async', kind: 'variation',
    code: `async function loadDrawing(parentId, path){
  const parent = document.getElementById(parentId);
  const response = await fetch(path);
  const svgArt = response.text();
  parent.innerHTML = svgArt;
}`,
    original: `async function loadDrawing(parentId, path){
  const parent = document.getElementById(parentId);
  const response = await fetch(path);
  const svgArt = await response.text();
  parent.innerHTML = svgArt;
}`,
    ask: ['What does `svgArt` hold without the second `await`?', 'What appears on the page?'],
    answer: ['A Promise: a placeholder for a value that has not arrived yet. `await` is what waits for the real value.',
      'The text "[object Promise]", because `innerHTML` turns whatever it gets into text.'],
  },
  {
    topic: 'Loading & async', kind: 'variation',
    code: `async function loadScreens(){
  loadDrawing("title-art", "images/title.svg");
  document.getElementById('start').addEventListener('click', start);
}`,
    original: `async function loadScreens(){
  await loadDrawing("title-art", "images/title.svg");
  document.getElementById('start').addEventListener('click', start);
  // ...
}`,
    ask: ['The start button is inside `title.svg`. What goes wrong in the variation?', 'How does `await` in the original prevent it?'],
    answer: ['Without `await`, the second line runs before the drawing has loaded. `getElementById(\'start\')` returns `null`, and calling `addEventListener` on `null` throws a TypeError.',
      '`await` pauses `loadScreens` until the drawing is on the page, so the button exists before the code looks for it.'],
  },
  {
    topic: 'Loading & async', kind: 'game',
    code: `const response = await fetch(soundPath);
const arrayBuffer = await response.arrayBuffer();
const buffer = await ctx.decodeAudioData(arrayBuffer);
audioBuffers.push(buffer);`,
    ask: ['What do you have after each of the first three lines?'],
    answer: ['1. The server\'s response, like an unopened package.',
      '2. The raw bytes of the file, still in WAV or MP3 format.',
      '3. An AudioBuffer: decoded samples that Web Audio can play.'],
  },
  {
    topic: 'Loading & async', kind: 'variation',
    code: `async function loadAudioBuffers(){
  soundPaths.forEach(async (soundPath) => {
    const response = await fetch(soundPath);
    const arrayBuffer = await response.arrayBuffer();
    audioBuffers.push(await ctx.decodeAudioData(arrayBuffer));
  });
}`,
    original: `async function loadAudioBuffers(){
  // ...
  for (const soundPath of soundPaths) {
    const response = await fetch(soundPath);
    const arrayBuffer = await response.arrayBuffer();
    const buffer = await ctx.decodeAudioData(arrayBuffer);
    audioBuffers.push(buffer);
  }
}`,
    ask: ['Is `audioBuffers[4]` still sure to be the home sound?', 'Does `await loadAudioBuffers()` still wait for the sounds?'],
    answer: ['No. All the files load at the same time, and whichever finishes first is pushed first.',
      'No. `forEach` does not wait for async functions, so `start` would continue with an empty array. Your `for...of` loop waits for each file and keeps the order.'],
  },
  {
    topic: 'Loading & async', kind: 'game',
    code: `if (ctx == null) {
  // first Start click: create the AudioContext and scene
  setup();
  await loadAudioBuffers();
}`,
    ask: ['Why is this inside an `if`?', 'Why wait for the Start click instead of doing it when the page loads?'],
    answer: ['`start` runs again for every new game. One AudioContext and one set of loaded sounds are enough for all of them.',
      'Browsers block sound until the user interacts with the page, for example by clicking.'],
  },

  // ---------- Sound ----------
  {
    topic: 'Sound', kind: 'game',
    code: `osc.type = 'sawtooth';
osc.frequency.value = frequency;
// ...
osc2.frequency.value = frequency * 3 / 2;`,
    ask: ['What is the difference between `osc`, `osc.frequency` and `osc.frequency.value`?', 'If `frequency` is 220, what is `osc2`, and what interval is that?'],
    answer: ['`osc` is the audio node, `osc.frequency` is one knob on it (an AudioParam), and `.value` is where the knob is set.',
      '330 Hz. The ratio 3:2 is a perfect fifth.'],
  },
  {
    topic: 'Sound', kind: 'game',
    code: `gain.gain.value = 0.5;

const lfo = ctx.createOscillator();
lfo.type = 'sawtooth';
lfo.frequency.value = 4;
const lfoDepth = ctx.createGain();
lfoDepth.gain.value = -0.5;
lfo.connect(lfoDepth).connect(gain.gain);`,
    ask: ['Between which two values does the volume move, and how often?', 'Why is the depth negative?'],
    answer: ['Between 0 and 1, four times per second. The LFO goes from -1 to 1, the depth scales that to ±0.5, and it is added to the 0.5 already there.',
      'A sawtooth rises slowly and drops suddenly. The minus sign flips it, so each pulse starts loud and fades out, like a plucked note.'],
  },
  {
    topic: 'Sound', kind: 'variation',
    code: `lfo.connect(lfoDepth).connect(gain);`,
    original: `lfo.connect(lfoDepth).connect(gain.gain);`,
    ask: ['What is the difference between connecting to `gain` and to `gain.gain`?', 'Will the sound still pulse?'],
    answer: ['`gain` is the node, so a signal connected to it passes through as sound. `gain.gain` is its volume knob, so a signal connected to that turns the knob.',
      'No. The LFO is just mixed in with the oscillators, and nothing changes the volume any more.'],
  },
  {
    topic: 'Sound', kind: 'game',
    code: `modulator.connect(modDepth);
modDepth.connect(carrier.frequency);

carrier.connect(source.input);`,
    ask: ['Which oscillator do you actually hear?', 'If the carrier is 200 Hz and `modDepth.gain` is 50, what range does the carrier\'s frequency cover?'],
    answer: ['The carrier. The modulator is never connected to the output. It only moves the carrier\'s frequency.',
      '150 to 250 Hz. The modulator swings between -1 and 1, and the depth scales that to ±50 Hz. This is FM synthesis.'],
  },
  {
    topic: 'Sound', kind: 'game',
    code: `setProximity(p){
  loopnode.playbackRate.setTargetAtTime(1+p, ctx.currentTime, 0.1);
},`,
    ask: ['What does an enemy sound like when `p` is 1, compared with `p` = 0?', 'Why use `setTargetAtTime` instead of setting `.value`?'],
    answer: ['The playback rate is 2, so the loop is twice as fast and one octave higher.',
      'It glides to the new value instead of jumping. The 0.1 is a time constant: after 0.1 seconds it has covered about 63% of the way.'],
  },
  {
    topic: 'Sound', kind: 'game',
    code: `const padlow = makeBufferLayer(padBuffer, source, 0.5);
const padmid = makeBufferLayer(padBuffer, source, 1.0);
const padhigh = makeBufferLayer(padBuffer, source, 2.0);`,
    ask: ['All three use the same recording. How do they sound different?', 'Why can they share one `padBuffer`?'],
    answer: ['The last number is the playback rate. 0.5 is an octave lower, 1.0 is the original and 2.0 is an octave higher. Together they make a chord of octaves.',
      'A buffer is only the sound data. Each layer creates its own buffer source node, which is the player that reads that data.'],
  },
  {
    topic: 'Sound', kind: 'game',
    code: `setProximity(p){
  mainloop.setGain(1.5 * (1 - Math.pow(p,3)));
  padlow.setGain(0.5 * p);
  padmid.setGain(0.35 * Math.pow(p,3));
  padhigh.setGain(0.5 * Math.pow(p,7));
},`,
    ask: ['Which layers do you hear when `p` is 0, and when `p` is 1?', 'Why use `Math.pow(p,7)` for the high pad?'],
    answer: ['At 0 you hear only the main loop, at 1.5. At 1 the main loop is silent and all three pads play.',
      'A high power stays near 0 until `p` is almost 1. At `p` = 0.5 it is only about 0.008, so the high pad appears just before you reach home, as a reward.'],
  },
  {
    topic: 'Sound', kind: 'variation',
    code: `setActive(active){
  if(active){
    loopnode.start();
  }else{
    loopnode.stop();
  }
},`,
    original: `setActive(active){
  if(active){
    source.setGain(volume);
  }else{
    source.setGain(0);
  }
},`,
    ask: ['The loop was already started once. What happens when you turn the voice off and on again?', 'How does your version avoid this?'],
    answer: ['`start()` throws an error. A buffer source or oscillator can only be started once, and after `stop()` it is finished for good.',
      'Your version leaves the loop running and sets the gain to 0 or back to `volume`.'],
  },

  // ---------- CSS ----------
  {
    topic: 'CSS & animation', kind: 'game',
    code: `.ArrowUp #arrow_up { opacity: 1!important; }`,
    ask: ['What does the space between `.ArrowUp` and `#arrow_up` mean?', 'What would `.ArrowUp#arrow_up`, with no space, match?'],
    answer: ['"Inside". It matches the element with id `arrow_up` when something around it has the class `ArrowUp`.',
      'One element that has both the id and the class. The class is on `#playing-art`, not on the arrow, so it would match nothing.'],
  },
  {
    topic: 'CSS & animation', kind: 'variation',
    code: `#boom {
  animation: boom-burst 0.7s ease-out;
  transform-origin: center;
}`,
    original: `#boom {
  animation: boom-burst 0.7s ease-out;
  transform-box: fill-box;
  transform-origin: center;
}`,
    ask: ['`transform-box: fill-box` was removed. What does `center` mean now?', 'How does the explosion look different?'],
    answer: ['The center of the whole SVG drawing instead of the center of the explosion. That is the default for shapes inside an SVG.',
      'Unless it sits in the middle of the drawing, it slides outward from the middle as it grows, instead of bursting in place.'],
  },
];
