import React,{useLayoutEffect,useRef} from 'react';
import {AbsoluteFill,Composition,cancelRender,continueRender,delayRender,registerRoot,useCurrentFrame} from 'remotion';
import * as T from 'three';
import {key} from '../../../assets/stickman/motion-math.js';
import {buildBlackShuck,poseBlackShuck} from '../../../assets/stickman/characters/black-shuck/source/black-shuck-rig.js';
import {makeContainment,updateContainment} from './containment-room-scene.js';
import {blackShuckCamera,breathPane,pawShadows,setBlackShuckEffects} from './black-shuck-scene.js';

function buildView(canvas){
  const renderer=new T.WebGLRenderer({canvas,antialias:true});
  renderer.setSize(810,1440,false);
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.14;
  const scene=new T.Scene();
  scene.background=new T.Color('#0c1019');
  scene.fog=new T.FogExp2('#171922',.027);
  scene.add(new T.HemisphereLight('#a9c1d8','#463337',1.24));
  const bounce=new T.DirectionalLight('#acbdc8',.86);
  bounce.position.set(-1.55,.35,3.3);scene.add(bounce);
  const keyLight=new T.SpotLight('#d2ebfd',20,5.2,Math.PI*.258,.60,1.57);
  keyLight.position.set(-.45,2.48,.59);keyLight.target.position.set(-.14,.61,.75);
  scene.add(keyLight,keyLight.target);
  const rim=new T.DirectionalLight('#c5d9fe',1.39);
  rim.position.set(.83,1.72,-1.47);scene.add(rim);
  const rig=buildBlackShuck(scene);
  return {renderer,scene,rig,room:makeContainment(scene,{lineup:false}),breath:breathPane(scene),
    shadows:pawShadows(scene),keyLight,camera:new T.PerspectiveCamera(34,1080/1920,.074,32)};
}
function draw(view,f){
  const {renderer,scene,rig,room,breath,shadows,keyLight,camera}=view;
  poseBlackShuck(rig,f);
  blackShuckCamera(camera,f);
  updateContainment(room,rig,Math.min(f,89),true,f,camera.position.x);
  // Set lighting doesn't animate the silhouette. The camera finds the eye.
  keyLight.intensity=key(f,[[0,12],[18,20,true],[119,20],[150,20],[179,19]]);
  room.alarm.position.x=-3.1;
  room.alarm.intensity=13;
  room.fog.forEach((fog,i)=>{
    fog.material.opacity=(.101+.029*Math.sin(i+f*.079))*(1-.33*key(f,[[0,0],[50,1]]));
  });
  setBlackShuckEffects(breath,shadows,f);
  renderer.render(scene,camera);
}
function BlackShuckProof(){
  const f=useCurrentFrame();
  const canvas=useRef(null), view=useRef(null);
  useLayoutEffect(()=>{
    const hold=delayRender('Load Black Shuck and procedural coat');
    try{
      view.current=buildView(canvas.current);
      continueRender(hold);
      return ()=>view.current.renderer.dispose();
    }catch(error){cancelRender(error);}
  },[]);
  useLayoutEffect(()=>{
    const hold=delayRender('Draw Black Shuck');
    try {
      draw(view.current,f);
      continueRender(hold);
    }catch(error){cancelRender(error);}
  },[f]);
  return <AbsoluteFill style={{background:'#0c1019',fontFamily:'DejaVu Sans, sans-serif'}}>
    <canvas ref={canvas} style={{display:'block',width:'100%',height:'100%'}}/>
    <svg width="100%" height="100%" viewBox="0 0 540 960" style={{position:'absolute',inset:0,pointerEvents:'none'}}>
      <defs>
        <radialGradient id="vignette" r=".72">
          <stop offset=".48" stopColor="#080b13" stopOpacity="0"/>
          <stop offset="1" stopColor="#070912" stopOpacity=".55"/>
        </radialGradient>
      </defs>
      <rect width="540" height="960" fill="url(#vignette)"/>
      {f<60&&<g opacity={key(f,[[0,.72],[8,1],[52,1],[59,0]])}>
        <rect x="165" y="142" width="210" height="32" rx="2" fill="#191a22" stroke="#897760" strokeWidth="1.15"/>
        <text x="270" y="164" textAnchor="middle" fill="#d5c4a6" fontSize="15" fontWeight="800" letterSpacing="2.9">BLACK SHUCK</text>
      </g>}
    </svg>
  </AbsoluteFill>;
}
registerRoot(()=><Composition id="BlackShuckContainment" component={BlackShuckProof} width={1080} height={1920}
  durationInFrames={180} fps={30}/>);
