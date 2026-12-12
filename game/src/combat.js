// Combat rules, pure of DOM so the simulation test can play whole runs.
// Enemy intents are honest: `enemy.intent` is the exact move object that
// will be executed in the enemy phase, and every execution is logged.
import { cardCost, cardDef, cardFx, cardName } from './cards.js';
import { ENEMY_BY_ID, BOSS_PHASE2, intentLabel } from './enemies.js';
import { heal } from './state.js';

let uidCounter = 1;

export function startCombat(run, enemyIds, kind) {
  const rng = run.rng;
  const enemies = enemyIds.map((id) => {
    const def = ENEMY_BY_ID[id];
    const hp = rng.int(def.hp[0], def.hp[1]);
    const e = {
      uid: uidCounter++, defId: id, name: def.name, shape: def.shape, hue: def.hue,
      blurb: def.blurb, hp, maxHp: hp, ward: 0, kindling: 0, brine: 0,
      sodden: 0, dimmed: 0, heat: 0, phase: 1,
      moves: def.moves, moveIndex: rng.int(0, def.moves.length - 1), intent: null,
    };
    e.intent = e.moves[e.moveIndex % e.moves.length];
    if (run.relics.includes('pitch-pot')) e.kindling += 2;
    if (run.relics.includes('salt-crust')) e.brine += 2;
    return e;
  });
  const combat = {
    kind, enemies, turn: 1, over: false, won: false,
    drawPile: rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], ash: [],
    energy: 3, ward: run.relics.includes('brass-key') ? 8 : 0,
    heat: 0, dimmed: 0, sodden: 0, brine: 0,
    powers: {}, cardsThisTurn: 0, bellUsed: false,
    events: [], executedIntents: [], announcedPhase2: false,
  };
  run.combat = combat;
  drawCards(run, 5 + (run.relics.includes('tide-chart') ? 1 : 0));
  if (run.relics.includes('spare-wick')) combat.energy += 1;
  log(run, kind === 'boss' ? 'The Drowned Keeper rises from the lamp room floor.'
    : `Turn 1 — ${enemies.map((e) => e.name).join(' and ')} block${enemies.length > 1 ? '' : 's'} the stairs.`);
  return combat;
}

export function log(run, text) {
  run.log.push(text);
  if (run.log.length > 60) run.log.shift();
}
function event(run, ev) { run.combat.events.push(ev); }
export function livingEnemies(run) { return run.combat.enemies.filter((e) => e.hp > 0); }

export function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) return;
    if (c.drawPile.length === 0) {
      if (c.discard.length === 0) return;
      c.drawPile = run.rng.shuffle(c.discard);
      c.discard = [];
    }
    c.hand.push(c.drawPile.pop());
  }
}

function damageEnemy(run, enemy, raw, source) {
  const c = run.combat;
  if (enemy.hp <= 0 || raw <= 0) return 0;
  let amount = raw;
  if (enemy.sodden > 0) amount = Math.floor(amount * 1.5);
  const absorbed = Math.min(enemy.ward, amount);
  enemy.ward -= absorbed;
  const dealt = amount - absorbed;
  enemy.hp -= dealt;
  run.stats.damageDealt += dealt;
  event(run, { type: 'dmg', target: enemy.uid, amount: dealt, absorbed, source });
  if (enemy.defId === 'keeper' && enemy.phase === 1 && enemy.hp > 0 && enemy.hp <= enemy.maxHp / 2) {
    enemy.phase = 2;
    enemy.moves = BOSS_PHASE2;
    enemy.moveIndex = 0;
    enemy.intent = enemy.moves[0];
    enemy.ward += 12;
    c.announcedPhase2 = true;
    event(run, { type: 'phase', target: enemy.uid, text: 'The Keeper stops guarding the lamp — and starts drowning it!' });
    log(run, 'The Drowned Keeper changes tack: phase two. His new intent is shown above his head.');
  }
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    event(run, { type: 'death', target: enemy.uid, text: `${enemy.name} is extinguished.` });
    log(run, `${enemy.name} is extinguished.`);
  }
  return dealt;
}

function damagePlayer(run, raw, source, ignoreWard = false) {
  const c = run.combat;
  if (raw <= 0) return 0;
  let amount = raw;
  if (c.sodden > 0 && !ignoreWard) amount = Math.floor(amount * 1.5);
  const absorbed = ignoreWard ? 0 : Math.min(c.ward, amount);
  c.ward -= absorbed;
  const dealt = amount - absorbed;
  run.hp -= dealt;
  event(run, { type: 'dmg', target: 'player', amount: dealt, absorbed, source });
  return dealt;
}

function exhaustCard(run, inst) {
  const c = run.combat;
  c.ash.push(inst);
  event(run, { type: 'exhaust', text: `${cardName(inst)} burns to ash.` });
  if (run.relics.includes('ash-pouch')) c.ward += 3;
  if (c.powers.pyre) {
    for (const e of livingEnemies(run)) damageEnemy(run, e, c.powers.pyre, 'Pyre Heart');
  }
}

function applyKindling(run, enemy, amount) {
  const bonus = run.combat.powers.furnace || 0;
  enemy.kindling += amount + bonus;
  event(run, { type: 'status', target: enemy.uid, text: `Kindling ${enemy.kindling}` });
}

export function needsTarget(inst) {
  const fx = cardFx(inst);
  return Boolean(fx.dmg || fx.kindling || fx.cash || fx.brine || fx.sodden ||
    fx.dimmed || fx.dmgPerBrine || fx.doubleBrine || fx.tripleBrine);
}

export function playCard(run, handIndex, targetUid, exhaustIndexes = []) {
  const c = run.combat;
  const inst = c.hand[handIndex];
  if (!inst || c.over) return { ok: false, reason: 'no card' };
  const cost = cardCost(inst);
  if (cost > c.energy) return { ok: false, reason: 'not enough Energy' };
  const fx = cardFx(inst);
  const def = cardDef(inst);
  let target = livingEnemies(run).find((e) => e.uid === targetUid) || livingEnemies(run)[0];
  if (needsTarget(inst) && !target) return { ok: false, reason: 'no target' };

  // Capture exhaust choices as instances before the hand shifts.
  const exhaustChosen = exhaustIndexes.map((i) => c.hand[i]).filter(Boolean);
  c.energy -= cost;
  c.hand.splice(handIndex, 1);
  const playedBefore = c.cardsThisTurn;
  c.cardsThisTurn += 1;
  run.stats.cardsPlayed += 1;
  log(run, `You play ${cardName(inst)}${target && needsTarget(inst) ? ` on ${target.name}` : ''}.`);
  event(run, { type: 'play', text: cardName(inst), plan: def.plan });

  const hadWard = c.ward > 0;
  // Exhaust other cards first so ash synergies count them.
  if (fx.exhaustOther) {
    const chosen = exhaustChosen.filter((x) => c.hand.includes(x)).slice(0, fx.exhaustOther);
    const pool = chosen.length ? chosen
      : [...c.hand].sort((a, b) => cardCost(a) - cardCost(b)).slice(0, fx.exhaustOther);
    for (const other of pool) {
      c.hand.splice(c.hand.indexOf(other), 1);
      exhaustCard(run, other);
    }
  }

  if (fx.power) {
    const amt = fx.powerAmt || (fx.power === 'furnace' ? 1 : fx.power === 'pyre' ? 4
      : fx.power === 'seep' ? 1 : fx.power === 'oath' ? 4 : 1);
    c.powers[fx.power] = (c.powers[fx.power] || 0) + amt;
    event(run, { type: 'power', text: `${def.name} lit.` });
  }
  if (fx.ward) c.ward += fx.ward;
  if (fx.chainWard) c.ward += Math.max(fx.minWard || 0, fx.chainWard * playedBefore);
  if (fx.ashWard) c.ward += fx.ashWard * c.ash.length;
  if (fx.heat) c.heat += fx.heat;
  if (fx.energy) c.energy += fx.energy;
  if (fx.heal) { const h = heal(run, fx.heal); event(run, { type: 'heal', target: 'player', amount: h }); }
  if (fx.ifChain && playedBefore >= fx.ifChain.n) {
    if (fx.ifChain.draw) drawCards(run, fx.ifChain.draw);
    if (fx.ifChain.energy) c.energy += fx.ifChain.energy;
  }
  if (fx.drawIfWard && hadWard) drawCards(run, fx.drawIfWard);
  if (fx.returnAsh && c.ash.length) {
    const i = run.rng.int(0, c.ash.length - 1);
    const [back] = c.ash.splice(i, 1);
    back.free = true;
    c.hand.push(back);
    event(run, { type: 'status', target: 'player', text: `${cardName(back)} relit!` });
  }
  if (fx.draw) drawCards(run, fx.draw);

  if (target && target.hp > 0) {
    if (fx.kindling) applyKindling(run, target, fx.kindling);
    if (fx.brine) { target.brine += fx.brine; event(run, { type: 'status', target: target.uid, text: `Brine ${target.brine}` }); }
    if (fx.sodden) target.sodden += fx.sodden;
    if (fx.dimmed) target.dimmed += fx.dimmed;
    if (fx.doubleBrine) target.brine *= 2;
    if (fx.tripleBrine) target.brine *= 3;
    if (fx.wardIfBrine && target.brine > 0) c.ward += fx.wardIfBrine;
    let base = (fx.dmg || 0) + (fx.chainDmg ? fx.chainDmg * playedBefore : 0)
      + (fx.dmgPerBrine ? fx.dmgPerBrine * target.brine : 0);
    if (fx.minDmg) base = Math.max(base, fx.minDmg);
    if (base > 0) {
      const hits = fx.hits || 1;
      for (let h = 0; h < hits && target.hp > 0; h++) {
        damageEnemy(run, target, base + c.heat, def.name);
      }
    }
    if (fx.cash && target.hp > 0) {
      const marks = target.kindling;
      target.kindling = 0;
      if (marks > 0) {
        damageEnemy(run, target, marks * fx.cash, 'Ignition');
        if (fx.cashWard) c.ward += marks * fx.cashWard;
        log(run, `${marks} Kindling cashed in on ${target.name}.`);
      } else log(run, `${target.name} had no Kindling to cash in.`);
    }
  }
  if (fx.kindlingAll) for (const e of livingEnemies(run)) applyKindling(run, e, fx.kindlingAll);
  if (fx.brineAll) for (const e of livingEnemies(run)) e.brine += fx.brineAll;
  if (fx.cashAll) {
    for (const e of livingEnemies(run)) {
      const marks = e.kindling;
      e.kindling = 0;
      if (marks > 0) damageEnemy(run, e, marks * fx.cashAll, 'Ember Cascade');
    }
  }

  // Chain payoffs that watch the count, not the card.
  if (c.powers.rhythm && c.cardsThisTurn % 3 === 0) {
    c.energy += 1;
    drawCards(run, 1);
    event(run, { type: 'status', target: 'player', text: 'Kindled Rhythm: +1 Energy, draw 1' });
  }
  if (run.relics.includes('bell-rope') && !c.bellUsed && c.cardsThisTurn >= 4) {
    c.bellUsed = true;
    c.energy += 1;
    event(run, { type: 'status', target: 'player', text: 'Bell Rope: +1 Energy' });
  }

  if (fx.exhaustSelf || def.type === 'Power') exhaustCard(run, inst);
  else { delete inst.free; c.discard.push(inst); }

  checkCombatEnd(run);
  return { ok: true };
}

export function usePotion(run, potionIndex, targetUid) {
  const c = run.combat;
  const id = run.potions[potionIndex];
  if (!id || c.over) return { ok: false };
  run.potions.splice(potionIndex, 1);
  const target = livingEnemies(run).find((e) => e.uid === targetUid) || livingEnemies(run)[0];
  if (id === 'oil-flask' && target) damageEnemy(run, target, 12, 'Oil Flask');
  if (id === 'pitch-flask' && target) applyKindling(run, target, 6);
  if (id === 'brine-flask') for (const e of livingEnemies(run)) e.brine += 5;
  if (id === 'ward-tonic') c.ward += 14;
  if (id === 'second-wind') { c.energy += 2; drawCards(run, 2); }
  if (id === 'ember-tonic') heal(run, 12);
  log(run, `You use a potion: ${id.replace(/-/g, ' ')}.`);
  checkCombatEnd(run);
  return { ok: true };
}

function executeIntent(run, enemy) {
  const c = run.combat;
  const move = enemy.intent; // the exact object shown to the player
  c.executedIntents.push({ uid: enemy.uid, name: enemy.name, label: intentLabel(move), move: { ...move } });
  log(run, `${enemy.name}: ${intentLabel(move)}.`);
  if (move.kind === 'attack') {
    let per = move.value + enemy.heat;
    if (enemy.dimmed > 0) per = Math.floor(per * 0.75);
    for (let h = 0; h < move.hits; h++) damagePlayer(run, per, enemy.name);
  } else if (move.kind === 'ward') enemy.ward += move.value;
  else if (move.kind === 'heat') enemy.heat += move.value;
  else if (move.kind === 'dim') c.dimmed += move.value;
  else if (move.kind === 'sodden') c.sodden += move.value;
  else if (move.kind === 'brine') c.brine += move.value;
  else if (move.kind === 'heal') enemy.hp = Math.min(enemy.maxHp, enemy.hp + move.value);
  if (enemy.pendingMoves) {
    enemy.moves = enemy.pendingMoves; enemy.pendingMoves = null; enemy.moveIndex = 0;
  } else enemy.moveIndex += 1;
  enemy.intent = enemy.moves[enemy.moveIndex % enemy.moves.length];
}

export function endTurn(run) {
  const c = run.combat;
  if (c.over) return;
  run.stats.turns += 1;
  c.discard.push(...c.hand.map((inst) => { delete inst.free; return inst; }));
  c.hand = [];
  // Enemy phase: brine ticks (ignoring Ward), then the telegraphed move.
  for (const enemy of livingEnemies(run)) {
    enemy.ward = 0;
    if (enemy.brine > 0) {
      const tick = enemy.brine + (c.powers.seep || 0);
      enemy.hp -= tick;
      run.stats.damageDealt += tick;
      event(run, { type: 'dmg', target: enemy.uid, amount: tick, absorbed: 0, source: 'Brine' });
      log(run, `Brine eats at ${enemy.name} for ${tick}.`);
      if (!c.powers.seep) enemy.brine = Math.max(0, enemy.brine - 1);
      if (enemy.hp <= 0) {
        enemy.hp = 0;
        event(run, { type: 'death', target: enemy.uid, text: `${enemy.name} dissolves into brine.` });
        continue;
      }
      if (enemy.defId === 'keeper' && enemy.phase === 1 && enemy.hp <= enemy.maxHp / 2) {
        // Keep the telegraphed intent for this turn; phase 2 starts next turn.
        enemy.phase = 2; enemy.pendingMoves = BOSS_PHASE2; enemy.ward += 12;
        event(run, { type: 'phase', target: enemy.uid, text: 'The Keeper stops guarding the lamp — and starts drowning it!' });
      }
    }
    if (enemy.sodden > 0) enemy.sodden -= 1;
    if (enemy.dimmed > 0) enemy.dimmed -= 1;
    executeIntent(run, enemy);
    if (run.hp <= 0) break;
  }
  if (checkCombatEnd(run)) return;
  // Player phase begins.
  c.turn += 1;
  c.cardsThisTurn = 0;
  if (c.brine > 0) {
    damagePlayer(run, c.brine, 'Brine', true);
    log(run, `Brine burns you for ${c.brine}, ignoring Ward.`);
    c.brine = Math.max(0, c.brine - 1);
    if (checkCombatEnd(run)) return;
  }
  if (c.dimmed > 0) c.dimmed -= 1;
  if (c.sodden > 0) c.sodden -= 1;
  if (!c.powers.barnacle) {
    c.ward = run.relics.includes('oilskin-coat') ? Math.floor(c.ward / 2) : 0;
  }
  c.energy = 3;
  if (c.powers.oath) { c.energy += 1; c.ward += c.powers.oath; }
  drawCards(run, 5);
  log(run, `Turn ${c.turn}. The tide knocks against the tower.`);
}

export function checkCombatEnd(run) {
  const c = run.combat;
  if (!c || c.over) return c?.over;
  if (run.hp <= 0) {
    run.hp = 0;
    c.over = true; c.won = false;
    return true;
  }
  if (livingEnemies(run).length === 0) {
    c.over = true; c.won = true;
    return true;
  }
  return false;
}
