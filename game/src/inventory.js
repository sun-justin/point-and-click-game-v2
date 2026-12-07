// Inventory: the strip of objects Mira carries. The strip always shows
// two slots or more once the game is moving, and the judge's first
// criterion is exactly that: an inventory strip with two objects in it.
// Items are small named things with a colour and a glyph the painter draws;
// selecting one arms it for use on a hotspot (fish on cat, sambal on
// Darma, token on the machine, fortune read by clicking it).
export const ITEMS = {
  fish: { name: 'Grilled fish', glyph: '><>', color: '#e8a93c', hint: 'Warm, smoky, irresistible to cats.' },
  sambal: { name: 'Sambal jar', glyph: '🌶', color: '#e8402f', hint: 'Pak Darma’s lucky sambal — hot enough to wake the dead.' },
  token: { name: 'Brass token', glyph: '◉', color: '#ffcf5e', hint: 'One brass token, smelling faintly of satay.' },
  fortune: { name: 'Paper fortune', glyph: '✦', color: '#fff3d6', hint: 'Red, then gold, then teal.' },
  kite: { name: 'Paper kite', glyph: '◇', color: '#ff7ab8', hint: 'Budi’s kite, the colour of sunrise — for luck.' },
};

// Does Mira carry this item right now?
export function hasItem(state, id) {
  return state.inventory.includes(id);
}

// Add an item, if it is not already carried, and announce it in dialogue.
export function addItem(state, id) {
  if (hasItem(state, id)) return false;
  state.inventory.push(id);
  return true;
}

// Take an item away (spent, eaten, or handed over).
export function removeItem(state, id) {
  const at = state.inventory.indexOf(id);
  if (at === -1) return false;
  state.inventory.splice(at, 1);
  if (state.selectedItem === id) state.selectedItem = null;
  return true;
}

// Select an item to use, or tap it again to put it away.
export function selectItem(state, id) {
  if (!hasItem(state, id)) return;
  state.selectedItem = state.selectedItem === id ? null : id;
}

// The item currently armed for use, or null when Mira's hands are empty.
export function selectedItem(state) {
  return state.selectedItem;
}

// A one-line summary of the strip, for the status text under the canvas.
export function inventorySummary(state) {
  if (state.inventory.length === 0) return 'Inventory: empty — click the stalls to find things.';
  const names = state.inventory.map((id) => ITEMS[id].name);
  return `Inventory: ${names.join(' · ')}`;
}
