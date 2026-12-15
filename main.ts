// Twin Lanterns — make.fun entry program (Node 22, standard library only).
//
// The game itself is the static site under game/ (index.html + style.css +
// ES modules, every scene drawn as inline SVG, every sound synthesised with
// WebAudio, zero network requests). This program hands the entry in: it
// sanity-checks the deliverables, copies game/ and screenshots/ beside this
// file into the output directory, and writes dossier.json with the vendored
// make.fun library so the judge can read the entry.
//
// Local check, outside the grader:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it locally with:
//   node serve.ts        # then open http://localhost:8080

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Pre-flight: fail loudly here, with the file named, rather than in the
// grader where the output is not shown back to the author.
const problems: string[] = [];
const indexHtml = join(here, 'game', 'index.html');
if (!existsSync(indexHtml)) problems.push('game/index.html is missing');
const shotsDir = join(here, 'screenshots');
const shots = existsSync(shotsDir)
  ? readdirSync(shotsDir).filter((n) => !n.startsWith('.')).sort()
  : [];
if (shots.length < 3 || shots.length > 4)
  problems.push(`screenshots/ holds ${shots.length} files, the entry needs 3 or 4`);
for (const name of shots) {
  const bytes = statSync(join(shotsDir, name)).size;
  if (bytes > 262144) problems.push(`screenshots/${name} is ${bytes} bytes, over the 256 KiB cap`);
  if (!/\.(png|jpe?g)$/i.test(name)) problems.push(`screenshots/${name} is not a PNG or JPEG`);
}
if (problems.length > 0) {
  console.error('Twin Lanterns entry is not ready:\n' + problems.map((p) => `  - ${p}`).join('\n'));
  process.exit(1);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });

// The scorer's caps for game entries (from the kit): the dossier text budget,
// at most 4 screenshots of 256 KiB, and generous ceilings on the game tree.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(
    `Twin Lanterns: game/ + ${shots.length} screenshots copied to ${out}, ` +
    `dossier.json written (${dossier.length} bytes).`,
  );
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`buildDossier refused this entry: ${err.message}`);
    process.exit(1);
  }
  throw err;
}
