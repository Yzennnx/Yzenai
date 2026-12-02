import {THREE as T} from '../../../../../tools/remotion/scene-runtime.js';

const shell=new T.SphereGeometry(1,56,44);
const shape=(x,y,cx,cy,rx,ry)=>Math.exp(-((x-cx)**2/rx+(y-cy)**2/ry));
const points=shell.attributes.position;
for(let i=0;i<points.count;i++){
  let x=points.getX(i),y=points.getY(i),z=points.getZ(i);
  const taper=y<0?1+.30*y+.06*Math.sin(-y*6.1):1+.04*y;
  if(z>0){
    const cheek=shape(Math.abs(x),y,.64,-.15,.062,.049)*.206;
    const orbit=-shape(Math.abs(x),y,.44,.18,.065,.041)*.31;
    const temple=-shape(Math.abs(x),y,.76,-.02,.062,.142)*.075;
    const brow=shape(Math.abs(x),y,.50,.36,.097,.034)*.105;
    const nose=shape(x,y,0,.015,.023,.10)*.24+shape(x,y,0,-.115,.047,.025)*.108;
    const chin=shape(x,y,0,-.72,.165,.046)*.21;
    z+=(cheek+orbit+temple+brow+nose+chin)*Math.min(1,z*1.75);
  }
  x*=taper;
  points.setXYZ(i,x,y,z);
}
points.needsUpdate=true;
shell.computeVertexNormals();

const mouthSamples=21;
const lipCurve=(u,smile)=>-.166-.010*Math.sin(Math.PI*u)+smile*.053*u*u*u;
const mouthDepth=u=>.208+.050*Math.sin(Math.PI*u);
const mouthGap=(u,smile)=>.006+(.012+smile*.043)*Math.pow(Math.sin(Math.PI*u),.74);
function mouthMesh(head,material){
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.BufferAttribute(new Float32Array(mouthSamples*6),3));
  const triangles=[];
  for(let i=0;i<mouthSamples-1;i++){
    const j=i*2;triangles.push(j,j+1,j+2,j+1,j+3,j+2);
  }
  geom.setIndex(triangles);
  const m=new T.Mesh(geom,material);
  m.frustumCulled=false;
  head.add(m);
  return geom;
}
function setMouth(geom,smile,border){
  const position=geom.attributes.position;
  for(let i=0;i<mouthSamples;i++){
    const u=i/(mouthSamples-1), x=-.106+u*.215;
    const angle=lipCurve(u,smile);
    const gap=mouthGap(u,smile);
    const z=mouthDepth(u)+(border?0:.002);
    position.setXYZ(2*i,x,angle+gap*.31+(border?.007:0),z);
    position.setXYZ(2*i+1,x,angle-gap*.72-(border?.009:0),z);
  }
  position.needsUpdate=true;
  geom.computeVertexNormals();
}

export function buildHauntedFace(head,{mesh,tube,surface,glaze}){
  const skin=surface('skin');
  skin.color.set('#c5cbd3');
  skin.bumpScale=.029;
  const crease=glaze('#595056',.98), dark=glaze('#29272f',.98), inner=glaze('#332938',1);
  const lids=glaze('#565355',.97), stain=glaze('#69606d',.99), lips=glaze('#674749',.97);
  mesh(head,skin,[.223,.369,.215],[0,.012,.032],shell);
  const gaze=[];
  for(const side of [-1,1]){
    const cloudy=side===1;
    const x=side*.104,y=cloudy?.054:.046;
    const socket=mesh(head,dark,[.061,cloudy?.054:.044,.022],[x,y,.183]);
    socket.rotation.z=-side*.13;
    const sclera=mesh(head,glaze(cloudy?'#bbbfc6':'#625c5a',.97),
      [cloudy?.046:.038,cloudy?.030:.022,.020],[x,y,.200]);
    const iris=mesh(head,glaze(cloudy?'#a0a7b1':'#9ca79e',.96),
      [cloudy?.014:.010,cloudy?.017:.013,.004],[x+.004,y,.221]);
    const pupil=mesh(head,glaze(cloudy?'#919bac':'#242830',.99),
      [cloudy?.007:.0045,cloudy?.008:.0075,.003],[x+.004,y,.226]);
    if(cloudy)mesh(head,glaze('#cbd2dc',1),[.011,.007,.0029],[x-.003,y+.010,.225]);
    tube(head,lids,[[x-.045,y+.005,.207],[x-.023,y+.031,.215],[x+.021,y+.030,.216],[x+.047,y+.005,.198]],.006,13);
    tube(head,crease,[[x-.043,y-.004,.200],[x-.017,y-.027,.212],[x+.022,y-.027,.210],[x+.046,y-.002,.191]],.0044,13);
    tube(head,dark,[[x-.05,y+.035,.189],[x-.017,y+.066,.203],[x+.036,y+.050,.198],[x+.062,y+.026,.170]],.0085,14);
    tube(head,stain,[[x-.035,y-.031,.199],[x+.009,y-.043,.206],[x+.039,y-.031,.193]],.005,10);
    tube(head,crease,[[x+.001,y-.040,.206],[x+.006,y-.053,.203],[x+.016,y-.063,.201]],.0022,8);
    const ear=mesh(head,skin,[.037,.073,.043],[side*.208,-.034,.014]);
    ear.rotation.z=-side*.13;
    gaze.push({sclera,iris,pupil,x,y,cloudy});
  }
  const nose=mesh(head,skin,[.035,.037,.024],[0,-.052,.263]);
  nose.rotation.z=.078;
  for(const side of [-1,1])mesh(head,inner,[.011,.006,.007],[side*.023,-.078,.269]);
  tube(head,stain,[[-.137,-.090,.193],[-.110,-.120,.202],[-.105,-.140,.208]],.0026,10);
  tube(head,crease,[[.121,-.090,.206],[.108,-.118,.215],[.111,-.140,.211]],.0033,9);
  tube(head,stain,[[.129,-.104,.192],[.116,-.139,.207],[.115,-.167,.200]],.0022,10);
  const mouthSurface=mouthMesh(head,lips);
  const cavity=mouthMesh(head,inner);
  lips.side=inner.side=T.DoubleSide;
  const toothMat=glaze('#aaa38e',.96), toothMesh=new T.BoxGeometry(2,2,2);
  const teeth=Array.from({length:5},(_,i)=>{
    const m=mesh(head,toothMat,[.0065+(i%3)*.0011,.010+(i%2)*.003,.005],[0,0,0],toothMesh);
    m.rotation.z=(i-2)*.067;
    return m;
  });
  setMouth(mouthSurface,0,true);
  setMouth(cavity,0,false);
  return {gaze,mouthSurface,cavity,teeth};
}

const mix=(a,b,t)=>a+(b-a)*t;
function eased(f,a,b){
  const u=Math.max(0,Math.min(1,(f-a)/(b-a)));
  return u*u*(3-2*u);
}
export function animateHauntedFace(face,f){
  const target=eased(f,33,41);
  const smile=f<90?eased(f,73,85):f>100?1-.81*eased(f,100,116):1;
  for(const eye of face.gaze){
    const open=mix(.74,1,target)*(eye.cloudy?1:.89);
    eye.sclera.scale.y=(eye.cloudy?.030:.022)*open;
    eye.iris.position.x=eye.pupil.position.x=eye.x+mix(-.011,.003,target);
    eye.iris.position.y=eye.pupil.position.y=eye.y+mix(-.007,.004,target);
  }
  setMouth(face.mouthSurface,smile,true);
  setMouth(face.cavity,smile,false);
  for(let i=0;i<face.teeth.length;i++){
    const tooth=face.teeth[i];
    const u=.42+i*.092;
    tooth.position.set(-.106+u*.215,lipCurve(u,smile)+mouthGap(u,smile)*.31-.008,mouthDepth(u)+.0055);
    tooth.scale.y=(.0075+(i%2)*.002)*smile;
    tooth.visible=smile>.24;
  }
}
