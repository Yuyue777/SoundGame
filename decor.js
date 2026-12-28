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


// Playing: faint twinkling stars.
function buildNightStars() {
  const parent = document.getElementById('night-stars');
  const positions = [[120, 90], [480, 60], [860, 70], [1200, 320], [90, 640], [560, 690], [1000, 520], [260, 330], [760, 470]];
  positions.forEach(([x, y], i) => {
    addBlock(parent, 'night-star', {
      left: x + 'px', top: y + 'px',
      background: i % 2 === 0 ? '#C9A5F0' : '#FF9FD2',
      animationDelay: -(i * 1.9) + 's',
    });
  });
}

// Found home: falling confetti, spread across the width.
function buildConfetti() {
  const parent = document.getElementById('confetti');
  const colors = ['#FF6FB5', '#FF9FD2', '#C9A5F0', '#FFE36E', '#FFFFFF', '#9B5FD0'];
  for (let i = 0; i < 30; i++) {
    addBlock(parent, 'confetti', {
      left: (i * 137) % 1260 + 'px',
      width: (i % 2 === 0 ? 10 : 6) + 'px',
      height: (i % 2 === 0 ? 6 : 12) + 'px',
      background: colors[i % colors.length],
      animationDelay: -((i * 0.41) % 5) + 's',
      animationDuration: 4 + (i % 4) * 0.6 + 's',
    });
  }
}

// Found home: five fireworks, each a ring of 12 sparks flying outward.
function buildFireworks() {
  const parent = document.getElementById('fireworks');
  const spots = [[220, 200, '#FF9FD2', 0], [640, 150, '#E9D8FF', 0.7], [1060, 210, '#FF6FB5', 0.35],
                 [300, 470, '#C9A5F0', 1.1], [980, 470, '#FFE36E', 1.5]];
  for (const [x, y, color, delay] of spots) {
    const firework = addBlock(parent, 'firework', { left: x + 'px', top: y + 'px' });
    for (let k = 0; k < 12; k++) {
      const angle = (k / 12) * 2 * Math.PI;
      const radius = k % 2 === 0 ? 110 : 80;
      const spark = addBlock(firework, 'spark', {
        background: k % 3 === 0 ? '#FFFFFF' : color,
        animationDelay: delay + 's',
      });
      // --dx/--dy are where this spark ends up; the `burst` keyframes read them.
      spark.style.setProperty('--dx', Math.round(Math.cos(angle) * radius) + 'px');
      spark.style.setProperty('--dy', Math.round(Math.sin(angle) * radius) + 'px');
    }
  }
}
async function loadDrawing(parentId, path){
  const parent = document.getElementById(parentId);
  const response = await fetch(path);
  const svgArt = await response.text();
  parent.innerHTML = svgArt;
}

// loadDrawing("title-art", "images/title.svg");

buildNightStars();
buildConfetti();
buildFireworks();
fitStage();
window.addEventListener('resize', fitStage);
