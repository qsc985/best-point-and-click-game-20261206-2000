// The deterministic screenshot states behind ?shot=start|play|end. Each one sets
// the same fields a real player would reach by playing, then freezes the clock,
// so the frame is what a short game really looks like and the same seed always
// gives the same frame. No randomness is used beyond the seeded sky.

import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './state.js';
import { ITEM_KEY, ITEM_OIL } from './inventory.js';
import { openDialogue } from './dialogue.js';

export const SHOT_START = 'start';
export const SHOT_PLAY = 'play';
export const SHOT_END = 'end';

/** Read the shot name from the page's query string, or null for live play. */
export function shotFromUrl(search) {
  const params = new URLSearchParams(search);
  const shot = params.get('shot');
  if (shot === SHOT_START || shot === SHOT_PLAY || shot === SHOT_END) return shot;
  return null;
}

/** Read the seed from the page's query string; 1 when none is given. */
export function seedFromUrl(search) {
  const params = new URLSearchParams(search);
  const seed = Number(params.get('seed'));
  return Number.isFinite(seed) && seed > 0 ? Math.floor(seed) : 1;
}

/**
 * Pose the state for a shot. Start is the title over the dusk scene; play is
 * mid-game, key and oil already in the satchel and Bram mid-sentence; end is
 * the win, lamp lit and the Meridian turning home.
 */
export function applyShot(state, shot) {
  state.time = 0;
  state.pulse = 0;
  if (shot === SHOT_START) {
    state.screen = SCREEN_TITLE;
    state.dialogue = null;
    return;
  }
  if (shot === SHOT_PLAY) {
    state.screen = SCREEN_PLAY;
    state.hasKey = true;
    state.hasOil = true;
    state.oilTaken = true;
    state.inventory = [ITEM_KEY, ITEM_OIL];
    state.selectedItem = ITEM_KEY;
    state.doorOpen = false;
    state.lampFilled = false;
    state.lampLit = false;
    openDialogue(state, 'Old Bram', [
      'Key and oil both. You\'re a proper keeper already. The door\'s stiff since the storm — give it a good shoulder.',
    ]);
    return;
  }
  if (shot === SHOT_END) {
    state.screen = SCREEN_WIN;
    state.hasKey = true;
    state.hasOil = false;
    state.oilTaken = true;
    state.doorOpen = true;
    state.lampFilled = true;
    state.lampLit = true;
    state.inventory = [ITEM_KEY];
    state.selectedItem = null;
    openDialogue(state, 'Old Bram', [
      'The light is lit. Out on the water, the Meridian turns toward home.',
    ]);
  }
}
