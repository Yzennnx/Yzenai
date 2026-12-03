import React,{useLayoutEffect,useRef} from 'react';
import {AbsoluteFill,Composition,cancelRender,continueRender,delayRender,registerRoot,staticFile,useCurrentFrame} from 'remotion';
import {Audio} from '@remotion/media';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {CaptionTrack} from '../../../assets/stickman/AtmosphereOverlay.jsx';
import {grain,key} from '../../../assets/stickman/motion-math.js';
import {buildRunner3D,poseRunnerBlocking} from '../../../assets/stickman/runner-3d.js';
import {buildHachishakusama,poseHachishakusama} from '../../../assets/stickman/characters/hachishakusama/source/hachishakusama-rig.js';
import {floorY,makeContainment,paneZ,updateContainment} from './containment-room-scene.js';
import captions from '../../../episodes/hachishakusama/assets/captions.json';

const blenderHeadUrl=new URL('../../../assets/stickman/characters/hachishakusama/source/hachishakusama-face.glb',import.meta.url).href;
const contactUrl=new URL('../../../assets/stickman/characters/hachishakusama/source/hachishakusama-contact.glb',import.meta.url).href;

function createView(canvas,face,study,contact){
  const renderer=new T.WebGLRenderer({canvas,antialias:true});
  renderer.setSize(study||contact?1080:810,study||contact?1920:1440,false);
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.04;
  const scene=new T.Scene();
  scene.background=new T.Color('#0b1018');
  scene.fog=new T.FogExp2('#172028',.032);
  scene.add(new T.HemisphereLight('#8ba4bf','#493a3f',.78));
  const overhead=new T.SpotLight('#c1d8eb',18,5.3,.59,.65,1.5);
  overhead.position.set(-.42,2.55,1.03);overhead.target.position.set(.02,1.31,.48);
  scene.add(overhead,overhead.target);
  const underBrim=new T.SpotLight('#b8d6e8',0,4,.19,.78,1.65);
  underBrim.position.set(.26,2.17,1.21);underBrim.target.position.set(0,2.28,.63);
  scene.add(underBrim,underBrim.target);
  const back=new T.PointLight('#9ba0c0',4.3,4,1.7);back.position.set(-.42,2.12,-.20);scene.add(back);
  const inspection=new T.SpotLight('#afcadc',8,5,.15,.72,1.75);
  inspection.position.set(.71,1.36,2.72);
  inspection.target.position.set(.415,1.89,paneZ(.415));scene.add(inspection,inspection.target);
  const room=makeContainment(scene,{lineup:false});
  const threat=buildHachishakusama(scene,face,contact);
  const runner=buildRunner3D(scene);
  const points=[];
  for(let i=0;i<30;i++){
    const x=.423+(grain(i+33)-.5)*.089,y=1.865+(grain(i+41)-.5)*.35;
    const endX=x+.007+.028*grain(i+95);
    points.push(new T.Vector3(x,y,paneZ(x)+.007),new T.Vector3(endX,y-.006-.014*grain(i+15),paneZ(endX)+.008));
  }
  const seam=new T.LineSegments(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({
    color:'#aecad2',transparent:true,opacity:.6,depthWrite:false,
  }));
  seam.renderOrder=15;scene.add(seam);
  return {renderer,scene,room,threat,runner,underBrim,inspection,seam,study,contact,camera:new T.PerspectiveCamera(35,9/16,.075,30)};
}

function stageCamera(camera,frame,reviewAngle,study,contact){
  if(frame<66){
    const glide=key(frame,[[0,0],[65,1,true]]);
    camera.position.set(.67-.16*glide,1.56,5.31-.26*glide);
    camera.lookAt(.09,1.33,.56);
    camera.fov=39;
  }else if(frame<129){
    const glide=key(frame,[[66,0],[128,1,true]]);
    camera.position.set(1.33-.18*glide,1.36+.12*glide,3.34-.24*glide);
    camera.lookAt(.39,1.56,.95);
    camera.fov=31;
    if(study&&contact){
      const focus=new T.Vector3(.41,1.79,1.18);
      camera.position.set(.49,1.57,2.78);
      if(reviewAngle)camera.position.sub(focus).applyAxisAngle(T.Object3D.DEFAULT_UP,.39).add(focus);
      camera.lookAt(focus);
      camera.fov=30;
    }
  }else{
    const glide=key(frame,[[129,0],[224,1,true]]);
    const focus=new T.Vector3(.008,2.26+.031*glide,.61);
    camera.position.set(.27-.16*glide,2.06+.13*glide,2.84-.69*glide);
    if(reviewAngle&&study){
      camera.position.sub(focus).applyAxisAngle(T.Object3D.DEFAULT_UP,.67).add(focus);
    }else if(reviewAngle)camera.position.x+=.58;
    camera.lookAt(focus);
    camera.fov=29;
  }
  camera.updateProjectionMatrix();
}

function draw(view,frame,reviewAngle){
  const {renderer,scene,camera,room,threat,runner,underBrim,inspection,seam,contact}=view;
  stageCamera(camera,frame,reviewAngle,view.study,contact);
  const retreat=key(frame,[[185,0],[200,.40],[222,1,true]]);
  const peek=contact?key(frame,[[130,0],[155,1,true]]):0;
  const runnerX=.99+.17*retreat-.47*peek;
  poseHachishakusama(threat,frame,paneZ,new T.Vector3(runnerX,1.22,2.66+.38*retreat));
  updateContainment(room,threat,Math.min(frame,89),true,frame,camera.position.x);
  room.alarm.intensity=key(frame,[[0,4.5],[139,4.5],[178,2.7,true]]);
  const step=key(frame,[[198,0],[208,1,true]]);
  const follow=key(frame,[[210,0],[224,1,true]]);
  const peekStep=contact?key(frame,[[130,0],[141,1,true]]):0;
  const peekFollow=contact?key(frame,[[141,0],[155,1,true]]):0;
  poseRunnerBlocking(runner,{
    x:runnerX,y:floorY,z:2.66+.38*retreat,yaw:Math.PI+.29,
    gaze:-.19,expression:frame>=175?'alarm':'wary',headTurn:.095,lookDown:.21,
    feet:[new T.Vector3(1.09+.11*step-.39*peekFollow,floorY+.062+.075*Math.sin(step*Math.PI)+.04*Math.sin(peekFollow*Math.PI),2.62+.39*step),
      new T.Vector3(.89+.14*follow-.44*peekStep,floorY+.062+.059*Math.sin(follow*Math.PI)+.052*Math.sin(peekStep*Math.PI),2.74+.36*follow)],
  });
  underBrim.intensity=key(frame,contact?[[0,0],[140,0],[147,.16,true],[158,.27],[180,2.29,true],[224,2.60]]:
    [[0,0],[145,0],[177,2.15,true],[224,2.60]]);
  inspection.intensity=key(frame,[[0,4],[21,8,true],[102,8],[180,6],[221,2,true]]);
  inspection.position.set(.71+.17*retreat-.43*peek,1.36,2.72+.38*retreat);
  const beamX=.415+.54*retreat-.35*peek;
  inspection.target.position.set(beamX,1.89-.19*retreat+.28*peek,paneZ(beamX));
  seam.material.opacity=key(frame,[[0,.22],[28,.49,true],[114,.46],[141,.25],[224,.15]]);
  renderer.render(scene,camera);
}

function HachishakusamaContainment({reviewAngle=false,faceStudy=false,blenderFace=false,gazeFirst=false}){
  const frame=useCurrentFrame();
  const canvas=useRef(null),view=useRef(null);
  const pose=useRef({frame,reviewAngle});
  useLayoutEffect(()=>{
    pose.current={frame,reviewAngle};
    if(!view.current)return;
    try{draw(view.current,frame,reviewAngle);}catch(error){cancelRender(error);}
  },[frame,reviewAngle]);
  useLayoutEffect(()=>{
    const wait=delayRender('Build Hachishakusama and containment room');
    let disposed=false;
    let pending=true;
    const build=async()=>{
      try{
        const loader=new GLTFLoader();
        const [model,details]=await Promise.all([
          blenderFace?loader.loadAsync(blenderHeadUrl):null,
          gazeFirst?loader.loadAsync(contactUrl):null,
        ]);
        if(disposed)return;
        const face=model?.scene;
        if(face)face.position.z=-.004;
        view.current=createView(canvas.current,face,faceStudy,details?.scene);
        draw(view.current,pose.current.frame,pose.current.reviewAngle);
        pending=false;
        continueRender(wait);
      }catch(error){if(!disposed)cancelRender(error);}
    };
    build();
    return ()=>{
      disposed=true;
      if(pending)continueRender(wait);
      view.current?.renderer.dispose();
      view.current=null;
    };
  },[blenderFace,faceStudy,gazeFirst]);
  return <AbsoluteFill style={{background:'#0b1018'}}>
    <canvas ref={canvas} style={{width:'100%',height:'100%',display:'block'}}/>
    {!faceStudy&&<Audio src={staticFile('master-audio.wav')}/>}
    {!faceStudy&&<CaptionTrack cues={captions.cues} fps={30}/>}
  </AbsoluteFill>;
}

const proofFormat={component:HachishakusamaContainment,width:1080,height:1920,durationInFrames:225,fps:30};

registerRoot(()=><>
  <Composition id="HachishakusamaContainment" {...proofFormat}/>
  <Composition id="HachishakusamaBlenderFace" {...proofFormat} defaultProps={{blenderFace:true}}/>
  <Composition id="HachishakusamaGazeFirst" {...proofFormat} defaultProps={{blenderFace:true,gazeFirst:true}}/>
</>);
