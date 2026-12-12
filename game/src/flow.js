// Between-room flow: rewards, shop stock, events, rest, treasure.
import { rewardPool } from './cards.js';
import { RELICS, POTIONS, EVENTS } from './relics.js';
import { heal, gainRelic, potionSlots } from './state.js';
import { log } from './combat.js';

export function rollCardChoices(run, count, rareOnly = false) {
  const pool = rewardPool().filter((c) => !rareOnly || c.rarity === 'rare');
  const weighted = [];
  for (const c of pool) {
    const w = rareOnly ? 1 : c.rarity === 'common' ? 6 : c.rarity === 'uncommon' ? 3 : 1;
    for (let i = 0; i < w; i++) weighted.push(c);
  }
  const choices = [];
  let guard = 0;
  while (choices.length < count && guard++ < 200) {
    const c = run.rng.pick(weighted);
    if (!choices.some((x) => x.id === c.id)) choices.push({ id: c.id, up: false });
  }
  return choices;
}

export function rollRelic(run) {
  const owned = new Set(run.relics);
  const pool = RELICS.filter((r) => !owned.has(r.id));
  return pool.length ? run.rng.pick(pool).id : null;
}
export function rollPotion(run) { return run.rng.pick(POTIONS).id; }

// After a won fight: shells, maybe a potion, card choice; elites add a relic.
export function makeReward(run, kind) {
  heal(run, 3); // the lantern's warmth after a fight
  const gold = kind === 'elite' ? run.rng.int(35, 55) : kind === 'boss' ? 0 : run.rng.int(14, 28);
  run.gold += gold;
  let potion = null;
  if (kind !== 'boss' && run.rng.chance(0.35) && run.potions.length < potionSlots(run)) {
    potion = rollPotion(run);
    run.potions.push(potion);
  }
  let relic = null;
  if (kind === 'elite') {
    relic = rollRelic(run);
    if (relic) gainRelic(run, relic);
    if (run.relics.includes('keepers-lunch')) heal(run, 6);
  }
  const count = run.relics.includes('storm-lens') ? 4 : 3;
  return { kind, gold, potion, relic, choices: rollCardChoices(run, count) };
}

export function makeShop(run) {
  const discount = run.relics.includes('merchants-mark') ? 0.75 : 1;
  const price = (base) => Math.round(base * discount);
  const cards = rollCardChoices(run, 4).map((inst) => ({
    inst, price: price(45 + run.rng.int(0, 30)), sold: false,
  }));
  const relicId = rollRelic(run);
  return {
    cards,
    relic: relicId ? { id: relicId, price: price(150), sold: false } : null,
    potion: { id: rollPotion(run), price: price(45), sold: false },
    removalPrice: price(50 + 25 * run.removalsBought),
    removalUsed: false,
  };
}

export function makeEvent(run) {
  return run.rng.pick(EVENTS);
}

// Apply an event choice; returns a short outcome line for the player.
export function applyEventChoice(run, choice) {
  const fx = choice.fx;
  const parts = [];
  if (fx.heal) parts.push(`Healed ${heal(run, fx.heal)} HP.`);
  if (fx.hurt) { run.hp = Math.max(1, run.hp - fx.hurt); parts.push(`Lost ${fx.hurt} HP.`); }
  if (fx.gold) { run.gold += fx.gold; parts.push(`Gained ${fx.gold} shells.`); }
  if (fx.relic) {
    const id = rollRelic(run);
    if (id) { gainRelic(run, id); parts.push('Gained a relic.'); }
    else { run.gold += 60; parts.push('No relic remained; took 60 shells instead.'); }
  }
  if (fx.potion) {
    if (run.potions.length < potionSlots(run)) { run.potions.push(rollPotion(run)); parts.push('Gained a potion.'); }
    else { run.gold += 30; parts.push('Potion belt full; took 30 shells.'); }
  }
  if (fx.rareCard) {
    const [card] = rollCardChoices(run, 1, true);
    run.deck.push(card);
    parts.push('A rare card joins your deck.');
  }
  if (fx.upgradeRandom) {
    const pool = run.deck.filter((c) => !c.up);
    if (pool.length) { run.rng.pick(pool).up = true; parts.push('A card was upgraded.'); }
  }
  if (fx.removeRandom && run.deck.length > 5) {
    const i = run.rng.int(0, run.deck.length - 1);
    const [gone] = run.deck.splice(i, 1);
    parts.push(`Removed ${gone.id.replace(/-/g, ' ')} from your deck.`);
  }
  const text = parts.join(' ') || 'Nothing happens. The tide keeps its secrets.';
  log(run, text);
  return text;
}

export function openTreasure(run) {
  const gold = run.rng.int(40, 80);
  run.gold += gold;
  const relic = rollRelic(run);
  if (relic) gainRelic(run, relic);
  return { gold, relic };
}
