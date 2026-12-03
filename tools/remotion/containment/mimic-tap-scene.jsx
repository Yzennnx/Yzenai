import React,{useLayoutEffect,useRef} from 'react';
import {AbsoluteFill,cancelRender,continueRender,delayRender,useCurrentFrame} from 'remotion';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {grain,key} from '../../../assets/stickman/motion-math.js';
import {buildRunner3D,poseRunnerBlocking} from '../../../assets/stickman/runner-3d.js';
import {buildMimic,poseMimic,buildTapHand,placeTapHand,tapPoints,TAP_X,TAP_Y} from '../../../assets/stickman/characters/mimic/source/mimic-rig.js';
import {floorY,makeContainment,paneZ,updateContainment} from './containment-room-scene.js';
import {buildMimicMirror} from './containment-roster.js';

export const MIMIC_TAP_FRAMES=240;
export const mimicAssetUrl=new URL('../../../assets/stickman/characters/mimic/source/mimic-character.glb',import.meta.url).href;
const v=(x,y,z)=>new T.Vector3(x,y,z);

function createView(canvas,asset){
  const renderer=new T.WebGLRenderer({canvas,antialias:true});
  renderer.setSize(1080,1920,false);
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  const scene=new T.Scene();
  scene.background=new T.Color('#0b1018');
  scene.fog=new T.FogExp2('#172028',.029);
  scene.add(new T.HemisphereLight('#a7bbd6','#47363d',.89));
  const overhead=new T.SpotLight('#c1d8eb',8,5,.52,.72,1.6);
  overhead.position.set(-.54,2.49,.98);
  overhead.target.position.set(-.03,1.40,.55);
  const inspection=new T.SpotLight('#c7d9e6',3.9,5,.31,.70,1.7);
  inspection.position.set(.73,1.96,2.42);
  inspection.target.position.set(.06,1.46,.93);
  const rim=new T.PointLight('#969fc3',2.7,4,1.7);
  rim.position.set(-.53,1.83,.09);
  scene.add(overhead,overhead.target,inspection,inspection.target,rim);
  const room=makeContainment(scene,{lineup:false});
  buildMimicMirror(scene);
  const threat=buildMimic(scene,asset);
  const runner=buildRunner3D(scene);
  const hand=buildTapHand(asset,runner.root,.70,true);
  runner.hands[1].visible=false;
  const points=[];
  for(let i=0;i<32;i++){
    const x=TAP_X+.086*(grain(i+42)-.5),y=TAP_Y+.30*(grain(i+72)-.5);
    const end=x+.009+.024*grain(i+29);
    points.push(v(x,y,paneZ(x)+.007),v(end,y-.004-.017*grain(i+96),paneZ(end)+.007));
  }
  const wear=new T.LineSegments(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({
    color:'#b2ccd5',transparent:true,opacity:.45,depthWrite:false,
  }));
  wear.renderOrder=15;
  scene.add(wear);
  return {renderer,scene,room,threat,runner,hand,wear,camera:new T.PerspectiveCamera(36,9/16,.075,30)};
}

function stageCamera(camera,frame,angle){
  if(angle==='front'){
    camera.position.set(.06,1.49,3.47);
    camera.lookAt(.12,1.42,.96);
    camera.fov=40;
  }else if(angle==='three-quarter'||(frame>=60&&frame<180)){
    camera.position.set(-.99,1.40,3.25);
    camera.lookAt(.45,1.33,1.12);
    camera.fov=43;
  }else if(frame<60){
    const glide=key(frame,[[0,0],[59,1,true]]);
    camera.position.set(.77-.12*glide,1.53,5.12-.21*glide);
    camera.lookAt(.01,1.12,.57);
    camera.fov=34;
  }else{
    const glide=key(frame,[[180,0],[190,.08],[239,1,true]]);
    camera.position.set(.20+.15*glide,1.59+.19*glide,3.58-1.23*glide);
    camera.lookAt(.22-.30*glide,1.40+.35*glide,.86);
    camera.fov=41-11*glide;
  }
  camera.updateProjectionMatrix();
}

function draw(view,frame,angle){
  const {renderer,scene,camera,room,threat,runner,hand,wear}=view;
  stageCamera(camera,frame,angle);
  const {inside,outside}=tapPoints(frame,paneZ);
  poseMimic(threat,frame,inside);
  updateContainment(room,threat,Math.min(frame,89),true,frame,camera.position.x);
  room.alarm.intensity=2.5;
  const tapGlint=Math.max(...[72,79,96,103,143].map(hit=>Math.max(0,1-Math.abs(frame-hit)/4)));
  wear.material.opacity=.36+.21*tapGlint;
  const recoil=key(frame,[[142,0],[150,.29,true],[179,.31],[206,1,true],[239,1]]);
  const step=key(frame,[[181,0],[199,1,true]]);
  const follow=key(frame,[[200,0],[217,1,true]]);
  const x=.70+.17*recoil,z=1.86+.24*recoil;
  const wrist=placeTapHand(hand,outside,Math.PI+.47,key(frame,[[31,-.7],[55,.04,true],[158,.04],[203,-1.08,true]]));
  poseRunnerBlocking(runner,{
    x,y:floorY,z,yaw:Math.PI+.51,lean:.14-.22*recoil,headTurn:-.07,
    expression:frame>=143?'alarm':'wary',gaze:-.12,lookDown:.08,
    hands:[v(x+.18,floorY+.66+.10*recoil,z+.09),wrist],
    feet:[v(.78+.21*step,floorY+.062+.064*Math.sin(step*Math.PI),1.75+.27*step),
      v(.62+.18*follow,floorY+.062+.067*Math.sin(follow*Math.PI),1.98+.25*follow)],
  });
  renderer.render(scene,camera);
}

export function MimicTapReversal({reviewAngle}){
  const frame=useCurrentFrame();
  const canvas=useRef(null),view=useRef(null);
  const pose=useRef({frame,reviewAngle});
  useLayoutEffect(()=>{
    pose.current={frame,reviewAngle};
    if(!view.current)return;
    try{draw(view.current,frame,reviewAngle);}catch(error){cancelRender(error);}
  },[frame,reviewAngle]);
  useLayoutEffect(()=>{
    const wait=delayRender('Build The Mimic and containment room');
    let disposed=false,pending=true;
    const loader=new GLTFLoader();
    loader.loadAsync(mimicAssetUrl).then(({scene})=>{
      if(disposed)return;
      view.current=createView(canvas.current,scene);
      draw(view.current,pose.current.frame,pose.current.reviewAngle);
      pending=false;
      continueRender(wait);
    }).catch(error=>{if(!disposed)cancelRender(error);});
    return ()=>{
      disposed=true;
      if(pending)continueRender(wait);
      view.current?.renderer.dispose();
      view.current=null;
    };
  },[]);
  return <AbsoluteFill style={{background:'#0b1018'}}>
    <canvas ref={canvas} style={{width:'100%',height:'100%',display:'block'}}/>
  </AbsoluteFill>;
}
