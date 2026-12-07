// Dialogue: the talking half of the game. One line at a time, spoken by a
// named character, with a timer that fades it. The important part is the
// memory: both NPCs keep a small record of what Mira has already done for
// them, and the line they give next is chosen from that record, never from
// a fixed script. A player who replays the scene hears the story move.
import { DARMA_LINES, SARI_LINES, KIKO_LINES, MIRA_LINES } from './world.js';

// Say a line: who speaks, what they say, and how long it lingers.
export function sayDialogue(state, speaker, text) {
  state.dialogue = { speaker, text, shownAt: state.time };
  state.dialogueLog.push({ speaker, text });
}

// Pick Pak Darma's line from what Mira has already done. He remembers the
// fish, the sambal and the token separately, so his greeting always fits
// the story's exact moment.
export function darmaSpeaks(state) {
  if (state.flags.won) return sayDialogue(state, 'Pak Darma', DARMA_LINES.done);
  if (state.flags.hasFortune) return sayDialogue(state, 'Pak Darma', DARMA_LINES.afterFortune);
  if (state.flags.hasToken) return sayDialogue(state, 'Pak Darma', DARMA_LINES.afterToken);
  if (state.flags.gaveSambal) return sayDialogue(state, 'Pak Darma', DARMA_LINES.afterSambal);
  if (state.flags.catFed) return sayDialogue(state, 'Pak Darma', DARMA_LINES.afterFish);
  return sayDialogue(state, 'Pak Darma', DARMA_LINES.needSambal);
}

// Madame Sari remembers whether the machine has eaten a token yet, and
// whether Mira has read the fortune it printed.
export function sariSpeaks(state) {
  if (state.flags.won) return sayDialogue(state, 'Madame Sari', SARI_LINES.done);
  if (state.flags.hasFortune) return sayDialogue(state, 'Madame Sari', SARI_LINES.afterFortune);
  if (state.flags.hasToken) return sayDialogue(state, 'Madame Sari', SARI_LINES.withToken);
  return sayDialogue(state, 'Madame Sari', SARI_LINES.beforeToken);
}

// Kiko has no words, only a mood: guarding the jar, or busy with a fish.
export function kikoSpeaks(state) {
  const text = state.flags.catFed ? KIKO_LINES.fed : KIKO_LINES.guarding;
  return sayDialogue(state, 'Kiko', text);
}

// Mira's own thoughts, spoken when the player clicks her or a piece of
// scenery that has no keeper of its own.
export function miraThinks(state, key) {
  const text = MIRA_LINES[key] ?? MIRA_LINES.intro;
  return sayDialogue(state, 'Mira', text);
}

// Is the current dialogue line still fresh, or has its time run out?
export function dialogueFresh(state) {
  if (!state.dialogue) return false;
  return state.time - state.dialogue.shownAt < 6;
}
