// RealDeal Radar — hand-in program for black-friday-deal-finder-01
// (Node 22, standard library only).
//
// The site is the app/ folder beside this file: plain static files
// (ES modules, one stylesheet, deals held in app/data.js) that a browser
// opens at app/index.html with no network request — every deal was
// price-checked by hand and the site links out to each store instead of
// loading anything from it. This program copies app/ and screenshots/
// to the output folder and writes dossier.json there with the vendored
// make.fun library, exactly as the scorer expects. Leave
// vendor/makefun-frontend.ts untouched: the scorer rebuilds the dossier
// with its own copy and compares byte for byte.
//
// Locally:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
