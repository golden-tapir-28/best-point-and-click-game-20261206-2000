// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules
// forward from a fresh world by calling the same activate() the player uses, so the
// frame is what a real game really looks like and the same seed always gives it.
import { ITEM_KEY, ITEM_LENS, ITEM_MATCHES, ITEM_OIL, SCENE_LANTERN } from './config.js';
import { SCREEN_PLAY, SCREEN_WIN } from './render.js';

/**
 * Set `world` to the named scene (start, play or end; any other name is start) and
 * return the screen to draw over it.
 */
export function stageShot(name, world) {
  const { state } = world;
  if (name === 'play') {
    // Mid-puzzle in the lantern room: key and oil collected, cabinet opened,
    // lens in hand, lamp oiled — the player is one match away from the light.
    world.activate('drawer');
    world.activate('shelf');
    world.activate('door');
    world.selectItem(ITEM_KEY);
    world.activate('cabinet');
    world.activate('cabinet');
    world.selectItem(ITEM_OIL);
    world.activate('lamp');
    state.selected = ITEM_LENS;
    state.dialogue = 'Mira: "Fit the prism lens into the lamp, then we can strike a light."';
    return { screen: SCREEN_PLAY, scene: SCENE_LANTERN };
  }
  if (name === 'end') {
    // A full winning run, played through the real rules.
    world.activate('drawer');
    world.activate('shelf');
    world.activate('door');
    world.selectItem(ITEM_KEY);
    world.activate('cabinet');
    world.activate('cabinet');
    world.selectItem(ITEM_OIL);
    world.activate('lamp');
    world.selectItem(ITEM_LENS);
    world.activate('lamp');
    world.selectItem(ITEM_MATCHES);
    world.activate('lamp');
    return { screen: SCREEN_WIN, scene: SCENE_LANTERN };
  }
  // Start: the cottage at dusk, Mira waiting, key and oil still to find.
  state.dialogue = 'Evening falls over Cape Marrow. The lamp is dark — and a ship is coming in.';
  return { screen: SCREEN_PLAY, scene: state.scene };
}
