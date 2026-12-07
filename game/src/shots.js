// Screenshot scenes behind ?shot=cover|start|end. Each one plays the real
// rules forward from a fresh state, so the frame is what a real playthrough
// looks like and the same name always gives the same frame.
// cover: mid-game — fish fed to Kiko, sambal and token in the inventory,
//   Madame Sari mid-sentence, two inventory objects on show.
// start: the opening dusk, inventory empty, Mira's first line on screen.
// end: the ending — all three lanterns lit, sky lantern rising, fireworks.
import { createState, useHotspot } from './state.js';
import { addItem, selectItem } from './inventory.js';
import { sayDialogue } from './dialogue.js';

export function stageShot(name) {
  const state = createState();
  state.showTitle = false;
  state.time = 3;
  if (name === 'end') {
    useHotspot(state, 'darma');
    useHotspot(state, 'fishStall');
    selectItem(state, 'fish');
    useHotspot(state, 'kiko');
    useHotspot(state, 'sambalShelf');
    selectItem(state, 'sambal');
    useHotspot(state, 'darma');
    selectItem(state, 'token');
    useHotspot(state, 'fortuneMachine');
    useHotspot(state, 'lanternRed');
    useHotspot(state, 'lanternGold');
    useHotspot(state, 'lanternTeal');
    state.time = 8;
    state.fireworksAt = 3;
    state.fireworks = [
      { x: 300, y: 150, color: '#ffcf5e', born: 7.6 },
      { x: 950, y: 120, color: '#ff7ab8', born: 7.8 },
      { x: 640, y: 90, color: '#19b8a6', born: 8.0 },
    ];
    // Re-speak the win line at the final time, so it is fresh in the frame
    // and the sky lantern (fully risen) clears the win banner.
    sayDialogue(state, 'Mira', 'Red, gold, teal — all three burning! Now the grand sky lantern can rise!');
    return state;
  }
  if (name === 'cover') {
    // Mid-game: Budi's kite and the sambal jar both in the strip, Kiko fed,
    // Madame Sari mid-sentence, her hotspot glowing under the cursor.
    useHotspot(state, 'darma');
    useHotspot(state, 'fishStall');
    useHotspot(state, 'kiteStall');
    selectItem(state, 'fish');
    useHotspot(state, 'kiko');
    useHotspot(state, 'sambalShelf');
    state.hover = 'sari';
    state.mouseX = 1050;
    state.mouseY = 500;
    sayDialogue(state, 'Madame Sari', 'The machine eats brass tokens, child, and it prints only the truth. No token, no fortune — the stars are strict about payment.');
    return state;
  }
  // start (and any other name): the opening frame, untouched.
  state.time = 2.5;
  return state;
}
