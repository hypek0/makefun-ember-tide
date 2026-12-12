// The drowned lighthouse's tenants. Each enemy telegraphs an honest intent:
// the move shown above its head is exactly the move it will make.
// Move kinds: attack (value x hits), ward, heat (buff), dim (debuff player),
// sodden (debuff player), brine (damage over time on player), heal, summon.
const E = (id, name, hp, shape, hue, blurb, moves) =>
  ({ id, name, hp, shape, hue, blurb, moves });
const atk = (value, hits = 1) => ({ kind: 'attack', value, hits });
const ward = (value) => ({ kind: 'ward', value });

export const ENEMIES = [
  E('gull', 'Sodden Gull', [22, 27], 'gull', '#dfe9ee',
    'It remembers the keeper who fed it. It holds a grudge anyway.',
    [atk(6), atk(4, 2), ward(6), atk(8)]),
  E('crab', 'Lantern Crab', [29, 36], 'crab', '#e8734a',
    'Its shell is a stolen lamp housing. It clicks in the dark.',
    [atk(7), ward(9), atk(5, 2), atk(10)]),
  E('eel', 'Stairwell Eel', [20, 25], 'eel', '#57c785',
    'It lives in the flooded stairwell and objects to visitors.',
    [atk(5, 2), { kind: 'brine', value: 3 }, atk(9), atk(4, 3)]),
  E('jelly', 'Bell Jelly', [25, 32], 'jelly', '#e58fd0',
    'It rings softly when it stings. Nobody taught it that.',
    [{ kind: 'dim', value: 1 }, atk(7), atk(7), ward(8)]),
  E('sailor', 'Drowned Sailor', [34, 41], 'sailor', '#7fa8c9',
    'Still on watch. Still waiting for a relief that never came.',
    [atk(8), atk(5, 2), { kind: 'heat', value: 2 }, atk(10)]),
  E('angler', 'Gallery Angler', [31, 38], 'angler', '#4a6fa5',
    'It grew its own lamp. The keeper finds this deeply rude.',
    [atk(8), { kind: 'sodden', value: 1 }, atk(6, 2), ward(7)]),
  E('barnacle', 'Barnacle Brute', [44, 53], 'brute', '#a8b8a0',
    'A door, once. Now it is mostly barnacles and opinions.',
    [ward(12), atk(10), atk(6, 2), { kind: 'heat', value: 2 }, atk(12)]),
  E('octopus', 'Oilskin Octopus', [38, 46], 'octopus', '#b07cc6',
    'Eight arms, all of them reaching for your lantern oil.',
    [atk(4, 3), atk(8), { kind: 'brine', value: 4 }, atk(5, 2)]),
  E('statue', 'Weeping Figurehead', [41, 49], 'statue', '#c9bfa8',
    'Carved for a ship that sank a century ago. It weeps brine.',
    [{ kind: 'brine', value: 4 }, atk(9), ward(10), atk(11)]),
  E('moth', 'Ember Moth', [20, 25], 'moth', '#f2b04a',
    'Drawn to your flame. It would happily put it out to keep it.',
    [atk(5), atk(5), { kind: 'heat', value: 3 }, atk(9)]),
];

export const ELITES = [
  E('warden', 'Harbour Warden', [66, 75], 'warden', '#e8c85a',
    'It chained the harbour gate shut, then forgot why. Elite.',
    [atk(11), ward(14), atk(7, 2), { kind: 'heat', value: 2 }, atk(14)]),
  E('choir', 'The Drowned Choir', [60, 68], 'choir', '#8fd0e8',
    'Three voices, one hymn, no air. Elite.',
    [{ kind: 'dim', value: 2 }, atk(6, 2), atk(11), { kind: 'brine', value: 5 }, atk(8, 2)]),
  E('leviathan', 'Staircase Leviathan', [78, 88], 'leviathan', '#5a8f7a',
    'It is too big for the stairs. It does not care. Elite.',
    [atk(13), atk(8, 2), ward(16), { kind: 'heat', value: 3 }, atk(16)]),
];

// The boss fights in two phases: below half health the Drowned Keeper
// stops guarding the lamp and starts trying to drown it — and you.
export const BOSS = E('keeper', 'The Drowned Keeper', [120, 120], 'keeper', '#ffd94d',
  'The keeper before you. The tide kept him. Now he keeps the tide.',
  [atk(11), ward(16), atk(7, 2), { kind: 'heat', value: 2 }, atk(15)]);
export const BOSS_PHASE2 = [
  atk(8, 3), { kind: 'brine', value: 6 }, atk(17), { kind: 'dim', value: 2 }, atk(11, 2),
];

export function intentLabel(move) {
  switch (move.kind) {
    case 'attack': return move.hits > 1 ? `Attack ${move.value}×${move.hits}` : `Attack ${move.value}`;
    case 'ward': return `Ward ${move.value}`;
    case 'heat': return `Heat +${move.value}`;
    case 'dim': return `Dim you ${move.value}`;
    case 'sodden': return `Sodden ${move.value}`;
    case 'brine': return `Brine ${move.value}`;
    case 'heal': return `Heal ${move.value}`;
    default: return move.kind;
  }
}
export function intentIcon(move) {
  return { attack: '⚔', ward: '🛡', heat: '🔥', dim: '🌫', sodden: '💧', brine: '🧂', heal: '✚' }[move.kind] || '?';
}

// Encounter tables by floor band: lists of enemy ids that fight together.
export function encounterFor(floor, kind, rng) {
  if (kind === 'boss') return ['keeper'];
  if (kind === 'elite') return [rng.pick(ELITES).id];
  const early = [['gull'], ['crab'], ['gull', 'moth'], ['eel'], ['jelly', 'gull']];
  const mid = [['sailor'], ['angler', 'moth'], ['crab', 'jelly'], ['octopus'], ['eel', 'eel'], ['statue']];
  const late = [['barnacle'], ['sailor', 'angler'], ['octopus', 'jelly'], ['statue', 'moth'], ['barnacle', 'gull'], ['sailor', 'sailor']];
  const table = floor <= 3 ? early : floor <= 6 ? mid : late;
  return rng.pick(table);
}
export const ENEMY_BY_ID = Object.fromEntries(
  [...ENEMIES, ...ELITES, BOSS].map((e) => [e.id, e]));
