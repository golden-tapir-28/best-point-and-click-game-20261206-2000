// Mouse and keyboard input: click a hotspot to use or look at it, click an inventory
// item to pick it up for use, Tab cycles hotspots, Enter activates, 1-6 pick an item.
import { VIEW } from './config.js';

export const ACTION_CONFIRM = 'confirm';
export const ACTION_CYCLE = 'cycle';

/** Convert a pointer event on the canvas to view coordinates (1280x800). */
export function toView(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * VIEW.width,
    y: ((clientY - rect.top) / rect.height) * VIEW.height,
  };
}

export function hitHotspot(hotspots, x, y) {
  for (const hotspot of hotspots) {
    if (x >= hotspot.x && x <= hotspot.x + hotspot.w && y >= hotspot.y && y <= hotspot.y + hotspot.h) return hotspot;
  }
  return null;
}

/** Which inventory slot (by index) sits under a view point, or -1. */
export function hitInventorySlot(state, x, y) {
  if (y < 730 || y > 782) return -1;
  for (let i = 0; i < state.inventory.length; i += 1) {
    const slotX = 24 + i * 150;
    if (x >= slotX && x <= slotX + 140) return i;
  }
  return -1;
}

export function createInput(canvas, callbacks) {
  let hoveredId = null;

  function onMove(event) {
    const point = toView(canvas, event.clientX, event.clientY);
    const hotspot = hitHotspot(callbacks.hotspots(), point.x, point.y);
    const next = hotspot ? hotspot.id : null;
    if (next !== hoveredId) {
      hoveredId = next;
      canvas.style.cursor = hoveredId ? 'pointer' : 'default';
      if (callbacks.onHover) callbacks.onHover(hoveredId);
    }
  }

  function onClick(event) {
    const point = toView(canvas, event.clientX, event.clientY);
    const slot = hitInventorySlot(callbacks.state(), point.x, point.y);
    if (slot >= 0) {
      callbacks.onInventory(slot);
      return;
    }
    const hotspot = hitHotspot(callbacks.hotspots(), point.x, point.y);
    if (hotspot) callbacks.onHotspot(hotspot.id);
    else if (callbacks.onBackground) callbacks.onBackground(point);
  }

  function onKey(event) {
    if (event.key === 'Tab') {
      event.preventDefault();
      callbacks.onCycle(event.shiftKey ? -1 : 1);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      callbacks.onConfirm();
    } else if (event.key === 'Escape') {
      callbacks.onEscape();
    } else if (event.key >= '1' && event.key <= '6') {
      callbacks.onInventory(Number(event.key) - 1);
    } else if (event.key === 'r' || event.key === 'R') {
      callbacks.onRestart();
    }
  }

  canvas.addEventListener('mousemove', onMove);
  canvas.addEventListener('click', onClick);
  window.addEventListener('keydown', onKey);

  return {
    hovered() {
      return hoveredId;
    },
  };
}
