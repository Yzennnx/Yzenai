#!/usr/bin/env node
/**
 * Universal Stickman Horror Studio episode renderer.
 *
 * Usage:
 *   node tools/render-episode.mjs <slug> [--preview] [--composition=<id>] [--entry=<path>] [--gl=angle]
 *
 * Looks for an episode entry file in order:
 *   1. --entry=<path>
 *   2. episodes/<slug>/episode.jsx
 *   3. episodes/<slug>/index.jsx
 *   4. tools/remotion/timeline.jsx (when episodes/<slug>/remotion-edit.json exists)
 *
 * Outputs:
 *   episodes/<slug>/exports/<slug>-final.mp4   (default)
 *   episodes/<slug>/exports/<slug>-preview.mp4 (with --preview)
 */

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { resolveBrowser } from './render-env.mjs';

const args = process.argv.slice(2);
const slug = args.find((a) => !a.startsWith('--'));
const isPreview = args.includes('--preview');
const compFlag = args.find((a) => a.startsWith('--composition='));
const entryFlag = args.find((a) => a.startsWith('--entry='));
const glFlag = args.find((a) => a.startsWith('--gl='));

if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*$/.test(slug)) {
  console.error('Usage: node tools/render-episode.mjs <slug> [--preview] [--composition=<id>] [--entry=<path>] [--gl=angle]');
  process.exit(1);
}

const rootDir = resolve(import.meta.dirname, '..');
const remotionDir = join(rootDir, 'tools', 'remotion');
const remotionCli = join(remotionDir, 'node_modules', '@remotion', 'cli', 'remotion-cli.js');
if (!existsSync(remotionCli)) {
  console.error('Missing Remotion CLI. Install dependencies with: npm ci --prefix tools/remotion');
  process.exit(1);
}

const episodeDir = join(rootDir, 'episodes', slug);
const assetsDir = join(episodeDir, 'assets');
const exportsDir = join(episodeDir, 'exports');
mkdirSync(exportsDir, { recursive: true });

const exportSlug = slug.split('/').at(-1);
const outputPath = join(exportsDir, `${exportSlug}-${isPreview ? 'preview' : 'final'}.mp4`);

let entryPath = entryFlag ? resolve(rootDir, entryFlag.slice('--entry='.length)) : null;
if (!entryPath) {
  const candidates = [
    join(episodeDir, 'episode.jsx'),
    join(episodeDir, 'index.jsx'),
    join(remotionDir, 'timeline.jsx'),
  ];
  entryPath = candidates.find((p) => existsSync(p));
}
if (!entryPath || !existsSync(entryPath)) {
  console.error(`No Remotion entry found for episode "${slug}". Create episodes/${slug}/episode.jsx or pass --entry=<path>.`);
  process.exit(1);
}

const scriptPath = join(episodeDir, 'script.json');
const editManifestPath = join(episodeDir, 'remotion-edit.json');
const propsPath = existsSync(scriptPath) ? scriptPath : (existsSync(editManifestPath) ? editManifestPath : null);

let compositionId = compFlag ? compFlag.slice('--composition='.length) : null;
if (!compositionId) {
  if (existsSync(scriptPath)) {
    try {
      const script = JSON.parse(readFileSync(scriptPath, 'utf8'));
      compositionId = isPreview
        ? (script.previewComposition || script.composition || 'Episode')
        : (script.composition || 'Episode');
    } catch {
      compositionId = 'Episode';
    }
  } else {
    compositionId = 'Episode';
  }
}

const cliArgs = [
  remotionCli,
  'render',
  entryPath,
  compositionId,
  outputPath,
  '--license-key=free-license',
  '--concurrency=3',
  '--codec=h264',
  '--audio-codec=aac',
  '--pixel-format=yuv420p',
  '--crf=18',
  '--ask-ai=false',
];
if (glFlag) cliArgs.push(glFlag);

if (existsSync(assetsDir)) {
  cliArgs.push(`--public-dir=${assetsDir}`);
}
if (propsPath) {
  cliArgs.push(`--props=${propsPath}`);
}
if (isPreview) {
  // Default 18-second opening preview at 30fps (frames 0..539) unless script.json overrides previewFrames
  let previewFrames = 540;
  if (existsSync(scriptPath)) {
    try {
      const script = JSON.parse(readFileSync(scriptPath, 'utf8'));
      if (Number.isFinite(script.previewFrames) && script.previewFrames > 0) {
        previewFrames = Math.floor(script.previewFrames);
      } else if (Number.isFinite(script.previewSeconds) && script.previewSeconds > 0) {
        previewFrames = Math.floor(script.previewSeconds * (script.fps || 30));
      }
    } catch {
      // keep default
    }
  }
  cliArgs.push(`--frames=0-${previewFrames - 1}`);
}

try {
  const browser = resolveBrowser();
  if (browser) cliArgs.push(`--browser-executable=${browser}`);
} catch {
  // Let Remotion fall back to its managed browser
}

console.log(`Rendering ${slug} (${isPreview ? 'preview' : 'final'}) -> ${outputPath}`);
const result = spawnSync(process.execPath, cliArgs, { cwd: remotionDir, stdio: 'inherit' });
if (result.error) throw result.error;
process.exit(result.status ?? 1);
