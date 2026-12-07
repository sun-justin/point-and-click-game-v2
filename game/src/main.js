// Boot and the one loop. The game is a canvas, a state, and a frame: each
// animation frame advances the clock (Mira walks, fireworks bloom) and
// repaints the market. A ?shot= name stages a screenshot scene instead of
// a fresh game; anything else starts at the opening. No network, no build
// step, no library — plain ES modules under game/src/.
import { CANVAS_WIDTH, CANVAS_HEIGHT } from './config.js';
import { createState, tickState } from './state.js';
import { renderGame } from './render.js';
import { bindInput } from './input.js';
import { stageShot } from './shots.js';
import { unlockAudio, playWalkStep, playPickup, playPuzzleSolved, playLanternLit, playWrongLantern, playWinFanfare } from './audio.js';
import { inventorySummary } from './inventory.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
let state = shot ? stageShot(shot) : createState();

function refreshStatus() {
  status.textContent = `${inventorySummary(state)} — ${state.dialogue ? state.dialogue.speaker + ': ' + state.dialogue.text : ''}`;
}

bindInput(canvas, state, {
  onWalk(id) {
    unlockAudio();
    playWalkStep();
    refreshStatus();
  },
  onInventorySelect(id) {
    unlockAudio();
    playPickup();
    refreshStatus();
  },
  onRestart() {
    // Restart in place: the input listeners close over this one state
    // object, so a fresh state is copied into it rather than swapped.
    const fresh = shot ? stageShot(shot) : createState();
    for (const key of Object.keys(state)) delete state[key];
    Object.assign(state, fresh);
    lastDialogueCount = state.dialogueLog.length;
    lastWon = state.flags.won;
    lastLitCount = state.litOrder.length;
    refreshStatus();
  },
});

// Sound cues follow the story: listen to what the state just did, once per
// dialogue change, so a solved step chimes and a wrong lantern thuds.
let lastDialogueCount = state.dialogueLog.length;
let lastWon = state.flags.won;
let lastLitCount = state.litOrder.length;

function soundForChanges() {
  if (state.dialogueLog.length !== lastDialogueCount) {
    lastDialogueCount = state.dialogueLog.length;
    const last = state.dialogueLog[state.dialogueLog.length - 1];
    if (last && last.text.includes('sputtered')) playWrongLantern();
    else if (last && last.text.includes('burning!')) playLanternLit();
    else playPickup();
  }
  if (state.litOrder.length > lastLitCount) {
    lastLitCount = state.litOrder.length;
    playLanternLit();
  }
  if (state.flags.won && !lastWon) {
    lastWon = true;
    playWinFanfare();
  }
}

let lastNow = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastNow) / 1000);
  lastNow = now;
  // A ?shot= frame is staged and frozen: the clock never advances, so the
  // same name always gives the same frame. Real play ticks normally.
  if (!shot) tickState(state, dt);
  soundForChanges();
  renderGame(ctx, state);
  refreshStatus();
  requestAnimationFrame(frame);
}

canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;
refreshStatus();
requestAnimationFrame(frame);
