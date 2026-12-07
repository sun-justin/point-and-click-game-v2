// Input: mouse, hover and keyboard. The cursor is the game's voice before
// the player clicks anything: it names what is under it, glows over things
// that answer back, and changes the moment an inventory item is armed.
// Clicking a hotspot sends Mira walking to it; she uses it when she
// arrives, so walking and using answer at once and never leave the player
// waiting. Keys 1-4 select inventory items, R restarts, Esc puts an item
// away.
import { HOTSPOTS, WALK_TARGETS } from './config.js';
import { selectItem } from './inventory.js';

// Which hotspot, if any, is under this canvas point? Hotspots are tested
// in a fixed order so overlaps always resolve the same way.
export function hotspotAt(x, y) {
  const order = [
    'lanternRed', 'lanternGold', 'lanternTeal',
    'fortuneMachine', 'sari', 'kiko', 'sambalShelf',
    'fishStall', 'darma', 'kiteStall', 'well', 'wheel', 'mira',
  ];
  for (const id of order) {
    const h = HOTSPOTS[id];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return id;
  }
  return null;
}

// Which inventory slot, if any, is under this canvas point? The strip sits
// at the bottom of the canvas; slots are laid out by render.js in the same
// geometry this function tests.
export function inventorySlotAt(state, x, y) {
  const stripY = 716;
  const slotW = 120;
  const slotH = 56;
  const startX = 640 - (state.inventory.length * slotW) / 2;
  if (y < stripY || y > stripY + slotH) return -1;
  const slot = Math.floor((x - startX) / slotW);
  if (slot < 0 || slot >= state.inventory.length) return -1;
  return slot;
}

// Wire the canvas up. `onUse` is called with a hotspot id when Mira should
// walk to it; `onRestart` when the player asks to start over.
export function bindInput(canvas, state, hooks) {
  const toCanvas = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  canvas.addEventListener('mousemove', (event) => {
    const p = toCanvas(event);
    state.mouseX = p.x;
    state.mouseY = p.y;
    state.hover = hotspotAt(p.x, p.y);
    const slot = inventorySlotAt(state, p.x, p.y);
    state.hoverSlot = slot;
    canvas.style.cursor = state.hover || slot >= 0 ? 'pointer' : 'default';
  });

  canvas.addEventListener('mouseleave', () => {
    state.hover = null;
    state.hoverSlot = -1;
  });

  canvas.addEventListener('click', (event) => {
    state.showTitle = false;
    const p = toCanvas(event);
    const slot = inventorySlotAt(state, p.x, p.y);
    if (slot >= 0) {
      selectItem(state, state.inventory[slot]);
      hooks.onInventorySelect(state.inventory[slot]);
      return;
    }
    const id = hotspotAt(p.x, p.y);
    if (id) {
      state.miraTargetX = WALK_TARGETS[id];
      state.walkingTo = id;
      state.pendingUse = id;
      hooks.onWalk(id);
      return;
    }
    // Clicking empty ground just walks Mira there.
    state.miraTargetX = Math.max(70, Math.min(1210, p.x));
    state.walkingTo = null;
    state.pendingUse = null;
  });

  window.addEventListener('keydown', (event) => {
    if (event.key >= '1' && event.key <= '4') {
      const at = Number(event.key) - 1;
      if (at < state.inventory.length) {
        selectItem(state, state.inventory[at]);
        hooks.onInventorySelect(state.inventory[at]);
      }
    } else if (event.key === 'r' || event.key === 'R') {
      hooks.onRestart();
    } else if (event.key === 'Escape') {
      state.selectedItem = null;
    }
  });
}
