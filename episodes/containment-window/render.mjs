import {spawnSync} from 'node:child_process';
import {mkdirSync, unlinkSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {resolveBrowser, resolveFfmpeg} from '../../tools/render-env.mjs';

const episode=import.meta.dirname;
const remotion=resolve(episode,'../../tools/remotion');
const mode=process.argv[2];
if(mode&&!['--comparison','--blocking','--black-shuck','--black-shuck-roulette','--mothman','--mothman-solo'].includes(mode)){
  console.error('Usage: node episodes/containment-window/render.mjs [--comparison|--blocking|--black-shuck|--black-shuck-roulette|--mothman|--mothman-solo]');
  process.exit(1);
}

const mothmanSolo=mode==='--mothman-solo';
const mothman=mode==='--mothman'||mothmanSolo;
const shuck=mode==='--black-shuck';
const shuckRoulette=mode==='--black-shuck-roulette';
const name=mothmanSolo?'mothman-solo-wing-reveal':mothman?'mothman-wing-reveal':shuckRoulette?'black-shuck-roulette':shuck?'black-shuck-containment':mode==='--comparison'?'teke-teke-two-pass':mode==='--blocking'?'teke-teke-blocking':'teke-teke-haunted-face';
const composition=mothmanSolo?'MothmanSoloWingReveal':mothman?'MothmanWingReveal':shuckRoulette?'BlackShuckRoulette':shuck?'BlackShuckContainment':mode==='--comparison'?'TekeTekeTwoPass':mode==='--blocking'?'TekeTekeBlocking':'TekeTekeHauntedFace';
const work=join(episode,'work');
const exports=join(episode,'exports');
mkdirSync(work,{recursive:true});
mkdirSync(exports,{recursive:true});
const picture=join(work,`${name}-picture.mp4`);
const output=join(exports,`${name}-proof.mp4`);
const args=[
  join(remotion,'node_modules','@remotion','cli','remotion-cli.js'),
  'render', mothman?'containment/mothman-proof.jsx':shuck?'containment/black-shuck-proof.jsx':'containment/index.jsx', composition, picture,
  mothman?'--scale=1':'--scale=.5','--license-key=free-license','--concurrency=4','--gl=angle','--muted','--overwrite',
];
let browser;
try { browser=resolveBrowser(); } catch { /* Allow Remotion's managed browser. */ }
if(browser) args.push(`--browser-executable=${browser}`);

function run(bin,args){
  const result=spawnSync(bin,args,{cwd:remotion,stdio:'inherit'});
  if(result.error)throw result.error;
  if(result.status!==0)process.exit(result.status??1);
}

run(process.execPath,args);
if(mode==='--blocking'){
  console.log(picture);
} else if(mothman){
  const stem=mothmanSolo?'mothman-solo-wing-foley.wav':'mothman-wing-foley.wav';
  run(resolveFfmpeg(),['-v','error','-y','-i',picture,'-i',join(episode,'assets',stem),
    '-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart',output]);
  unlinkSync(picture);
  console.log(output);
} else {
  const python=process.env.PYTHON_BIN||(process.platform==='win32'?'python':'python3');
  const mix=shuck||shuckRoulette?'mix-black-shuck.py':'mix-teke-teke.py';
  const mixArgs=[join(episode,mix),picture,output,resolveFfmpeg()];
  if(shuckRoulette)mixArgs.push('--roulette');
  run(python,mixArgs);
  unlinkSync(picture);
  console.log(output);
}
