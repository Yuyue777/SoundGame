// THIS FILE IS THE PRIMARY FILE HAND_CODED BY SUSIE(YUYUE)
// Both "yuyue777"and "Susie" refer to the same author(me) - Different Git usernames on two computers


// Audio-only navigation game: input, game loop, and voice factories.
let ctx, scene, voices = [], statusBox;
let keys = {};
let audioBuffers = [];
let playing = false;
let homeVoice;

// heading is in radians from +x; π/2 faces +y (forward)
const START =  { x: 0, y: 0, heading: Math.PI / 2};
let player;
const speed = 3; // meters per second
const turnspeed = 2;

//range of distance of Enemies
const ENEMY_DISTANCES = [ [3.5, 5], [6, 7.5], [8, 9.5], [10, 11.5] ]; 
const HOME_DISTANCE = 13;

//Proximity range for enemies voices
//equal or smaller than NEAR -> full proximity effect
//equal or bigger than FAR -> no proximity effect
//between NEAR and FAR -> partial proximity effect
const NEAR_PROXIMITY = 0.5;
const FAR_PROXIMITY = 3;
const WIN_RADIUS = 1.5;

async function loadScreens(){
  await loadDrawing("title-art", "images/title.svg");
  document.getElementById('start').addEventListener('click', start);

  await loadDrawing("playing-art", "images/ingame.svg")
  document.getElementById('map').addEventListener('click', toggleMinimap);
  document.getElementById('end').addEventListener('click', end);

  await loadDrawing("won-art", "images/win.svg")
  document.getElementById('play-again').addEventListener('click', start);
  document.getElementById('menu').addEventListener('click',() => showScreen('title-screen'));
}

loadScreens();


window.addEventListener('keydown', (e) => {
  keys[e.key] = true;
});


window.addEventListener('keyup', (e) => {
  keys[e.key] = false;
});


let lastTime;  // timestamp of the previous frame, in seconds; undefined until the first frame runs

function showHeldArrows() {
  const art = document.getElementById('playing-art');
  for (const key of ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']) {
    art.classList.toggle(key, keys[key] === true);
  }
}

function tick(now) {
  // timing calculations
  const t = now / 1000;
  const dt = lastTime == null ? 0 : t - lastTime;
  lastTime = t;

  showHeldArrows();
  
  if (keys['ArrowUp']) {
    player.x += speed * dt * Math.cos(player.heading);
    player.y += speed * dt * Math.sin(player.heading);
  }

  if (keys['ArrowDown']) {
    player.x -= speed * dt * Math.cos(player.heading);
    player.y -= speed * dt * Math.sin(player.heading);
  }

  if (keys['ArrowLeft']) {
    player.heading += turnspeed * dt;
  }

  if (keys['ArrowRight']) {
    player.heading -= turnspeed * dt;
  }

  if (keys['1']) {
    voices[0].setActive(true);
  }
  if (keys['2']) {
    voices[0].setActive(false);
  }
  if (keys['3']) {
    voices[1].setActive(true);
  }
  if (keys['4']) {
    voices[1].setActive(false);
  }


  
  setStatus(`player position ${JSON.stringify(player)}`);

  // Teacher Note: Resonance uses a left-handed coordinate system for placing sources, following
  // game-engine convention: +x right, +y up, +z forward, so our game (x, y) is its (x, 0, y).
  // But following web audio, setListenerOrientation uses a right-handed coordinate system where right = forward × up,
  // which comes out backwards for those axes, so we pass up as (0, -1, 0) to make it point the right way.
  scene.setListenerPosition(player.x, 0, player.y);
  scene.setListenerOrientation(Math.cos(player.heading), 0, Math.sin(player.heading),  0, -1, 0);

  setVoiceProximities();
  // setStatus(dt);
  if (distanceToVoice(homeVoice) <= WIN_RADIUS){
    win();
  }

  drawMinimap(player, voices, 4); // 4 = homeIndex, which voice is the home sound

  if(playing){
    requestAnimationFrame(tick);
  }
}

function setVoiceProximities(){
  //for each voices:
  //calculate distance from the voice
  //tell the voice how close to it you are 
   for (const voice of voices) {
    const distance =distanceToVoice(voice);
    const far = voice.far ?? FAR_PROXIMITY;
    const near = voice.near ?? NEAR_PROXIMITY;

    let p;
    if(distance >= far){
      p = 0;
    }else if(distance <= near){
      p = 1;
    }else{//transition region
      p = (far - distance) / (far - near); 
    }

    voice.setProximity(p);
   }
}

function distanceToVoice(voice){
  const voicePosition  = voice.getPosition();
  const xDistance = voicePosition[0] - player.x;
  const yDistance = voicePosition[1] - player.y;
  return Math.hypot(xDistance,yDistance);
}


async function start() {
  document.getElementById('minimap').hidden = true;
  
  statusBox = document.getElementById('status');

  if (ctx == null) {
    // first Start click: create the AudioContext and scene
    setup();
    await loadAudioBuffers();
  }

  player =  {...START};

  voices.forEach((voice) => voice.stop());
  const enemyPositions = getEnemyPositions();  
  const homePosition =  positionAround(HOME_DISTANCE, randomBetween(0,2 * Math.PI));
  homeVoice = makeHomeVoice(audioBuffers[4],audioBuffers[5], homePosition);
  voices = [
    makeLoopVoice(audioBuffers[0], enemyPositions[0]), 
    makeLoopVoice(audioBuffers[1], enemyPositions[1]), 
    makeLoopVoice(audioBuffers[2], enemyPositions[2]),
    makeLoopVoice(audioBuffers[3], enemyPositions[3]),
    homeVoice, 
  ];
  homeVoice.far = 8;
  
  if(!playing){
    playing = true;
    lastTime = null;
    requestAnimationFrame(tick);
  }

  showScreen('playing-screen');

}

function getEnemyPositions(){
  positions = [];

  for (const distanceRange of ENEMY_DISTANCES){

    const distance = randomBetween(distanceRange[0], distanceRange[1]);
    const angle =   randomBetween(0, 2 * Math.PI);
    const position = positionAround(distance, angle);
    positions.push(position);
  }
  return positions;
}


function  randomBetween(min, max){
  let result;  
  result =  Math.random() * (max - min )+ min; 
  return result;
}

function positionAround(distance, angle){
  const x  = START.x +distance* Math.cos(angle);
  const y = START.y + distance* Math.sin(angle);
  return [x, y]
}



async function loadAudioBuffers(){
  const soundPaths = ["Sounds/ScaryLoop1.wav", "Sounds/ScaryLoop2.wav", "Sounds/ScaryLoop3.wav", "Sounds/ScaryLoop4.wav", "Sounds/home.mp3", "Sounds/home_averaged.wav"];

 for (const soundPath of soundPaths) {
  const response = await fetch(soundPath);//server response:unopen package
  const arrayBuffer = await response.arrayBuffer();//open the package get the raw Binary 
  const buffer = await ctx.decodeAudioData(arrayBuffer);//translate binary to web audio language, (parse metadata)
  audioBuffers.push(buffer);//put playable sound data in audioBuffers
 }

}

function setStatus(statusText) {
  statusBox.textContent = statusText;
}

function showScreen(id){
  for(const page of document.querySelectorAll('.screen')){
    if(page.id === id){
      page.hidden = false;
    }else{
      page.hidden = true;
    }
  }
}

function toggleMinimap(){
  const minimap = document.getElementById('minimap');
  minimap.hidden = !minimap.hidden;
}

function setup() {

  // AudioContext must be created inside a user-gesture handler so the browser allows audio
  // this is called from start() which is a button click
  ctx = new (window.AudioContext || window.webkitAudioContext)();

  // One Resonance Audio scene per context. Its output is the only thing
  // we connect to ctx.destination; every sound goes through it.
  scene = new ResonanceAudio(ctx);

  installAirAbsorption(scene, ctx, { cut: 30, fadeStart: 0.3, reverbFar: 0, reverbCurve: 0.3 });
  installFrontBack(scene, ctx, {cut: 15, corner:3000});
  
  // Define materials for each of the room’s six surfaces.
  // Room materials have different acoustic reflectivity.
  // possible materials: 'brick-bare', 'curtain-heavy', 'marble', 'glass-thin', 'grass', 'transparent'
  let material = 'grass'
  let roomMaterials = {
    // Room wall materials
    left: 'transparent',
    right: 'transparent',
    front: 'transparent',
    back: 'transparent',
    // Room floor
    down: material,
    // Room ceiling
    up: material,
  };

  let roomDimensions = {
    width: 100,
    height: 3,
    depth: 100,
  };

  scene.setRoomProperties(roomDimensions, roomMaterials);

  // take the output of the scene and connect to speakers
  scene.output.connect(ctx.destination);
}

function makeSawVoice(frequency,position = [0,0]){
  let volume = 0.1;
  // Resonance axes: +x right, +y up, +z forward.
  const source = scene.createSource();
  source.setPosition(position[0], 0, position[1]);
  source.setMaxDistance(25);
  source.setGain(volume);

  // two sawtooth oscillators a fifth apart
  const osc = ctx.createOscillator();

  osc.type = 'sawtooth';
  osc.frequency.value = frequency;

  //osc is the audio node, the synth component itself
  //osc.frequency is the AudioParameter, a specific knob on that synth component 
  //osc.frequency.value is the where that knob is set to

  const osc2 = ctx.createOscillator();
  osc2.type = 'sawtooth';
  osc2.frequency.value = frequency * 3 / 2;

  // half volume; the LFO below pulses this gain
  const gain = ctx.createGain();
  gain.gain.value = 0.5;

  const lfo = ctx.createOscillator();
  lfo.type = 'sawtooth';
  lfo.frequency.value = 4;
  const lfoDepth = ctx.createGain();
  lfoDepth.gain.value = -0.5;
  lfo.connect(lfoDepth).connect(gain.gain);
  lfo.start();

  osc.connect(gain).connect(source.input);
  osc2.connect(gain);
  osc.start();
  osc2.start();

  return{
    setPosition(x, y){
      source.setPosition(x, 0, y);
      position = [x, y];
    },

    getPosition(){
      return position;
    },

    setActive(active){
      if(active){
        source.setGain(volume);
      }else{
        source.setGain(0);
      }
    },

    setProximity(p){

    },

    stop(){
      osc.stop();
      osc2.stop();
      lfo.stop();

    }
  };

}

function makeFmVoice(carrierFrequency, modulatorFrequency, modulatorIndex, volume , position = [0,0]){

  const source = scene.createSource();
  source.setPosition(position[0], 0, position[1]);
  source.setMaxDistance(25);
  source.setGain(volume);


  const carrier = ctx. createOscillator();
  const modulator = ctx. createOscillator();
  const modDepth = ctx. createGain();

  carrier.frequency.value = carrierFrequency;
  modulator.frequency.value = modulatorFrequency;
  modDepth.gain.value = modulatorIndex;


  modulator.connect(modDepth);
  modDepth.connect(carrier.frequency);

  carrier.connect(source.input);

  carrier.start();
  modulator.start();

 return{
    setPosition(x, y){
      source.setPosition(x, 0, y);
      position = [x, y];
    },

     getPosition(){
      return position;
    },

    setActive(active){
      if(active){
        source.setGain(volume);
      }else{
        source.setGain(0);
      }
    },

    setProximity(p){

    },

    stop(){
      carrier.stop();
      modulator.stop();
    }
  };

}

function makeLoopVoice(buffer, position = [0,0], volume = 0.5) {

  const source = scene.createSource();
  source.setPosition(position[0], 0, position[1]);
  source.setMaxDistance(25);
  source.setGain(volume);

  const loopnode = ctx.createBufferSource();
  loopnode.buffer = buffer;
  loopnode.loop = true;
  loopnode.connect(source.input);
  loopnode.start();

  return {
    setPosition(x, y){
      source.setPosition(x, 0, y);
      position = [x, y];
    },

    getPosition(){
      return position;
    },

    setActive(active){
      if(active){
        source.setGain(volume);
      }else{
        source.setGain(0);
      }
    },

    setProximity(p){
      loopnode.playbackRate.setTargetAtTime(1+p, ctx.currentTime, 0.1);//schedule a smooth transition
    },

    stop(){
      loopnode.stop();
    }
  };
}

function makeBufferLayer(buffer,source, playbackRate = 1){
  const bufferSourceNode = ctx.createBufferSource();
  bufferSourceNode.buffer = buffer;
  bufferSourceNode.loop = true;
  bufferSourceNode.playbackRate.value = playbackRate;
  const gainNode = ctx.createGain();
  gainNode.gain.value = 0;
  bufferSourceNode.connect(gainNode);
  gainNode.connect(source.input);
  bufferSourceNode.start();
  return {
    bufferSourceNode, 
    setGain(g){
      gainNode.gain.setTargetAtTime(g, ctx.currentTime, 0.1);
    },
  }
}

function makeHomeVoice(mainBuffer,padBuffer, position = [0,0], volume = 0.5) {

  const source = scene.createSource();
  source.setPosition(position[0], 0, position[1]);
  source.setMaxDistance(25);
  source.setGain(volume);

  const mainloop = makeBufferLayer(mainBuffer, source);
  const padlow = makeBufferLayer(padBuffer, source, 0.5);
  const padmid = makeBufferLayer(padBuffer, source, 1.0);
  const padhigh = makeBufferLayer(padBuffer, source, 2.0);

  return {
    setPosition(x, y){
      source.setPosition(x, 0, y);
      position = [x, y];
    },

    getPosition(){
      return position;
    },

    setActive(active){
      if(active){
        source.setGain(volume);
      }else{
        source.setGain(0);
      }
    },

    setProximity(p){
      mainloop.setGain(1.5 * (1 - Math.pow(p,3)));
      padlow.setGain(0.5 * p);
      padmid.setGain(0.35 * Math.pow(p,3));
      padhigh.setGain(0.5 * Math.pow(p,7)); //schedule a smooth transition
    },

    stop(){
      mainloop.bufferSourceNode.stop();
      padlow.bufferSourceNode.stop();
      padmid.bufferSourceNode.stop();
      padhigh.bufferSourceNode.stop();
    }
  };
}

function win(){
  voices.forEach((voice) => voice.stop());
  showScreen('won-screen');
  playing = false;
}

function end(){
  voices.forEach((voice) => voice.stop());
  showScreen('title-screen');
  playing = false;
}