// The bootstrap: one canvas, one state, one loop. The game runs at a fixed
// 1280 by 800 stage and scales to the window; a ?shot= state poses a real moment
// of the game and freezes the clock for a stable render, and live play advances
// time so the sea, the smoke and the beam keep moving.

import { STAGE } from './config.js';
import { createGameState } from './state.js';
import { renderScene } from './render.js';
import { attachInput } from './input.js';
import { applyShot, seedFromUrl, shotFromUrl } from './shots.js';
import { playClick, playLight, playPickup } from './sound.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

const state = createGameState();
const shot = shotFromUrl(window.location.search);
const seed = seedFromUrl(window.location.search);
if (shot !== null) applyShot(state, shot);

canvas.width = STAGE.width;
canvas.height = STAGE.height;

attachInput(canvas, state, (note) => {
  status.textContent = note;
  if (note.startsWith('Picked up')) playPickup();
  else if (note.startsWith('The lamp is lit')) playLight();
  else if (note !== '') playClick();
});

/** One frame: advance the clock (live play only), then paint the scene. */
function frame(timestamp) {
  if (shot === null) {
    state.time = timestamp / 1000;
    state.pulse = Math.sin(state.time * 2.4);
  }
  renderScene(ctx, state, seed);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
