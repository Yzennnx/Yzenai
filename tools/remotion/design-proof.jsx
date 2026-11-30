import React,{useLayoutEffect,useRef} from 'react';
import {AbsoluteFill,Composition,cancelRender,continueRender,delayRender,registerRoot,useCurrentFrame,useVideoConfig} from 'remotion';
import {THREE} from './scene-runtime.js';
import {box,sign,buildBasin} from '../../assets/sets/intake-basin.js';
import {gallerySet} from '../../assets/sets/waterworks-gallery.js';
import {runnerWalk} from '../../assets/stickman/runner-action.mjs';
import {buildRunner3D,poseRunner3D,poseRunnerBlocking} from '../../assets/stickman/runner-3d.js';
import {makeLeviathan3D,poseLeviathan3D} from '../../assets/stickman/leviathan-3d.js';

const unit=.008;
const mix=(a,b,p)=>a+(b-a)*p;
const ease=(t,a,b)=>{
  const p=Math.max(0,Math.min(1,(t-a)/(b-a)));
  return p*p*(3-2*p);
};
const walkPassLength = 3.70;
function drawRunner(view, time) {
  const {renderer, scene, camera, set} = view;
  const close = time >= walkPassLength*2;
  const rear = time >= walkPassLength;
  const beatTime = close ? 3.03+time-walkPassLength*2 : .86+(rear ? time-walkPassLength : time);
  const t = close ? Math.min(4.52,beatTime) : beatTime;
  const reactionTime = beatTime<.86 ? beatTime : Math.max(.86,beatTime-.96);
  const shove = ease(t,.25,.77);
  view.runner3D ??= buildRunner3D(set.bridge);
  set.shadow.visible = set.drops.visible = false;
  for (const part of set.nearRail) part.visible = false;
  for (const part of set.studyRail) part.visible = true;
  set.cart.position.set(.81 + .15*shove,0,.22 - .53*shove);
  set.bridge.rotation.z = .047 * ease(t,4.11,4.48);
  set.water.uniforms.time.value = t;
  set.water.uniforms.surge.value = .1;
  poseRunner3D(view.runner3D,runnerWalk(t,unit),t,set.cart,reactionTime);
  if (close) {
    const face = view.runner3D.head.getWorldPosition(new THREE.Vector3());
    camera.position.copy(face).add(new THREE.Vector3(2.14,.08,1.22));
    camera.lookAt(face.clone().add(new THREE.Vector3(.03,-.19,0)));
    camera.fov = mix(36,26,ease(reactionTime,3.40,3.62));
  } else {
    camera.position.set(rear ? -4.18 : -.78,rear ? 3.22 : 2.81,rear ? 6.05 : 6.81);
    camera.lookAt(-.75,2.03,.09);
    camera.fov = rear ? 56 : 51;
  }
  camera.updateProjectionMatrix();
  renderer.render(scene,camera);
}

function drawLeviathan(view,t) {
  const {renderer,camera,set} = view;
  if (!view.leviathan) {
    view.leviathan=makeLeviathan3D(set.scene);
    const key=new THREE.DirectionalLight('#c9d9d9',1.34);
    key.position.set(-3.9,3.6,1.3);
    set.scene.add(key);
  }
  const {scene,gate,face,back,runner,water,lamp}=set;
  const overhead=t>=5.38;
  const turn=ease(t,5.67,8.53);
  const breach=ease(t,3.93,5.37);
  const impact=ease(t,2.20,2.53)*(1-.75*ease(t,3.22,4.19));
  gate.position.y=3.58-1.07*ease(t,.62,2.23)+.48*breach;
  const x=-.80-1.67*turn;
  const z=-3.14+1.14*ease(t,.62,2.23)+1.62*breach+1.15*turn;
  const y=.45+.055*breach-.025*impact;
  const waterY=.078+.037*breach;
  face.visible=back.visible=false;
  runner.root.visible=!overhead&&t>=4.30;
  poseRunnerBlocking(runner,{x:1.26,y:.0,z:.32,yaw:Math.PI,expression:'alarm',lookDown:.21});
  lamp.material.color.set(t>=5.46?'#adf5a9':'#f45449');
  water.surface.position.y=waterY;
  water.uniforms.time.value=t;
  water.uniforms.shoulder.value=x;
  water.uniforms.surge.value=.22+.50*impact+.37*turn;
  poseLeviathan3D(view.leviathan,{x,y,z,turn,time:t,waterY,push:impact+.46*breach});
  if (overhead) {
    camera.position.set(-.86-.54*turn,7.28,2.84);
    camera.lookAt(-1.00-.55*turn,.52,-.17);
    camera.fov=59;
  } else if (t>=4.30) {
    camera.position.set(2.58,1.96,3.89);
    camera.lookAt(-.91,.86,-1.11);
    camera.fov=55;
  } else {
    camera.position.set(-.84,1.27,mix(3.12,2.51,ease(t,.37,4.30)));
    camera.lookAt(-.79,.87,-1.91);
    camera.fov=58;
  }
  camera.updateProjectionMatrix();
  renderer.render(scene,camera);
}


function createView(canvas,threat) {
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true});
  renderer.setSize(1080,1920,false);
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.12;
  const camera=new THREE.PerspectiveCamera(47,1080/1920,.075,80);
  if (threat) {
    const set=gallerySet({box,sign});
    set.runner=buildRunner3D(set.scene);
    return {renderer,camera,set};
  }
  const scene=new THREE.Scene();
  return {renderer,camera,scene,set:buildBasin(scene)};
}

function DesignProof({threat=false}) {
  const frame=useCurrentFrame();
  const {fps}=useVideoConfig();
  const seconds=frame/fps;
  const canvas=useRef(null);
  const view=useRef(null);
  useLayoutEffect(()=>{
    view.current=createView(canvas.current,threat);
    return ()=>view.current.renderer.dispose();
  },[threat]);
  useLayoutEffect(()=>{
    const handle=delayRender('Design proof frame');
    try {
      const draw=threat?drawLeviathan:drawRunner;
      draw(view.current,seconds);
      continueRender(handle);
    } catch(error) {
      cancelRender(error);
    }
  },[seconds,threat]);
  const label=threat?(seconds>=5.38?'High-angle turn':seconds>=4.30?'Shoulder pass':'Gate contact')
    :(seconds>=walkPassLength*2?'Reaction close-up':seconds>=walkPassLength?'Rear three-quarter':'Side');
  return <AbsoluteFill style={{background:'#14242a'}}>
    <canvas ref={canvas} style={{width:'100%',height:'100%',display:'block'}}/>
    <div style={{position:'absolute',top:82,left:54,padding:'14px 24px',background:'#111d25',
      color:'#e5eadb',font:'600 34px Segoe UI, sans-serif',borderLeft:'5px solid #d9ad68'}}>
      {label}
    </div>
  </AbsoluteFill>;
}

registerRoot(()=> <>
  <Composition id="RunnerDesignProof" component={DesignProof} width={1080} height={1920}
    fps={30} durationInFrames={312} defaultProps={{threat:false}}/>
  <Composition id="LeviathanDesignProof" component={DesignProof} width={1080} height={1920}
    fps={30} durationInFrames={288} defaultProps={{threat:true}}/>
</>);
