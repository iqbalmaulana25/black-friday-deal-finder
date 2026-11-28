// DealBeacon — hand-in program for black-friday-deal-finder-01 (Node 22, stdlib only).
//
// The site is plain static files in app/ (index.html, CSS, ES modules, its own
// deal data) that a browser opens with no network request. This program copies
// app/ and screenshots/ from beside this file into the output directory and
// writes dossier.json there with the vendored make.fun library, exactly as the
// kit's starter does. vendor/makefun-frontend.ts is the kit's copy, unchanged:
// the scorer rebuilds the dossier with its own copy and compares byte for byte.
//
// Run locally:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// In the grader: /output is the target and MAKEFUN_OUTPUT_DIR is unset.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Refuse to hand in an empty site: the grader would score it invalid anyway,
// and a loud failure here is cheaper than a silent one there.
if (!existsSync(join(here, 'app', 'index.html'))) {
  throw new Error('app/index.html is missing; nothing to hand in');
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Caps mirror the gate so a bad entry fails loudly here instead of on the server:
// at most 4 screenshots of 256 KiB each, app/ at most 993 files and 16 MiB, and
// the dossier text at most 160 KiB.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
