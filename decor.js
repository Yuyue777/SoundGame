// Screen decoration: builds the repeated pieces (stars, sound bars, confetti,
// fireworks) and scales the 1280×800 stage to fit the window. All motion is
// CSS animation in style.css; this file only creates elements once at load.

// Make a <div> with a class and inline styles, and add it to `parent`.
function addBlock(parent, className, style) {
  const div = document.createElement('div');
  div.className = className;
  Object.assign(div.style, style);
  parent.appendChild(div);
  return div;
}

function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  document.getElementById('stage').style.transform = `translate(-50%, -50%) scale(${scale})`;
}


async function loadDrawing(parentId, path){
  const parent = document.getElementById(parentId);
  const response = await fetch(path);
  const svgArt = await response.text();
  parent.innerHTML = svgArt;
}

// loadDrawing("title-art", "images/title.svg");

fitStage();
window.addEventListener('resize', fitStage);
