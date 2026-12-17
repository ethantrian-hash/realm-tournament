// Realm Tournament — scene registry and HUD objectives.
import { buildInterior, buildHub } from './scenes_hub.js';
import { buildRealm1 } from './realm1.js';
import { buildRealm2 } from './realm2.js';
import { buildRealm3 } from './realm3.js';
import { buildRealm4 } from './realm4.js';
import { buildRealm5 } from './realm5.js';
import { buildFinale } from './finale.js';

export const SCENE_BUILDERS = {
  interior: buildInterior,
  hub: buildHub,
  realm1: buildRealm1,
  realm2: buildRealm2,
  realm3: buildRealm3,
  realm4: buildRealm4,
  realm5: buildRealm5,
  finale: buildFinale
};

const litCandles = (g) => g.lightables.filter(l => String(l.id).startsWith('candle') && l.lit).length;

export const SCENE_OBJECTIVES = {
  interior: (g) => {
    const s = g.state;
    if (!s.flags.staffTaken) return { chapter: 'Prologue', text: 'Take your crooked staff', sub: 'Move with WASD or the left stick. Drag the screen to look around. It leans by the fireplace.' };
    if (litCandles(g) < 3) return { chapter: 'Prologue', text: `Wake the three candles (${litCandles(g)}/3)`, sub: 'Jump with Space. Cast Starburst with J or left click. Press E beside a candle.' };
    return { chapter: 'Prologue', text: 'Open the front door', sub: 'The house is awake. Mind the step.' };
  },
  hub: (g) => {
    const s = g.state, n = s.completedRealms.length;
    if (n >= 5 && !s.flags.finaleDone) return { chapter: 'Between Dreams', text: 'The way to the Moon is open', sub: 'Step through the Moon Gate and make your wish.' };
    if (n >= 5 && s.flags.finaleDone) return { chapter: 'Between Dreams', text: 'The house is quiet', sub: 'The smaller bed is made. The kettle is singing.' };
    if (n === 0 && !s.flags.prologueGardenDone) {
      const lights = g.lightables.filter(l => String(l.id).startsWith('gardenLantern') && l.lit).length;
      return { chapter: 'Prologue', text: `Wake the three garden lanterns (${lights}/3)`, sub: 'Cast Starburst near each lantern. The briar gate to the Moon Gate will open.' };
    }
    if (n === 0) return { chapter: 'Prologue', text: 'Enter the Moon Gate', sub: 'The island path stretches down into the clouds.' };
    return { chapter: 'Between Dreams', text: 'Choose the next realm at the Moon Gate', sub: `${n} of 5 realms remembered. The house grows with each one.` };
  },
  realm1: (g) => {
    const s = g.state;
    if (s.flags.r1done) return { chapter: 'Realm I', text: 'Return through the moon mirror', sub: 'The meadow is quiet. Sir Vael is waiting to talk.' };
    if (!s.flags.r1BarrierOpen) {
      const m = (s.flags.r1MirrorA === 1 ? 1 : 0) + (s.flags.r1MirrorB === 1 ? 1 : 0);
      if (!s.flags.r1Mirrors) return { chapter: 'Realm I', text: `Turn the sleeping mirrors (${m}/2)`, sub: 'Hide under a stone arch when the Moon looks. Turn each mirror until it catches the moonlight.' };
      return { chapter: 'Realm I', text: 'Wake the three lanterns at the Lantern Pond', sub: 'Starburst lights them. The brambles will let go of the path.' };
    }
    return { chapter: 'Realm I', text: 'Duel Sir Vael at the tourney ground', sub: 'Or find another way to end it. He is very tired.' };
  },
  realm2: (g) => {
    const s = g.state;
    if (s.flags.r2done) return { chapter: 'Realm II', text: 'Return through the moon mirror', sub: 'The kitchen is quiet. Mother Brindle is still stirring.' };
    if (!s.flags.r2BarrierOpen) return { chapter: 'Realm II', text: 'Light the three cold stoves', sub: 'Starburst wakes them. Optional: brew the three ingredients at the long-table cauldron and read the tiny recipe.' };
    return { chapter: 'Realm II', text: 'Face Mother Brindle in the oven heart', sub: 'Taste the soup, if you dare. Or fight her.' };
  },
  realm3: (g) => {
    const s = g.state;
    if (s.flags.r3done) return { chapter: 'Realm III', text: 'Return through the moon mirror', sub: 'The orchestra is quiet. The Fiddler is still practising.' };
    if (g.actor && g.actor.z < -12) return { chapter: 'Realm III', text: 'Face the Fiddler on the organ stage', sub: 'Find the rest at the end of his song.' };
    return { chapter: 'Realm III', text: 'Cross the gap to the organ stage', sub: 'Moonstep from the moon-rune. Optional: ring the song stones, cross the quiet crypt, find the band.' };
  },
  realm4: (g) => {
    const s = g.state;
    if (s.flags.r4done) return { chapter: 'Realm IV', text: 'Return through the moon mirror', sub: 'The garden is quiet. The Root Queen is tending her seedlings.' };
    if (!s.flags.r4BarrierOpen) return { chapter: 'Realm IV', text: 'Open the three trellis seals', sub: 'Ring a chime, then Echo it into the seal. Optional: feed blooms, glide on the spore puff.' };
    return { chapter: 'Realm IV', text: 'Face the Root Queen in her clearing', sub: 'Calm her three seedlings, or fight a mother in her garden.' };
  },
  realm5: (g) => {
    const s = g.state;
    if (s.flags.r5done) return { chapter: 'Realm V', text: 'Return through the moon mirror', sub: 'The market is quiet. The way to the Moon is open.' };
    if (!s.flags.r5BarrierOpen) return { chapter: 'Realm V', text: 'Open the three market seals', sub: 'Lullaby the stall, Echo the chime, light the bell\'s braziers. Optional: barter chain, Goblin Vault, receipts.' };
    return { chapter: 'Realm V', text: 'Face the Night Auction', sub: 'Bid a happy memory, or raise your staff.' };
  },
  finale: (g) => {
    const s = g.state;
    if (s.flags.finaleDone) return { chapter: 'Finale', text: 'The wish is made', sub: 'The Crooked House is waiting for you.' };
    if (!s.flags.finaleWallOpen) return { chapter: 'Finale', text: 'Remember the three faded things', sub: 'Cast Remember near the kite, the teacup and the small bed.' };
    return { chapter: 'Finale', text: 'Face the Moon', sub: 'Remember with it, or fight. One wish is left.' };
  }
};
