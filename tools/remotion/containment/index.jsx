import React,{useLayoutEffect,useRef} from 'react';
import {AbsoluteFill,Composition,Sequence,cancelRender,continueRender,delayRender,registerRoot,useCurrentFrame} from 'remotion';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {key} from '../../../assets/stickman/motion-math.js';
import {buildTekeTeke,poseTekeTeke} from '../../../assets/stickman/characters/teke-teke/source/teke-rig.js';
import {makeContainment,paneZ,updateContainment,PANE_WIDTH} from './containment-room-scene.js';
import {BLACK_SHUCK_ROSTER,BLACK_SHUCK_TWO_PASS,CONTAINMENT_ROSTER,POD_SPACING,ROSTER_LAP_LENGTH,TWO_PASS_ROSTER,buildMimicMirror,repeatRoster,selectionRoster} from './containment-roster.js';
import {buildBlackShuck,poseBlackShuck} from '../../../assets/stickman/characters/black-shuck/source/black-shuck-rig.js';
import {blackShuckCamera,breathPane,pawShadows,setBlackShuckEffects} from './black-shuck-scene.js';
import {ATTACK_START,FALSE_STOP,LOOP_OFFSET,REVERSE_START,TRUE_STOP,makeTwoPassSpin} from './roulette-spin-motion.js';
import {buildMimic,poseMimic,tapPoints} from '../../../assets/stickman/characters/mimic/source/mimic-rig.js';
import {MimicTapReversal,MIMIC_TAP_FRAMES,mimicAssetUrl} from './mimic-tap-scene.jsx';
import {CaptionTrack} from '../../../assets/stickman/AtmosphereOverlay.jsx';
import {buildRunnerReveal,poseRunnerReveal,runnerRevealCamera} from './runner-reveal.js';

const width=540,height=960;
const mimicRoster=selectionRoster('mimic');
const mimicTwoPass=repeatRoster(mimicRoster);
const rouletteSlots=(shuck,mimic)=>mimic?mimicTwoPass:shuck?BLACK_SHUCK_TWO_PASS:TWO_PASS_ROSTER;
const loopX=makeTwoPassSpin(POD_SPACING,PANE_WIDTH,CONTAINMENT_ROSTER.length);
const loopFake=frame=>frame>=FALSE_STOP&&frame<REVERSE_START;
const runnerRevealStart=ATTACK_START+180;
const tekeHeadUrl=new URL('../../../assets/stickman/characters/teke-teke/source/teke-teke-face.glb',import.meta.url).href;
const tekeContactUrl=new URL('../../../assets/stickman/characters/teke-teke/source/teke-teke-contact.glb',import.meta.url).href;

function cameraFor(f,frame,shuck,blenderFace,faceStudy,silentLunge){
  const camera=new T.PerspectiveCamera(38,width/height,.075,45);
  if(faceStudy){
    const contact=faceStudy.startsWith('contact-');
    const focus=contact?new T.Vector3(-.075,.52,.55):new T.Vector3(-.065,.84,.80);
    const angle=faceStudy.endsWith('three-quarter')?(contact?-.52:-.68):0;
    const distance=contact?3.02:1.92;
    camera.position.set(focus.x+distance*Math.sin(angle),contact?.58:.67,focus.z+distance*Math.cos(angle));
    camera.lookAt(focus);
    camera.fov=34;
  }else if(shuck&&frame>=ATTACK_START){
    blackShuckCamera(camera,frame-ATTACK_START);
  }else if(f<45||f>=129){
    const x=loopX(frame);
    camera.position.set(x,1.67,9.37);
    camera.lookAt(x,1.40,.18);
    camera.fov=key(frame,[[0,38],[82,38],[FALSE_STOP,42,true],[REVERSE_START,42],[TRUE_STOP,38,true]]);
  }else if(f<78){
    const z=key(f,[[45,5.73],[77,5.21,true]]);
    const hand=silentLunge?key(f,[[66,0],[77,1,true]]):0;
    camera.position.set(-.11*hand,.73,z-.40*hand);
    camera.lookAt(-.025*hand,.69-.038*hand,.50);
    camera.fov=36;
  }else{
    const z=key(f,[[78,5.00],[90,4.47],[100,4.32,true],[128,4.53,true]]);
    const shake=f>=91?Math.cos((f-91)*2.12)*Math.exp(-(f-91)/6):0;
    const recoil=silentLunge?key(f,[[90,0],[94,.38,true],[108,.15,true],[128,.06]]):0;
    camera.position.set((blenderFace?-.32:0)+shake*.033-recoil*.19,.85+shake*.015+recoil*.12,z+recoil);
    camera.lookAt(blenderFace?.07:0,.72,.68);
    camera.fov=39;
  }
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  return camera;
}
function point(camera,x,y,z){
  const p=new T.Vector3(x,y,z).project(camera);
  return [(p.x+1)*width/2,(1-p.y)*height/2];
}

function spotlight(scene,x,power){
  const lamp=new T.SpotLight('#d9f1ff',power,5,Math.PI*.235,.56,1.6);
  lamp.position.set(x,2.52,.76);lamp.target.position.set(x,.12,.63);
  scene.add(lamp,lamp.target);
  const g=new T.CylinderGeometry(.28,.96,2.52,42,1,true);
  const m=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.FrontSide,blending:T.AdditiveBlending,
    vertexShader:`
      varying vec2 uvv;
      void main() {
        uvv=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 uvv;
      void main() {
        float strength=pow(max(0.,sin(uvv.x*3.14159)),2.);
        float intensity=smoothstep(0.,.95,uvv.y)*.070*strength;
        gl_FragColor=vec4(.50,.73,.92,intensity);
        #include <colorspace_fragment>
      }`
  });
  const shaft=new T.Mesh(g,m);
  shaft.position.set(x,1.271,.67);
  shaft.renderOrder=3;
  scene.add(shaft);
  return {lamp,shaft};
}
function createView(canvas,haunted,shuck,reveal,blenderHead,faceStudy,contacts,mimicAsset){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});
  renderer.setSize(blenderHead||faceStudy||mimicAsset?1080:810,blenderHead||faceStudy||mimicAsset?1920:1440,false);
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.12;
  const scene=new T.Scene();
  scene.background=new T.Color('#10121a');
  scene.fog=new T.FogExp2('#181721',.033);
  scene.add(new T.HemisphereLight('#afc2d3','#492f30',1.21));
  const front=new T.DirectionalLight('#abbbcb',1.02);
  front.position.set(1.1,2.6,6.2);scene.add(front);
  const top=new T.DirectionalLight('#e9f3fa',1.27);
  top.position.set(-1.76,4.49,2.1);scene.add(top);
  const rear=new T.DirectionalLight('#b64f43',.29);
  rear.position.set(2.4,2.5,-2.2);scene.add(rear);
  const sideLights=[-4.92,-2.46,2.46,4.92].map(x=>spotlight(scene,x,5.2));
  const heroLight=spotlight(scene,0,11.7).lamp;
  const rig=mimicAsset?buildMimic(scene,mimicAsset):shuck?buildBlackShuck(scene):buildTekeTeke(scene,{haunted,blenderHead,contacts});
  if(mimicAsset)poseMimic(rig,0,tapPoints(0,paneZ).inside);
  else if(shuck)poseBlackShuck(rig,0);
  else poseTekeTeke(rig,0);
  const duplicate=rig.root.clone(true);
  duplicate.position.x-=ROSTER_LAP_LENGTH;
  scene.add(duplicate);
  if(shuck){
    const teke=buildTekeTeke(scene,{haunted:true});
    const slot=BLACK_SHUCK_ROSTER.find(({id})=>id==='teke');
    // Pose in rig space first because the crawl assigns world-coordinates to the arms.
    poseTekeTeke(teke,44);
    teke.root.position.x=slot.x;
    const other=teke.root.clone(true);
    other.position.x-=ROSTER_LAP_LENGTH;
    scene.add(other);
  }
  if(mimicAsset){
    const mirror=buildMimicMirror(scene).parent;
    const mirrorCopy=mirror.clone(true);
    mirrorCopy.position.x-=ROSTER_LAP_LENGTH;
    scene.add(mirrorCopy);
  }
  const set=makeContainment(scene,mimicAsset?{slots:mimicRoster}:shuck?{slots:BLACK_SHUCK_ROSTER,detailed:['teke'],runnerReveal:reveal}:
    {breachDetail:Boolean(blenderHead),clearSill:Boolean(contacts)});
  const shuckEffects=shuck?{breath:breathPane(scene),shadows:pawShadows(scene)}:null;
  const runner=reveal?buildRunnerReveal(scene):null;
  return {renderer,scene,rig,set,heroLight,sideLights,shuckEffects,runner};
}

function RoomCanvas({f,frame,camera,blocking,haunted,shuck,reveal,longReveal,blenderFace,faceStudy,silentLunge,mimic}){
  const canvas=useRef(null), current=useRef(null);
  const latestDraw=useRef(null);
  useLayoutEffect(()=>{
    latestDraw.current=()=>{
      const {renderer,scene,rig,set,heroLight,sideLights,shuckEffects,runner}=current.current;
      if(runner){
        const visible=frame>=runnerRevealStart;
        set.runnerWall.visible=visible;
        runner.rig.root.visible=visible;
        runner.keyLight.visible=visible;
        renderer.toneMappingExposure=visible?poseRunnerReveal(runner,frame-runnerRevealStart,longReveal):1.12;
      }
      const select=f<45, decoy=mimic?'safe':shuck?'tall':'mimic';
      if(mimic){
        heroLight.intensity=key(frame,[[0,3.4],[118,3.4],[123,5],[132,11.7],[134,11.7]]);
      }else if(shuck){
        const n=Math.max(0,frame-ATTACK_START);
        poseBlackShuck(rig,n);
        setBlackShuckEffects(shuckEffects.breath,shuckEffects.shadows,n);
        heroLight.intensity=select
          ?key(frame,[[0,3.4],[118,3.4],[123,5],[132,11.7],[134,11.7]])
          :key(n,[[0,11.7],[18,20,true],[119,20],[150,20],[179,19]]);
      }else{
        // Travel with the pane's flex on the single contact frame.
        const shoulderFollow=blenderFace&&!blocking?key(f,[[90,.085],[91,.135],[94,.114],[106,0,true]]):0;
        const contactLead=f===90?(blocking?.010:.085):f>90?shoulderFollow:0;
        poseTekeTeke(rig,f,contactLead);
        rig.neck.visible=f<86||f>=99;
        heroLight.intensity=select
          ?key(frame,[[0,3.4],[118,3.4],[123,5],[132,11.7],[134,11.7]])
          :key(f,[[40,11.7],[89,11.7],[91,16],[94,11.2],[179,11.2]]);
      }
      const index=Math.round(camera.position.x/POD_SPACING);
      const slots=rouletteSlots(shuck,mimic);
      const candidates=slots.filter(slot=>slot.x!==0)
        .sort((a,b)=>Math.abs(a.x-camera.position.x)-Math.abs(b.x-camera.position.x));
      sideLights.forEach(({lamp,shaft},i)=>{
        const slot=candidates[i];
        lamp.position.x=lamp.target.position.x=shaft.position.x=slot.x;
        lamp.color.set(slot.id==='safe'?'#96e9b9':'#d9f1ff');
        const passing=Math.abs(slot.x/POD_SPACING-index)>2?2.4:5.2;
        lamp.intensity=slot.id===decoy&&!slot.firstPass
          ?key(frame,[[0,passing],[89,passing],[96,12.8,true],[107,12.8],[118,passing,true]])
          :passing;
      });
      const roomFrame=shuck?select?f:Math.min(frame-ATTACK_START+45,89):f;
      updateContainment(set,rig,roomFrame,blocking||shuck||mimic,frame,camera.position.x,decoy);
      if(shuck&&!select){
        set.alarm.position.x=-3.1;
        set.alarm.intensity=13;
      }
      renderer.render(scene,camera);
    };
    if(current.current){
      try{latestDraw.current();}catch(error){cancelRender(error);}
    }
  },[camera,f,frame,blocking,shuck,longReveal,blenderFace,mimic]);
  useLayoutEffect(()=>{
    const handle=delayRender('Load containment room and selected threat');
    let disposed=false,pending=true;
    async function setup(){
      try{
        const loader=new GLTFLoader();
        const [head,contacts,mimicModel]=await Promise.all([
          blenderFace?loader.loadAsync(tekeHeadUrl):null,
          silentLunge?loader.loadAsync(tekeContactUrl):null,
          mimic?loader.loadAsync(mimicAssetUrl):null,
        ]);
        if(disposed)return;
        current.current=createView(canvas.current,haunted,shuck,reveal,head?.scene,faceStudy,contacts?.scene,mimicModel?.scene);
        latestDraw.current();
        pending=false;
        continueRender(handle);
      }catch(error){
        if(!disposed){pending=false;cancelRender(error);}
      }
    }
    setup();
    return ()=>{
      disposed=true;
      if(pending)continueRender(handle);
      current.current?.renderer.dispose();
      current.current=null;
    };
  },[haunted,shuck,reveal,blenderFace,faceStudy,silentLunge,mimic]);
  const blur=frame<FALSE_STOP?Math.min(1.7,Math.abs(loopX(frame+1)-loopX(frame))*2):0;
  return <canvas ref={canvas} style={{width:'100%',height:'100%',display:'block',filter:blur>.05?`blur(${blur}px)`:undefined}}/>;
}

function Titles({f,frame,camera,blocking,shuck,reveal,mimic}){
  const wide=f<45||!shuck&&f>=129;
  const rolling=frame<TRUE_STOP+2;
  const fake=loopFake(frame);
  const selectorAlpha=key(frame,[[0,1],[TRUE_STOP,1],[TRUE_STOP+2,0]]);
  return <svg style={{position:'absolute',inset:0,pointerEvents:'none'}} width="100%" height="100%" viewBox="0 0 540 960">
    <defs>
      <radialGradient id="edge-darkening" cy=".46" r=".73">
        <stop offset=".44" stopColor="#08080f" stopOpacity="0"/>
        <stop offset="1" stopColor="#05060e" stopOpacity=".63"/>
      </radialGradient>
      <linearGradient id="label-bg" x2="0" y2="1"><stop stopColor="#312331" stopOpacity=".91"/><stop offset="1" stopColor="#111321" stopOpacity=".98"/></linearGradient>
    </defs>
    <rect width="540" height="960" fill="url(#edge-darkening)"/>
    {wide&&<g>
      {rouletteSlots(shuck,mimic).map(({x,label})=>{
        const [sx,sy]=point(camera,x,2.85,1.18);
        if(sx<-92||sx>632)return null;
        const active=x===0&&frame>=TRUE_STOP;
        const tease=fake&&x===POD_SPACING;
        const safe=label.startsWith('EMPTY');
        return <g key={x} transform={`translate(${sx} ${sy})`}>
          <rect x="-84" y="-14" width="168" height="27" rx="1.5" fill="url(#label-bg)"
            stroke={active?'#d3ad7d':tease?'#b39973':safe?'#597c69':'#714747'} strokeWidth={active||tease?1.5:1}/>
          <text y="4" textAnchor="middle" fontSize={label.length>15?10.5:13} letterSpacing="1.85" fontWeight="800"
            fill={active?'#ffe5bb':tease?'#eed8ae':safe?'#b4cfbf':'#c2b1b0'}>{label}</text>
        </g>;
      })}
    </g>}
    {rolling&&<g stroke="#ecc571" fill="#ecc571" opacity={selectorAlpha}>
      <path d="M270 303v431" strokeWidth="1.65" opacity=".89"/>
      <path d="M262 297h16l-8 9Z M262 740h16l-8-9Z" stroke="none"/>
    </g>}
    {!shuck&&f>=129&&<g opacity={key(f,[[129,.41],[135,1]])}>
      <text x="270" y="848" textAnchor="middle" fill="#f1e6d8" fontSize="41" letterSpacing="4" fontWeight="900">TEKE TEKE</text>
      <rect x="168" y="865" width="204" height="37" rx="3" fill="#121821" stroke={f>=145?'#789388':'#bc6551'} strokeWidth="1.8"/>
      <text x="270" y="890" textAnchor="middle" fill={f>=145?'#dbdec4':'#f1a486'} fontSize="14.8" letterSpacing="2.7" fontWeight="900">
        {f>=145?'RUNNER':'BREACH DETECTED'}
      </text>
    </g>}
    {shuck&&!reveal&&frame>=299&&<g opacity={key(frame,[[299,.59],[303,1]])}>
      <rect x="168" y="863" width="204" height="36" rx="3" fill="#121821" stroke="#789388" strokeWidth="1.7"/>
      <text x="270" y="887" textAnchor="middle" fill="#dbdec4" fontSize="14.8" letterSpacing="2.7" fontWeight="900">RUNNER</text>
    </g>}
    {!shuck&&f===91&&!blocking&&<rect width="540" height="960" fill="#e8f3f5" opacity=".12"/>}
  </svg>;
}

function ContainmentRoulette({blocking=false,haunted=true,shuck=false,reveal=false,longReveal=false,blenderFace=false,faceStudy,silentLunge=false,mimic=false}){
  const frame=useCurrentFrame();
  const f=frame-LOOP_OFFSET;
  const camera=cameraFor(f,frame,shuck,blenderFace,faceStudy,silentLunge);
  if(reveal&&frame>=runnerRevealStart){
    runnerRevealCamera(camera,frame-runnerRevealStart,longReveal);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
  return <AbsoluteFill style={{backgroundColor:'#10121a',fontFamily:'DejaVu Sans, sans-serif'}}>
    <RoomCanvas f={f} frame={frame} camera={camera} blocking={blocking} haunted={haunted} shuck={shuck} reveal={reveal}
      longReveal={longReveal} blenderFace={blenderFace} faceStudy={faceStudy} silentLunge={silentLunge} mimic={mimic}/>
    {!faceStudy&&<Titles f={f} frame={frame} camera={camera} blocking={blocking} shuck={shuck} reveal={reveal} mimic={mimic}/>}
  </AbsoluteFill>;
}
function MimicRoulette({captions=[]}){
  return <AbsoluteFill>
    <Sequence durationInFrames={ATTACK_START}>
      <ContainmentRoulette mimic/>
    </Sequence>
    <Sequence from={ATTACK_START}>
      <MimicTapReversal/>
    </Sequence>
    <CaptionTrack cues={captions} fps={30}/>
  </AbsoluteFill>;
}

registerRoot(()=><>
  <Composition id="MimicRoulette" component={MimicRoulette} width={1080} height={1920}
    fps={30} durationInFrames={ATTACK_START+MIMIC_TAP_FRAMES}/>
  <Composition id="BlackShuckRoulette" component={ContainmentRoulette} width={1080} height={1920} fps={30}
    durationInFrames={ATTACK_START+180} defaultProps={{shuck:true}}/>
  <Composition id="BlackShuckRunnerReveal" component={ContainmentRoulette} width={1080} height={1920} fps={30}
    durationInFrames={runnerRevealStart+30} defaultProps={{shuck:true,reveal:true}}/>
  <Composition id="BlackShuckRunnerRevealLong" component={ContainmentRoulette} width={1080} height={1920} fps={30}
    durationInFrames={runnerRevealStart+120} defaultProps={{shuck:true,reveal:true,longReveal:true}}/>
  <Composition id="TekeTekeHauntedFace" component={ContainmentRoulette} width={1080} height={1920} fps={30}
    durationInFrames={ATTACK_START+135}/>
  <Composition id="TekeTekeBlenderBreach" component={ContainmentRoulette} width={1080} height={1920} fps={30}
    durationInFrames={ATTACK_START+135} defaultProps={{blenderFace:true}}/>
  <Composition id="TekeTekeSilentLunge" component={ContainmentRoulette} width={1080} height={1920} fps={30}
    durationInFrames={ATTACK_START+135} defaultProps={{blenderFace:true,silentLunge:true}}/>
  <Composition id="TekeTekeTwoPass" component={ContainmentRoulette} width={1080} height={1920} fps={30}
    durationInFrames={ATTACK_START+135} defaultProps={{haunted:false}}/>
  <Composition id="TekeTekeBlocking" component={ContainmentRoulette} width={1080} height={1920} fps={30}
    durationInFrames={ATTACK_START+135} defaultProps={{blocking:true}}/>
</>);
