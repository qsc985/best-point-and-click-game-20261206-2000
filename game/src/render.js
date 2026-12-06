// The painter: everything on screen is drawn, nothing is loaded. Dusk on Gull
// Rock — an indigo sky, a teal sea, a warm stone cottage, a striped lighthouse
// tower — with Old Bram in his yellow oilskin, five glowing hotspots, a dialogue
// box and the inventory strip. A seeded shuffle places the stars, so the same
// seed always paints the same sky.

import { BRAM, COTTAGE, DIALOGUE_BOX, HORIZON_Y, INVENTORY_BAR, LAMP_ROOM, PALETTE, ROCK_TOP, SEA_TOP, STAGE, TOWER } from './config.js';
import { SCREEN_TITLE, SCREEN_WIN } from './state.js';
import { ITEMS, ITEM_KEY, ITEM_OIL } from './inventory.js';
import { currentDialogueLine } from './dialogue.js';
import { listHotspots } from './world.js';

/** A tiny seeded shuffle, so the stars never move between renders. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** The whole frame: scene, hotspots, inventory, dialogue, and any overlay. */
export function renderScene(ctx, state, seed) {
  drawSky(ctx, state, seed);
  drawSea(ctx, state);
  drawRock(ctx, state);
  drawCottage(ctx, state);
  drawTower(ctx, state);
  if (state.lampLit) drawShip(ctx, state);
  drawBram(ctx, state);
  drawHotspots(ctx, state);
  drawInventoryBar(ctx, state);
  if (state.dialogue !== null) drawDialogueBox(ctx, state);
  if (state.screen === SCREEN_TITLE) drawTitleOverlay(ctx, state);
  if (state.screen === SCREEN_WIN) drawWinOverlay(ctx, state);
}

// ---- sky, sea and rock -----------------------------------------------------

function drawSky(ctx, state, seed) {
  const sky = ctx.createLinearGradient(0, 0, 0, HORIZON_Y);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.55, PALETTE.skyMid);
  sky.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, STAGE.width, HORIZON_Y + 2);

  // Stars, seeded, fading out toward the bright horizon.
  const rand = mulberry32(seed);
  for (let i = 0; i < 90; i += 1) {
    const x = rand() * STAGE.width;
    const y = rand() * 300;
    const size = 0.6 + rand() * 1.6;
    ctx.globalAlpha = 0.25 + (1 - y / 320) * 0.65;
    ctx.fillStyle = '#ffe9c4';
    ctx.fillRect(x, y, size, size);
  }
  ctx.globalAlpha = 1;

  // A low full moon with a soft halo, half-veiled by a passing cloud.
  const halo = ctx.createRadialGradient(1050, 120, 20, 1050, 120, 90);
  halo.addColorStop(0, 'rgba(244, 227, 184, 0.35)');
  halo.addColorStop(1, 'rgba(244, 227, 184, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(960, 30, 180, 180);
  ctx.fillStyle = '#f4e3b8';
  ctx.beginPath();
  ctx.arc(1050, 120, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(233, 200, 170, 0.16)';
  for (let i = 0; i < 3; i += 1) {
    const cx = 180 + i * 420 + Math.sin(state.time * 0.05 + i * 2) * 12;
    const cy = 90 + i * 46;
    ellipse(ctx, cx, cy, 110, 16);
    ellipse(ctx, cx + 40, cy + 8, 80, 13);
  }
}

function drawSea(ctx, state) {
  const sea = ctx.createLinearGradient(0, SEA_TOP, 0, STAGE.height);
  sea.addColorStop(0, PALETTE.seaLight);
  sea.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = sea;
  ctx.fillRect(0, SEA_TOP, STAGE.width, STAGE.height - SEA_TOP);

  // The sun's last road on the water, and slow wave strokes.
  ctx.fillStyle = 'rgba(233, 150, 80, 0.20)';
  ctx.beginPath();
  ctx.moveTo(560, SEA_TOP);
  ctx.lineTo(760, SEA_TOP);
  ctx.lineTo(900, STAGE.height);
  ctx.lineTo(420, STAGE.height);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(180, 220, 220, 0.25)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row += 1) {
    const y = 470 + row * 52;
    for (let i = 0; i < 5; i += 1) {
      const x = 60 + i * 260 + row * 70 + Math.sin(state.time * 0.6 + i + row) * 8;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 30, y - 6, x + 64, y);
      ctx.stroke();
    }
  }
}

function drawRock(ctx, state) {
  ctx.fillStyle = PALETTE.rock;
  ctx.beginPath();
  ctx.moveTo(0, STAGE.height);
  ctx.lineTo(0, ROCK_TOP + 40);
  ctx.quadraticCurveTo(300, ROCK_TOP - 30, 640, ROCK_TOP + 10);
  ctx.quadraticCurveTo(1000, ROCK_TOP + 44, STAGE.width, ROCK_TOP - 6);
  ctx.lineTo(STAGE.width, STAGE.height);
  ctx.closePath();
  ctx.fill();
  // Pale lichen and a grassy edge where the cottage sits.
  ctx.fillStyle = PALETTE.rockLight;
  ctx.beginPath();
  ctx.moveTo(0, ROCK_TOP + 46);
  ctx.quadraticCurveTo(300, ROCK_TOP - 24, 640, ROCK_TOP + 16);
  ctx.quadraticCurveTo(1000, ROCK_TOP + 50, STAGE.width, ROCK_TOP);
  ctx.lineTo(STAGE.width, ROCK_TOP + 22);
  ctx.quadraticCurveTo(1000, ROCK_TOP + 66, 640, ROCK_TOP + 32);
  ctx.quadraticCurveTo(300, ROCK_TOP - 8, 0, ROCK_TOP + 62);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(120, 200, 150, 0.35)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 14; i += 1) {
    const x = 40 + i * 88;
    const y = ROCK_TOP + 18 + Math.sin(i * 1.7) * 8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 4, y - 12);
    ctx.moveTo(x + 8, y);
    ctx.lineTo(x + 12, y - 10);
    ctx.stroke();
  }
  void state;
}

// ---- the cottage -----------------------------------------------------------

function drawCottage(ctx, state) {
  const { x, y, width, height } = COTTAGE;
  // Warm stone walls and a slate roof with a chimney.
  ctx.fillStyle = '#d9b98a';
  ctx.fillRect(x, y, width, height);
  ctx.fillStyle = 'rgba(120, 80, 50, 0.25)';
  for (let row = 0; row < 5; row += 1) {
    for (let col = 0; col < 7; col += 1) {
      ctx.fillRect(x + 8 + col * 54, y + 10 + row * 50, 46, 2);
    }
  }
  ctx.fillStyle = '#5d3a2e';
  ctx.beginPath();
  ctx.moveTo(x - 24, y + 6);
  ctx.lineTo(x + width / 2, y - 78);
  ctx.lineTo(x + width + 24, y + 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a4a38';
  ctx.fillRect(x + width - 92, y - 108, 34, 52);
  // Chimney smoke, drifting with the evening air.
  ctx.fillStyle = 'rgba(220, 215, 205, 0.35)';
  for (let i = 0; i < 3; i += 1) {
    const rise = (state.time * 14 + i * 26) % 78;
    ellipse(ctx, x + width - 75 + Math.sin(rise * 0.08) * 10, y - 118 - rise, 12 + rise * 0.18, 9 + rise * 0.12);
  }

  // The lit window, with the oil flask on the table beneath it.
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(x + 52, y + 66, 104, 92);
  const glow = ctx.createRadialGradient(x + 104, y + 112, 8, x + 104, y + 112, 90);
  glow.addColorStop(0, 'rgba(255, 190, 90, 0.95)');
  glow.addColorStop(1, 'rgba(255, 160, 60, 0.12)');
  ctx.fillStyle = glow;
  ctx.fillRect(x + 58, y + 72, 92, 80);
  ctx.strokeStyle = '#3a2a1c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 104, y + 72);
  ctx.lineTo(x + 104, y + 152);
  ctx.moveTo(x + 58, y + 112);
  ctx.lineTo(x + 150, y + 112);
  ctx.stroke();
  // A wooden table under the window; the flask stands on it until taken.
  ctx.fillStyle = '#6b4a2e';
  ctx.fillRect(x + 46, y + 196, 130, 10);
  ctx.fillRect(x + 56, y + 206, 10, 48);
  ctx.fillRect(x + 156, y + 206, 10, 48);
  if (!state.oilTaken) drawFlaskIcon(ctx, x + 96, y + 178, 1);

  // The lamp-room door, with its brass key hook beside it.
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(x + 262, y + 118, 96, 142);
  ctx.fillStyle = state.doorOpen ? '#1c1210' : '#6b4423';
  ctx.fillRect(x + 270, y + 126, 80, 134);
  ctx.fillStyle = '#2e1c10';
  for (let i = 0; i < 3; i += 1) ctx.fillRect(x + 270, y + 150 + i * 40, 80, 6);
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.arc(x + 336, y + 196, 6, 0, Math.PI * 2);
  ctx.fill();
  // The hook: empty once the key is taken.
  ctx.strokeStyle = '#2e1c10';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x + 372, y + 118, 10, Math.PI * 0.15, Math.PI * 1.4);
  ctx.stroke();
  if (!state.hasKey) drawKeyIcon(ctx, x + 372, y + 118, 1);
}

// ---- the tower and its lamp -------------------------------------------------

function drawTower(ctx, state) {
  const { x, y, width, height } = TOWER;
  // Red-and-cream bands, a gallery rail, and the lamp room on top.
  const bands = ['#e8dcc8', '#b0523c', '#e8dcc8', '#b0523c', '#e8dcc8'];
  const bandHeight = height / bands.length;
  bands.forEach((colour, i) => {
    ctx.fillStyle = colour;
    ctx.fillRect(x, y + i * bandHeight, width, bandHeight + 1);
  });
  ctx.fillStyle = 'rgba(60, 30, 20, 0.18)';
  ctx.fillRect(x, y, 14, height);
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(x - 14, y - 8, width + 28, 14);
  ctx.strokeStyle = '#2e1c10';
  ctx.lineWidth = 3;
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x - 10 + i * 26, y - 8);
    ctx.lineTo(x - 10 + i * 26, y - 26);
    ctx.stroke();
  }
  // The lamp room: dark glass until the lamp is lit, then a warm blaze.
  const lx = LAMP_ROOM.x;
  const ly = LAMP_ROOM.y;
  const lw = LAMP_ROOM.width;
  const lh = LAMP_ROOM.height;
  ctx.fillStyle = '#2e2a24';
  ctx.beginPath();
  ctx.moveTo(lx - 8, ly - 14);
  ctx.lineTo(lx + lw / 2, ly - 30);
  ctx.lineTo(lx + lw + 8, ly - 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = state.lampLit ? '#ffd97a' : '#20242e';
  ctx.fillRect(lx, ly, lw, lh);
  ctx.strokeStyle = '#1c1210';
  ctx.lineWidth = 4;
  ctx.strokeRect(lx, ly, lw, lh);
  ctx.beginPath();
  ctx.moveTo(lx + lw / 3, ly);
  ctx.lineTo(lx + lw / 3, ly + lh);
  ctx.moveTo(lx + (2 * lw) / 3, ly);
  ctx.lineTo(lx + (2 * lw) / 3, ly + lh);
  ctx.stroke();
  if (state.lampLit) {
    // The beam, sweeping slow across the sea.
    const cx = lx + lw / 2;
    const cy = ly + lh / 2;
    const sweep = -0.35 + Math.sin(state.time * 0.25) * 0.3;
    const beam = ctx.createLinearGradient(cx, cy, cx - 700, cy + Math.tan(sweep) * 700);
    beam.addColorStop(0, 'rgba(255, 220, 130, 0.55)');
    beam.addColorStop(1, 'rgba(255, 220, 130, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 14);
    ctx.lineTo(cx - 720, cy - 14 + Math.tan(sweep - 0.12) * 720);
    ctx.lineTo(cx - 720, cy + 14 + Math.tan(sweep + 0.12) * 720);
    ctx.lineTo(cx, cy + 14);
    ctx.closePath();
    ctx.fill();
    const halo = ctx.createRadialGradient(cx, cy, 4, cx, cy, 120);
    halo.addColorStop(0, 'rgba(255, 220, 130, 0.8)');
    halo.addColorStop(1, 'rgba(255, 220, 130, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(cx - 120, cy - 120, 240, 240);
  }
}

/** The Meridian, turning toward the light once the lamp burns. */
function drawShip(ctx, state) {
  const bob = Math.sin(state.time * 0.8) * 3;
  const x = 1130;
  const y = 520 + bob;
  ctx.fillStyle = '#1c1210';
  ctx.beginPath();
  ctx.moveTo(x - 70, y);
  ctx.lineTo(x + 70, y);
  ctx.lineTo(x + 48, y + 18);
  ctx.lineTo(x - 48, y + 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x - 4, y - 52, 8, 52);
  ctx.beginPath();
  ctx.moveTo(x, y - 52);
  ctx.lineTo(x + 44, y - 30);
  ctx.lineTo(x, y - 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath();
  ctx.arc(x + 30, y - 6, 3, 0, Math.PI * 2);
  ctx.arc(x - 30, y - 6, 3, 0, Math.PI * 2);
  ctx.fill();
}

// ---- Old Bram ---------------------------------------------------------------

function drawBram(ctx, state) {
  const { x, y, width, height } = BRAM;
  const cx = x + width / 2;
  const feet = y + height;
  // Shadow on the rock.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ellipse(ctx, cx, feet + 4, 52, 9);
  // Yellow oilskin coat, the silhouette that reads at a glance.
  ctx.fillStyle = '#d9a521';
  ctx.beginPath();
  ctx.moveTo(cx - 34, feet);
  ctx.lineTo(cx - 30, y + 78);
  ctx.quadraticCurveTo(cx - 44, y + 66, cx - 40, y + 96);
  ctx.lineTo(cx - 46, y + 108);
  ctx.lineTo(cx - 30, y + 104);
  ctx.lineTo(cx - 28, feet);
  ctx.lineTo(cx + 28, feet);
  ctx.lineTo(cx + 30, y + 104);
  ctx.lineTo(cx + 46, y + 108);
  ctx.lineTo(cx + 40, y + 96);
  ctx.quadraticCurveTo(cx + 44, y + 66, cx + 30, y + 78);
  ctx.lineTo(cx + 34, feet);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a6a12';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, y + 78);
  ctx.lineTo(cx, feet - 6);
  ctx.stroke();
  // His arm: raised in a wave once the light is lit.
  ctx.strokeStyle = '#d9a521';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (state.lampLit) {
    ctx.moveTo(cx + 30, y + 88);
    ctx.lineTo(cx + 62, y + 34);
  } else {
    ctx.moveTo(cx + 30, y + 88);
    ctx.lineTo(cx + 44, y + 128);
  }
  ctx.stroke();
  // Boots, hands, and his white beard under a weathered face.
  ctx.fillStyle = '#2e2018';
  ctx.fillRect(cx - 30, feet - 10, 26, 10);
  ctx.fillRect(cx + 4, feet - 10, 26, 10);
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(cx, y + 52, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2f2ea';
  ctx.beginPath();
  ctx.moveTo(cx - 20, y + 56);
  ctx.quadraticCurveTo(cx - 16, y + 88, cx, y + 90);
  ctx.quadraticCurveTo(cx + 16, y + 88, cx + 20, y + 56);
  ctx.quadraticCurveTo(cx, y + 66, cx - 20, y + 56);
  ctx.closePath();
  ctx.fill();
  // Bushy eyebrows and a sou'wester hat.
  ctx.fillStyle = '#f2f2ea';
  ctx.fillRect(cx - 18, y + 40, 14, 5);
  ctx.fillRect(cx + 4, y + 40, 14, 5);
  ctx.fillStyle = '#c98f1b';
  ctx.beginPath();
  ctx.ellipse(cx, y + 32, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, y + 30, 20, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(cx - 20, y + 26, 40, 6);
}

// ---- hotspots ----------------------------------------------------------------

function drawHotspots(ctx, state) {
  for (const spot of listHotspots(state)) {
    const pulse = 1 + Math.sin(state.time * 2.4) * 0.12;
    const radius = spot.radius * pulse;
    const ring = ctx.createRadialGradient(spot.x, spot.y, radius * 0.4, spot.x, spot.y, radius);
    ring.addColorStop(0, 'rgba(255, 210, 110, 0)');
    ring.addColorStop(0.75, 'rgba(255, 210, 110, 0.35)');
    ring.addColorStop(1, 'rgba(255, 210, 110, 0.9)');
    ctx.fillStyle = ring;
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffe9a8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, radius * 0.82, 0, Math.PI * 2);
    ctx.stroke();
    // The label chip above the ring.
    ctx.font = '600 15px Georgia, serif';
    const labelWidth = ctx.measureText(spot.label).width + 20;
    const lx = spot.x - labelWidth / 2;
    const ly = spot.y - spot.radius - 30;
    ctx.fillStyle = 'rgba(20, 16, 12, 0.82)';
    roundRect(ctx, lx, ly, labelWidth, 24, 12);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(spot.label, spot.x, ly + 13);
    // The keyboard's focus ring, when Tab has found this spot.
    if (state.focusedHotspot === spot.id) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(spot.x, spot.y, radius + 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
}

// ---- inventory ---------------------------------------------------------------

/** A brass key, drawn at (x, y) and scaled by `scale`. */
export function drawKeyIcon(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#e8b64c';
  ctx.fillStyle = '#e8b64c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-14, 0, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-5, 0);
  ctx.lineTo(20, 0);
  ctx.stroke();
  ctx.fillRect(12, 0, 4, 10);
  ctx.fillRect(18, 0, 4, 7);
  ctx.restore();
}

/** A squat oil flask, drawn at (x, y) and scaled by `scale`. */
export function drawFlaskIcon(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#7a9a4a';
  ctx.beginPath();
  ctx.moveTo(-12, 0);
  ctx.quadraticCurveTo(-16, -14, -6, -16);
  ctx.lineTo(6, -16);
  ctx.quadraticCurveTo(16, -14, 12, 0);
  ctx.quadraticCurveTo(12, 10, 0, 10);
  ctx.quadraticCurveTo(-12, 10, -12, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d7a36';
  ctx.fillRect(-4, -24, 8, 9);
  ctx.fillStyle = '#c98f4a';
  ctx.fillRect(-6, -28, 12, 5);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.fillRect(-9, -10, 3, 14);
  ctx.restore();
}

function drawItemIcon(ctx, itemId, x, y, scale) {
  if (itemId === ITEM_KEY) drawKeyIcon(ctx, x, y, scale);
  else if (itemId === ITEM_OIL) drawFlaskIcon(ctx, x, y, scale);
}

function drawInventoryBar(ctx, state) {
  const bar = INVENTORY_BAR;
  ctx.fillStyle = 'rgba(24, 18, 14, 0.92)';
  ctx.fillRect(bar.x, bar.y, bar.width, bar.height);
  ctx.fillStyle = '#e8b64c';
  ctx.fillRect(bar.x, bar.y, bar.width, 3);
  ctx.fillStyle = '#e8d9b8';
  ctx.font = '600 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Satchel', 28, bar.y + 26);
  ctx.font = '14px Georgia, serif';
  ctx.fillStyle = '#b8a888';
  ctx.fillText('Click a thing to pick it up · 1 / 2 selects · Tab finds hotspots', 28, bar.y + 72);

  // Two slots: what Wren carries, each with its name beneath.
  for (let slot = 0; slot < 2; slot += 1) {
    const sx = 560 + slot * 150;
    const sy = bar.y + 14;
    const itemId = state.inventory[slot];
    ctx.fillStyle = itemId !== undefined ? 'rgba(255, 210, 110, 0.14)' : 'rgba(255, 255, 255, 0.05)';
    roundRect(ctx, sx, sy, 120, 72, 10);
    ctx.fill();
    ctx.strokeStyle = state.selectedItem === itemId && itemId !== undefined ? '#ffe9a8' : 'rgba(232, 217, 184, 0.4)';
    ctx.lineWidth = state.selectedItem === itemId && itemId !== undefined ? 3 : 1.5;
    roundRect(ctx, sx, sy, 120, 72, 10);
    ctx.stroke();
    if (itemId !== undefined) {
      drawItemIcon(ctx, itemId, sx + 60, sy + 30, 1.6);
      ctx.fillStyle = '#ffe9a8';
      ctx.font = '600 13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[itemId].name, sx + 60, sy + 60);
    } else {
      ctx.fillStyle = 'rgba(232, 217, 184, 0.45)';
      ctx.font = '13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('empty', sx + 60, sy + 38);
    }
  }
}

// ---- dialogue, title and win ---------------------------------------------------

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    const next = current === '' ? word : `${current} ${word}`;
    if (ctx.measureText(next).width > maxWidth && current !== '') {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current !== '') lines.push(current);
  return lines;
}

function drawDialogueBox(ctx, state) {
  const line = currentDialogueLine(state);
  if (line === null) return;
  const box = DIALOGUE_BOX;
  ctx.fillStyle = 'rgba(250, 240, 214, 0.96)';
  roundRect(ctx, box.x, box.y, box.width, box.height, 12);
  ctx.fill();
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 2;
  roundRect(ctx, box.x, box.y, box.width, box.height, 12);
  ctx.stroke();
  ctx.fillStyle = '#7a4a1a';
  ctx.font = '700 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(state.dialogue.speaker, box.x + 22, box.y + 30);
  ctx.fillStyle = '#2e2018';
  ctx.font = '19px Georgia, serif';
  const wrapped = wrapText(ctx, line, box.width - 44);
  wrapped.forEach((textLine, i) => {
    ctx.fillText(textLine, box.x + 22, box.y + 62 + i * 26);
  });
  ctx.fillStyle = '#8a6a3a';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('click to continue ▸', box.x + box.width - 18, box.y + box.height - 14);
}

function drawTitleOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(20, 16, 40, 0.42)';
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);
  // The title card, floating over the dusk scene, kept clear of the lamp room.
  ctx.fillStyle = 'rgba(250, 240, 214, 0.97)';
  roundRect(ctx, 240, 96, 620, 210, 16);
  ctx.fill();
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 2;
  roundRect(ctx, 240, 96, 620, 210, 16);
  ctx.stroke();
  ctx.fillStyle = '#2e2018';
  ctx.font = '700 52px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('The Last Light', 550, 168);
  ctx.fillText('of Gull Rock', 550, 228);
  ctx.fillStyle = '#7a4a1a';
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText('A point-and-click evening at the lighthouse', 550, 268);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '600 20px Georgia, serif';
  const blink = 0.65 + Math.sin(state.time * 2) * 0.35;
  ctx.globalAlpha = blink;
  ctx.fillText('— Click to begin —', 550, 332);
  ctx.globalAlpha = 1;
  // The story line, in a dialogue box of its own, so the first frame already
  // shows a scene, a character, hotspots, a line of dialogue and the satchel.
  ctx.fillStyle = 'rgba(250, 240, 214, 0.96)';
  roundRect(ctx, DIALOGUE_BOX.x, DIALOGUE_BOX.y, DIALOGUE_BOX.width, DIALOGUE_BOX.height, 12);
  ctx.fill();
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 2;
  roundRect(ctx, DIALOGUE_BOX.x, DIALOGUE_BOX.y, DIALOGUE_BOX.width, DIALOGUE_BOX.height, 12);
  ctx.stroke();
  ctx.fillStyle = '#7a4a1a';
  ctx.font = '700 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Dusk on Gull Rock', DIALOGUE_BOX.x + 22, DIALOGUE_BOX.y + 30);
  ctx.fillStyle = '#2e2018';
  ctx.font = '19px Georgia, serif';
  ctx.fillText('The lamp is dark, and the Meridian is due', DIALOGUE_BOX.x + 22, DIALOGUE_BOX.y + 62);
  ctx.fillText('before midnight. Light it, Wren.', DIALOGUE_BOX.x + 22, DIALOGUE_BOX.y + 88);
}

function drawWinOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(20, 16, 40, 0.35)';
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);
  ctx.fillStyle = 'rgba(250, 240, 214, 0.97)';
  roundRect(ctx, 330, 170, 620, 190, 16);
  ctx.fill();
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 2;
  roundRect(ctx, 330, 170, 620, 190, 16);
  ctx.stroke();
  ctx.fillStyle = '#2e2018';
  ctx.font = '700 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('The Light Is Lit', 640, 238);
  ctx.fillStyle = '#7a4a1a';
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText('The Meridian turns toward home. Gull Rock shines again.', 640, 282);
  ctx.fillStyle = '#2e2018';
  ctx.font = '600 18px Georgia, serif';
  const blink = 0.65 + Math.sin(state.time * 2) * 0.35;
  ctx.globalAlpha = blink;
  ctx.fillText('— Click to play again —', 640, 332);
  ctx.globalAlpha = 1;
}
