// The 44 cards of Ember Tide, in four combining plans plus starters and staples.
// Kindling: mark a foe, then cash the marks in for multiples of damage.
// Chain: cheap cards first, payoffs that grow with every card played this turn.
// Brine: salt-water damage over time, played from behind Ward.
// Ash: exhaust cards for power now, then feed on the ash pile.
// fx fields are interpreted by combat.js; `up` overrides fields when upgraded.
const C = (id, name, cost, type, plan, rarity, text, fx, upText, up) =>
  ({ id, name, cost, type, plan, rarity, text, fx, upText, up: up || {} });

export const CARDS = [
  // ---- starters ----
  C('wick-strike', 'Wick Strike', 1, 'Attack', 'Starter', 'starter',
    'Deal 7 damage.', { dmg: 7 }, 'Deal 10 damage.', { dmg: 10 }),
  C('oilskin-guard', 'Oilskin Guard', 1, 'Skill', 'Starter', 'starter',
    'Gain 6 Ward.', { ward: 6 }, 'Gain 9 Ward.', { ward: 9 }),
  C('kindle-spark', 'Kindle Spark', 0, 'Skill', 'Kindling', 'starter',
    'Apply 2 Kindling.', { kindling: 2 }, 'Apply 3 Kindling.', { kindling: 3 }),

  // ---- Kindling: mark, then cash in ----
  C('pitch-smear', 'Pitch Smear', 1, 'Attack', 'Kindling', 'common',
    'Deal 4 damage. Apply 3 Kindling.', { dmg: 4, kindling: 3 },
    'Deal 6 damage. Apply 4 Kindling.', { dmg: 6, kindling: 4 }),
  C('tar-lantern', 'Tar Lantern', 1, 'Skill', 'Kindling', 'common',
    'Apply 2 Kindling to ALL enemies. Gain 4 Ward.', { kindlingAll: 2, ward: 4 },
    'Apply 3 Kindling to ALL enemies. Gain 6 Ward.', { kindlingAll: 3, ward: 6 }),
  C('flare-wick', 'Flare Wick', 0, 'Attack', 'Kindling', 'common',
    'Deal 3 damage. Apply 1 Kindling.', { dmg: 3, kindling: 1 },
    'Deal 5 damage. Apply 2 Kindling.', { dmg: 5, kindling: 2 }),
  C('slow-fuse', 'Slow Fuse', 1, 'Skill', 'Kindling', 'common',
    'Apply 4 Kindling. Draw 1 card.', { kindling: 4, draw: 1 },
    'Apply 6 Kindling. Draw 1 card.', { kindling: 6, draw: 1 }),
  C('ignite', 'Ignite', 1, 'Attack', 'Kindling', 'uncommon',
    'Cash in Kindling: deal 3 damage per mark, then remove them.', { cash: 3 },
    'Cash in Kindling: deal 4 damage per mark, then remove them.', { cash: 4 }),
  C('backdraft', 'Backdraft', 2, 'Attack', 'Kindling', 'uncommon',
    'Cash in Kindling for 2 damage per mark. Gain Ward equal to marks cashed.',
    { cash: 2, cashWard: 1 },
    'Cash in Kindling for 3 damage per mark. Gain Ward equal to marks cashed.',
    { cash: 3 }),
  C('ember-cascade', 'Ember Cascade', 2, 'Attack', 'Kindling', 'rare',
    'Cash in Kindling on ALL enemies for 2 damage per mark.', { cashAll: 2 },
    'Cash in Kindling on ALL enemies for 3 damage per mark.', { cashAll: 3 }),
  C('furnace-heart', 'Furnace Heart', 2, 'Power', 'Kindling', 'rare',
    'Whenever you apply Kindling, apply 1 more.', { power: 'furnace' },
    'Whenever you apply Kindling, apply 2 more.', { powerAmt: 2 }),

  // ---- Chain: play many cards, then ring the bell ----
  C('rope-snap', 'Rope Snap', 0, 'Attack', 'Chain', 'common',
    'Deal 3 damage.', { dmg: 3 }, 'Deal 5 damage.', { dmg: 5 }),
  C('spark-steps', 'Spark Steps', 0, 'Skill', 'Chain', 'common',
    'Gain 3 Ward.', { ward: 3 }, 'Gain 5 Ward.', { ward: 5 }),
  C('second-breath', 'Second Breath', 0, 'Skill', 'Chain', 'common',
    'If this is at least your 3rd card this turn, draw 2 cards.',
    { ifChain: { n: 2, draw: 2 } },
    'If this is at least your 2nd card this turn, draw 2 cards.',
    { ifChain: { n: 1, draw: 2 } }),
  C('bell-toll', 'Bell Toll', 1, 'Attack', 'Chain', 'common',
    'Deal 2 damage, plus 2 per card already played this turn.',
    { dmg: 2, chainDmg: 2 },
    'Deal 3 damage, plus 3 per card already played this turn.',
    { dmg: 3, chainDmg: 3 }),
  C('tempo-oil', 'Tempo Oil', 1, 'Skill', 'Chain', 'uncommon',
    'Gain 1 Energy. If this is at least your 3rd card this turn, gain 1 more.',
    { energy: 1, ifChain: { n: 2, energy: 1 } },
    'Gain 2 Energy. If this is at least your 3rd card this turn, gain 1 more.',
    { energy: 2 }),
  C('chime-chain', 'Chime Chain', 1, 'Attack', 'Chain', 'uncommon',
    'Deal 2 damage per card already played this turn (minimum 4).',
    { chainDmg: 2, minDmg: 4 },
    'Deal 3 damage per card already played this turn (minimum 6).',
    { chainDmg: 3, minDmg: 6 }),
  C('encore-lamp', 'Encore Lamp', 1, 'Skill', 'Chain', 'uncommon',
    'Gain 2 Ward per card already played this turn (minimum 4).',
    { chainWard: 2, minWard: 4 },
    'Gain 3 Ward per card already played this turn (minimum 6).',
    { chainWard: 3, minWard: 6 }),
  C('final-bell', 'Final Bell', 2, 'Attack', 'Chain', 'rare',
    'Deal 4 damage, plus 4 per card already played this turn. Exhaust.',
    { dmg: 4, chainDmg: 4, exhaustSelf: true },
    'Deal 6 damage, plus 5 per card already played this turn. Exhaust.',
    { dmg: 6, chainDmg: 5 }),
  C('kindled-rhythm', 'Kindled Rhythm', 1, 'Power', 'Chain', 'rare',
    'Every 3rd card you play each turn, gain 1 Energy and draw 1.',
    { power: 'rhythm' },
    'Every 3rd card you play each turn, gain 1 Energy and draw 1. Costs 0.',
    { cost: 0 }),

  // ---- Brine: damage over time, safe behind Ward ----
  C('salt-dart', 'Salt Dart', 1, 'Attack', 'Brine', 'common',
    'Deal 3 damage. Apply 3 Brine.', { dmg: 3, brine: 3 },
    'Deal 5 damage. Apply 4 Brine.', { dmg: 5, brine: 4 }),
  C('brine-wall', 'Brine Wall', 1, 'Skill', 'Brine', 'common',
    'Gain 6 Ward. Apply 1 Brine to ALL enemies.', { ward: 6, brineAll: 1 },
    'Gain 9 Ward. Apply 2 Brine to ALL enemies.', { ward: 9, brineAll: 2 }),
  C('undertow', 'Undertow', 1, 'Attack', 'Brine', 'common',
    'Deal 5 damage. If the enemy has Brine, gain 5 Ward.',
    { dmg: 5, wardIfBrine: 5 },
    'Deal 7 damage. If the enemy has Brine, gain 7 Ward.',
    { dmg: 7, wardIfBrine: 7 }),
  C('tidepool', 'Tidepool', 1, 'Skill', 'Brine', 'common',
    'Gain 4 Ward. If you already have Ward, draw 2 cards.',
    { ward: 4, drawIfWard: 2 },
    'Gain 6 Ward. If you already have Ward, draw 2 cards.', { ward: 6 }),
  C('drownlight', 'Drownlight', 1, 'Skill', 'Brine', 'uncommon',
    'Apply 2 Brine and 2 Sodden (takes 50% more damage).',
    { brine: 2, sodden: 2 },
    'Apply 3 Brine and 3 Sodden.', { brine: 3, sodden: 3 }),
  C('salt-wound', 'Salt in the Wound', 2, 'Attack', 'Brine', 'uncommon',
    'Deal damage equal to twice the enemy\'s Brine, plus 4.',
    { dmgPerBrine: 2, dmg: 4 },
    'Deal damage equal to three times the enemy\'s Brine, plus 4.',
    { dmgPerBrine: 3 }),
  C('deep-pressure', 'Deep Pressure', 2, 'Skill', 'Brine', 'uncommon',
    'Double the enemy\'s Brine. Gain 8 Ward.', { doubleBrine: true, ward: 8 },
    'Triple the enemy\'s Brine. Gain 10 Ward.', { tripleBrine: true, ward: 10 }),
  C('barnacle-coat', 'Barnacle Coat', 2, 'Power', 'Brine', 'rare',
    'Your Ward no longer fades at the start of your turn.',
    { power: 'barnacle' },
    'Your Ward no longer fades. Gain 6 Ward now.', { ward: 6 }),
  C('abyssal-seep', 'Abyssal Seep', 2, 'Power', 'Brine', 'rare',
    'Brine on enemies no longer fades, and ticks for 1 extra.',
    { power: 'seep' },
    'Brine no longer fades and ticks for 2 extra. Costs 1.',
    { powerAmt: 2, cost: 1 }),

  // ---- Ash: burn cards, feed on the pile ----
  C('ash-offering', 'Ash Offering', 0, 'Skill', 'Ash', 'common',
    'Exhaust. Gain 1 Energy and draw 1 card.',
    { exhaustSelf: true, energy: 1, draw: 1 },
    'Exhaust. Gain 2 Energy and draw 1 card.', { energy: 2 }),
  C('smoke-veil', 'Smoke Veil', 1, 'Skill', 'Ash', 'common',
    'Gain 7 Ward. Exhaust.', { ward: 7, exhaustSelf: true },
    'Gain 11 Ward. Exhaust.', { ward: 11 }),
  C('cinder-sift', 'Cinder Sift', 1, 'Skill', 'Ash', 'common',
    'Exhaust another card in your hand. Draw 2 cards.',
    { exhaustOther: 1, draw: 2 },
    'Exhaust another card in your hand. Draw 3 cards.', { draw: 3 }),
  C('burn-charts', 'Burn the Charts', 1, 'Skill', 'Ash', 'uncommon',
    'Exhaust up to 2 other cards in hand. Gain 2 Energy.',
    { exhaustOther: 2, energy: 2 },
    'Exhaust up to 2 other cards in hand. Gain 3 Energy.', { energy: 3 }),
  C('ashen-aegis', 'Ashen Aegis', 1, 'Skill', 'Ash', 'uncommon',
    'Gain 3 Ward per card in your ash pile (exhausted this fight).',
    { ashWard: 3 },
    'Gain 4 Ward per card in your ash pile.', { ashWard: 4 }),
  C('phoenix-wick', 'Phoenix Wick', 1, 'Skill', 'Ash', 'uncommon',
    'Heal 4 HP. Exhaust.', { heal: 4, exhaustSelf: true },
    'Heal 7 HP. Exhaust.', { heal: 7 }),
  C('relight', 'Relight', 1, 'Skill', 'Ash', 'uncommon',
    'Return a random card from your ash pile to your hand. It costs 0 this turn.',
    { returnAsh: true },
    'Return a random card from your ash pile to your hand. It costs 0. Draw 1.',
    { draw: 1 }),
  C('last-oil', 'Last Oil', 2, 'Attack', 'Ash', 'rare',
    'Deal 18 damage. Exhaust.', { dmg: 18, exhaustSelf: true },
    'Deal 26 damage. Exhaust.', { dmg: 26 }),
  C('pyre-heart', 'Pyre Heart', 2, 'Power', 'Ash', 'rare',
    'Whenever a card is exhausted, deal 4 damage to ALL enemies.',
    { power: 'pyre' },
    'Whenever a card is exhausted, deal 6 damage to ALL enemies.',
    { powerAmt: 6 }),

  // ---- staples ----
  C('heavy-anchor', 'Heavy Anchor', 2, 'Attack', 'Staple', 'common',
    'Deal 13 damage.', { dmg: 13 }, 'Deal 18 damage.', { dmg: 18 }),
  C('lantern-flare', 'Lantern Flare', 1, 'Skill', 'Staple', 'common',
    'Apply 2 Dimmed (deals 25% less damage). Gain 3 Ward.',
    { dimmed: 2, ward: 3 },
    'Apply 3 Dimmed. Gain 5 Ward.', { dimmed: 3, ward: 5 }),
  C('iron-rail', 'Iron Rail', 1, 'Skill', 'Staple', 'uncommon',
    'Gain 5 Ward and 1 Heat (your attacks deal +1).', { ward: 5, heat: 1 },
    'Gain 7 Ward and 2 Heat.', { ward: 7, heat: 2 }),
  C('mend-wick', 'Mend the Wick', 1, 'Skill', 'Staple', 'uncommon',
    'Heal 5 HP. Exhaust.', { heal: 5, exhaustSelf: true },
    'Heal 8 HP. Exhaust.', { heal: 8 }),
  C('glass-prism', 'Glass Prism', 1, 'Attack', 'Staple', 'uncommon',
    'Deal 4 damage three times.', { dmg: 4, hits: 3 },
    'Deal 5 damage three times.', { dmg: 5 }),
  C('keeper-oath', "Keeper's Oath", 3, 'Power', 'Staple', 'rare',
    'At the start of your turn, gain 1 Energy and 4 Ward.',
    { power: 'oath' },
    'At the start of your turn, gain 1 Energy and 7 Ward. Costs 2.',
    { powerAmt: 7, cost: 2 }),
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export const PLANS = ['Kindling', 'Chain', 'Brine', 'Ash', 'Staple'];
export const PLAN_COLOUR = {
  Kindling: '#ff9a3c', Chain: '#ffd94d', Brine: '#3fd2c0',
  Ash: '#c9a7eb', Staple: '#9fc3e8', Starter: '#b8c4cc',
};

// A card instance in a deck: { id, up } — definition plus upgraded flag.
export function cardDef(inst) { return CARD_BY_ID[inst.id]; }
export function cardCost(inst) {
  const d = cardDef(inst);
  if (inst.free) return 0;
  return inst.up && d.up.cost !== undefined ? d.up.cost : d.cost;
}
export function cardFx(inst) {
  const d = cardDef(inst);
  return inst.up ? { ...d.fx, ...d.up } : d.fx;
}
export function cardText(inst) {
  const d = cardDef(inst);
  return inst.up ? d.upText : d.text;
}
export function cardName(inst) {
  const d = cardDef(inst);
  return inst.up ? `${d.name}+` : d.name;
}
export function starterDeck() {
  const deck = [];
  for (let i = 0; i < 5; i++) deck.push({ id: 'wick-strike', up: false });
  for (let i = 0; i < 4; i++) deck.push({ id: 'oilskin-guard', up: false });
  deck.push({ id: 'kindle-spark', up: false });
  return deck;
}
export function rewardPool() {
  return CARDS.filter((c) => c.rarity !== 'starter');
}
