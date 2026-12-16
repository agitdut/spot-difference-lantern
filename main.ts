// Twin Lanterns — entrypoint for the spot-the-difference bounty.
// The playable game lives in game/ as static files; this program stages
// game/ and screenshots/ into the output folder and asks the vendored
// make.fun library to summarise them into dossier.json for the judge.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const rootDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function stageFolder(name: string): void {
  const from = join(rootDir, name);
  const to = join(outputDir, name);
  mkdirSync(to, { recursive: true });
  if (existsSync(from)) cpSync(from, to, { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
stageFolder('game');
stageFolder('screenshots');

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log('Twin Lanterns: dossier.json written; three scenes, 27 differences, ready to play.');
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`Twin Lanterns: dossier refused — ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
