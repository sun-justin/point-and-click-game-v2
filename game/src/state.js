// The puzzle chain: every rule of the night market in one place. A fresh
// state starts at the opening; each hotspot use moves the story forward
// only when the story says it can, and every step is a story beat, never
// "combine everything with everything": the fish is for the cat because the
// cat guards the shelf, the sambal is for Darma because it is his, the
// token is for the machine because the machine eats brass, and the lanterns
// burn in the fortune's order because the festival says so.
import { FORTUNE_ORDER } from './config.js';
import { FORTUNE_TEXT, objectiveFor } from './world.js';
import { darmaSpeaks, sariSpeaks, kikoSpeaks, miraThinks, sayDialogue } from './dialogue.js';
import { addItem, hasItem, removeItem, selectedItem } from './inventory.js';

// A fresh game: Mira mid-market, nothing carried, nothing solved, the
// festival waiting. The dialogue log starts with the opening line so the
// scene is never silent.
export function createState() {
  const state = {
    time: 0,
    miraX: 640,
    miraTargetX: 640,
    walkingTo: null,
    pendingUse: null,
    stage: 'start',
    flags: {
      talkedDarma: false,
      catFed: false,
      gotKite: false,
      gaveSambal: false,
      hasToken: false,
      hasFortune: false,
      won: false,
    },
    showTitle: true,
    inventory: [],
    selectedItem: null,
    lanternsLit: { red: false, gold: false, teal: false },
    litOrder: [],
    dialogue: null,
    dialogueLog: [],
    fireworks: [],
    fireworksAt: 0,
  };
  sayDialogue(state, 'Mira', 'Tonight is the Festival of Lights — and I am the one who has to light it.');
  return state;
}

// The current objective, in the player's own words, for the bar above the
// inventory strip.
export function currentObjective(state) {
  if (state.flags.won) return objectiveFor('won');
  if (state.flags.hasFortune) return objectiveFor('lightLanterns');
  if (state.flags.hasToken) return objectiveFor('needToken');
  if (state.flags.gaveSambal) return objectiveFor('needToken');
  if (hasItem(state, 'sambal')) return objectiveFor('giveSambal');
  if (state.flags.catFed) return objectiveFor('feedCat');
  if (hasItem(state, 'fish')) return objectiveFor('feedCat');
  if (state.flags.talkedDarma) return objectiveFor('needFish');
  return objectiveFor('start');
}

// Use a hotspot. Mira has already walked to it by the time this runs.
// Returns nothing; it changes the state and speaks.
export function useHotspot(state, id) {
  const item = selectedItem(state);

  switch (id) {
    case 'mira':
      miraThinks(state, 'intro');
      return;

    case 'darma': {
      if (item === 'sambal') {
        removeItem(state, 'sambal');
        state.flags.gaveSambal = true;
        addItem(state, 'token');
        state.flags.hasToken = true;
        sayDialogue(state, 'Pak Darma', 'My sambal! You are a true friend of the satay stall, Mira. Here — my last brass token, for the fortune machine.');
      } else {
        state.flags.talkedDarma = true;
        darmaSpeaks(state);
      }
      return;
    }

    case 'sari':
      sariSpeaks(state);
      return;

    case 'kiko': {
      if (item === 'fish') {
        removeItem(state, 'fish');
        state.flags.catFed = true;
        sayDialogue(state, 'Kiko', 'Kiko pounces on the fish, purring like a small engine, and forgets all about guarding the shelf.');
      } else {
        kikoSpeaks(state);
      }
      return;
    }

    case 'fishStall': {
      if (hasItem(state, 'fish') || state.flags.catFed) {
        sayDialogue(state, 'Ibu Wulan', 'One fish per customer, Mira — the grill is hot and the night is young.');
      } else {
        addItem(state, 'fish');
        sayDialogue(state, 'Mira', 'A grilled fish, still warm from Ibu Wulan’s grill. Kiko will smell this from across the market.');
      }
      return;
    }

    case 'sambalShelf': {
      if (hasItem(state, 'sambal') || state.flags.gaveSambal) {
        sayDialogue(state, 'Mira', 'The shelf is empty now — just dust and one very smug cat hair.');
        return;
      }
      if (!state.flags.catFed) {
        sayDialogue(state, 'Mira', 'The sambal jar is up there, but Kiko guards it like a dragon. I need something she wants more than that shelf.');
        return;
      }
      addItem(state, 'sambal');
      sayDialogue(state, 'Mira', 'Got it — Pak Darma’s lucky sambal jar! Still warm from the shelf. Back to the satay stall.');
      return;
    }

    case 'fortuneMachine': {
      if (state.flags.hasFortune) {
        sayDialogue(state, 'Madame Sari', 'The machine has spoken once, child. It does not repeat itself — read your paper.');
        return;
      }
      if (item === 'token' || state.flags.hasToken) {
        removeItem(state, 'token');
        state.flags.hasToken = false;
        state.flags.hasFortune = true;
        addItem(state, 'fortune');
        sayDialogue(state, 'Fortune machine', FORTUNE_TEXT);
      } else {
        sayDialogue(state, 'Madame Sari', 'The machine eats brass tokens, child, and it prints only the truth. No token, no fortune.');
      }
      return;
    }

    case 'lanternRed':
    case 'lanternGold':
    case 'lanternTeal': {
      const color = id.replace('lantern', '').toLowerCase();
      lightLantern(state, color);
      return;
    }

    case 'kiteStall': {
      // Budi presses a paper kite into Mira's hands the first time she
      // stops by: a keepsake, and the second object her inventory strip
      // can carry beside whatever the puzzle gives her next.
      if (!state.flags.gotKite) {
        state.flags.gotKite = true;
        addItem(state, 'kite');
        sayDialogue(state, 'Budi', 'For you, Mira — a kite the colour of sunrise! The wind tonight is perfect for a sky lantern. Keep it, for luck.');
      } else {
        miraThinks(state, 'kite');
      }
      return;
    }

    case 'well':
      miraThinks(state, 'well');
      return;

    case 'wheel':
      miraThinks(state, 'wheel');
      return;

    default:
      return;
  }
}

// Light one festival lantern. The order matters: the fortune's order is the
// only one that works, and a wrong lantern sputters out and resets the
// chain, with a hint to read the paper again.
export function lightLantern(state, color) {
  if (state.flags.won) return;
  if (state.lanternsLit[color]) {
    sayDialogue(state, 'Mira', `The ${color} lantern is already burning bright.`);
    return;
  }
  if (!state.flags.hasFortune) {
    sayDialogue(state, 'Mira', 'The lanterns hang dark. Madame Sari’s fortune would tell me their order — I need a brass token for her machine first.');
    return;
  }
  const expected = FORTUNE_ORDER[state.litOrder.length];
  if (color !== expected) {
    state.litOrder = [];
    state.lanternsLit = { red: false, gold: false, teal: false };
    miraThinks(state, 'wrongOrder');
    return;
  }
  state.lanternsLit[color] = true;
  state.litOrder.push(color);
  if (state.litOrder.length === FORTUNE_ORDER.length) {
    state.flags.won = true;
    state.fireworksAt = state.time;
    sayDialogue(state, 'Mira', 'Red, gold, teal — all three burning! Now the grand sky lantern can rise!');
  } else {
    miraThinks(state, 'lanternLit');
  }
}

// Read the paper fortune aloud (clicking the fortune in the inventory).
export function readFortune(state) {
  if (!hasItem(state, 'fortune')) return;
  sayDialogue(state, 'Fortune machine', FORTUNE_TEXT);
}

// Advance the clock: Mira's walk, the fireworks, and nothing else. The
// market is patient; nothing here ever makes the player wait.
export function tickState(state, dt) {
  state.time += dt;
  if (state.miraTargetX !== state.miraX) {
    const step = 340 * dt;
    const diff = state.miraTargetX - state.miraX;
    if (Math.abs(diff) <= step) {
      state.miraX = state.miraTargetX;
    } else {
      state.miraX += Math.sign(diff) * step;
    }
    if (state.miraX === state.miraTargetX && state.pendingUse) {
      const use = state.pendingUse;
      state.pendingUse = null;
      state.walkingTo = null;
      useHotspot(state, use);
    }
  }
  if (state.flags.won && state.fireworks.length < 40 && state.time - state.fireworksAt < 5) {
    state.fireworks.push({
      x: 150 + Math.random() * 980,
      y: 60 + Math.random() * 260,
      color: ['#ffcf5e', '#e8402f', '#19b8a6', '#ff7ab8'][Math.floor(Math.random() * 4)],
      born: state.time,
    });
  }
}
