// The painter: every scene is drawn on canvas with layered gradients and seeded
// brush dabs, so the game looks painted and the same seed always paints the same frame.
import { createRandom } from './random.js';
import {
  ITEM_KEY,
  ITEM_LENS,
  ITEM_MATCHES,
  ITEM_NOTEBOOK,
  ITEM_OIL,
  PALETTE,
  SCENE_COTTAGE,
  SCENE_LANTERN,
  VIEW,
} from './config.js';

const SCENE_BOTTOM = 620;

/** Scatter soft brush dabs inside a rectangle, in the given colours. */
function brush(ctx, random, x, y, w, h, colors, count, size) {
  for (let i = 0; i < count; i += 1) {
    const px = x + random() * w;
    const py = y + random() * h;
    const r = size * (0.5 + random());
    ctx.globalAlpha = 0.05 + random() * 0.09;
    ctx.fillStyle = colors[Math.floor(random() * colors.length)];
    ctx.beginPath();
    ctx.ellipse(px, py, r, r * 0.6, random() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function skySea(ctx, random, x, y, w, h) {
  const sky = ctx.createLinearGradient(0, y, 0, y + h * 0.6);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.55, PALETTE.skyMid);
  sky.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h * 0.6);
  // Low sun, half sunk.
  const sun = ctx.createRadialGradient(x + w * 0.62, y + h * 0.52, 4, x + w * 0.62, y + h * 0.52, 70);
  sun.addColorStop(0, 'rgba(255, 214, 140, 0.95)');
  sun.addColorStop(0.5, 'rgba(255, 170, 100, 0.55)');
  sun.addColorStop(1, 'rgba(255, 170, 100, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(x, y, w, h * 0.6);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(x + w * 0.62, y + h * 0.52, 26, 0, Math.PI * 2);
  ctx.fill();
  // Sea with a glitter path.
  const sea = ctx.createLinearGradient(0, y + h * 0.6, 0, y + h);
  sea.addColorStop(0, PALETTE.sea);
  sea.addColorStop(1, PALETTE.seaDark);
  ctx.fillStyle = sea;
  ctx.fillRect(x, y + h * 0.6, w, h * 0.4);
  ctx.strokeStyle = 'rgba(255, 200, 130, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    const wy = y + h * 0.66 + i * 12;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.42, wy);
    ctx.lineTo(x + w * 0.82, wy);
    ctx.stroke();
  }
  // A small ship, sails reefed, heading for the rocks.
  ctx.fillStyle = '#1c2436';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.3, y + h * 0.78);
  ctx.lineTo(x + w * 0.44, y + h * 0.78);
  ctx.lineTo(x + w * 0.4, y + h * 0.72);
  ctx.lineTo(x + w * 0.34, y + h * 0.72);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x + w * 0.36, y + h * 0.6, 3, h * 0.13);
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.365, y + h * 0.61);
  ctx.lineTo(x + w * 0.43, y + h * 0.68);
  ctx.lineTo(x + w * 0.365, y + h * 0.68);
  ctx.closePath();
  ctx.fill();
  brush(ctx, random, x, y, w, h, ['#2b3a6b', '#e08a5a', '#ffd98a'], 60, 14);
}

function woodenFloor(ctx, random, y) {
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(0, y, VIEW.width, SCENE_BOTTOM - y);
  for (let i = 0; i < 6; i += 1) {
    ctx.fillStyle = i % 2 ? '#54381f' : '#5d4023';
    ctx.fillRect(0, y + i * ((SCENE_BOTTOM - y) / 6), VIEW.width, (SCENE_BOTTOM - y) / 6 - 2);
  }
  brush(ctx, random, 0, y, VIEW.width, SCENE_BOTTOM - y, ['#6b4a2f', '#3a2716'], 50, 12);
}

/** Mira, the young keeper: teal cloak, auburn hair, a small hand lantern. */
function drawMira(ctx, random, x, y, scale, lampLit) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Warm lantern glow at her side.
  const glow = ctx.createRadialGradient(66, 150, 4, 66, 150, 90);
  glow.addColorStop(0, lampLit ? 'rgba(255, 220, 140, 0.75)' : 'rgba(255, 200, 120, 0.4)');
  glow.addColorStop(1, 'rgba(255, 200, 120, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-40, 40, 200, 220);
  // Cloak.
  ctx.fillStyle = '#2e5f5a';
  ctx.beginPath();
  ctx.moveTo(0, 30);
  ctx.quadraticCurveTo(28, 22, 56, 30);
  ctx.lineTo(74, 210);
  ctx.quadraticCurveTo(28, 226, -18, 210);
  ctx.closePath();
  ctx.fill();
  brush(ctx, random, -18, 30, 92, 190, ['#3a7a72', '#1d403c'], 26, 8);
  // Clasp and belt.
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(28, 44, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(-12, 120, 80, 10);
  // Head and hair.
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath();
  ctx.arc(28, 6, 20, 0, Math.PI * 2);
  ctx.fill();
  // Auburn hair: a cap over the crown with short locks at the sides, never past the chin.
  ctx.fillStyle = '#8a4a28';
  ctx.beginPath();
  ctx.arc(28, 0, 21, Math.PI * 0.95, Math.PI * 2.05);
  ctx.quadraticCurveTo(48, 18, 46, 28);
  ctx.lineTo(40, 28);
  ctx.quadraticCurveTo(42, 16, 28, 10);
  ctx.quadraticCurveTo(14, 16, 14, 28);
  ctx.lineTo(8, 28);
  ctx.quadraticCurveTo(6, 16, 28, -2);
  ctx.closePath();
  ctx.fill();
  // Eyes, looking out to sea.
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.arc(20, 6, 2.2, 0, Math.PI * 2);
  ctx.arc(36, 6, 2.2, 0, Math.PI * 2);
  ctx.fill();
  // Hand lantern.
  ctx.strokeStyle = '#3a2a18';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(56, 96);
  ctx.quadraticCurveTo(72, 110, 66, 128);
  ctx.stroke();
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(58, 128, 16, 22);
  ctx.fillStyle = lampLit ? '#ffe9a8' : '#ffcf7a';
  ctx.fillRect(61, 132, 10, 14);
  ctx.restore();
}

function drawDrawer(ctx, random, state) {
  // Chest of drawers, left of the cottage.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(110, 460, 190, 150);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(118, 468, 174, 62);
  ctx.fillRect(118, 538, 174, 62);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 3;
  ctx.strokeRect(118, 468, 174, 62);
  ctx.strokeRect(118, 538, 174, 62);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(205, 499, 7, 0, Math.PI * 2);
  ctx.arc(205, 569, 7, 0, Math.PI * 2);
  ctx.fill();
  brush(ctx, random, 110, 460, 190, 150, ['#8a6844', '#3a2716'], 30, 9);
  if (!state.keyTaken) {
    // A glint of brass in the half-open top drawer.
    ctx.fillStyle = '#3a2716';
    ctx.fillRect(150, 452, 110, 16);
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.arc(205, 452, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // A candle and a rope coil on top.
  ctx.fillStyle = '#f2e3c2';
  ctx.fillRect(140, 428, 12, 32);
  ctx.fillStyle = '#ffcf7a';
  ctx.beginPath();
  ctx.arc(146, 424, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a886';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(260, 448, 14, 0, Math.PI * 2);
  ctx.stroke();
}

function drawShelf(ctx, random, state) {
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(550, 250, 200, 14);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(550, 264, 10, 22);
  ctx.fillRect(740, 264, 10, 22);
  // Books.
  const bookColors = ['#7a3b2e', '#2e5f5a', '#4a5a8c', '#8a6420'];
  for (let i = 0; i < 4; i += 1) {
    ctx.fillStyle = bookColors[i];
    ctx.fillRect(560 + i * 22, 196 + (i % 2) * 6, 18, 54 - (i % 2) * 6);
  }
  if (!state.oilTaken) {
    // The dented oil can.
    ctx.fillStyle = '#5a5a60';
    ctx.fillRect(668, 196, 52, 54);
    ctx.fillStyle = '#7a7a82';
    ctx.fillRect(668, 196, 52, 10);
    ctx.strokeStyle = '#3a3a40';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(720, 210);
    ctx.lineTo(742, 196);
    ctx.stroke();
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.arc(694, 222, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  brush(ctx, random, 550, 190, 200, 74, ['#8a6844', '#c9a886'], 16, 7);
}

function drawDoor(ctx, random, state) {
  const open = state.keyTaken && state.oilTaken;
  ctx.fillStyle = '#3a2716';
  ctx.fillRect(1000, 230, 170, 350);
  ctx.fillStyle = open ? '#1a2a44' : PALETTE.wood;
  ctx.fillRect(1012, 242, 146, 338);
  if (!open) {
    ctx.fillStyle = PALETTE.woodLight;
    ctx.fillRect(1024, 254, 122, 140);
    ctx.fillRect(1024, 408, 122, 140);
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 3;
    ctx.strokeRect(1024, 254, 122, 140);
    ctx.strokeRect(1024, 408, 122, 140);
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(1132, 410, 8, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Stairs winding up, lit by a small window.
    ctx.fillStyle = '#2b3a6b';
    ctx.fillRect(1024, 254, 122, 120);
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.arc(1085, 300, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6b4a2f';
    for (let i = 0; i < 5; i += 1) {
      ctx.fillRect(1024, 400 + i * 28, 122 - i * 18, 14);
    }
  }
  brush(ctx, random, 1000, 230, 170, 350, ['#8a6844', '#2b1c10'], 30, 10);
}

function drawCottage(ctx, random, state) {
  // Plaster wall.
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE_BOTTOM);
  wall.addColorStop(0, '#d9bd93');
  wall.addColorStop(1, PALETTE.plasterShadow);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW.width, SCENE_BOTTOM);
  brush(ctx, random, 0, 0, VIEW.width, SCENE_BOTTOM, ['#c9a886', '#e8d0a8', '#a8875f'], 160, 16);
  // Window onto the dusk sea.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(340, 80, 220, 220);
  skySea(ctx, random, 352, 92, 196, 196);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(450, 92);
  ctx.lineTo(450, 288);
  ctx.moveTo(352, 190);
  ctx.lineTo(548, 190);
  ctx.stroke();
  // Framed chart of the coast on the wall.
  ctx.fillStyle = '#f2e3c2';
  ctx.fillRect(830, 110, 130, 100);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 6;
  ctx.strokeRect(830, 110, 130, 100);
  ctx.strokeStyle = '#2e5f5a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(840, 200);
  ctx.quadraticCurveTo(880, 150, 950, 170);
  ctx.stroke();
  ctx.fillStyle = '#7a3b2e';
  ctx.beginPath();
  ctx.arc(905, 165, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241a12';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('CAPE MARROW', 844, 132);
  // Hanging lamp.
  ctx.strokeStyle = '#3a2a18';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(640, 0);
  ctx.lineTo(640, 60);
  ctx.stroke();
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(624, 60, 32, 26);
  ctx.fillStyle = '#ffcf7a';
  ctx.fillRect(628, 64, 24, 18);
  const lampGlow = ctx.createRadialGradient(640, 73, 4, 640, 73, 120);
  lampGlow.addColorStop(0, 'rgba(255, 207, 122, 0.35)');
  lampGlow.addColorStop(1, 'rgba(255, 207, 122, 0)');
  ctx.fillStyle = lampGlow;
  ctx.fillRect(520, 0, 240, 200);
  woodenFloor(ctx, random, 480);
  drawDrawer(ctx, random, state);
  drawShelf(ctx, random, state);
  drawDoor(ctx, random, state);
  // Rug.
  ctx.fillStyle = '#7a3b2e';
  ctx.fillRect(600, 560, 260, 50);
  ctx.fillStyle = '#a8875f';
  ctx.fillRect(614, 570, 232, 30);
  drawMira(ctx, random, 700, 330, 1.35, false);
}

function drawCabinet(ctx, random, state) {
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(100, 370, 190, 230);
  ctx.fillStyle = state.cabinetOpen ? '#1a2436' : PALETTE.wood;
  ctx.fillRect(112, 382, 166, 206);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 3;
  ctx.strokeRect(112, 382, 166, 206);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(186, 470, 18, 26);
  ctx.beginPath();
  ctx.arc(195, 483, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#241a12';
  ctx.fill();
  if (state.cabinetOpen && !state.lensTaken) {
    // The prism lens, wrapped in felt.
    ctx.fillStyle = '#2e5f5a';
    ctx.fillRect(140, 420, 110, 90);
    ctx.fillStyle = '#bcd8e8';
    ctx.beginPath();
    ctx.moveTo(195, 430);
    ctx.lineTo(225, 480);
    ctx.lineTo(195, 505);
    ctx.lineTo(165, 480);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  brush(ctx, random, 100, 370, 190, 230, ['#8a6844', '#2b1c10'], 26, 9);
}

function drawLamp(ctx, random, state) {
  // Pedestal.
  ctx.fillStyle = '#3a3a40';
  ctx.fillRect(600, 470, 90, 120);
  ctx.fillStyle = '#5a5a60';
  ctx.fillRect(590, 460, 110, 14);
  // Brass housing.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(580, 300, 130, 160);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(588, 308, 114, 144);
  // The lens / light itself.
  if (state.lampLit) {
    const glow = ctx.createRadialGradient(645, 380, 10, 645, 380, 320);
    glow.addColorStop(0, 'rgba(255, 230, 160, 0.95)');
    glow.addColorStop(0.4, 'rgba(255, 210, 120, 0.45)');
    glow.addColorStop(1, 'rgba(255, 210, 120, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(300, 60, 700, 560);
    ctx.fillStyle = '#fff3c8';
    ctx.beginPath();
    ctx.arc(645, 380, 52, 0, Math.PI * 2);
    ctx.fill();
    // Beam sweeping out of the window.
    ctx.fillStyle = 'rgba(255, 230, 160, 0.4)';
    ctx.beginPath();
    ctx.moveTo(700, 360);
    ctx.lineTo(1280, 180);
    ctx.lineTo(1280, 420);
    ctx.lineTo(700, 400);
    ctx.closePath();
    ctx.fill();
  } else if (state.lensFitted) {
    ctx.fillStyle = '#bcd8e8';
    ctx.beginPath();
    ctx.moveTo(645, 320);
    ctx.lineTo(685, 380);
    ctx.lineTo(645, 440);
    ctx.lineTo(605, 380);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (state.lampOiled) {
    ctx.fillStyle = '#2b2118';
    ctx.fillRect(610, 340, 70, 80);
    ctx.fillStyle = '#8a6420';
    ctx.fillRect(640, 330, 10, 20);
  } else {
    ctx.fillStyle = '#241f1a';
    ctx.fillRect(610, 340, 70, 80);
  }
  // Roof cap and finial.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.moveTo(570, 300);
  ctx.lineTo(720, 300);
  ctx.lineTo(645, 250);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(645, 242, 8, 0, Math.PI * 2);
  ctx.fill();
  brush(ctx, random, 580, 250, 140, 210, ['#d9a441', '#5a4210'], 20, 8);
}

function drawLanternRoom(ctx, random, state) {
  // Deep blue curved walls.
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE_BOTTOM);
  wall.addColorStop(0, '#1d2c4a');
  wall.addColorStop(1, '#101a30');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW.width, SCENE_BOTTOM);
  brush(ctx, random, 0, 0, VIEW.width, SCENE_BOTTOM, ['#2b3a6b', '#0c1424', '#3a4a7a'], 140, 16);
  // Two round windows onto the storm sea.
  for (const wx of [330, 1060]) {
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.arc(wx, 250, 110, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.arc(wx, 250, 96, 0, Math.PI * 2);
    ctx.clip();
    skySea(ctx, random, wx - 96, 154, 192, 192);
    ctx.restore();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(wx - 96, 250);
    ctx.lineTo(wx + 96, 250);
    ctx.moveTo(wx, 154);
    ctx.lineTo(wx, 346);
    ctx.stroke();
  }
  // Iron ribs of the room.
  ctx.strokeStyle = 'rgba(10, 16, 30, 0.8)';
  ctx.lineWidth = 10;
  for (const rx of [0, 320, 640, 960, 1280]) {
    ctx.beginPath();
    ctx.moveTo(rx, 0);
    ctx.lineTo(rx, SCENE_BOTTOM);
    ctx.stroke();
  }
  woodenFloor(ctx, random, 480);
  drawCabinet(ctx, random, state);
  drawLamp(ctx, random, state);
  drawMira(ctx, random, 880, 380, 1.2, state.lampLit);
  // Cat asleep by the pedestal, remembering nothing at all.
  ctx.fillStyle = '#3a3a40';
  ctx.beginPath();
  ctx.ellipse(520, 596, 34, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(486, 588, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(478, 580);
  ctx.lineTo(474, 568);
  ctx.lineTo(482, 576);
  ctx.closePath();
  ctx.fill();
}

/** Draw one inventory item's icon into a slot. */
export function drawItemIcon(ctx, item, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 64;
  ctx.scale(s, s);
  ctx.lineWidth = 3;
  if (item === ITEM_MATCHES) {
    ctx.fillStyle = '#7a3b2e';
    ctx.fillRect(14, 18, 36, 28);
    ctx.fillStyle = '#f2e3c2';
    ctx.fillRect(18, 22, 28, 20);
    ctx.strokeStyle = '#c9a886';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(22 + i * 9, 26);
      ctx.lineTo(22 + i * 9, 38);
      ctx.stroke();
      ctx.fillStyle = '#d94a2e';
      ctx.beginPath();
      ctx.arc(22 + i * 9, 25, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (item === ITEM_NOTEBOOK) {
    ctx.fillStyle = '#2e5f5a';
    ctx.fillRect(12, 12, 40, 44);
    ctx.fillStyle = '#f2e3c2';
    ctx.fillRect(16, 16, 32, 36);
    ctx.strokeStyle = '#7a7a82';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(20, 24 + i * 7);
      ctx.lineTo(44, 24 + i * 7);
      ctx.stroke();
    }
  } else if (item === ITEM_KEY) {
    ctx.strokeStyle = PALETTE.brass;
    ctx.fillStyle = PALETTE.brass;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(24, 24, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(32, 30);
    ctx.lineTo(50, 48);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(44, 42);
    ctx.lineTo(50, 48);
    ctx.lineTo(44, 52);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(38, 36);
    ctx.lineTo(44, 42);
    ctx.lineTo(38, 46);
    ctx.closePath();
    ctx.fill();
  } else if (item === ITEM_OIL) {
    ctx.fillStyle = '#5a5a60';
    ctx.fillRect(18, 20, 28, 32);
    ctx.fillStyle = '#7a7a82';
    ctx.fillRect(18, 20, 28, 8);
    ctx.strokeStyle = '#3a3a40';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(46, 26);
    ctx.lineTo(54, 18);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(32, 36, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (item === ITEM_LENS) {
    ctx.fillStyle = '#bcd8e8';
    ctx.beginPath();
    ctx.moveTo(32, 10);
    ctx.lineTo(52, 32);
    ctx.lineTo(32, 54);
    ctx.lineTo(12, 32);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath();
    ctx.moveTo(20, 32);
    ctx.lineTo(44, 32);
    ctx.stroke();
  }
  ctx.restore();
}

/** Paint the current scene. `time` drives the hotspot pulse; pass a fixed value for shots. */
export function drawScene(ctx, state, time) {
  const random = createRandom(20261206);
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (state.scene === SCENE_COTTAGE) drawCottage(ctx, random, state);
  else drawLanternRoom(ctx, random, state);
  return random;
}
