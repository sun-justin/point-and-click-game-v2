// The night market itself: who is here, what they sell, what they say,
// and what the player is trying to do. This file holds the story data only
// — no drawing, no input, no rules. state.js decides when each line is
// spoken; dialogue.js remembers who said what.
import { FORTUNE_ORDER } from './config.js';

export const GAME_TITLE = 'Lanterns of Pasar Senja';
export const GAME_SUBTITLE = 'a point and click game about one night market, one stubborn cat, and three lanterns';

// The goal, told to the player on the title card and in the opening line.
export const STORY_GOAL =
  'Tonight is the Festival of Lights, and the grand sky lantern will not rise until its three festival lanterns burn in the right order. Mira, the lantern-maker, has until midnight.';

// Every stall in the market, for the painter and for the hint text.
export const STALLS = [
  { id: 'satay', name: 'Satay stall', keeper: 'Pak Darma', sells: 'satay skewers and smoke' },
  { id: 'fish', name: 'Fish stall', keeper: 'Ibu Wulan', sells: 'grilled fish on banana leaf' },
  { id: 'kite', name: 'Kite stall', keeper: 'Budi the kite boy', sells: 'paper kites and wind' },
  { id: 'fortune', name: 'Fortune tent', keeper: 'Madame Sari', sells: 'fortunes and one brass machine' },
];

// Pak Darma remembers everything Mira does for him. His lines are keyed by
// the story stage, so the same click says something new after each favour.
export const DARMA_LINES = {
  needSambal:
    'Mira! My lucky sambal jar is stuck on the high shelf, and Kiko the cat guards it like a dragon. Get it down and I will owe you a brass token.',
  afterFish:
    'That fish smells wonderful. Kiko will never resist it — put it down near the shelf and watch her forget her guard post.',
  afterSambal:
    'My sambal! You are a true friend of the satay stall, Mira. Here — my last brass token, for the fortune machine. Madame Sari owes me a favour, and now so do you.',
  afterToken:
    'Go on, feed the token to Madame Sari’s machine. The fortune it prints is the festival’s own secret — the order of the lanterns.',
  afterFortune:
    'Red, gold, teal — I heard the machine clatter it out. Light the lanterns in that order and the sky lantern will rise!',
  done:
    'Look at that sky lantern climb! Pasar Senja shines tonight because of you, Mira.',
};

// Madame Sari also remembers: she will not run the machine twice, and she
// teases Mira about the cat once the fortune is printed.
export const SARI_LINES = {
  beforeToken:
    'The machine eats brass tokens, child, and it prints only the truth. No token, no fortune — the stars are strict about payment.',
  withToken:
    'Ah, a brass token! Pak Darma’s, by the smell of satay on it. Feed it to the machine and read what the festival wants.',
  afterFortune:
    'The paper says what it says: red, then gold, then teal. The lanterns know their own order — light them wrong and they will only yawn.',
  done:
    'I saw it in the smoke before you did: a sky lantern, rising over Pasar Senja, with your name written in light.',
};

export const KIKO_LINES = {
  guarding: 'Kiko sits on the shelf, tail curled around the sambal jar, daring the whole market to try it.',
  fed: 'Kiko pounces on the fish, purring like a small engine, and forgets all about guarding the shelf.',
};

export const MIRA_LINES = {
  intro:
    'Three lanterns, one sky lantern, and a cat in the way. Right — first, Pak Darma. He always knows what the market needs.',
  noFish: 'The fish stall smells amazing, but Ibu Wulan is watching her grill. I should ask — or just take one when she looks away...',
  wrongOrder:
    'That lantern only sputtered. The fortune said a different order — I should read the paper again.',
  lanternLit: 'One lantern burning! The market feels warmer already.',
  allLit:
    'Red, gold, teal — all three burning! Now the grand sky lantern can rise!',
  well: 'I tossed a coin in once and wished for a bigger workshop. The market gave me a cat instead. Fair trade.',
  kite: 'Budi’s kites are the colour of sunrise. He says the wind tonight is perfect for a sky lantern.',
  wheel: 'The ferris wheel turns slow over the rooftops, its lights spelling out the festival’s name.',
};

// The fortune the machine prints: the puzzle's answer, in story words.
export const FORTUNE_TEXT =
  'WHEN THE SKY LANTERN SLEEPS, WAKE IT THUS: FIRST THE RED LANTERN, THEN THE GOLD, LAST THE TEAL. — THE FESTIVAL';

export function fortuneOrderWords() {
  return FORTUNE_ORDER.join(', ');
}

// Hint shown in the objective bar, changing as the puzzle chain advances.
export function objectiveFor(stage) {
  switch (stage) {
    case 'needSambal':
      return 'Help Pak Darma: get the sambal jar down from the high shelf.';
    case 'needFish':
      return 'Kiko guards the shelf. Tempt her away with a grilled fish.';
    case 'feedCat':
      return 'Give the fish to Kiko, then take the sambal jar.';
    case 'giveSambal':
      return 'Bring the sambal jar back to Pak Darma.';
    case 'needToken':
      return 'Feed the brass token to Madame Sari’s fortune machine.';
    case 'readFortune':
      return 'Light the festival lanterns in the fortune’s order: red, gold, teal.';
    case 'lightLanterns':
      return 'Light the festival lanterns in the fortune’s order: red, gold, teal.';
    case 'won':
      return 'The sky lantern rises over Pasar Senja. Festival saved!';
    default:
      return 'Talk to Pak Darma at the satay stall.';
  }
}
