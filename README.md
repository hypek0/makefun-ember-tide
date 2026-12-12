# Ember Tide — climb the drowned lighthouse

[![Competition](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=bounty)
[![Rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/hypek0/makefun-ember-tide/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=bounty)
[![Reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/hypek0/makefun-ember-tide/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=bounty)

The lighthouse went under a hundred years ago, but nobody told the lamp.
It still burns at the top of nine flooded floors, and something up there
is still tending it. You are the relief keeper. You arrive with 84 HP,
60 shells, a Ward Tonic, and a ten-card deck — five Wick Strikes, four
Oilskin Guards, one Kindle Spark — and everything you become on the way
up is a card you chose, a relic you risked an elite for, or a card you
paid to forget.

This is a single-run roguelike deckbuilder that runs entirely in the
browser: no build step, no downloads, no network calls. Open
`game/index.html`, or run `node serve.ts` and follow the address it
prints.

## The tower

Each run generates a fresh map of nine branching floors, and you pick
your route room by room, always able to see the road ahead:

| Floor | What waits there |
| --- | --- |
| 1 | A fight, whichever door you take |
| 2–7 | A shuffled mix: fights, elites, rest landings, a shop, strange events, treasure |
| 8 | A last chance to rest before the top |
| 9 | The lamp room, and the Drowned Keeper |

Ten kinds of tenant haunt the stairs — Sodden Gulls, Lantern Crabs,
Stairwell Eels, a Weeping Figurehead, an Oilskin Octopus with designs
on your lamp oil — plus three elites (the Harbour Warden, the Drowned
Choir, the Staircase Leviathan) for players who want a relic badly
enough to bleed for it. The Keeper himself fights at 120 HP, and at
half health he stops guarding the lamp and starts trying to drown it,
switching to a heavier second-phase move set.

## A turn, honestly telegraphed

Combat is built around one promise: **the intent shown above an enemy's
head is exactly what it will do.** Attack 7×2 means two hits of seven.
Ward, Heat, Dim, Sodden, Brine — whatever is displayed is what executes,
so every turn is a small puzzle rather than a gamble.

You draw five cards and spend three Energy. Ward soaks damage before
your HP does. When the draw pile runs dry, the discard shuffles back
in; cards you exhaust go to the ash pile and stay there for the fight.

## Four ways to build a deck

There are 44 cards, and most of them belong to one of four plans that
reward committing — or cleverly mixing:

- **Kindling** is a fuse. Pitch Smear, Tar Lantern and friends stack
  marks on enemies; Ignite, Backdraft and Ember Cascade cash every mark
  in at once for multiples of damage. Furnace Heart makes each mark
  land heavier.
- **Chain** is tempo. Cheap cards like Rope Snap and Spark Steps go
  first, because Bell Toll, Chime Chain, Encore Lamp and the rare
  Final Bell all grow with every card already played this turn.
- **Brine** is patience. Salt Dart and Undertow leave damage ticking
  down each turn straight through enemy Ward, while Brine Wall and
  Barnacle Coat keep you safe behind your own.
- **Ash** is sacrifice. Ash Offering, Burn the Charts and Last Oil
  exhaust cards for power right now; Cinder Sift, Ashen Aegis and
  Pyre Heart then pay you back for everything sitting in the ash pile.

A handful of staples (Heavy Anchor, Iron Rail, Keeper's Oath) round
out any plan. Every card can be upgraded once, permanently, for the
rest of the run.

## Between fights

Winning a fight pays shells, sometimes drops a potion, restores a
little HP by lantern-light, and offers a choice of three cards — take
one, or skip and keep the deck lean. (The Storm Lens relic widens the
offer to four.) Elites and treasure chests add relics: twelve in all,
from the Brass Stair Key's opening Ward to the Merchant's Mark
discount. Six potions ride on your belt, two slots deep, for the turns
where the plan falls apart.

Shops stock four cards, a relic and a potion, and will remove a card
from your deck for a fee that climbs each time you use it. Rest
landings force the classic choice: sleep off 30% of your max HP, or
trim the wick and upgrade a card instead. Six events — a shrine of wet
candles, a gull's hoard, a mirror holding a card you don't own — trade
HP, shells, cards and relics against each other, never for free.

Every run is seeded by a word shown in the top bar (the default is
`EMBER-101`). Type the same seed, get the same tower, the same offers,
the same draws — useful for rematches and for arguing about whether a
death was really your fault.

## Controls

| Input | Action |
| --- | --- |
| Click a card, then a target | Play it |
| `1`–`9` | Play the card in that hand slot |
| `E` | End turn |
| `D` | Toggle the deck view |
| `Esc` | Cancel targeting / close overlays |
| `Enter` | Start the run from the title screen |

## Under the hood

Plain JavaScript modules, one job each, with the rules kept free of
the DOM so they can be simulated headlessly:

| File | Job |
| --- | --- |
| `game/src/cards.js` | All 44 cards, the four plans, upgrades |
| `game/src/enemies.js` | Tenants, elites, boss phases, intent labels |
| `game/src/combat.js` | Pure combat rules — no rendering, no DOM |
| `game/src/state.js` | Run state and the nine-floor branching map |
| `game/src/flow.js` | Rewards, shop stock, events, treasure |
| `game/src/relics.js` | The 12 relics, 6 potions, 6 events |
| `game/src/render.js` | Every screen, drawn as HTML |
| `game/src/art.js` | Original SVG silhouettes for the tenants |
| `game/src/audio.js` | Sound effects synthesised in code; no audio files |
| `game/src/rng.js` | The seeded random generator behind every run |
| `game/src/main.js` | Controller: input, screen flow, screenshot staging |

Balance is checked, not vibes: `node sim-test.mjs 500` sends a greedy
bot up the tower five hundred times and verifies that runs terminate,
that every telegraphed intent matches what the enemy actually did, and
that wins and deaths land in a sane band across the floors.

MIT licensed. Entered in the make.fun roguelike deckbuilder
competition linked above.
