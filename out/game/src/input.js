// The hands: mouse and keyboard, both answering at once. A click on a hotspot
// uses it; a click elsewhere steps a dialogue forward; Tab walks the hotspots in
// order, Enter uses the focused one, 1 and 2 pick up the satchel's items, and
// Escape closes a dialogue. The pointer turns into a hand over anything usable.

import { INVENTORY_BAR, STAGE } from './config.js';
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN, restartEvening } from './state.js';
import { advanceDialogue } from './dialogue.js';
import { selectInventorySlot } from './inventory.js';
import { activateHotspot, clickEmptyScene, hotspotAt, listHotspots } from './world.js';

/** Translate a mouse event on the canvas into stage coordinates. */
export function stagePoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * STAGE.width,
    y: ((event.clientY - rect.top) / rect.height) * STAGE.height,
  };
}

/** The inventory slot under a stage point, or -1. */
function inventorySlotAt(point) {
  if (point.y < INVENTORY_BAR.y + 14 || point.y > INVENTORY_BAR.y + 86) return -1;
  for (let slot = 0; slot < 2; slot += 1) {
    const sx = 560 + slot * 150;
    if (point.x >= sx && point.x <= sx + 120) return slot;
  }
  return -1;
}

/**
 * Wire the canvas and the keyboard to a state. `onNote` hears a short status
 * line after every click, so the page can announce it to screen readers.
 */
export function attachInput(canvas, state, onNote) {
  const say = (note) => {
    if (note !== '' && typeof onNote === 'function') onNote(note);
  };

  canvas.addEventListener('mousemove', (event) => {
    if (state.screen !== SCREEN_PLAY) {
      canvas.style.cursor = 'pointer';
      return;
    }
    const point = stagePoint(canvas, event);
    canvas.style.cursor = hotspotAt(state, point.x, point.y) !== null || inventorySlotAt(point) !== -1
      ? 'pointer'
      : 'default';
  });

  canvas.addEventListener('click', (event) => {
    const point = stagePoint(canvas, event);
    if (state.screen === SCREEN_TITLE) {
      state.screen = SCREEN_PLAY;
      say('The evening begins. Find the brass key and the oil flask.');
      return;
    }
    if (state.screen === SCREEN_WIN) {
      restartEvening(state);
      say('A new evening on Gull Rock.');
      return;
    }
    // A dialogue open takes the click first: step it forward.
    if (state.dialogue !== null) {
      advanceDialogue(state);
      return;
    }
    const slot = inventorySlotAt(point);
    if (slot !== -1) {
      selectInventorySlot(state, slot);
      return;
    }
    const spot = hotspotAt(state, point.x, point.y);
    if (spot !== null) {
      say(activateHotspot(state, spot.id));
      return;
    }
    clickEmptyScene(state);
  });

  window.addEventListener('keydown', (event) => {
    if (state.screen === SCREEN_TITLE && (event.key === 'Enter' || event.key === ' ')) {
      state.screen = SCREEN_PLAY;
      say('The evening begins. Find the brass key and the oil flask.');
      event.preventDefault();
      return;
    }
    if (state.screen === SCREEN_WIN && (event.key === 'Enter' || event.key === ' ' || event.key.toLowerCase() === 'r')) {
      restartEvening(state);
      say('A new evening on Gull Rock.');
      event.preventDefault();
      return;
    }
    if (state.screen !== SCREEN_PLAY) return;
    if (event.key === 'Escape') {
      if (state.dialogue !== null) {
        state.dialogue = null;
        say('Dialogue closed.');
      }
      event.preventDefault();
      return;
    }
    if (event.key === '1' || event.key === '2') {
      selectInventorySlot(state, Number(event.key) - 1);
      event.preventDefault();
      return;
    }
    if (event.key === 'Tab') {
      const spots = listHotspots(state);
      if (spots.length === 0) return;
      const current = spots.findIndex((spot) => spot.id === state.focusedHotspot);
      const next = event.shiftKey
        ? (current <= 0 ? spots.length - 1 : current - 1)
        : (current + 1) % spots.length;
      state.focusedHotspot = spots[next].id;
      say(`Focused ${spots[next].label}. Press Enter to use it.`);
      event.preventDefault();
      return;
    }
    if ((event.key === 'Enter' || event.key === ' ') && state.focusedHotspot !== null) {
      if (state.dialogue !== null) {
        advanceDialogue(state);
      } else {
        say(activateHotspot(state, state.focusedHotspot));
      }
      event.preventDefault();
    }
  });
}
