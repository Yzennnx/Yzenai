import {spawnSync} from 'node:child_process';
import {mkdirSync} from 'node:fs';
import {join, resolve} from 'node:path';

const name = process.argv[2];
const composition = {runner:'RunnerDesignProof',leviathan:'LeviathanDesignProof'}[name];
if (!composition) {
  console.error('Usage: node tools/render-design-proof.mjs <runner|leviathan>');
  process.exit(1);
}

const root = resolve(import.meta.dirname,'..');
const remotion = join(root,'tools','remotion');
const starter = join(remotion,'design-proof.jsx');
const renders = join(root,'.cache','design-proofs');
mkdirSync(renders,{recursive:true});
const file = join(renders,`${name}-design-proof.mp4`);
const render = spawnSync(process.execPath,[
  join(remotion,'node_modules','@remotion','cli','remotion-cli.js'),
  'render',starter,composition,file,
  '--gl=angle','--scale=.5','--concurrency=4','--license-key=free-license',
  '--codec=h264','--pixel-format=yuv420p','--ask-ai=false',
],{cwd:remotion,stdio:'inherit'});
if (render.error) throw render.error;
if (render.status === 0) console.log(file);
process.exit(render.status??1);
