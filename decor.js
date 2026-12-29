// fitStage() WRITTEN BY CLAUDE (AI), under Marc Evanstein's guidance.
// loadDrawing() written by Susie.

// Scales the 1280×800 stage to fit the window, and loads the SVG drawings
// into the page.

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

fitStage();
window.addEventListener('resize', fitStage);
