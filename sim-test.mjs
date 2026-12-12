// Headless simulation: a greedy bot plays whole runs to prove the game
// terminates, intents are honest, and the balance is in a sane band.
// Run: node sim-test.mjs [runs]
import { newRun, reachableNodes, nodeById } from './game/src/state.js';
import { startCombat, playCard, endTurn, livingEnemies, needsTarget } from './game/src/combat.js';
import { encounterFor, intentLabel } from './game/src/enemies.js';
import { makeReward, makeShop, makeEvent, applyEventChoice, openTreasure } from './game/src/flow.js';
import { cardCost, cardDef, CARDS } from './game/src/cards.js';

const RUNS = Number(process.argv[2] || 300);
let wins = 0, deaths = 0, intentChecks = 0, intentFailures = 0, totalTurns = 0;
const deathFloors = {};

function botCombat(run) {
  const c = run.combat;
  let guard = 0;
  while (!c.over && guard++ < 400) {
    // Snapshot displayed intents before ending the turn; after the enemy
    // phase, the executed log must match them exactly (intent honesty).
    let played = true;
    while (played && !c.over) {
      played = false;
      // Prefer cashing kindling, then highest-cost playable card.
      const order = c.hand.map((inst, i) => ({ inst, i }))
        .filter(({ inst }) => cardCost(inst) <= c.energy)
        .sort((a, b) => score(b.inst, run) - score(a.inst, run));
      if (order.length) {
        const { inst, i } = order[0];
        const target = pickTarget(run, inst);
        const before = c.hand.length;
        const res = playCard(run, i, target?.uid);
        if (res.ok) { played = true; if (c.hand.length > before + 3) break; }
      }
    }
    if (c.over) break;
    const shown = livingEnemies(run).map((e) => ({ uid: e.uid, label: intentLabel(e.intent) }));
    const logBefore = c.executedIntents.length;
    endTurn(run);
    totalTurns += 1;
    const executed = c.executedIntents.slice(logBefore);
    // Enemies killed by brine before acting legitimately skip their move.
    for (const ex of executed) {
      intentChecks += 1;
      const match = shown.find((s) => s.uid === ex.uid);
      if (!match || match.label !== ex.label) intentFailures += 1;
    }
  }
  if (guard >= 400) throw new Error('combat did not terminate');
}
function score(inst, run) {
  const def = cardDef(inst);
  let s = cardCost(inst) * 10;
  if (def.fx.cash || def.fx.cashAll) s += 50;
  if (def.type === 'Power') s += 30;
  if (def.fx.ward && incoming(run) > run.combat.ward) s += 25;
  if (def.fx.heal && run.hp < run.maxHp * 0.5) s += 20;
  return s;
}
function incoming(run) {
  return livingEnemies(run).reduce((sum, e) =>
    sum + (e.intent.kind === 'attack' ? e.intent.value * e.intent.hits : 0), 0);
}
function pickTarget(run, inst) {
  const foes = livingEnemies(run);
  if (!needsTarget(inst) || !foes.length) return foes[0];
  const fx = cardDef(inst).fx;
  if (fx.cash) return [...foes].sort((a, b) => b.kindling - a.kindling)[0];
  if (fx.dmgPerBrine) return [...foes].sort((a, b) => b.brine - a.brine)[0];
  return [...foes].sort((a, b) => a.hp - b.hp)[0];
}

for (let r = 0; r < RUNS; r++) {
  const run = newRun(`SIM-${r}`);
  let guard = 0;
  while (guard++ < 40) {
    const options = reachableNodes(run);
    if (!options.length) break;
    // Bot pathing: rest when hurt, else prefer elite > treasure > shop > fight.
    const pref = run.hp < run.maxHp * 0.65
      ? ['rest', 'treasure', 'shop', 'event', 'fight', 'elite', 'boss']
      : ['elite', 'treasure', 'shop', 'event', 'fight', 'rest', 'boss'];
    const node = [...options].sort((a, b) => pref.indexOf(a.type) - pref.indexOf(b.type))[0];
    node.visited = true;
    run.currentNodeId = node.id;
    run.floorReached = node.floor;
    if (node.type === 'fight' || node.type === 'elite' || node.type === 'boss') {
      startCombat(run, encounterFor(node.floor, node.type, run.rng), node.type);
      botCombat(run);
      if (!run.combat.won) { deaths += 1; deathFloors[node.floor] = (deathFloors[node.floor] || 0) + 1; break; }
      if (node.type === 'boss') { wins += 1; break; }
      const reward = makeReward(run, node.type);
      if (reward.choices.length) {
        const rank = { rare: 3, uncommon: 2, common: 1, starter: 0 };
        run.deck.push([...reward.choices].sort((a, b) => rank[cardDef(b).rarity] - rank[cardDef(a).rarity])[0]);
      }
    } else if (node.type === 'rest') {
      if (run.hp < run.maxHp * 0.7) run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3));
      else { const c = run.deck.find((x) => !x.up); if (c) c.up = true; }
    } else if (node.type === 'shop') {
      const shop = makeShop(run);
      const affordable = shop.cards.filter((c) => c.price <= run.gold);
      if (affordable.length) { run.gold -= affordable[0].price; run.deck.push(affordable[0].inst); }
    } else if (node.type === 'event') {
      applyEventChoice(run, makeEvent(run).choices[0]);
    } else if (node.type === 'treasure') {
      openTreasure(run);
    }
  }
  if (guard >= 40) throw new Error(`run ${r} did not terminate`);
}

console.log(`cards defined: ${CARDS.length}`);
console.log(`runs: ${RUNS}, wins: ${wins} (${(100 * wins / RUNS).toFixed(1)}%), deaths: ${deaths}`);
console.log(`death floors: ${JSON.stringify(deathFloors)}`);
console.log(`intent honesty: ${intentChecks} executed intents checked, ${intentFailures} mismatches`);
console.log(`avg combat turns per run: ${(totalTurns / RUNS).toFixed(1)}`);
if (intentFailures > 0) process.exit(1);
