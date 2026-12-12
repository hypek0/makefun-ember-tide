// Run state and the lighthouse map: 9 branching floors up a drowned tower.
import { makeRng } from './rng.js';
import { starterDeck } from './cards.js';

export const NODE_INFO = {
  fight: { icon: '⚔', label: 'Fight' },
  elite: { icon: '💀', label: 'Elite' },
  rest: { icon: '🛏', label: 'Rest' },
  shop: { icon: '🛒', label: 'Shop' },
  event: { icon: '❔', label: 'Event' },
  treasure: { icon: '🎁', label: 'Treasure' },
  boss: { icon: '👑', label: 'The Drowned Keeper' },
};

// Floors 1..9 (index 0..8). Floor 1 is always a fight, floor 8 always offers
// rest, floor 9 is the boss. Middle floors mix elites, shops, events, treasure.
function floorTypes(floor, count, rng) {
  if (floor === 1) return Array(count).fill('fight');
  if (floor === 9) return ['boss'];
  if (floor === 8) return ['rest', rng.pick(['rest', 'shop', 'event'])].slice(0, count);
  const bag = floor <= 3
    ? ['fight', 'fight', 'event', 'treasure', 'rest', 'shop']
    : ['fight', 'fight', 'elite', 'event', 'shop', 'rest', 'treasure', 'elite'];
  const types = [];
  for (let i = 0; i < count; i++) types.push(rng.pick(bag));
  if (floor >= 4 && !types.includes('elite') && rng.chance(0.6)) types[0] = 'elite';
  if (!types.some((t) => t === 'fight' || t === 'elite')) types[0] = 'fight';
  return types;
}

export function generateMap(rng) {
  const floors = [];
  for (let floor = 1; floor <= 9; floor++) {
    const count = floor === 9 ? 1 : floor === 1 ? 3 : rng.int(2, 4);
    const types = floorTypes(floor, count, rng);
    const nodes = types.map((type, i) => ({
      id: `f${floor}n${i}`, floor, index: i, type,
      x: count === 1 ? 0.5 : 0.14 + (0.72 * i) / (count - 1) + rng.next() * 0.04 - 0.02,
      next: [], visited: false,
    }));
    floors.push(nodes);
  }
  // Connect each node to the one or two nearest nodes on the floor above,
  // and make sure every node above has at least one way up to it.
  for (let f = 0; f < 8; f++) {
    const here = floors[f], above = floors[f + 1];
    for (const node of here) {
      const sorted = [...above].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    for (const up of above) {
      if (!here.some((n) => n.next.includes(up.id))) {
        const nearest = [...here].sort((a, b) => Math.abs(a.x - up.x) - Math.abs(b.x - up.x))[0];
        nearest.next.push(up.id);
      }
    }
  }
  return floors;
}

export function newRun(seed) {
  const rng = makeRng(seed);
  return {
    seed, rng,
    hp: 84, maxHp: 84, gold: 60,
    deck: starterDeck(),
    relics: [], potions: ['ward-tonic'],
    map: generateMap(rng),
    currentNodeId: null, // null = at the tower door, choosing a floor-1 room
    floorReached: 0,
    removalsBought: 0,
    stats: { fights: 0, elites: 0, cardsPlayed: 0, damageDealt: 0, turns: 0 },
    screen: 'title',
    combat: null, reward: null, shop: null, event: null, restChoice: null,
    log: [],
  };
}

export function nodeById(run, id) {
  for (const floor of run.map) for (const n of floor) if (n.id === id) return n;
  return null;
}
export function reachableNodes(run) {
  if (!run.currentNodeId) return run.map[0];
  const cur = nodeById(run, run.currentNodeId);
  return cur.next.map((id) => nodeById(run, id)).filter(Boolean);
}
export function potionSlots(run) {
  return run.relics.includes('merchants-mark') ? 3 : 2;
}
export function heal(run, amount) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  return run.hp - before;
}
export function gainRelic(run, relicId) {
  if (run.relics.includes(relicId)) return false;
  run.relics.push(relicId);
  if (relicId === 'keepers-lunch') { run.maxHp += 8; heal(run, 8); }
  if (relicId === 'ember-heart') { run.maxHp += 14; heal(run, 14); }
  return true;
}
