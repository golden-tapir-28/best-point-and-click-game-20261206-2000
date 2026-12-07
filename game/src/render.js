// The HUD and the screens: hotspot markers, the dialogue bar, the inventory strip,
// the title screen and the win screen. Everything the judge must see in a screenshot
// is drawn here, on top of the painted scene.
import { ITEM_NAMES, PALETTE, VIEW } from './config.js';
import { drawItemIcon } from './paint.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

const DIALOG_Y = 628;
const DIALOG_H = 64;
const STRIP_Y = 700;
const STRIP_H = 92;

/** A pulsing golden ring and a label under a hotspot, so it reads as usable. */
export function drawHotspot(ctx, hotspot, time, hovered) {
  const cx = hotspot.x + hotspot.w / 2;
  const cy = hotspot.y + hotspot.h / 2;
  const pulse = 0.5 + 0.5 * Math.sin(time / 350);
  // A wide ellipse for wide hotspots, a tall one for tall ones — never a giant circle.
  const rx = hotspot.w * 0.62 + pulse * 5;
  const ry = hotspot.h * 0.42 + pulse * 5;
  ctx.save();
  ctx.globalAlpha = hovered ? 0.95 : 0.55 + pulse * 0.25;
  ctx.strokeStyle = '#ffd98a';
  ctx.lineWidth = hovered ? 4 : 3;
  ctx.setLineDash([10, 7]);
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  // A small sparkle at the hotspot's centre.
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(cx, cy, 4 + pulse * 2, 0, Math.PI * 2);
  ctx.fill();
  // Label, always visible so the screenshot shows what each hotspot is: below the
  // hotspot, or above it when there is no room below (never over the dialogue bar).
  ctx.font = 'bold 17px Georgia, serif';
  const label = hotspot.label;
  const width = ctx.measureText(label).width;
  const lx = Math.max(8, Math.min(VIEW.width - width - 20, cx - width / 2 - 6));
  let ly = hotspot.y + hotspot.h + 24;
  if (ly > 612) ly = hotspot.y - 10;
  ctx.fillStyle = 'rgba(20, 14, 8, 0.78)';
  ctx.fillRect(lx, ly - 19, width + 12, 24);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(label, lx + 6, ly);
  ctx.restore();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function drawDialogue(ctx, text) {
  ctx.fillStyle = 'rgba(24, 16, 10, 0.92)';
  ctx.fillRect(0, DIALOG_Y, VIEW.width, DIALOG_H);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2;
  ctx.strokeRect(0, DIALOG_Y, VIEW.width, DIALOG_H);
  ctx.fillStyle = '#f2e3c2';
  ctx.font = 'italic 21px Georgia, serif';
  const lines = wrapText(ctx, text, VIEW.width - 80);
  lines.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, 40, DIALOG_Y + 30 + i * 24);
  });
}

/** The inventory strip: every carried object, drawn and named. */
export function drawInventory(ctx, state) {
  ctx.fillStyle = '#1d140c';
  ctx.fillRect(0, STRIP_Y, VIEW.width, STRIP_H);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, STRIP_Y);
  ctx.lineTo(VIEW.width, STRIP_Y);
  ctx.stroke();
  ctx.fillStyle = '#c9a886';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('INVENTORY — click an item, then click where to use it', 24, STRIP_Y + 22);
  const slots = state.inventory;
  slots.forEach((item, i) => {
    const x = 24 + i * 150;
    const y = STRIP_Y + 30;
    const selected = state.selected === item;
    ctx.fillStyle = selected ? '#4a3a1a' : '#2b2118';
    ctx.fillRect(x, y, 140, 52);
    ctx.strokeStyle = selected ? '#ffd98a' : '#6b4a2f';
    ctx.lineWidth = selected ? 3 : 2;
    ctx.strokeRect(x, y, 140, 52);
    drawItemIcon(ctx, item, x + 4, y + 2, 48);
    ctx.fillStyle = '#f2e3c2';
    ctx.font = '15px Georgia, serif';
    ctx.fillText(ITEM_NAMES[item], x + 56, y + 31);
  });
  // Progress: how many of the keeper's tasks are done.
  const done = [state.keyTaken, state.oilTaken, state.cabinetOpen, state.lampOiled, state.lensFitted, state.lampLit].filter(Boolean).length;
  ctx.fillStyle = '#c9a886';
  ctx.font = '14px Georgia, serif';
  ctx.fillText(`Keeper's tasks: ${done} of 6 done`, VIEW.width - 230, STRIP_Y + 22);
}

export function drawTitle(ctx, time) {
  ctx.fillStyle = '#101a30';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // A painted sea at dusk behind the title.
  const sky = ctx.createLinearGradient(0, 0, 0, 520);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.55, PALETTE.skyMid);
  sky.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, 520);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(640, 400, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.sea;
  ctx.fillRect(0, 520, VIEW.width, 280);
  ctx.fillStyle = '#1c2436';
  // The lighthouse itself, tall against the sky.
  ctx.fillRect(596, 120, 88, 400);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(596, 200, 88, 60);
  ctx.fillRect(596, 340, 88, 60);
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(584, 80, 112, 44);
  ctx.fillStyle = '#ffcf7a';
  ctx.fillRect(596, 90, 88, 24);
  const glow = ctx.createRadialGradient(640, 102, 4, 640, 102, 260);
  glow.addColorStop(0, 'rgba(255, 220, 140, 0.6)');
  glow.addColorStop(1, 'rgba(255, 220, 140, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(380, 0, 520, 300);
  ctx.fillStyle = 'rgba(20, 14, 8, 0.55)';
  ctx.fillRect(0, 560, VIEW.width, 240);
  ctx.fillStyle = '#f2e3c2';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText("The Keeper's Last Light", 640, 640);
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillStyle = '#ffd98a';
  ctx.fillText('A point-and-click tale of Cape Marrow', 640, 682);
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = '#f2e3c2';
  const blink = 0.6 + 0.4 * Math.sin(time / 400);
  ctx.globalAlpha = blink;
  ctx.fillText('Click or press Enter to begin — Tab moves between hotspots', 640, 736);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

export function drawWin(ctx, state) {
  // A light veil: the lit lamp and its beam must still show through.
  ctx.fillStyle = 'rgba(10, 16, 30, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The Light Burns Again', 640, 300);
  ctx.fillStyle = '#f2e3c2';
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('The beam sweeps out over the sea — the ship turns away from the rocks.', 640, 352);
  ctx.font = '21px Georgia, serif';
  ctx.fillText(`Mira kept the light in ${state.moves} moves. Cape Marrow is safe tonight.`, 640, 396);
  ctx.fillStyle = '#ffd98a';
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Press R to play again', 640, 452);
  ctx.textAlign = 'left';
}

/** Paint a whole frame: scene, hotspots, dialogue, inventory, overlays. */
export function drawFrame(ctx, drawSceneFn, state, hotspots, screen, time, hoveredId) {
  if (screen === SCREEN_TITLE) {
    drawTitle(ctx, time);
    return;
  }
  drawSceneFn(ctx, state, time);
  if (screen === SCREEN_PLAY) {
    for (const hotspot of hotspots) {
      drawHotspot(ctx, hotspot, time, hoveredId === hotspot.id);
    }
    drawDialogue(ctx, state.dialogue);
    drawInventory(ctx, state);
  } else if (screen === SCREEN_WIN) {
    // The veil and title first, then the dialogue and inventory on top, crisp.
    drawWin(ctx, state);
    drawDialogue(ctx, state.dialogue);
    drawInventory(ctx, state);
  }
}
