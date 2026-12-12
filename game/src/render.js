// All screens as HTML strings; main.js owns state and event handling.
import { cardCost, cardDef, cardName, cardText, PLAN_COLOUR } from './cards.js';
import { intentLabel, intentIcon } from './enemies.js';
import { RELIC_BY_ID, POTION_BY_ID } from './relics.js';
import { NODE_INFO, reachableNodes, nodeById } from './state.js';
import { enemySvg, keeperSvg, cardArt } from './art.js';
import { isMuted } from './audio.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function cardHtml(inst, opts = {}) {
  const def = cardDef(inst);
  const colour = PLAN_COLOUR[def.plan];
  const classes = ['card', opts.size || '', opts.selected ? 'selected' : '',
    opts.unaffordable ? 'unaffordable' : ''].join(' ');
  const rot = opts.rot ? ` style="transform:rotate(${opts.rot}deg) translateY(${Math.abs(opts.rot) * 2.2}px)"` : '';
  return `<button class="${classes}" data-action="${opts.action || 'card'}" data-index="${opts.index ?? ''}"
    ${opts.disabled ? 'disabled' : ''} style="border-color:${colour}"${rot}
    title="${esc(cardName(inst))} — ${esc(cardText(inst))}">
    <span class="cost">${cardCost(inst)}</span>
    <div class="cname">${esc(cardName(inst))}</div>
    <div class="ctype">${def.type} · ${def.plan}</div>
    ${cardArt(inst, def)}
    <div class="ctext">${esc(cardText(inst))}</div>
    <div class="rarity">${def.rarity}</div>
  </button>`;
}

function topBar(run, ui) {
  if (run.screen === 'title') return '';
  const hpPct = Math.max(0, (100 * run.hp) / run.maxHp);
  const relics = run.relics.map((id) => {
    const r = RELIC_BY_ID[id];
    return `<span class="relic" title="${esc(r.name)} — ${esc(r.text)}">${r.icon}</span>`;
  }).join('');
  const inCombat = run.screen === 'combat';
  const potions = run.potions.map((id, i) => {
    const p = POTION_BY_ID[id];
    return `<button class="potion${ui.armedPotion === i ? ' armed' : ''}" data-action="potion" data-index="${i}"
      ${inCombat ? '' : 'disabled'} title="${esc(p.name)} — ${esc(p.text)}">${p.icon}</button>`;
  }).join('');
  const floor = run.currentNodeId ? nodeById(run, run.currentNodeId).floor : 0;
  return `<div id="topbar">
    <span class="brand">🗼 Ember Tide</span>
    <span class="stat">❤ <b>${run.hp}/${run.maxHp}</b> <span class="hpbar"><i style="width:${hpPct}%"></i></span></span>
    <span class="stat">🐚 <b>${run.gold}</b> shells</span>
    <span class="stat">Floor <b>${floor}/9</b></span>
    <span class="stat">Seed <b>${esc(run.seed)}</b></span>
    <span class="relic-row">${relics}</span>
    <span class="spacer"></span>
    <span class="potion-row">${potions}</span>
    <button class="top-btn" data-action="deck">🂡 Deck (${run.deck.length})</button>
    <button class="top-btn" data-action="mute">${isMuted() ? '🔇' : '🔊'}</button>
  </div>`;
}

function titleScreen(run, ui) {
  const plans = [
    ['Kindling', '🔥', 'Mark enemies with Kindling, then Ignite: cash every mark in for multiples of damage.'],
    ['Chain', '🔔', 'Play cheap cards first. Bell Toll and Final Bell grow with every card played this turn.'],
    ['Brine', '🌊', 'Salt-water damage over time that ignores Ward — while you hide behind your own.'],
    ['Ash', '🌋', 'Exhaust cards for power now, then feed on the ash pile you leave behind.'],
  ].map(([name, icon, text]) => `<div class="plan-chip" style="border-color:${PLAN_COLOUR[name]}">
      <b style="color:${PLAN_COLOUR[name]}">${icon} ${name}</b>${text}</div>`).join('');
  return `<div class="screen"><div class="center-col">
    <div style="display:flex;align-items:center;gap:26px">
      ${keeperSvg(true)}
      <div>
        <h1 class="title">Ember Tide</h1>
        <p class="subtitle">The lighthouse drowned a century ago. Its lamp still burns.<br>
        You are the new keeper. Climb nine flooded floors, keep the flame lit,<br>
        and face the keeper the tide kept.</p>
      </div>
    </div>
    <div class="plan-legend">${plans}</div>
    <div style="display:flex;gap:16px;align-items:center">
      <input class="seed-input" id="seed-input" value="${esc(ui.seedDraft)}" maxlength="18" aria-label="Run seed">
      <button class="big-btn" data-action="start-run">🗼 Climb the Tower</button>
      <button class="ghost-btn" data-action="random-seed">🎲 Random seed</button>
    </div>
    <p class="keys-hint">Mouse or keys 1–9 to play cards · E ends turn · D views deck · Enemy intents above their heads are always honest.</p>
  </div></div>`;
}

function mapScreen(run) {
  const reachable = new Set(reachableNodes(run).map((n) => n.id));
  const W = 1280, H = 746;
  const pos = (n) => ({ x: 320 + n.x * 640, y: H - 52 - (n.floor - 1) * ((H - 130) / 8) });
  let lines = '';
  for (const floor of run.map) for (const n of floor) {
    for (const nextId of n.next) {
      const m = nodeById(run, nextId);
      const a = pos(n), b = pos(m);
      const lit = n.visited && (m.visited || reachable.has(m.id));
      lines += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"
        stroke="${lit ? '#ffd94d' : 'rgba(160,200,220,.4)'}" stroke-width="${lit ? 3.5 : 2}" stroke-dasharray="7 6"/>`;
    }
  }
  const nodes = run.map.flat().map((n) => {
    const p = pos(n);
    const info = NODE_INFO[n.type];
    const cls = ['map-node', n.type === 'boss' ? 'boss' : '', n.visited ? 'visited' : '',
      run.currentNodeId === n.id ? 'current' : '', reachable.has(n.id) ? 'reachable' : ''].join(' ');
    return `<button class="${cls}" style="left:${p.x}px;top:${p.y}px" data-action="node" data-id="${n.id}"
      ${reachable.has(n.id) ? '' : 'disabled'} title="Floor ${n.floor}: ${info.label}">
      ${info.icon}<span class="node-label">${n.type === 'boss' ? info.label : `F${n.floor} ${info.label}`}</span></button>`;
  }).join('');
  const floorTags = run.map.map((floor) => {
    const p = pos(floor[0]);
    return `<span class="floor-tag" style="top:${p.y - 9}px">FLOOR ${floor[0].floor}</span>`;
  }).join('');
  const planCounts = {};
  for (const c of run.deck) planCounts[cardDef(c).plan] = (planCounts[cardDef(c).plan] || 0) + 1;
  const deckSummary = Object.entries(planCounts)
    .map(([plan, n]) => `<div><span style="color:${PLAN_COLOUR[plan]}">●</span> ${plan}: ${n}</div>`).join('');
  const relicList = run.relics.length
    ? run.relics.map((id) => `<div>${RELIC_BY_ID[id].icon} ${RELIC_BY_ID[id].name}</div>`).join('')
    : '<div>No relics yet — elites and treasure hold them.</div>';
  return `<div class="screen"><div id="map-wrap">
    <div id="map-tower"></div>
    <svg id="map-svg" viewBox="0 0 ${W} ${H}">${lines}</svg>
    ${floorTags}${nodes}
    <div id="map-side" class="panel">
      <h2>The Drowned Tower</h2>
      <p>${run.currentNodeId
        ? 'The water is rising behind you. Choose the next room above — glowing doors are within reach.'
        : 'Nine floors of flooded stairs. Pick a first room at the tower door, and mind what each door promises.'}</p>
      <div class="legend">
        ⚔ Fight &nbsp; 💀 Elite (relic!)<br>
        🛏 Rest / upgrade &nbsp; 🛒 Shop<br>
        ❔ Event &nbsp; 🎁 Treasure<br>
        👑 Floor 9: The Drowned Keeper
      </div>
    </div>
    <div id="map-deck" class="panel">
      <h3>Your Deck (${run.deck.length})</h3>${deckSummary}
      <h3 style="margin-top:12px">Relics</h3>${relicList}
    </div>
  </div></div>`;
}

function statusPills(e) {
  const pills = [];
  if (e.ward > 0) pills.push(`<span class="status ward">🛡 Ward ${e.ward}</span>`);
  if (e.kindling > 0) pills.push(`<span class="status kindling">🔥 Kindling ${e.kindling}</span>`);
  if (e.brine > 0) pills.push(`<span class="status brine">🧂 Brine ${e.brine}</span>`);
  if (e.sodden > 0) pills.push(`<span class="status sodden">💧 Sodden ${e.sodden}</span>`);
  if (e.dimmed > 0) pills.push(`<span class="status dimmed">🌫 Dimmed ${e.dimmed}</span>`);
  if (e.heat > 0) pills.push(`<span class="status heat">♨ Heat +${e.heat}</span>`);
  return pills.join('');
}

function combatScreen(run, ui) {
  const c = run.combat;
  const targeting = ui.targeting === 'card' || ui.targeting === 'potion';
  const enemies = c.enemies.map((e) => {
    const dead = e.hp <= 0;
    const intentCls = e.intent.kind === 'attack' ? '' : ['ward', 'heat', 'heal'].includes(e.intent.kind) ? 'buff' : 'debuff';
    const phase = e.defId === 'keeper' ? ` · Phase ${e.phase}` : '';
    return `<div class="enemy${dead ? ' dead' : ''}${targeting && !dead ? ' targetable' : ''}"
        data-action="enemy" data-id="${e.uid}" id="enemy-${e.uid}">
      ${dead ? '<div class="intent buff">Extinguished</div>'
        : `<div class="intent ${intentCls}" title="This enemy will do exactly this next">${intentIcon(e.intent)} ${intentLabel(e.intent)}</div>`}
      ${enemySvg(e.shape, e.hue)}
      <div class="enemy-name">${esc(e.name)}${phase}</div>
      <div class="enemy-blurb">${esc(e.blurb)}</div>
      <span class="hpbar big"><i style="width:${(100 * e.hp) / e.maxHp}%"></i></span>
      <div class="hp-num">❤ ${e.hp}/${e.maxHp}</div>
      <div class="status-row">${statusPills(e)}</div>
    </div>`;
  }).join('');
  const playerStatuses = statusPills({
    ward: c.ward, kindling: 0, brine: c.brine, sodden: c.sodden, dimmed: c.dimmed, heat: c.heat,
  });
  const powers = Object.keys(c.powers).length
    ? `<div class="status-row">${Object.entries(c.powers).map(([k, v]) =>
      `<span class="status kindling">✦ ${k}${v > 1 ? ` ${v}` : ''}</span>`).join('')}</div>` : '';
  const n = c.hand.length;
  const hand = c.hand.map((inst, i) => cardHtml(inst, {
    index: i, rot: n > 1 ? (i - (n - 1) / 2) * 3.4 : 0,
    selected: ui.selected === i, unaffordable: cardCost(inst) > c.energy,
  })).join('');
  const logLines = run.log.slice(-6).map((l) => `<div>${esc(l)}</div>`).join('');
  const banner = c.kind === 'boss' ? '👑 The Lamp Room — The Drowned Keeper'
    : c.kind === 'elite' ? '💀 Elite — a relic waits beyond' : `⚔ Floor ${nodeById(run, run.currentNodeId)?.floor ?? ''} — Turn ${c.turn}`;
  return `<div class="screen"><div id="combat">
    <div id="combat-banner">${banner}</div>
    <div id="turn-log">${logLines}</div>
    <div id="player-side" >
      ${keeperSvg()}
      <div class="enemy-name">You, the Keeper</div>
      <span class="hpbar big"><i style="width:${(100 * run.hp) / run.maxHp}%"></i></span>
      <div class="hp-num">❤ ${run.hp}/${run.maxHp}</div>
      <div class="status-row">${playerStatuses}</div>${powers}
    </div>
    <div id="enemies">${enemies}</div>
    ${targeting ? `<div id="target-hint">Choose a target — or press Esc to cancel</div>` : ''}
    ${ui.exhaustPick ? `<div id="target-hint">Choose a card in hand to exhaust — or press Esc</div>` : ''}
    <div id="chain-counter" title="Cards played this turn; Chain cards grow with this count">🔔 Chain ×${c.cardsThisTurn}</div>
    <div id="energy-orb" title="Energy: spend it to play cards"><span class="num">${c.energy}</span><span class="lbl">Energy</span></div>
    <div class="pile" id="draw-pile"><b>${c.drawPile.length}</b>Draw pile</div>
    <div id="hand">${hand || '<p class="lede" style="align-self:center">No cards in hand — end the turn.</p>'}</div>
    <div class="pile" id="discard-pile"><b>${c.discard.length}</b>Discard</div>
    <div class="pile" id="ash-pile" title="Cards exhausted this fight"><b>${c.ash.length}</b>🌋 Ash</div>
    <button id="end-turn" data-action="end-turn">End Turn ⏭</button>
  </div></div>`;
}

function rewardScreen(run) {
  const r = run.reward;
  const cards = r.choices.map((inst, i) =>
    cardHtml(inst, { size: 'big', action: 'reward-card', index: i })).join('');
  const extras = [
    r.gold ? `🐚 +${r.gold} shells` : '',
    r.potion ? `${POTION_BY_ID[r.potion].icon} Potion: ${POTION_BY_ID[r.potion].name}` : '',
    r.relic ? `${RELIC_BY_ID[r.relic].icon} Relic: ${RELIC_BY_ID[r.relic].name} — ${RELIC_BY_ID[r.relic].text}` : '',
    '🕯 The lantern\'s warmth restores 3 HP',
  ].filter(Boolean).join(' &nbsp;·&nbsp; ');
  return `<div class="screen"><div class="center-col">
    <h2>${r.kind === 'elite' ? '💀 Elite Extinguished' : '⚔ Room Cleared'}</h2>
    <p class="lede">${extras}</p>
    <p class="lede">Choose a card for your deck — or skip and keep it lean:</p>
    <div class="card-row">${cards}</div>
    <button class="ghost-btn" data-action="reward-skip">Skip — take no card</button>
  </div></div>`;
}

function shopScreen(run, ui) {
  const s = run.shop;
  if (ui.shopMode === 'remove') {
    const cards = run.deck.map((inst, i) =>
      cardHtml(inst, { size: 'mini', action: 'shop-remove-card', index: i })).join('');
    return `<div class="screen"><div class="center-col">
      <h2>🛒 Thin the Deck</h2>
      <p class="lede">The merchant feeds one card to her stove for 🐚 ${s.removalPrice}. Choose it:</p>
      <div class="deck-grid">${cards}</div>
      <button class="ghost-btn" data-action="shop-back">Back</button>
    </div></div>`;
  }
  const cards = s.cards.map((item, i) => `<div>
      ${cardHtml(item.inst, { size: 'big', action: 'shop-card', index: i, disabled: item.sold || run.gold < item.price })}
      <div class="price-tag">${item.sold ? 'Sold' : `🐚 ${item.price}`}</div></div>`).join('');
  const relicBtn = s.relic ? `<button class="choice" data-action="shop-relic"
      ${s.relic.sold || run.gold < s.relic.price ? 'disabled' : ''}>
      <b>${RELIC_BY_ID[s.relic.id].icon} ${RELIC_BY_ID[s.relic.id].name}</b>
      ${RELIC_BY_ID[s.relic.id].text}<div class="detail">${s.relic.sold ? 'Sold' : `🐚 ${s.relic.price}`}</div></button>` : '';
  return `<div class="screen"><div class="center-col">
    <h2>🛒 The Merchant's Raft</h2>
    <p class="lede">"Shells for cards, keeper. The tide accepts no other currency." You carry 🐚 ${run.gold}.</p>
    <div class="card-row">${cards}</div>
    <div class="choice-row">
      ${relicBtn}
      <button class="choice" data-action="shop-potion" ${s.potion.sold || run.gold < s.potion.price ? 'disabled' : ''}>
        <b>${POTION_BY_ID[s.potion.id].icon} ${POTION_BY_ID[s.potion.id].name}</b>
        ${POTION_BY_ID[s.potion.id].text}<div class="detail">${s.potion.sold ? 'Sold' : `🐚 ${s.potion.price}`}</div></button>
      <button class="choice" data-action="shop-remove" ${s.removalUsed || run.gold < s.removalPrice ? 'disabled' : ''}>
        <b>🔥 Card Removal</b>Feed one card from your deck to the stove. A lean deck draws its best cards.
        <div class="detail">${s.removalUsed ? 'Used this visit' : `🐚 ${s.removalPrice}`}</div></button>
    </div>
    <button class="big-btn" data-action="leave">Leave the Raft ⬆</button>
  </div></div>`;
}

function restScreen(run, ui) {
  if (ui.restMode === 'upgrade') {
    const cards = run.deck.map((inst, i) =>
      cardHtml(inst, { size: 'mini', action: 'rest-upgrade-card', index: i, disabled: inst.up })).join('');
    return `<div class="screen"><div class="center-col">
      <h2>🛏 Trim the Wick</h2>
      <p class="lede">Choose a card to upgrade for the rest of the run:</p>
      <div class="deck-grid">${cards}</div>
      <button class="ghost-btn" data-action="rest-back">Back</button>
    </div></div>`;
  }
  const healAmt = Math.round(run.maxHp * 0.3);
  return `<div class="screen"><div class="center-col">
    <h2>🛏 The Keeper's Quarters</h2>
    <p class="lede">A dry bunk, a kettle, and a moment where the tide cannot reach you.
      The lamp burns steady overhead. (HP ${run.hp}/${run.maxHp})</p>
    <div class="choice-row">
      <button class="choice" data-action="rest-heal"><b>😴 Sleep</b>
        Heal ${healAmt} HP (30% of max).<div class="detail">Wake ready for the floors above.</div></button>
      <button class="choice" data-action="rest-upgrade"><b>✂ Trim the Wick</b>
        Upgrade a card in your deck, permanently.<div class="detail">A brighter flame, a sharper edge.</div></button>
    </div>
  </div></div>`;
}

function eventScreen(run, ui) {
  const ev = run.event;
  if (ui.eventOutcome) {
    return `<div class="screen"><div class="center-col">
      <h2>${ev.icon} ${esc(ev.title)}</h2>
      <p class="lede">${esc(ui.eventOutcome)}</p>
      <button class="big-btn" data-action="leave">Climb On ⬆</button>
    </div></div>`;
  }
  const choices = ev.choices.map((ch, i) => `<button class="choice" data-action="event-choice" data-index="${i}">
    <b>${esc(ch.label)}</b><div class="detail">${esc(ch.detail)}</div></button>`).join('');
  return `<div class="screen"><div class="center-col">
    <h2>${ev.icon} ${esc(ev.title)}</h2>
    <p class="lede">${esc(ev.body)}</p>
    <div class="choice-row">${choices}</div>
  </div></div>`;
}

function treasureScreen(run) {
  const t = run.treasure;
  return `<div class="screen"><div class="center-col">
    <h2>🎁 A Waterlogged Chest</h2>
    <p class="lede">Inside: 🐚 ${t.gold} shells${t.relic
      ? ` and ${RELIC_BY_ID[t.relic].icon} <b>${RELIC_BY_ID[t.relic].name}</b> — ${RELIC_BY_ID[t.relic].text}`
      : ''}.</p>
    <div style="font-size:110px">🎁</div>
    <button class="big-btn" data-action="leave">Take It and Climb ⬆</button>
  </div></div>`;
}

function endScreen(run) {
  const won = run.screen === 'victory';
  const s = run.stats;
  const deckList = run.deck.map((inst) => cardHtml(inst, { size: 'mini', action: 'noop' })).join('');
  return `<div class="screen"><div class="center-col" style="justify-content:flex-start;padding-top:30px">
    <h2>${won ? '🗼 The Lamp Burns Bright' : '🌊 The Tide Takes Another Keeper'}</h2>
    <p class="lede">${won
      ? 'The Drowned Keeper bows, sets down his lantern, and walks into the sea a free man. Dawn breaks over a lit tower — your tower, keeper.'
      : `Your lantern gutters out on floor ${run.floorReached}. Somewhere above, the lamp still burns, waiting for the next keeper.`}</p>
    <div style="display:flex;gap:54px;align-items:flex-start">
      <div class="stats-grid">
        <span>Seed</span><b>${esc(run.seed)}</b>
        <span>Floor reached</span><b>${run.floorReached}/9</b>
        <span>Fights won</span><b>${s.fights}</b>
        <span>Elites extinguished</span><b>${s.elites}</b>
        <span>Cards played</span><b>${s.cardsPlayed}</b>
        <span>Damage dealt</span><b>${s.damageDealt}</b>
        <span>Relics held</span><b>${run.relics.length}</b>
        <span>Deck size</span><b>${run.deck.length}</b>
      </div>
      ${keeperSvg(true)}
    </div>
    <div class="deck-grid" style="max-height:190px">${deckList}</div>
    <div style="display:flex;gap:16px">
      <button class="big-btn" data-action="restart">🗼 Climb Again</button>
      <button class="ghost-btn" data-action="title">Title Screen</button>
    </div>
  </div></div>`;
}

function deckOverlay(run) {
  const sorted = [...run.deck].sort((a, b) =>
    cardDef(a).plan.localeCompare(cardDef(b).plan) || cardDef(a).cost - cardDef(b).cost);
  const cards = sorted.map((inst) => cardHtml(inst, { size: 'mini', action: 'noop' })).join('');
  return `<div id="overlay">
    <h2>🂡 Your Deck (${run.deck.length} cards)</h2>
    <div class="deck-grid">${cards}</div>
    <button class="big-btn" data-action="deck">Close Deck</button>
  </div>`;
}

export function render(run, ui) {
  const screens = {
    title: titleScreen, map: mapScreen, combat: combatScreen, reward: rewardScreen,
    shop: shopScreen, rest: restScreen, event: eventScreen, treasure: treasureScreen,
    victory: endScreen, defeat: endScreen,
  };
  return `${topBar(run, ui)}
    ${(screens[run.screen] || titleScreen)(run, ui)}
    ${ui.showDeck && run.screen !== 'title' ? deckOverlay(run) : ''}
    ${ui.toast ? `<div id="toast">${esc(ui.toast)}</div>` : ''}
    <div id="floaters"></div>`;
}
