// The game's memory: what Wren carries, what the keeper remembers, and where the
// story stands. One fresh state per play; the screenshot states build theirs by
// setting these same fields, so a shot is a real moment of a real game.

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

/** A brand-new evening on Gull Rock: nothing taken, nothing lit, Bram waiting. */
export function createGameState() {
  return {
    screen: SCREEN_TITLE,
    // Puzzle flags, in the order the story wants them: key, oil, door, lamp.
    hasKey: false,
    hasOil: false,
    oilTaken: false,
    doorOpen: false,
    lampFilled: false,
    lampLit: false,
    // What Bram has already been told, so he never repeats his first greeting.
    talkedToBram: false,
    // Inventory holds item ids in the order they were picked up.
    inventory: [],
    // The item the player has picked to use, or null.
    selectedItem: null,
    // The open dialogue: { speaker, lines, index } or null when nobody is talking.
    dialogue: null,
    // A one-line narrator note shown under the scene ("The hook is empty now.").
    note: '',
    // Which hotspot the keyboard has focused, or null.
    focusedHotspot: null,
    // Seconds since the scene opened; frozen at 0 for screenshot states.
    time: 0,
    // A gentle pulse for the hotspot rings, driven by `time`.
    pulse: 0,
  };
}

/** The win is the lamp lit: beam on, ship safe, Bram's watch over. */
export function hasWon(state) {
  return state.lampLit;
}

/** Start the evening over: a fresh state, back at the title. */
export function resetGameState() {
  return createGameState();
}

/** Begin a new evening in place, keeping the same state object the loop holds. */
export function restartEvening(state) {
  state.screen = SCREEN_TITLE;
  state.hasKey = false;
  state.hasOil = false;
  state.oilTaken = false;
  state.doorOpen = false;
  state.lampFilled = false;
  state.lampLit = false;
  state.talkedToBram = false;
  state.inventory = [];
  state.selectedItem = null;
  state.dialogue = null;
  state.note = '';
  state.focusedHotspot = null;
}
