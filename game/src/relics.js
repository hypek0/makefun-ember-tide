// Relics, potions and events: the run-shaping layer around the deck.
export const RELICS = [
  { id: 'brass-key', icon: '🗝', name: 'Brass Stair Key',
    text: 'Start each fight with 8 Ward.' },
  { id: 'spare-wick', icon: '🕯', name: 'Spare Wick',
    text: '+1 Energy on the first turn of each fight.' },
  { id: 'tide-chart', icon: '🗺', name: 'Tide Chart',
    text: 'Draw 1 extra card on the first turn of each fight.' },
  { id: 'pitch-pot', icon: '🏺', name: 'Pitch Pot',
    text: 'Enemies start each fight with 2 Kindling.' },
  { id: 'salt-crust', icon: '🧂', name: 'Salt Crust',
    text: 'Enemies start each fight with 2 Brine.' },
  { id: 'ash-pouch', icon: '👝', name: 'Ash Pouch',
    text: 'Whenever a card is exhausted, gain 3 Ward.' },
  { id: 'bell-rope', icon: '🔔', name: 'Bell Rope',
    text: 'The first time you play 4 cards in a turn each fight, gain 1 Energy.' },
  { id: 'oilskin-coat', icon: '🧥', name: 'Oilskin Coat',
    text: 'Keep half your Ward when your turn starts (rounded down).' },
  { id: 'keepers-lunch', icon: '🍞', name: "Keeper's Lunch",
    text: 'Heal 6 HP after every elite fight. +8 max HP.' },
  { id: 'merchants-mark', icon: '🪙', name: "Merchant's Mark",
    text: 'Shop prices are 25% lower. Carry 1 extra potion.' },
  { id: 'ember-heart', icon: '❤', name: 'Ember Heart',
    text: '+14 max HP. Heal 14 HP now.' },
  { id: 'storm-lens', icon: '🔍', name: 'Storm Lens',
    text: 'Card rewards offer 4 choices instead of 3.' },
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export const POTIONS = [
  { id: 'oil-flask', icon: '🫙', name: 'Oil Flask', target: true,
    text: 'Deal 12 damage to an enemy.' },
  { id: 'pitch-flask', icon: '🍯', name: 'Pitch Flask', target: true,
    text: 'Apply 6 Kindling to an enemy.' },
  { id: 'brine-flask', icon: '🧪', name: 'Brine Flask', target: false,
    text: 'Apply 5 Brine to ALL enemies.' },
  { id: 'ward-tonic', icon: '🥛', name: 'Ward Tonic', target: false,
    text: 'Gain 14 Ward.' },
  { id: 'second-wind', icon: '💨', name: 'Second Wind', target: false,
    text: 'Gain 2 Energy and draw 2 cards.' },
  { id: 'ember-tonic', icon: '🍵', name: 'Ember Tonic', target: false,
    text: 'Heal 12 HP.' },
];
export const POTION_BY_ID = Object.fromEntries(POTIONS.map((p) => [p.id, p]));

export const EVENTS = [
  { id: 'shrine', icon: '🕯', title: 'A Shrine of Wet Candles',
    body: 'Someone still tends this shrine, three floors under the sea. The candles burn blue and do not drip.',
    choices: [
      { label: 'Light a candle from your lantern', detail: 'Heal 14 HP', fx: { heal: 14 } },
      { label: 'Take the offering shells', detail: 'Gain 55 shells', fx: { gold: 55 } },
      { label: 'Melt a card into the wax', detail: 'Upgrade a random card', fx: { upgradeRandom: true } },
    ] },
  { id: 'wreck', icon: '⚓', title: 'The Supply Wreck',
    body: 'A supply boat wedged in the stairwell, its cargo long since turned to shells and salt.',
    choices: [
      { label: 'Pry open the strongbox', detail: 'Gain 70 shells, lose 6 HP', fx: { gold: 70, hurt: 6 } },
      { label: 'Salvage a relic from the hold', detail: 'Gain a random relic, lose 8 HP', fx: { relic: true, hurt: 8 } },
      { label: 'Leave it to the tide', detail: 'Nothing happens', fx: {} },
    ] },
  { id: 'gull-nest', icon: '🪺', title: 'A Gull\'s Hoard',
    body: 'A nest of stolen brass, bottle glass and one very smug gull watching from the rail.',
    choices: [
      { label: 'Trade your lunch for the brass', detail: 'Gain 45 shells', fx: { gold: 45 } },
      { label: 'Reach in quickly', detail: 'Gain a potion, lose 5 HP', fx: { potion: true, hurt: 5 } },
      { label: 'Bow to the gull and pass', detail: 'Heal 6 HP', fx: { heal: 6 } },
    ] },
  { id: 'mirror', icon: '🪞', title: 'The Keeper\'s Mirror',
    body: 'Your reflection is a half-second slow, and it is holding a card you do not own.',
    choices: [
      { label: 'Take the reflection\'s card', detail: 'Add a random rare card to your deck', fx: { rareCard: true } },
      { label: 'Shatter the mirror', detail: 'Remove a random card from your deck', fx: { removeRandom: true } },
      { label: 'Look away', detail: 'Nothing happens', fx: {} },
    ] },
  { id: 'furnace', icon: '🔥', title: 'The Old Furnace',
    body: 'The furnace that once heated the keeper\'s quarters still smoulders. It wants feeding.',
    choices: [
      { label: 'Feed it a card', detail: 'Remove a random card, gain 40 shells', fx: { removeRandom: true, gold: 40 } },
      { label: 'Warm your hands', detail: 'Heal 10 HP', fx: { heal: 10 } },
      { label: 'Stoke it with oil', detail: 'Upgrade a random card, lose 5 HP', fx: { upgradeRandom: true, hurt: 5 } },
    ] },
  { id: 'choir-door', icon: '🚪', title: 'A Door That Hums',
    body: 'Behind this door, something sings in harmony with the tide. The handle is warm.',
    choices: [
      { label: 'Open it and listen', detail: 'Gain a random relic, lose 10 HP', fx: { relic: true, hurt: 10 } },
      { label: 'Sing back through the keyhole', detail: 'Heal 8 HP, gain 25 shells', fx: { heal: 8, gold: 25 } },
      { label: 'Walk on, quickly', detail: 'Nothing happens', fx: {} },
    ] },
];
