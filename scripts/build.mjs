#!/usr/bin/env node
/**
 * Builds one unpacked extension per browser from the shared core.
 *
 *   node scripts/build.mjs            -> dist/chromium and dist/firefox
 *   node scripts/build.mjs chromium   -> dist/chromium only
 *
 * Each target is:
 *   src/                                  (shared core, copied as-is)
 * + vendor/browser-polyfill.js            (from node_modules)
 * + platform/<target>/ files              (everything except manifest.json)
 * + manifest.json = platform/manifest.base.json
 *                   merged with platform/<target>/manifest.json
 *
 * No bundler and no dependencies beyond Node itself, so the output is the
 * same plain files a junior would load by hand.
 */
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const TARGETS = ['chromium', 'firefox'];

// Where each platform file lands inside the build.
const PLATFORM_FILE_DESTINATIONS = {
  'service-worker.js': 'background/service-worker.js'
};

const POLYFILL = join(root, 'node_modules', 'webextension-polyfill', 'dist', 'browser-polyfill.js');

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

// Shallow merge: a top-level key in the target manifest replaces the base key.
// Keeping it shallow makes each override easy to read and reason about.
function mergeManifest(base, override) {
  return { ...base, ...override };
}

function build(target) {
  const platformDir = join(root, 'platform', target);
  const outDir = join(root, 'dist', target);

  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });

  // 1. Shared core
  cpSync(join(root, 'src'), outDir, { recursive: true });

  // 2. Polyfill, so the shared code can call browser.* everywhere
  if (!existsSync(POLYFILL)) {
    throw new Error('webextension-polyfill is missing. Run `npm install` first.');
  }
  mkdirSync(join(outDir, 'vendor'), { recursive: true });
  cpSync(POLYFILL, join(outDir, 'vendor', 'browser-polyfill.js'));

  // 3. Platform-only files
  for (const file of readdirSync(platformDir)) {
    if (file === 'manifest.json') continue;
    const dest = PLATFORM_FILE_DESTINATIONS[file] ?? file;
    mkdirSync(dirname(join(outDir, dest)), { recursive: true });
    cpSync(join(platformDir, file), join(outDir, dest), { recursive: true });
  }

  // 4. Manifest
  const manifest = mergeManifest(
    readJson(join(root, 'platform', 'manifest.base.json')),
    readJson(join(platformDir, 'manifest.json'))
  );
  writeFileSync(join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');

  console.log(`Built ${target} -> dist/${target}`);
}

const requested = process.argv.slice(2);
const targets = requested.length ? requested : TARGETS;
for (const target of targets) {
  if (!TARGETS.includes(target)) {
    console.error(`Unknown target "${target}". Use one of: ${TARGETS.join(', ')}`);
    process.exit(1);
  }
  build(target);
}
