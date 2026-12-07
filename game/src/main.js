// Boot and the one loop: the world advances only on clicks and keys (a point and
// click game has no ticking clock), and the renderer repaints every animation frame
// so hotspot pulses and the lamp glow stay alive.
//
// ?seed=N fixes the painter's texture. ?shot=start|play|end (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { VIEW } from './config.js';
import { createRandom } from './random.js';
import { createAudio } from './audio.js';
import { createWorld, EVENT_FAIL, EVENT_PICKUP, EVENT_SCENE, EVENT_SUCCESS, EVENT_WIN } from './world.js';
import { drawScene } from './paint.js';
import { createInput } from './input.js';
import { drawFrame, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 20261206;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

const world = createWorld();
const audio = createAudio();
let screen = SCREEN_TITLE;
let hoveredId = null;
let focusIndex = -1;
let shotScreen = null;

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}
fitCanvas();
window.addEventListener('resize', fitCanvas);

function announce(text) {
  status.textContent = text;
}

function playEvent(event) {
  if (event & EVENT_PICKUP) audio.pickup();
  else if (event & EVENT_WIN) audio.ignite();
  else if (event & EVENT_SUCCESS) audio.chime();
  else if (event & EVENT_FAIL) audio.knock();
  else if (event & EVENT_SCENE) audio.page();
}

function activateHotspot(id) {
  const event = world.activate(id);
  playEvent(event);
  announce(world.state.dialogue);
  if (event & EVENT_WIN) screen = SCREEN_WIN;
}

function focusHotspot(index) {
  const hotspots = world.hotspots();
  if (hotspots.length === 0) return;
  focusIndex = ((index % hotspots.length) + hotspots.length) % hotspots.length;
  hoveredId = hotspots[focusIndex].id;
  announce(`${hotspots[focusIndex].label}. ${world.state.dialogue}`);
}

const input = createInput(canvas, {
  state: () => world.state,
  hotspots: () => world.hotspots(),
  onHover(id) {
    hoveredId = id;
  },
  onHotspot(id) {
    if (screen === SCREEN_TITLE) {
      screen = SCREEN_PLAY;
      announce(world.state.dialogue);
      return;
    }
    if (screen === SCREEN_WIN) return;
    activateHotspot(id);
  },
  onBackground() {
    if (screen === SCREEN_TITLE) {
      screen = SCREEN_PLAY;
      announce(world.state.dialogue);
    }
  },
  onInventory(slot) {
    if (screen !== SCREEN_PLAY) return;
    const item = world.state.inventory[slot];
    if (!item) return;
    world.selectItem(item);
    announce(world.state.dialogue);
  },
  onCycle(direction) {
    if (screen !== SCREEN_PLAY) return;
    focusHotspot(focusIndex + direction);
  },
  onConfirm() {
    if (screen === SCREEN_TITLE) {
      screen = SCREEN_PLAY;
      announce(world.state.dialogue);
      return;
    }
    if (screen === SCREEN_PLAY && focusIndex >= 0) {
      activateHotspot(world.hotspots()[focusIndex].id);
    }
  },
  onEscape() {
    world.state.selected = null;
  },
  onRestart() {
    if (screen === SCREEN_WIN) {
      const fresh = createWorld();
      Object.assign(world.state, fresh.state);
      screen = SCREEN_TITLE;
    }
  },
});

function runShot(name) {
  const staged = stageShot(name, world);
  shotScreen = staged.screen;
  screen = staged.screen;
  // A fixed time, so the hotspot pulse is identical in every render of the shot.
  const fixedTime = 900;
  let painted = 0;
  function paint() {
    drawFrame(ctx, drawScene, world.state, world.hotspots(), screen, fixedTime, null);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  function frame(time) {
    drawFrame(ctx, drawScene, world.state, world.hotspots(), screen, time, hoveredId ?? input.hovered());
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

void createRandom(seed);
if (shot) runShot(shot);
else runGame();
