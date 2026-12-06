// What Old Bram says, and what the narrator says when Wren tries something before
// its time. Bram remembers: his greeting changes once the key is taken, once the
// oil is fetched, once the door stands open, so a second visit is never the first.

/** Open a dialogue box with a speaker and their lines. */
export function openDialogue(state, speaker, lines) {
  state.dialogue = { speaker, lines, index: 0 };
}

/** Step a dialogue forward; returns true while a line is still showing. */
export function advanceDialogue(state) {
  if (state.dialogue === null) return false;
  state.dialogue.index += 1;
  if (state.dialogue.index >= state.dialogue.lines.length) {
    state.dialogue = null;
    return false;
  }
  return true;
}

/** The line showing right now, or null when nobody is talking. */
export function currentDialogueLine(state) {
  if (state.dialogue === null) return null;
  return state.dialogue.lines[state.dialogue.index];
}

/** Bram's greeting, chosen by how far Wren has got. He remembers everything. */
export function bramGreeting(state) {
  if (state.lampFilled) {
    return [
      'There she is, full to the brim. Strike the light, Wren — the Meridian is out there in the dark.',
    ];
  }
  if (state.doorOpen) {
    return [
      'Door\'s open, and the stairs are yours. Fill the lamp slow — she drinks deep — then strike the light.',
    ];
  }
  if (state.hasOil && state.hasKey) {
    return [
      'Key and oil both. You\'re a proper keeper already. The door\'s stiff since the storm — give it a good shoulder.',
    ];
  }
  if (state.hasOil) {
    return [
      'Oil fetched, good. The key still hangs by the door — without it, the lamp room stays shut.',
    ];
  }
  if (state.hasKey) {
    return [
      'Key in hand. The oil flask sits on the table by the window — fetch it, and mind the stopper.',
    ];
  }
  return [
    'Evening, Wren. The lamp\'s dark and the Meridian\'s due before midnight.',
    'Key\'s on its hook by the door, oil\'s on the table. Fetch them both, and don\'t dawdle.',
  ];
}

/** Talk to Bram: his remembered greeting, and mark that he has been met. */
export function talkToBram(state) {
  openDialogue(state, 'Old Bram', bramGreeting(state));
  state.talkedToBram = true;
}

/** The narrator's line when Wren tries the lamp room door. */
export function doorLines(state) {
  if (state.doorOpen) return ['The lamp-room door stands open. The stairs wind up into the dark.'];
  if (!state.hasKey) {
    return [
      'Locked. The brass key hangs on its hook by the door — Bram never lets it out of sight.',
    ];
  }
  return [
    'The key turns with a rusty groan. The lamp-room door swings open, smelling of oil and sea air.',
  ];
}

/** The narrator's line when Wren tries the lamp itself. */
export function lampLines(state) {
  if (state.lampLit) return ['The lamp burns bright. Its beam sweeps the sea, steady as a heartbeat.'];
  if (!state.doorOpen) {
    return [
      'The lamp room is locked tight, high in the tower. The door is down by the cottage.',
    ];
  }
  if (!state.lampFilled) {
    if (!state.hasOil) {
      return [
        'The lamp is dry as bone. It needs oil — the flask on the cottage table.',
      ];
    }
    return [
      'You pour the oil in, slow and steady, until the reservoir glints full.',
    ];
  }
  return ['The lamp is full. One strike of the match and Gull Rock will shine again.'];
}

/** The win line, spoken as the beam sweeps out over the sea. */
export function winLines() {
  return ['The light is lit. Out on the water, the Meridian turns toward home.'];
}
