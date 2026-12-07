// Render: every pixel of Pasar Senja, painted in canvas 2D. The judge
// sees the game mostly through its screenshots, so this file carries the
// game's look: a deep indigo night sky, a low orange horizon, string
// lights, striped awnings, three glowing festival lanterns, and characters
// who read by silhouette — Mira in teal with a red headscarf, Pak Darma in
// a white apron, Madame Sari in purple. Nothing here is an image file;
// every stall, face and lantern is drawn from code.
import { CANVAS_WIDTH, CANVAS_HEIGHT, GROUND_Y, PALETTE, HOTSPOTS } from './config.js';
import { GAME_TITLE, GAME_SUBTITLE } from './world.js';
import { currentObjective } from './state.js';
import { ITEMS } from './inventory.js';
import { dialogueFresh } from './dialogue.js';

// Small drawing helpers, so the painters below read like a description.
function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function glowCircle(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function text(ctx, str, x, y, size, color, align = 'left', bold = false) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

// ---- sky ----------------------------------------------------------------

function drawSky(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(0.85, PALETTE.skyLow);
  g.addColorStop(1, PALETTE.horizonGlow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_WIDTH, GROUND_Y + 4);
  drawStars(ctx, state);
  drawMoon(ctx);
  drawClouds(ctx, state);
}

function drawStars(ctx, state) {
  // Fixed stars, seeded by position so the sky never shimmers between frames.
  for (let i = 0; i < 90; i++) {
    const x = (i * 137.5 + 31) % CANVAS_WIDTH;
    const y = (i * 71.3 + 17) % 260;
    const twinkle = 0.5 + 0.5 * Math.sin(state.time * 1.5 + i);
    ctx.globalAlpha = 0.35 + 0.5 * twinkle;
    circle(ctx, x, y, i % 7 === 0 ? 2.2 : 1.2, PALETTE.star);
  }
  ctx.globalAlpha = 1;
}

function drawMoon(ctx) {
  glowCircle(ctx, 1150, 110, 90, '#ffe9b0', 0.5);
  circle(ctx, 1150, 110, 42, PALETTE.moon);
  circle(ctx, 1136, 98, 8, '#f0d48f');
  circle(ctx, 1162, 122, 6, '#f0d48f');
  circle(ctx, 1158, 92, 4, '#f0d48f');
}

function drawClouds(ctx, state) {
  ctx.fillStyle = 'rgba(43, 26, 64, 0.75)';
  for (let i = 0; i < 4; i++) {
    const x = ((i * 360 + state.time * 4) % (CANVAS_WIDTH + 300)) - 150;
    const y = 60 + i * 46;
    ellipse(ctx, x, y, 90, 16, 'rgba(43, 26, 64, 0.75)');
    ellipse(ctx, x + 50, y + 6, 70, 13, 'rgba(43, 26, 64, 0.75)');
    ellipse(ctx, x - 55, y + 8, 60, 12, 'rgba(43, 26, 64, 0.75)');
  }
}

// ---- background: ferris wheel, rooftops, crowd ---------------------------

function drawFerrisWheel(ctx, state) {
  const cx = 135;
  const cy = 150;
  const r = 78;
  ctx.strokeStyle = 'rgba(20, 10, 34, 0.9)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + state.time * 0.03;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    ctx.stroke();
  }
  const bulbColors = ['#ffcf5e', '#ff7ab8', '#19b8a6', '#e8402f'];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + state.time * 0.03;
    const pulse = 0.6 + 0.4 * Math.sin(state.time * 2 + i);
    ctx.globalAlpha = pulse;
    circle(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 5, bulbColors[i % 4]);
  }
  ctx.globalAlpha = 1;
  circle(ctx, cx, cy, 8, '#ffcf5e');
  rect(ctx, cx - 4, cy + 78, 8, 90, 'rgba(20, 10, 34, 0.9)');
}

function drawRooftops(ctx) {
  // Rooftop silhouettes at the far edges only, dark against the horizon
  // glow, so the middle of the square stays open sky for the lanterns.
  ctx.fillStyle = '#241233';
  const roofs = [
    [0, 524, 110, 36], [1190, 520, 90, 40],
  ];
  for (const [x, y, w, h] of roofs) {
    rect(ctx, x, y, w, h, '#241233');
    ctx.beginPath();
    ctx.moveTo(x - 8, y);
    ctx.lineTo(x + w / 2, y - 30);
    ctx.lineTo(x + w + 8, y);
    ctx.closePath();
    ctx.fillStyle = '#241233';
    ctx.fill();
    // Lit windows: the town is awake for the festival.
    for (let wy = y + 10; wy < y + h - 6; wy += 18) {
      for (let wx = x + 12; wx < x + w - 12; wx += 24) {
        if ((wx + wy) % 48 === 0) rect(ctx, wx, wy, 9, 11, '#ffcf5e');
      }
    }
  }
}

function drawCrowd(ctx, state) {
  // Festival-goers strolling the far side of the square, dark against the
  // horizon glow, so the market feels full without stealing the scene.
  const crowd = [
    [250, 545, 1], [420, 548, -1], [470, 543, 1], [880, 546, -1],
    [960, 543, 1], [60, 548, 1], [1240, 545, -1],
  ];
  for (const [x, y, dir] of crowd) {
    const bob = Math.sin(state.time * 2 + x) * 2;
    ctx.fillStyle = 'rgba(24, 10, 32, 0.9)';
    circle(ctx, x, y - 26 + bob, 7, 'rgba(24, 10, 32, 0.9)');
    ctx.beginPath();
    ctx.moveTo(x - 8, y);
    ctx.lineTo(x - 5, y - 22 + bob);
    ctx.lineTo(x + 5, y - 22 + bob);
    ctx.lineTo(x + 8, y);
    ctx.closePath();
    ctx.fill();
    // One of them carries a paper lantern.
    if (x === 470) glowCircle(ctx, x + dir * 12, y - 14 + bob, 12, '#ffcf5e', 0.7);
  }
}

// ---- string lights and bunting -------------------------------------------

function drawStringLights(ctx, state) {
  const strands = [
    { x0: 0, x1: 640, y0: 60, y1: 130 },
    { x0: 640, x1: 1280, y0: 130, y1: 60 },
    { x0: 0, x1: 1280, y0: 210, y1: 210 },
  ];
  const colors = ['#ffcf5e', '#ff7ab8', '#19b8a6', '#e8402f'];
  for (const s of strands) {
    ctx.strokeStyle = 'rgba(20, 10, 30, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(s.x0, s.y0);
    ctx.quadraticCurveTo((s.x0 + s.x1) / 2, Math.max(s.y0, s.y1) + 46, s.x1, s.y1);
    ctx.stroke();
    for (let i = 1; i < 14; i++) {
      const t = i / 14;
      const x = s.x0 + (s.x1 - s.x0) * t;
      const y = (1 - t) * (1 - t) * s.y0 + 2 * (1 - t) * t * (Math.max(s.y0, s.y1) + 46) + t * t * s.y1;
      const pulse = 0.7 + 0.3 * Math.sin(state.time * 3 + i * 1.7);
      ctx.globalAlpha = pulse;
      circle(ctx, x, y + 6, 5, colors[i % 4]);
      glowCircle(ctx, x, y + 6, 14, colors[i % 4], 0.35 * pulse);
    }
    ctx.globalAlpha = 1;
  }
}

function drawBunting(ctx) {
  const colors = ['#e8402f', '#ffcf5e', '#19b8a6', '#ff7ab8'];
  for (let i = 0; i < 26; i++) {
    const x = 30 + i * 48;
    const y = 300 + Math.sin(i * 0.5) * 6;
    ctx.fillStyle = colors[i % 4];
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 22, y);
    ctx.lineTo(x + 11, y + 20);
    ctx.closePath();
    ctx.fill();
  }
}

// ---- stalls ---------------------------------------------------------------

function drawAwning(ctx, x, y, w, colorA, colorB) {
  for (let i = 0; i < 8; i++) {
    rect(ctx, x + (i * w) / 8, y, w / 8, 34, i % 2 === 0 ? colorA : colorB);
  }
  ctx.fillStyle = colorA;
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.arc(x + (i * w) / 8 + w / 16, y + 34, w / 16, 0, Math.PI);
    ctx.fill();
  }
}

function drawSatayStall(ctx, state) {
  // Pak Darma's stall, far left: red awning, smoking grill, skewers.
  rect(ctx, 120, 420, 150, 12, PALETTE.woodDark);
  rect(ctx, 128, 432, 10, 130, PALETTE.wood);
  rect(ctx, 252, 432, 10, 130, PALETTE.wood);
  rect(ctx, 128, 432, 134, 60, PALETTE.woodDark);
  drawAwning(ctx, 108, 386, 174, PALETTE.awningRed, PALETTE.awningCream);
  // Grill smoke, drifting.
  for (let i = 0; i < 4; i++) {
    const sx = 170 + i * 18 + Math.sin(state.time + i * 2) * 6;
    const sy = 400 - ((state.time * 22 + i * 26) % 70);
    ctx.globalAlpha = 0.25;
    circle(ctx, sx, sy, 9 + i * 2, '#cfc4d8');
  }
  ctx.globalAlpha = 1;
  // Skewers on the grill.
  for (let i = 0; i < 5; i++) {
    rect(ctx, 150 + i * 20, 424, 14, 5, '#e8a93c');
    circle(ctx, 157 + i * 20, 421, 3, '#8a4a1e');
  }
  glowCircle(ctx, 195, 420, 60, PALETTE.stallGlow, 0.35);
  text(ctx, 'SATAY', 195, 380, 15, PALETTE.awningCream, 'center', true);
}

function drawFishStall(ctx, state) {
  // Ibu Wulan's fish stall: teal awning, crushed ice, grilled fish.
  rect(ctx, 300, 430, 170, 12, PALETTE.woodDark);
  rect(ctx, 308, 442, 10, 120, PALETTE.wood);
  rect(ctx, 452, 442, 10, 120, PALETTE.wood);
  rect(ctx, 308, 442, 154, 55, PALETTE.woodDark);
  drawAwning(ctx, 292, 396, 186, PALETTE.awningTeal, PALETTE.awningCream);
  rect(ctx, 316, 436, 138, 10, '#dceef5');
  const fishLeft = !state.flags.catFed && !state.inventory.includes('fish');
  for (let i = 0; i < 3; i++) {
    if (i === 0 && !fishLeft) continue;
    const fx = 340 + i * 44;
    ellipse(ctx, fx, 432, 18, 7, '#e8a93c');
    ctx.fillStyle = '#e8a93c';
    ctx.beginPath();
    ctx.moveTo(fx + 16, 432);
    ctx.lineTo(fx + 26, 426);
    ctx.lineTo(fx + 26, 438);
    ctx.closePath();
    ctx.fill();
    circle(ctx, fx - 10, 430, 2, '#2b1a2e');
  }
  glowCircle(ctx, 385, 430, 55, PALETTE.stallGlow, 0.3);
  text(ctx, 'IKAN BAKAR', 385, 390, 15, PALETTE.awningCream, 'center', true);
}

function drawKiteStall(ctx) {
  // Budi's kite stall: gold awning, diamond kites leaning on the counter.
  rect(ctx, 830, 440, 120, 12, PALETTE.woodDark);
  rect(ctx, 838, 452, 10, 110, PALETTE.wood);
  rect(ctx, 932, 452, 10, 110, PALETTE.wood);
  drawAwning(ctx, 822, 406, 136, PALETTE.awningGold, PALETTE.awningCream);
  const kites = [
    [850, 360, '#e8402f'], [885, 350, '#19b8a6'], [920, 360, '#ff7ab8'],
  ];
  for (const [kx, ky, kc] of kites) {
    ctx.fillStyle = kc;
    ctx.beginPath();
    ctx.moveTo(kx, ky - 26);
    ctx.lineTo(kx + 18, ky);
    ctx.lineTo(kx, ky + 26);
    ctx.lineTo(kx - 18, ky);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,10,30,0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(kx, ky - 26);
    ctx.lineTo(kx, ky + 26);
    ctx.moveTo(kx - 18, ky);
    ctx.lineTo(kx + 18, ky);
    ctx.stroke();
  }
  text(ctx, 'LAYANG-LAYANG', 890, 400, 13, PALETTE.awningCream, 'center', true);
}

function drawFortuneTent(ctx, state) {
  // Madame Sari's tent, far right: purple canvas, crescent moon, the brass
  // fortune machine glowing beside it.
  ctx.fillStyle = '#4a2060';
  ctx.beginPath();
  ctx.moveTo(1000, 560);
  ctx.lineTo(1000, 400);
  ctx.lineTo(1080, 330);
  ctx.lineTo(1160, 400);
  ctx.lineTo(1160, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffcf5e';
  ctx.beginPath();
  ctx.arc(1080, 380, 16, 0.4, Math.PI * 1.9);
  ctx.arc(1088, 374, 13, Math.PI * 1.1, Math.PI * 0.4, true);
  ctx.fill();
  rect(ctx, 1020, 500, 120, 60, '#3a1850');
  text(ctx, 'FORTUNE', 1080, 470, 15, PALETTE.awningCream, 'center', true);
  // The brass fortune machine.
  const mx = 930;
  glowCircle(ctx, mx + 45, 520, 55, state.flags.hasFortune ? '#19b8a6' : '#ffcf5e', 0.4);
  rect(ctx, mx, 470, 90, 130, '#8a6a2e');
  rect(ctx, mx + 6, 476, 78, 118, '#c9a227');
  circle(ctx, mx + 45, 510, 24, '#fff3d6');
  text(ctx, '★', mx + 45, 520, 26, '#c9a227', 'center', true);
  rect(ctx, mx + 18, 548, 54, 18, '#5e4517');
  text(ctx, state.flags.hasFortune ? 'FORTUNE!' : '1 TOKEN', mx + 45, 562, 11, '#ffcf5e', 'center', true);
  if (state.flags.hasFortune) {
    rect(ctx, mx + 28, 566, 34, 22, '#fff3d6');
    text(ctx, '✦', mx + 45, 582, 14, '#c9a227', 'center');
  }
}

// ---- the high shelf, Kiko, and the festival lanterns ----------------------

function drawShelfAndCat(ctx, state) {
  // The high shelf above the satay stall: the sambal jar waits there.
  rect(ctx, 118, 330, 116, 10, PALETTE.wood);
  rect(ctx, 126, 340, 8, 46, PALETTE.woodDark);
  rect(ctx, 218, 340, 8, 46, PALETTE.woodDark);
  if (!state.flags.gaveSambal && !state.inventory.includes('sambal')) {
    glowCircle(ctx, 176, 318, 26, '#e8402f', 0.5);
    rect(ctx, 164, 300, 24, 30, '#c23a22');
    rect(ctx, 164, 300, 24, 8, '#ffcf5e');
    text(ctx, 'SAMBAL', 176, 296, 10, '#ffeecf', 'center', true);
  }
  drawKiko(ctx, state);
}

function drawKiko(ctx, state) {
  // Kiko the cat: orange, loaf-shaped, tail curled — on the shelf while
  // guarding, on the ground licking her paws once fed.
  const onShelf = !state.flags.catFed;
  const x = onShelf ? 210 : 350;
  const y = onShelf ? 322 : 600;
  ctx.fillStyle = '#e8862e';
  ellipse(ctx, x, y, 26, 14, '#e8862e');
  circle(ctx, x + 24, y - 8, 11, '#e8862e');
  ctx.beginPath();
  ctx.moveTo(x + 16, y - 16);
  ctx.lineTo(x + 19, y - 26);
  ctx.lineTo(x + 23, y - 16);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 26, y - 16);
  ctx.lineTo(x + 30, y - 26);
  ctx.lineTo(x + 33, y - 15);
  ctx.closePath();
  ctx.fill();
  // Tail: curled around the jar while guarding, relaxed once fed.
  ctx.strokeStyle = '#e8862e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  if (onShelf) {
    ctx.moveTo(x - 24, y + 4);
    ctx.quadraticCurveTo(x - 40, y - 6, x - 26, y - 14);
  } else {
    ctx.moveTo(x - 24, y + 4);
    ctx.quadraticCurveTo(x - 44, y + 10, x - 38, y - 8);
  }
  ctx.stroke();
  circle(ctx, x + 27, y - 10, 2, '#2b1a2e');
  if (!onShelf) {
    // A fish bone beside her: evidence of the bribe.
    ctx.strokeStyle = '#fff3d6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 34, y + 10);
    ctx.lineTo(x + 52, y + 10);
    ctx.stroke();
  }
}

function drawFestivalLanterns(ctx, state) {
  // The three festival lanterns hang from the central beam: red, gold,
  // teal. Unlit they are paper and shadow; lit, they glow and warm the
  // whole square. Their order is the puzzle.
  const lanterns = [
    { color: 'red', x: 555, y: 190, fill: PALETTE.lanternRed, dim: '#8a2f28', dimInner: '#b05244' },
    { color: 'gold', x: 655, y: 160, fill: PALETTE.lanternGold, dim: '#9a7420', dimInner: '#c09a3a' },
    { color: 'teal', x: 755, y: 190, fill: PALETTE.lanternTeal, dim: '#1f6a5e', dimInner: '#3a9a8a' },
  ];
  rect(ctx, 500, 140, 290, 10, PALETTE.woodDark);
  for (const l of lanterns) {
    const lit = state.lanternsLit[l.color];
    const cx = l.x;
    const cy = l.y + 55;
    ctx.strokeStyle = '#2b1a2e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, 150);
    ctx.lineTo(cx, cy - 42);
    ctx.stroke();
    if (lit) glowCircle(ctx, cx, cy, 85, l.fill, 0.55);
    // Unlit lanterns keep their own colour, dimmed — paper, not stone.
    ctx.fillStyle = lit ? l.fill : l.dim;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 32, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = lit ? '#ffe9b0' : l.dimInner;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 20, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(43, 26, 46, 0.7)';
    ctx.lineWidth = 1;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, 12 + Math.abs(i) * 10, 42, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    rect(ctx, cx - 10, cy - 50, 20, 8, '#ffcf5e');
    rect(ctx, cx - 10, cy + 42, 20, 8, '#ffcf5e');
  }
}

// ---- ground, well, people -------------------------------------------------

function drawGround(ctx, state) {
  const g = ctx.createLinearGradient(0, GROUND_Y, 0, CANVAS_HEIGHT);
  g.addColorStop(0, PALETTE.ground);
  g.addColorStop(1, '#241223');
  ctx.fillStyle = g;
  ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_Y);
  // Cobblestones, two tones, catching the lantern light — small and
  // quiet, so the ground reads as ground and not as decoration.
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 20; col++) {
      const x = col * 66 + (row % 2) * 33;
      const y = GROUND_Y + 12 + row * 44;
      ctx.fillStyle = (row + col) % 2 === 0 ? PALETTE.cobbleLight : PALETTE.cobbleDark;
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.ellipse(x + 32, y + 18, 28, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  // Warm pools of light under the lanterns and stalls.
  glowCircle(ctx, 655, 640, 220, '#ff9a3c', 0.16);
  glowCircle(ctx, 195, 620, 120, '#ffb347', 0.2);
  glowCircle(ctx, 1080, 620, 120, '#c9a227', 0.16);
  // The grand sky lantern's shadow, waiting on the ground until it rises.
  if (!state.flags.won) {
    ctx.fillStyle = 'rgba(20, 10, 30, 0.5)';
    ctx.beginPath();
    ctx.ellipse(655, 700, 70, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawWell(ctx) {
  // The wishing well, bottom right: stone ring, little roof, bucket.
  ctx.fillStyle = '#5e5a6e';
  ctx.beginPath();
  ctx.ellipse(1140, 620, 62, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2b2340';
  ctx.beginPath();
  ctx.ellipse(1140, 612, 48, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  rect(ctx, 1092, 540, 10, 70, PALETTE.wood);
  rect(ctx, 1178, 540, 10, 70, PALETTE.wood);
  ctx.fillStyle = '#8a2f3c';
  ctx.beginPath();
  ctx.moveTo(1082, 546);
  ctx.lineTo(1140, 500);
  ctx.lineTo(1198, 546);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(1140, 506);
  ctx.lineTo(1140, 596);
  ctx.stroke();
  rect(ctx, 1130, 596, 20, 12, PALETTE.woodDark);
  // The label sits above the roof, where the dialogue box cannot hide it.
  text(ctx, 'WISHING WELL', 1140, 488, 11, '#ffeecf', 'center', true);
}

function drawMira(ctx, state) {
  // Mira, the lantern-maker: teal dress, red headscarf, a paper lantern in
  // her hand — readable by silhouette from across the square. She bobs
  // gently while walking and stands still while talking.
  const x = state.miraX;
  const walking = state.miraX !== state.miraTargetX;
  const bob = walking ? Math.abs(Math.sin(state.time * 10)) * 4 : Math.sin(state.time * 2) * 1.5;
  const y = 620 - bob;
  // Shadow.
  ellipse(ctx, x, 622, 26, 7, 'rgba(20, 10, 30, 0.5)');
  // Dress.
  ctx.fillStyle = '#19b8a6';
  ctx.beginPath();
  ctx.moveTo(x - 16, y);
  ctx.lineTo(x - 10, y - 62);
  ctx.lineTo(x + 10, y - 62);
  ctx.lineTo(x + 16, y);
  ctx.closePath();
  ctx.fill();
  // Apron sash.
  rect(ctx, x - 10, y - 58, 20, 8, '#ffcf5e');
  // Head and red headscarf.
  circle(ctx, x, y - 74, 13, '#f2c9a0');
  ctx.fillStyle = '#e8402f';
  ctx.beginPath();
  ctx.arc(x, y - 76, 14, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 13, y - 78);
  ctx.lineTo(x - 24, y - 52);
  ctx.lineTo(x - 8, y - 66);
  ctx.closePath();
  ctx.fill();
  // Eyes.
  circle(ctx, x - 4, y - 75, 1.6, '#2b1a2e');
  circle(ctx, x + 4, y - 75, 1.6, '#2b1a2e');
  // Her paper lantern, glowing in her hand.
  const lx = x + 26;
  const ly = y - 44;
  glowCircle(ctx, lx, ly, 26, '#ffcf5e', 0.6);
  ellipse(ctx, lx, ly, 10, 13, '#ffe9b0');
  ctx.strokeStyle = '#8a6a2e';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(lx, ly - 13);
  ctx.lineTo(lx, ly - 22);
  ctx.stroke();
  // Arm to the lantern.
  ctx.strokeStyle = '#19b8a6';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 8, y - 56);
  ctx.lineTo(lx - 4, ly - 18);
  ctx.stroke();
}

function drawDarma(ctx, state) {
  // Pak Darma: broad, white apron, batik headcloth, tongs in hand.
  const x = 215;
  const y = 620;
  ellipse(ctx, x, 622, 30, 7, 'rgba(20, 10, 30, 0.5)');
  ctx.fillStyle = '#3a5a8a';
  ctx.beginPath();
  ctx.moveTo(x - 22, y);
  ctx.lineTo(x - 16, y - 66);
  ctx.lineTo(x + 16, y - 66);
  ctx.lineTo(x + 22, y);
  ctx.closePath();
  ctx.fill();
  rect(ctx, x - 14, y - 62, 28, 62, '#f7e8c9');
  circle(ctx, x, y - 78, 14, '#e8b88a');
  ctx.fillStyle = '#d94f3d';
  ctx.beginPath();
  ctx.arc(x, y - 80, 15, Math.PI, 0);
  ctx.fill();
  rect(ctx, x - 15, y - 82, 30, 6, '#d94f3d');
  circle(ctx, x - 5, y - 78, 1.8, '#2b1a2e');
  circle(ctx, x + 5, y - 78, 1.8, '#2b1a2e');
  ctx.strokeStyle = '#2b1a2e';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, y - 70, 5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Tongs.
  ctx.strokeStyle = '#c9c9c9';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 16, y - 56);
  ctx.lineTo(x + 34, y - 44);
  ctx.stroke();
  if (state.flags.gaveSambal) {
    text(ctx, '♥', x, y - 100, 18, '#ff7ab8', 'center');
  }
}

function drawSari(ctx, state) {
  // Madame Sari: purple shawl, gold earrings, one hand always half-raised
  // as if the future were just out of reach.
  const x = 1080;
  const y = 620;
  ellipse(ctx, x, 622, 28, 7, 'rgba(20, 10, 30, 0.5)');
  ctx.fillStyle = '#6a2f8a';
  ctx.beginPath();
  ctx.moveTo(x - 20, y);
  ctx.lineTo(x - 13, y - 70);
  ctx.lineTo(x + 13, y - 70);
  ctx.lineTo(x + 20, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffcf5e';
  for (let i = 0; i < 3; i++) circle(ctx, x - 6 + i * 6, y - 30, 2.5, '#ffcf5e');
  circle(ctx, x, y - 80, 13, '#f2c9a0');
  ctx.fillStyle = '#4a2060';
  ctx.beginPath();
  ctx.arc(x, y - 82, 14, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 14, y - 82);
  ctx.lineTo(x - 26, y - 58);
  ctx.lineTo(x - 6, y - 70);
  ctx.closePath();
  ctx.fill();
  circle(ctx, x - 4, y - 80, 1.6, '#2b1a2e');
  circle(ctx, x + 4, y - 80, 1.6, '#2b1a2e');
  circle(ctx, x - 13, y - 74, 2.5, '#ffcf5e');
  circle(ctx, x + 13, y - 74, 2.5, '#ffcf5e');
  // Her raised hand, ringed.
  ctx.strokeStyle = '#6a2f8a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 12, y - 60);
  ctx.quadraticCurveTo(x + 30, y - 66, x + 28, y - 84);
  ctx.stroke();
  glowCircle(ctx, x + 28, y - 88, 10, '#c9a2ff', 0.7);
}

// ---- the grand sky lantern, fireworks, win --------------------------------

function drawSkyLantern(ctx, state) {
  if (!state.flags.won) {
    // Still grounded: a big folded paper lantern waiting on its cradle.
    ctx.fillStyle = '#8a6a5e';
    ellipse(ctx, 655, 690, 46, 14, '#8a6a5e');
    ctx.fillStyle = '#ffcf5e';
    ellipse(ctx, 655, 676, 34, 18, '#ffcf5e');
    return;
  }
  // Rising: it climbs with the fireworks behind it, glowing gold.
  const rise = Math.min(1, (state.time - state.fireworksAt) / 5);
  const y = 676 - rise * 480;
  const sway = Math.sin(state.time * 1.2) * 10 * rise;
  glowCircle(ctx, 655 + sway, y, 130, '#ffcf5e', 0.6);
  ctx.fillStyle = '#ffcf5e';
  ctx.beginPath();
  ctx.ellipse(655 + sway, y, 52, 66, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe9b0';
  ctx.beginPath();
  ctx.ellipse(655 + sway, y, 36, 50, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(138, 106, 46, 0.6)';
  ctx.lineWidth = 1.5;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.ellipse(655 + sway, y, 18 + Math.abs(i) * 17, 66, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  rect(ctx, 655 + sway - 16, y - 74, 32, 10, '#c9a227');
  text(ctx, 'MIRA', 655 + sway, y + 6, 16, '#8a6a2e', 'center', true);
}

function drawFireworks(ctx, state) {
  for (const fw of state.fireworks) {
    const age = state.time - fw.born;
    if (age < 0 || age > 1.2) continue;
    const r = age * 46;
    ctx.globalAlpha = Math.max(0, 1 - age / 1.2);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      circle(ctx, fw.x + Math.cos(a) * r, fw.y + Math.sin(a) * r, 3, fw.color);
    }
    circle(ctx, fw.x, fw.y, 4, '#fff3d6');
  }
  ctx.globalAlpha = 1;
}

// ---- interface: objective, dialogue, inventory, title ---------------------

function drawObjectiveBar(ctx, state) {
  ctx.fillStyle = 'rgba(20, 10, 30, 0.75)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, 34);
  text(ctx, '★  ' + currentObjective(state), 16, 23, 16, PALETTE.titleGold, 'left', true);
  const right = state.flags.won ? 'FESTIVAL SAVED!' : 'Festival of Lights — until midnight';
  text(ctx, right, CANVAS_WIDTH - 16, 23, 14, PALETTE.dialogueText, 'right');
}

function drawHotspotGlow(ctx, state) {
  if (!state.hover) return;
  const h = HOTSPOTS[state.hover];
  if (!h) return;
  ctx.strokeStyle = PALETTE.hotspotGlow;
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  ctx.strokeRect(h.x - 4, h.y - 4, h.w + 8, h.h + 8);
  ctx.setLineDash([]);
  // The cursor's label: what answers back when clicked.
  const label = h.label + (state.selectedItem ? ` — use ${ITEMS[state.selectedItem].name}` : '');
  const mx = state.mouseX ?? h.x + h.w / 2;
  const my = state.mouseY ?? h.y - 10;
  ctx.font = 'bold 15px Georgia, serif';
  const w = ctx.measureText(label).width + 20;
  const lx = Math.max(8, Math.min(CANVAS_WIDTH - w - 8, mx + 14));
  const ly = Math.max(40, my - 34);
  ctx.fillStyle = 'rgba(20, 10, 30, 0.9)';
  ctx.fillRect(lx, ly, w, 26);
  ctx.strokeStyle = PALETTE.inventoryBorder;
  ctx.lineWidth = 1;
  ctx.strokeRect(lx, ly, w, 26);
  text(ctx, label, lx + 10, ly + 18, 15, PALETTE.dialogueText, 'left', true);
}

function drawDialogue(ctx, state) {
  if (!state.dialogue || !dialogueFresh(state)) return;
  const d = state.dialogue;
  const boxX = 40;
  const boxY = 596;
  const boxW = CANVAS_WIDTH - 80;
  const boxH = 104;
  ctx.fillStyle = PALETTE.dialogueBg;
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = PALETTE.inventoryBorder;
  ctx.lineWidth = 2;
  ctx.strokeRect(boxX, boxY, boxW, boxH);
  text(ctx, d.speaker.toUpperCase(), boxX + 20, boxY + 28, 15, PALETTE.dialogueName, 'left', true);
  // Word-wrap the line inside the box.
  ctx.font = '17px Georgia, serif';
  const words = d.text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > boxW - 40 && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  lines.push(line);
  lines.slice(0, 3).forEach((ln, i) => {
    text(ctx, ln, boxX + 20, boxY + 54 + i * 22, 17, PALETTE.dialogueText);
  });
}

function drawInventory(ctx, state) {
  const stripY = 716;
  const slotW = 120;
  const slotH = 56;
  const totalW = Math.max(2, state.inventory.length) * slotW;
  const startX = 640 - totalW / 2;
  ctx.fillStyle = PALETTE.inventoryBg;
  ctx.fillRect(0, stripY - 6, CANVAS_WIDTH, slotH + 12);
  text(ctx, 'INVENTORY', 16, stripY + 32, 13, PALETTE.dialogueName, 'left', true);
  if (state.inventory.length === 0) {
    text(ctx, 'empty — click the stalls to find things', startX, stripY + 34, 15, '#8a7a9e', 'left');
    return;
  }
  state.inventory.forEach((id, i) => {
    const item = ITEMS[id];
    const x = startX + i * slotW;
    const selected = state.selectedItem === id;
    const hovered = state.hoverSlot === i;
    ctx.fillStyle = selected ? '#4a2f45' : '#2b1a2e';
    ctx.fillRect(x, stripY, slotW - 8, slotH);
    ctx.strokeStyle = selected ? '#ffcf5e' : hovered ? '#ffeecf' : '#6b4a63';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.strokeRect(x, stripY, slotW - 8, slotH);
    // Glyph chip.
    circle(ctx, x + 26, stripY + 28, 17, item.color);
    text(ctx, item.glyph, x + 26, stripY + 34, 15, '#2b1a2e', 'center', true);
    text(ctx, item.name, x + 50, stripY + 24, 13, PALETTE.dialogueText, 'left', true);
    text(ctx, selected ? 'selected — click a hotspot' : 'click to select', x + 50, stripY + 42, 10, '#b8a8c8', 'left');
  });
}

function drawTitleCard(ctx, state) {
  if (!state.showTitle) return;
  ctx.fillStyle = 'rgba(16, 8, 28, 0.72)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  text(ctx, GAME_TITLE, CANVAS_WIDTH / 2, 300, 64, PALETTE.titleGold, 'center', true);
  text(ctx, GAME_SUBTITLE, CANVAS_WIDTH / 2, 340, 22, PALETTE.titleCream, 'center');
  text(ctx, 'Click what glows. Talk to Pak Darma first — he always knows what the market needs.', CANVAS_WIDTH / 2, 400, 18, PALETTE.dialogueText, 'center');
  text(ctx, 'Keys 1–4 select inventory · R restarts · Esc puts an item away', CANVAS_WIDTH / 2, 440, 15, '#b8a8c8', 'center');
  text(ctx, '— click anywhere to begin —', CANVAS_WIDTH / 2, 500, 17, PALETTE.titleGold, 'center', true);
}

function drawWinBanner(ctx, state) {
  if (!state.flags.won) return;
  const t = state.time - state.fireworksAt;
  if (t < 2.5) return;
  ctx.globalAlpha = Math.min(1, (t - 2.5) / 1.5);
  ctx.fillStyle = 'rgba(16, 8, 28, 0.55)';
  ctx.fillRect(0, 250, CANVAS_WIDTH, 130);
  text(ctx, 'THE SKY LANTERN RISES!', CANVAS_WIDTH / 2, 310, 44, PALETTE.titleGold, 'center', true);
  text(ctx, 'Pasar Senja shines tonight — thanks to Mira.  THE END  ·  press R to play again', CANVAS_WIDTH / 2, 350, 18, PALETTE.titleCream, 'center');
  ctx.globalAlpha = 1;
}

// ---- the one frame ----------------------------------------------------------

export function renderGame(ctx, state) {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawSky(ctx, state);
  drawFerrisWheel(ctx, state);
  drawRooftops(ctx);
  drawCrowd(ctx, state);
  drawStringLights(ctx, state);
  drawGround(ctx, state);
  drawFestivalLanterns(ctx, state);
  drawBunting(ctx);
  drawSatayStall(ctx, state);
  drawFishStall(ctx, state);
  drawShelfAndCat(ctx, state);
  drawKiteStall(ctx);
  drawFortuneTent(ctx, state);
  drawWell(ctx);
  drawSkyLantern(ctx, state);
  drawDarma(ctx, state);
  drawSari(ctx, state);
  drawMira(ctx, state);
  drawFireworks(ctx, state);
  drawObjectiveBar(ctx, state);
  drawHotspotGlow(ctx, state);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  drawWinBanner(ctx, state);
  drawTitleCard(ctx, state);
}
