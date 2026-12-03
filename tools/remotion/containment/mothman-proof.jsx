import React,{useLayoutEffect,useRef} from 'react';
import {AbsoluteFill,Composition,cancelRender,continueRender,delayRender,registerRoot,useCurrentFrame} from 'remotion';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {grain,key} from '../../../assets/stickman/motion-math.js';
import {buildRunner3D,poseRunnerBlocking} from '../../../assets/stickman/runner-3d.js';
import {buildMothman,poseMothman} from '../../../assets/stickman/characters/mothman/source/mothman-rig.js';
import {floorY,makeContainment,paneZ,updateContainment} from './containment-room-scene.js';

const modelUrl=new URL('../../../assets/stickman/characters/mothman/source/mothman-character.glb',import.meta.url).href;
const v=(x,y,z)=>new T.Vector3(x,y,z);
const lampAt=v(-.804,2.27,.13);
const stripeAt=v(-.136,floorY+.021,2.88);
const metal=(color,roughness=.83)=>new T.MeshStandardMaterial({color,roughness,metalness:.24});

function box(scene,size,position,material){
  const mesh=new T.Mesh(new T.BoxGeometry(...size),material);
  mesh.position.set(...position);
  scene.add(mesh);
  return mesh;
}

function strip(scene,color,start,end,width){
  const geometry=new T.PlaneGeometry(width,start.distanceTo(end));
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{tone:{value:new T.Color(color)},strength:{value:1}},
    vertexShader:`
      varying vec2 coord;
      void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,
    fragmentShader:`
      uniform vec3 tone;
      uniform float strength;
      varying vec2 coord;
      void main(){
        float shape=pow(max(0.,1.-abs(coord.x-.50)*2.),.82);
        shape*=smoothstep(0.,.16,coord.y)*(1.-smoothstep(.76,1.,coord.y));
        float fleck=fract(sin(dot(floor(coord*vec2(66.,234.)),vec2(19.784,77.93)))*43758.54);
        gl_FragColor=vec4(tone,strength*shape*(.73+.19*fleck));
        #include <colorspace_fragment>
      }`,
  });
  const mesh=new T.Mesh(geometry,material);
  mesh.position.copy(start).lerp(end,.5);
  mesh.rotation.set(-Math.PI/2,0,Math.atan2(end.x-start.x,end.z-start.z),'XYZ');
  mesh.renderOrder=8;
  scene.add(mesh);
  return mesh;
}

function setDressing(scene,solo){
  const steel=metal('#55606b'),aged=metal('#7a6555'),seal=metal('#262b31');
  const lampMaterial=new T.MeshBasicMaterial({color:'#c1e6ff'});
  const amber=new T.MeshBasicMaterial({color:'#bc763c'});
  box(scene,[.29,.203,.081],[lampAt.x,lampAt.y,lampAt.z-.042],seal);
  box(scene,[.199,.112,.023],[lampAt.x,lampAt.y,lampAt.z],lampMaterial);
  for(const side of [-1,1]){
    box(scene,[.239,.024,.051],[lampAt.x,lampAt.y+side*.067,lampAt.z+.031],aged);
    box(scene,[.025,.157,.051],[lampAt.x+side*.109,lampAt.y,lampAt.z+.031],aged);
  }
  for(let i=0;i<5;i++){
    const x=lampAt.x-.082+i*.041;
    box(scene,[.014,.142,.024],[x,lampAt.y,lampAt.z+.032],seal);
    box(scene,[.006,.037,.004],[x+.006,lampAt.y-.025,lampAt.z+.047],steel);
  }
  const stripes=strip(scene,'#aaddff',v(-.43,floorY+.021,1.49),v(-.03,floorY+.021,3.56),.32);
  if(!solo){
    const doorX=-1.67, doorZ=1.60;
    box(scene,[.80,2.29,.15],[doorX,1.01,doorZ],seal);
    box(scene,[.62,2.03,.032],[doorX,1.004,doorZ+.085],steel);
    box(scene,[.65,.039,.038],[doorX,1.975,doorZ+.102],lampMaterial);
    box(scene,[.053,.20,.079],[doorX+.22,.93,doorZ+.125],aged);
    const side=strip(scene,'#e8a14c',v(.13,floorY+.024,2.52),v(1.83,floorY+.024,3.12),.21);
    side.material.uniforms.strength.value=.75;
    for(let i=0;i<4;i++){
      const inset=box(scene,[.167,.008,.034],[.37+i*.24,floorY+.015,2.680+i*.070],amber);
      inset.rotation.y=-.28;
    }
  }
  box(scene,[.25,.052,.287],[.329,.004,.943],steel);
  const points=[];
  const scratches=[];
  for(let i=0;i<38;i++){
    const x=.329+.227*(grain(i+5)-.5),z=.94+.25*(grain(i+45)-.5);
    scratches.push(v(x,.032,z),v(x+.010+.02*grain(i+44),.032,z-.025));
  }
  for(let i=0;i<41;i++){
    const x=(grain(i+73)-.5)*1.70,y=.24+2.1*grain(i+125);
    const end=x+.014+.038*grain(i+44);
    points.push(v(x,y,paneZ(x)+.006),v(end,y-.010-.072*grain(i+322),paneZ(end)+.006));
  }
  const wear=(vertices,color,opacity,order)=>{
    const mesh=new T.LineSegments(new T.BufferGeometry().setFromPoints(vertices),new T.LineBasicMaterial({
      color,transparent:true,opacity,depthWrite:false,
    }));
    mesh.renderOrder=order;
    scene.add(mesh);
  };
  wear(scratches,'#9fa2aa',.62,7);
  wear(points,'#a2b6c0',.35,15);
  return stripes;
}

function createView(canvas,asset,solo){
  const renderer=new T.WebGLRenderer({canvas,antialias:true});
  renderer.setSize(1080,1920,false);
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.05;
  const scene=new T.Scene();
  scene.background=new T.Color('#10141d');
  scene.fog=new T.FogExp2('#1b2330',.031);
  const ambient=new T.HemisphereLight('#aebfd0','#4b3b42',1.17);
  scene.add(ambient);
  const soft=new T.DirectionalLight('#c5d5e8',2.1);
  soft.position.set(1.7,3.27,3.08);
  const back=new T.PointLight('#bad7fc',4.7,4,1.72);
  back.position.copy(lampAt).add(v(-.06,-.045,.22));
  const amber=new T.PointLight('#e89653',2.1,4.5,1.65);
  amber.position.set(1.68,.88,2.9);
  const rim=new T.DirectionalLight('#889aaa',1.38);
  rim.position.set(-1.9,2.2,.22);
  const wingFill=new T.DirectionalLight('#8da5be',.82);
  wingFill.position.set(3.28,2.6,1.42);
  const farWingRim=new T.PointLight('#adc1d5',3.4,2.8,1.45);
  farWingRim.position.set(.89,2.26,.76);
  scene.add(soft,rim,back,wingFill,farWingRim);
  if(!solo)scene.add(amber);
  const grazing=new T.SpotLight('#c5e5ff',0,3.2,.105,.72,1.45);
  grazing.position.set(.02,.89,.67);
  grazing.target.position.set(.328,.075,1.03);
  scene.add(grazing,grazing.target);
  const room=makeContainment(scene,{lineup:false,aisleMarks:!solo});
  const stripe=setDressing(scene,solo);
  const threat=buildMothman(scene,asset);
  const runner=solo?null:buildRunner3D(scene);
  const camera=new T.PerspectiveCamera(42,9/16,.055,28);
  return {renderer,scene,room,stripe,threat,runner,camera,ambient,soft,grazing,ray:new T.Raycaster()};
}

function stageCamera(camera,frame,angle,solo){
  if(angle==='front'){
    camera.position.set(.10,1.38,5.01);
    camera.lookAt(.00,1.22,.74);
    camera.fov=43;
  }else if(angle==='three-quarter'){
    camera.position.set(1.90,1.30,4.95);
    camera.lookAt(.05,1.18,.66);
    camera.fov=40;
  }else if(angle==='face'){
    camera.position.set(.67,1.91,2.89);
    camera.lookAt(.011,1.69,.48);
    camera.fov=26;
  }else if(solo&&frame<75){
    const push=key(frame,[[0,0],[74,1,true]]);
    camera.position.set(.21-.07*push,1.44,5.58-.44*push);
    camera.lookAt(-.08,1.07,1.18);
    camera.fov=43;
  }else if(solo&&frame>=125){
    if(frame<223){
      const push=key(frame,[[125,0],[189,.28],[222,1,true]]);
      camera.position.set(.25-.10*push,1.53,5.16-.53*push);
      camera.lookAt(-.02,1.02+.12*push,1.34);
      camera.fov=45;
    }else{
      const lift=key(frame,[[223,0],[231,0],[259,1,true],[269,1]]);
      camera.position.set(.46-.38*lift,.30+1.18*lift,2.76-.39*lift);
      camera.lookAt(.29-.25*lift,.24+1.35*lift,1.02);
      camera.fov=37-9*lift;
    }
  }else if(frame<75){
    const push=key(frame,[[0,0],[74,1,true]]);
    camera.position.set(.63,1.63,5.77-.31*push);
    camera.lookAt(-.54,1.08,1.10);
    camera.fov=50;
  }else if(frame<125){
    camera.position.set(.77,.47,2.88);
    camera.lookAt(.254,.36,.94);
    camera.fov=35;
  }else if(frame<190){
    camera.position.set(.48,1.63,5.33);
    camera.lookAt(-.07,1.02,1.40);
    camera.fov=46;
  }else{
    const push=key(frame,[[190,0],[269,1,true]]);
    camera.position.set(.57+.38*push,1.67+.04*push,5.55-.39*push);
    camera.lookAt(.02+.34*push,1.02,1.27);
    camera.fov=46;
  }
  camera.updateProjectionMatrix();
}

function stageRunner(runner,frame){
  const approach=key(frame,[[7,0],[37,.49,true],[67,1,true]]);
  const turn=key(frame,[[180,0],[203,.12],[220,1,true]]);
  const escape=key(frame,[[202,0],[218,.22],[234,.47],[250,.72],[267,1,true]]);
  const x=.34-.33*approach+1.21*escape, z=3.44-.91*approach+.24*escape;
  const stride=(start,end)=>key(frame,[[start,0],[end,1,true]]);
  const r=stride(13,39),l=stride(40,69);
  const r2=stride(202,217),l2=stride(218,234),r3=stride(235,251),l3=stride(252,268);
  const lift=phase=>.080*Math.sin(phase*Math.PI);
  poseRunnerBlocking(runner,{
    x,y:floorY,z,yaw:Math.PI+.26-1.84*turn,
    lean:.06+.10*escape-.10*key(frame,[[183,0],[199,1,true],[218,0,true]]),
    headTurn:.14+.55*turn,expression:frame>165?'alarm':'wary',gaze:-.21,
    swing:.14*Math.sin(6.3*(approach+escape)),
    feet:[
      v(.455-.25*r+.429*r2+.61*r3,floorY+.062+lift(r)+lift(r2)+lift(r3),3.47-.91*r+.07*r2+.14*r3),
      v(.205-.30*l+.96*l2+.47*l3,floorY+.062+lift(l)+lift(l2)+lift(l3),3.22-.89*l+.31*l2+.12*l3),
    ],
  });
}

function measureSpill(ray,wings){
  let remaining=0;
  for(let i=0;i<9;i++){
    const tap=stripeAt.clone().add(v(.016*(i-4),0,.014*(i-4)));
    const direction=tap.clone().sub(lampAt);
    ray.set(lampAt,direction.clone().normalize());
    ray.far=direction.length();
    if(!ray.intersectObjects(wings,true).length)remaining++;
  }
  return remaining/9;
}

function draw(view,frame,angle,solo){
  const {renderer,scene,camera,room,stripe,threat,runner,ambient,soft,grazing,ray}=view;
  stageCamera(camera,frame,angle,solo);
  poseMothman(threat,frame,{solo});
  if(runner){
    stageRunner(runner,frame);
    runner.root.visible=!angle;
  }
  updateContainment(room,threat,Math.min(frame,89),true,frame,camera.position.x);
  room.alarm.intensity=1.55;
  const spill=measureSpill(ray,threat.wings);
  stripe.material.uniforms.strength.value=.95*spill;
  if(solo){
    const final=key(frame,[[216,0],[225,1,true]]);
    const roomFill=spill*(1-.66*final);
    stripe.scale.x=1-.68*final;
    ambient.intensity=.63+.47*roomFill;
    soft.intensity=.50+1.25*roomFill;
    grazing.intensity=3.5*final*spill;
  }
  renderer.render(scene,camera);
}

function MothmanWingReveal({reviewAngle,solo=false}){
  const frame=useCurrentFrame();
  const canvas=useRef(null),view=useRef(null);
  const pose=useRef({frame,reviewAngle});
  useLayoutEffect(()=>{
    pose.current={frame,reviewAngle};
    if(!view.current)return;
    try{draw(view.current,frame,reviewAngle,solo);}catch(error){cancelRender(error);}
  },[frame,reviewAngle,solo]);
  useLayoutEffect(()=>{
    const wait=delayRender('Build Mothman wing reveal');
    let disposed=false,pending=true;
    new GLTFLoader().loadAsync(modelUrl).then(({scene})=>{
      if(disposed)return;
      view.current=createView(canvas.current,scene,solo);
      draw(view.current,pose.current.frame,pose.current.reviewAngle,solo);
      pending=false;
      continueRender(wait);
    }).catch(error=>{if(!disposed)cancelRender(error);});
    return ()=>{
      disposed=true;
      if(pending)continueRender(wait);
      view.current?.renderer.dispose();
      view.current=null;
    };
  },[solo]);
  return <AbsoluteFill style={{background:'#10141d'}}>
    <canvas ref={canvas} style={{width:'100%',height:'100%',display:'block'}}/>
  </AbsoluteFill>;
}

const format={component:MothmanWingReveal,width:1080,height:1920,durationInFrames:270,fps:30};

registerRoot(()=><>
  <Composition id="MothmanWingReveal" {...format}/>
  <Composition id="MothmanSoloWingReveal" {...format} defaultProps={{solo:true}}/>
</>);
