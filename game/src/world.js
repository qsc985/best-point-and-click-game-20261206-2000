// The five things in the scene that answer back when clicked, and what happens
// when Wren clicks them. The puzzle runs on the story, not on combining
// everything with everything: key opens the door, oil fills the lamp, and the
// lamp, once lit, is the win.

import { BRAM, COTTAGE, LAMP_ROOM, TOWER } from './config.js';
import { SCREEN_WIN } from './state.js';
import { ITEM_KEY, ITEM_OIL, carries, consumeItem, takeItem } from './inventory.js';
import { advanceDialogue, doorLines, lampLines, openDialogue, talkToBram, winLines } from './dialogue.js';

export const HOTSPOT_KEY = 'brass-key-hook';
export const HOTSPOT_OIL = 'oil-flask';
export const HOTSPOT_DOOR = 'lamp-room-door';
export const HOTSPOT_LAMP = 'the-lamp';
export const HOTSPOT_BRAM = 'old-bram';

/** Where each hotspot lives on the stage, and the name its label shows. */
export function listHotspots(state) {
  const spots = [];
  if (!state.hasKey) {
    spots.push({
      id: HOTSPOT_KEY, label: 'Brass Key',
      x: COTTAGE.x + 330, y: COTTAGE.y + 118, radius: 34,
    });
  }
  if (!state.oilTaken) {
    spots.push({
      id: HOTSPOT_OIL, label: 'Oil Flask',
      x: COTTAGE.x + 96, y: COTTAGE.y + 196, radius: 34,
    });
  }
  spots.push({
    id: HOTSPOT_DOOR, label: state.doorOpen ? 'Open Door' : 'Lamp-Room Door',
    x: COTTAGE.x + 300, y: COTTAGE.y + 190, radius: 40,
  });
  spots.push({
    id: HOTSPOT_LAMP, label: 'The Lamp',
    x: LAMP_ROOM.x + LAMP_ROOM.width / 2, y: LAMP_ROOM.y + 26, radius: 44,
  });
  spots.push({
    id: HOTSPOT_BRAM, label: 'Old Bram',
    x: BRAM.x + BRAM.width / 2, y: BRAM.y + 70, radius: 52,
  });
  return spots;
}

/** The hotspot under a point on the stage, or null. */
export function hotspotAt(state, x, y) {
  for (const spot of listHotspots(state)) {
    const dx = x - spot.x;
    const dy = y - spot.y;
    if (dx * dx + dy * dy <= spot.radius * spot.radius) return spot;
  }
  return null;
}

/** What a click on a hotspot does. Returns a short note for the status line. */
export function activateHotspot(state, hotspotId) {
  state.note = '';
  switch (hotspotId) {
    case HOTSPOT_KEY: {
      takeItem(state, ITEM_KEY);
      state.hasKey = true;
      openDialogue(state, 'Wren', ['The brass key — heavy, and warm from the hook.']);
      return 'Picked up the Brass Key.';
    }
    case HOTSPOT_OIL: {
      takeItem(state, ITEM_OIL);
      state.hasOil = true;
      state.oilTaken = true;
      openDialogue(state, 'Wren', ['The oil flask. Stopper tight, sloshing full.']);
      return 'Picked up the Oil Flask.';
    }
    case HOTSPOT_DOOR: {
      if (!state.hasKey) {
        openDialogue(state, 'Narrator', doorLines(state));
        return 'The lamp-room door is locked.';
      }
      if (!state.doorOpen) {
        state.doorOpen = true;
        openDialogue(state, 'Narrator', doorLines(state));
        return 'Unlocked the lamp-room door.';
      }
      openDialogue(state, 'Narrator', doorLines(state));
      return 'The lamp-room door stands open.';
    }
    case HOTSPOT_LAMP: {
      if (!state.doorOpen) {
        openDialogue(state, 'Narrator', lampLines(state));
        return 'The lamp room is locked.';
      }
      if (!state.lampFilled) {
        if (!state.hasOil) {
          openDialogue(state, 'Narrator', lampLines(state));
          return 'The lamp is dry — it needs oil.';
        }
        state.lampFilled = true;
        consumeItem(state, ITEM_OIL);
        state.hasOil = false;
        openDialogue(state, 'Narrator', lampLines(state));
        return 'Filled the lamp with oil.';
      }
      if (!state.lampLit) {
        state.lampLit = true;
        state.screen = SCREEN_WIN;
        openDialogue(state, 'Old Bram', winLines());
        return 'The lamp is lit — Gull Rock shines again!';
      }
      openDialogue(state, 'Narrator', lampLines(state));
      return 'The lamp burns bright.';
    }
    case HOTSPOT_BRAM: {
      talkToBram(state);
      return 'Old Bram speaks.';
    }
    default:
      return '';
  }
}

/** A click anywhere that is not a hotspot: close a dialogue, or clear the note. */
export function clickEmptyScene(state) {
  if (state.dialogue !== null) return advanceDialogue(state);
  state.note = '';
  return false;
}

/** Is Wren carrying the item this hotspot would want? (The door wants the key.) */
export function hotspotWantsItem(state, hotspotId) {
  if (hotspotId === HOTSPOT_DOOR) return carries(state, ITEM_KEY) ? ITEM_KEY : null;
  if (hotspotId === HOTSPOT_LAMP) return carries(state, ITEM_OIL) ? ITEM_OIL : null;
  return null;
}
