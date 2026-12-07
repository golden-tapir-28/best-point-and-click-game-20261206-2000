// The game world: scenes, inventory, the puzzle chain and Mira's dialogue.
// Mira remembers what the player did: her hints change with each step solved.
//
// Puzzle chain (two scenes):
//   Cottage: take the Brass Key from the drawer, take the Oil Can from the shelf,
//            then the door to the lantern room opens.
//   Lantern room: unlock the cabinet with the key (find the Prism Lens), pour the
//            oil into the lamp, fit the lens, strike a match -> the light is lit, win.
import {
  HOTSPOTS,
  ITEM_KEY,
  ITEM_LENS,
  ITEM_MATCHES,
  ITEM_NOTEBOOK,
  ITEM_OIL,
  SCENE_COTTAGE,
  SCENE_LANTERN,
} from './config.js';

export const EVENT_NONE = 0;
export const EVENT_PICKUP = 1;
export const EVENT_SUCCESS = 2;
export const EVENT_FAIL = 4;
export const EVENT_WIN = 8;
export const EVENT_SCENE = 16;

export function createWorld() {
  const state = {
    scene: SCENE_COTTAGE,
    inventory: [ITEM_MATCHES, ITEM_NOTEBOOK],
    selected: null,
    dialogue: 'Evening falls over Cape Marrow. The lamp is dark — and a ship is coming in.',
    moves: 0,
    won: false,
    keyTaken: false,
    oilTaken: false,
    cabinetOpen: false,
    lensTaken: false,
    lampOiled: false,
    lensFitted: false,
    lampLit: false,
    notebookRead: false,
    doorTried: false,
    cabinetTried: false,
  };

  function has(item) {
    return state.inventory.includes(item);
  }

  function add(item) {
    if (!has(item)) state.inventory.push(item);
  }

  function remove(item) {
    state.inventory = state.inventory.filter((entry) => entry !== item);
  }

  function say(text) {
    state.dialogue = text;
  }

  /** Mira's hint: she remembers every step the player has already solved. */
  function miraHint() {
    if (state.scene === SCENE_COTTAGE) {
      if (!state.keyTaken) return 'Mira: "The drawer sticks — the brass key is in there, I left it this morning."';
      if (!state.oilTaken) return 'Mira: "The oil can is up on the high shelf. The lamp drinks a full can."';
      return 'Mira: "Key and oil — good. Through the door, up the stairs, to the lantern room."';
    }
    if (!state.cabinetOpen) return 'Mira: "The cabinet is locked fast. That brass key should fit — it always has."';
    if (!state.lensTaken) return 'Mira: "There — the prism lens. It belongs in the lamp, above the wick."';
    if (!state.lampOiled) return 'Mira: "The lamp is dry as bone. Pour the oil in first, then the lens."';
    if (!state.lensFitted) return 'Mira: "Fit the prism lens into the lamp, then we can strike a light."';
    return 'Mira: "One match. Steady hands, keeper — the ship is nearly on the rocks."';
  }

  function lookAt(id) {
    switch (id) {
      case 'drawer':
        return state.keyTaken
          ? 'The drawer hangs open, empty now. It smells of cedar and old rope.'
          : 'An old cedar drawer, swollen shut by the sea air. Something brass glints inside.';
      case 'shelf':
        return state.oilTaken
          ? 'The high shelf holds only dust and a dead spider plant.'
          : 'On the high shelf: a dented oil can, half full, catching the last light.';
      case 'door':
        return state.keyTaken && state.oilTaken
          ? 'The door to the lantern room stands open, stairs winding up into the dark.'
          : 'The door to the lantern room. The stairs beyond are dark — best gather what I need first.';
      case 'cabinet':
        return state.cabinetOpen
          ? 'The cabinet stands open. The prism lens is gone; only felt lining remains.'
          : 'A brass-bound cabinet, locked. A small keyhole winks in the lamplight.';
      case 'lamp':
        if (state.lampLit) return 'The great lamp burns bright and steady, throwing its beam across the sea.';
        if (!state.lampOiled) return 'The great lamp, cold and dry. Its wick is trimmed, its tank empty.';
        if (!state.lensFitted) return 'The lamp is oiled, but its light would scatter — the prism lens is missing.';
        return 'The lamp is oiled and lensed, waiting for one small flame.';
      case 'window':
        return 'Through the storm glass: a ship, sails reefed, beating toward the rocks. Hurry.';
      case 'mira':
        return miraHint();
      default:
        return '';
    }
  }

  function useSelectedOn(id) {
    const item = state.selected;
    if (!item) return EVENT_NONE;
    if (state.scene === SCENE_LANTERN && id === 'cabinet' && item === ITEM_KEY && !state.cabinetOpen) {
      state.cabinetOpen = true;
      remove(ITEM_KEY);
      say('The brass key turns with a soft click. Inside the cabinet: the prism lens!');
      return EVENT_SUCCESS;
    }
    if (state.scene === SCENE_LANTERN && id === 'lamp' && item === ITEM_OIL && !state.lampOiled) {
      state.lampOiled = true;
      remove(ITEM_OIL);
      say('Oil glugs into the tank. The wick drinks it up, dark and ready.');
      return EVENT_SUCCESS;
    }
    if (state.scene === SCENE_LANTERN && id === 'lamp' && item === ITEM_LENS && state.lampOiled && !state.lensFitted) {
      state.lensFitted = true;
      remove(ITEM_LENS);
      say('The prism lens settles into its brass ring with a sigh. Now it needs only fire.');
      return EVENT_SUCCESS;
    }
    if (state.scene === SCENE_LANTERN && id === 'lamp' && item === ITEM_MATCHES && state.lampOiled && state.lensFitted) {
      state.lampLit = true;
      state.won = true;
      say('The match catches — and the great lamp wakes. Its beam sweeps out over the sea!');
      return EVENT_WIN;
    }
    if (id === 'lamp' && item === ITEM_MATCHES && (!state.lampOiled || !state.lensFitted)) {
      say('No use striking a match yet — a dry lamp with no lens would only sputter and die.');
      return EVENT_FAIL;
    }
    say(`That does nothing here. The ${item} belongs somewhere else.`);
    return EVENT_FAIL;
  }

  /** Activate a hotspot: returns an event bitmask for sounds and effects. */
  function activate(id) {
    state.moves += 1;
    if (state.selected) {
      const event = useSelectedOn(id);
      state.selected = null;
      return event;
    }
    switch (id) {
      case 'drawer':
        if (!state.keyTaken) {
          state.keyTaken = true;
          add(ITEM_KEY);
          say('The drawer gives way — the brass key! Heavy, warm, smelling of the sea.');
          return EVENT_PICKUP;
        }
        say(lookAt(id));
        return EVENT_NONE;
      case 'shelf':
        if (!state.oilTaken) {
          state.oilTaken = true;
          add(ITEM_OIL);
          say('Down comes the oil can, sloshing. Enough for one long night of light.');
          return EVENT_PICKUP;
        }
        say(lookAt(id));
        return EVENT_NONE;
      case 'door':
        if (state.keyTaken && state.oilTaken) {
          state.scene = SCENE_LANTERN;
          say('Up the winding stairs — the lantern room smells of brass, oil and salt wind.');
          return EVENT_SCENE;
        }
        state.doorTried = true;
        say('The door is not locked, but Mira will not climb those stairs empty-handed. Key and oil first.');
        return EVENT_FAIL;
      case 'cabinet':
        if (!state.cabinetOpen) {
          state.cabinetTried = true;
          say('Locked fast. The keyhole is small and brass — the drawer key should fit it.');
          return EVENT_FAIL;
        }
        if (!state.lensTaken) {
          state.lensTaken = true;
          add(ITEM_LENS);
          say('Inside, wrapped in felt: the prism lens, cut like a frozen tear. Take it gently.');
          return EVENT_PICKUP;
        }
        say(lookAt(id));
        return EVENT_NONE;
      case 'lamp':
        say(lookAt(id));
        return EVENT_NONE;
      case 'window':
        say(lookAt(id));
        return EVENT_NONE;
      case 'mira':
        say(miraHint());
        return EVENT_NONE;
      default:
        return EVENT_NONE;
    }
  }

  /** Use an inventory item on its own (notebook) or select it for use on a hotspot. */
  function selectItem(item) {
    if (item === ITEM_NOTEBOOK) {
      state.notebookRead = true;
      say('The notebook, in Mira\'s hand: "Lamp dark. Ship due at nine. Key in drawer, oil on shelf, lens in cabinet. Light it."');
      return EVENT_NONE;
    }
    state.selected = state.selected === item ? null : item;
    if (state.selected) say(`You hold the ${item === ITEM_KEY ? 'brass key' : item === ITEM_OIL ? 'oil can' : item === ITEM_LENS ? 'prism lens' : 'matches'} — click something to use it on.`);
    return EVENT_NONE;
  }

  function hotspots() {
    return HOTSPOTS[state.scene];
  }

  function reset() {
    const fresh = createWorld();
    Object.assign(state, fresh.state);
  }

  return { state, has, activate, selectItem, lookAt, hotspots, reset };
}
