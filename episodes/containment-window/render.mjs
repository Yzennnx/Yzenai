import {spawnSync} from 'node:child_process';
import {mkdirSync, unlinkSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {resolveBrowser, resolveFfmpeg} from '../../tools/render-env.mjs';

const episode=import.meta.dirname;
const remotion=resolve(episode,'../../tools/remotion');
const mode=process.argv[2];
if(mode&&!['--comparison','--blocking','--black-shuck','--black-shuck-roulette','--black-shuck-blender','--black-shuck-fang','--teke-blender','--teke-silent-lunge','--mimic','--mimic-roulette','--mothman','--mothman-solo'].includes(mode)){
  console.error('Usage: node episodes/containment-window/render.mjs [--comparison|--blocking|--black-shuck|--black-shuck-roulette|--black-shuck-blender|--black-shuck-fang|--teke-blender|--teke-silent-lunge|--mimic|--mimic-roulette|--mothman|--mothman-solo]');
  process.exit(1);
}

const mothmanSolo=mode==='--mothman-solo';
const mothman=mode==='--mothman'||mothmanSolo;
const mimic=mode==='--mimic';
const mimicRoulette=mode==='--mimic-roulette';
const shuckFang=mode==='--black-shuck-fang';
const shuckBlender=mode==='--black-shuck-blender'||shuckFang;
const shuck=mode==='--black-shuck'||shuckBlender;
const shuckRoulette=mode==='--black-shuck-roulette';
const silentLunge=mode==='--teke-silent-lunge';
const tekeBlender=mode==='--teke-blender'||silentLunge;
const name=mothmanSolo?'mothman-solo-wing-reveal':mothman?'mothman-wing-reveal':mimicRoulette?'mimic-roulette-tap-reversal':mimic?'mimic-tap-reversal':silentLunge?'teke-teke-silent-lunge':shuckFang?'black-shuck-blender-fang':shuckBlender?'black-shuck-blender-paw-shoulder':tekeBlender?'teke-teke-blender-breach':shuckRoulette?'black-shuck-roulette':shuck?'black-shuck-containment':mode==='--comparison'?'teke-teke-two-pass':mode==='--blocking'?'teke-teke-blocking':'teke-teke-haunted-face';
const composition=mothmanSolo?'MothmanSoloWingReveal':mothman?'MothmanWingReveal':mimicRoulette?'MimicRoulette':mimic?'MimicTapReversal':silentLunge?'TekeTekeSilentLunge':shuckFang?'BlackShuckBlenderFang':shuckBlender?'BlackShuckBlenderPawShoulder':tekeBlender?'TekeTekeBlenderBreach':shuckRoulette?'BlackShuckRoulette':shuck?'BlackShuckContainment':mode==='--comparison'?'TekeTekeTwoPass':mode==='--blocking'?'TekeTekeBlocking':'TekeTekeHauntedFace';
const work=join(episode,'work');
const exports=join(episode,'exports');
mkdirSync(work,{recursive:true});
mkdirSync(exports,{recursive:true});
const picture=join(work,`${name}-picture.mp4`);
const output=join(exports,`${name}-proof.mp4`);
const args=[
  join(remotion,'node_modules','@remotion','cli','remotion-cli.js'),
  'render', mothman?'containment/mothman-proof.jsx':mimic?'containment/mimic-proof.jsx':shuck?'containment/black-shuck-proof.jsx':'containment/index.jsx', composition, picture,
  mothman||mimic||mimicRoulette||tekeBlender||shuckBlender?'--scale=1':'--scale=.5','--license-key=free-license','--concurrency=4','--gl=angle','--muted','--overwrite',
];
if(mimicRoulette)args.push(`--props=${join(episode,'assets','mimic-roulette-captions.json')}`);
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
} else if(mothman||mimic||mimicRoulette||shuckBlender){
  run(resolveFfmpeg(),['-v','error','-y','-i',picture,'-i',join(episode,'assets',mothmanSolo?'mothman-solo-wing-foley.wav':mothman?'mothman-wing-foley.wav':mimicRoulette?'mimic-roulette-audio.wav':mimic?'mimic-tap-foley.wav':'black-shuck-paw-foley.wav'),
    '-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart',output]);
  unlinkSync(picture);
  console.log(output);
} else {
  const python=process.env.PYTHON_BIN||(process.platform==='win32'?'python':'python3');
  const mix=shuck||shuckRoulette?'mix-black-shuck.py':'mix-teke-teke.py';
  const mixArgs=[join(episode,mix),picture,output,resolveFfmpeg()];
  if(shuckRoulette)mixArgs.push('--roulette');
  if(tekeBlender)mixArgs.push('--recorded');
  run(python,mixArgs);
  unlinkSync(picture);
  console.log(output);
}
