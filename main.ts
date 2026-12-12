// Ember Tide entrypoint: stage the game for judging.
//
// The grader runs this file and then reads whatever landed in the output
// folder, so the job here is small and mechanical: copy the playable game
// and its screenshots across, then ask the vendored library to describe
// that folder as a dossier.json the judges can inspect without playing.
//
// Inside the grader the output folder is /output. When running this by
// hand on a normal machine, point MAKEFUN_OUTPUT_DIR at some scratch
// directory and it stands in for /output.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

// Everything the entry ships sits beside this file, wherever it is run from.
const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The deckbuilder bounty's limits, handed to the dossier builder so an
// oversized entry fails loudly here instead of silently at the gate.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  mkdirSync(out, { recursive: true });

  // The game itself is required; screenshots are copied when present.
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  const shots = join(here, 'screenshots');
  if (existsSync(shots)) {
    cpSync(shots, join(out, 'screenshots'), { recursive: true });
  }

  // Describe exactly what was staged, byte for byte.
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`Ember Tide dossier written to ${join(out, 'dossier.json')}`);
} catch (err) {
  // Leave no half-written entry behind pretending to be complete.
  console.error(`Ember Tide: no dossier was written — ${err instanceof Error ? err.message : String(err)}`);
  process.exitCode = 1;
}
