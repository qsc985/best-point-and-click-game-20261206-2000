// The two things Wren can carry, and the strip that shows them. Items are picked
// up by clicking them in the scene; clicking one in the strip selects it, and the
// game only ever needs the key for the door and the oil for the lamp.

export const ITEM_KEY = 'brass-key';
export const ITEM_OIL = 'oil-flask';

export const ITEMS = {
  [ITEM_KEY]: {
    id: ITEM_KEY,
    name: 'Brass Key',
    blurb: 'Heavy, warm from the hook by the door. It opens the lamp room.',
  },
  [ITEM_OIL]: {
    id: ITEM_OIL,
    name: 'Oil Flask',
    blurb: 'A squat flask of lamp oil, stoppered tight. Enough for one long night.',
  },
};

/** Pick an item up: it joins the strip, and becomes the selected one. */
export function takeItem(state, itemId) {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
  state.selectedItem = itemId;
}

/** Use an item up: the flask is empty once the lamp is filled. */
export function consumeItem(state, itemId) {
  state.inventory = state.inventory.filter((id) => id !== itemId);
  if (state.selectedItem === itemId) state.selectedItem = null;
}

/** Does Wren carry this item right now? */
export function carries(state, itemId) {
  return state.inventory.includes(itemId);
}

/** Select the item in a strip slot, or deselect it by clicking it again. */
export function selectInventorySlot(state, slotIndex) {
  const itemId = state.inventory[slotIndex];
  if (itemId === undefined) return;
  state.selectedItem = state.selectedItem === itemId ? null : itemId;
}
