import {THREE} from '../../tools/remotion/scene-runtime.js';
import {buildWater} from './basin-water.js';

const roofY = 5.02;
const ladderX = 2.58;
const ladderZ = -.58;

function globe(scene,color,ground,strength) {
  scene.add(new THREE.HemisphereLight(color,ground,strength));
  const key = new THREE.DirectionalLight(color,1.38);
  key.position.set(-3,7,4);
  scene.add(key);
}

export function gallerySet(helpers, texture=null, exteriorProfile=null) {
  const {box,sign} = helpers;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#1f3332');
  scene.fog = new THREE.FogExp2('#304644',.033);
  globe(scene,'#caddad','#374450',1.7);
  box(scene,[0,-.25,0],[9.8,.46,7.2],'#526761');
  box(scene,[-3.44,2.3,-3.16],[2.9,5.1,.28],'#536653');
  box(scene,[2.45,2.25,-3.16],[4.88,5.1,.28],'#536653');
  box(scene,[-.84,3.87,-3.16],[2.42,2.02,.30],'#526554');
  box(scene,[-4.87,2.5,-.4],[.3,5.4,6.1],'#4b6154');
  box(scene,[4.87,2.5,-.4],[.3,5.4,6.1],'#536459');
  for (const x of [-3.9,-2.48,.53,1.67,3.84]) {
    box(scene,[x,2.39,-2.96],[.21,5,.35],'#40524b');
    box(scene,[x,1.42,-2.76],[.22,.12,.025],'#af9b62');
    box(scene,[x,3.66,-2.67],[.67,.075,.12],x>1.5?'#f8cd87':'#b3e1ad',false);
  }
  for (const x of [-4.8,-2.6,-.4,1.8,4]) {
    for (const z of [-2.6,-.4,1.8,3.2]) {
      box(scene,[x,.001,z],[.022,.012,2.11],'#374c46');
      box(scene,[x+1.05,.001,z],[2.07,.013,.023],'#374c46');
    }
  }
  for (const y of [2.56,3.13]) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(.135,.135,9.4,16),
      new THREE.MeshStandardMaterial({color:y>3?'#866d53':'#647f72',roughness:.51,metalness:.36}));
    pipe.rotation.z = Math.PI/2;
    pipe.position.set(0,y,-2.73);
    scene.add(pipe);
    for (const x of [-3.6,-1.9,.7,3.25]) box(scene,[x,y,-2.72],[.09,.31,.31],'#43524d');
  }

  box(scene,[-3.81,.94,-2.94],[1.03,1.82,.139],'#233e34');
  box(scene,[-3.81,.93,-2.85],[.81,1.69,.042],'#607f64');
  box(scene,[-3.45,.96,-2.82],[.073,.051,.039],'#d5be83');
  sign(scene,'SERVICE',-3.81,2.05,-2.74,1.07,'#d0e7b8');
  const gate = new THREE.Group();
  scene.add(gate);
  gate.position.set(-.79,3.48,-2.68);
  box(gate,[0,0,0],[2.66,2.02,.196],'#667b71');
  for (let i=0;i<10;i++) box(gate,[0,-.90+.2*i,.115],[2.54,.023,.032],'#3f524a');
  box(gate,[0,-.964,.125],[2.69,.067,.065],'#d0ae63');
  for (const x of [-2.17,.57]) box(scene,[x,1.75,-2.62],[.123,3.5,.26],'#354a44');
  sign(scene,'ISOLATION GATE',-.79,3.63,-2.46,1.76,'#dfe9b8');
  box(scene,[-2.94,.67,-.76],[.42,1.31,.32],'#566663');
  sign(scene,'CLOSE GATE',-2.93,1.46,-.57,.80,'#e6d2a0');
  const lever = new THREE.Group();
  lever.position.set(-2.94,1.03,-.56);
  scene.add(lever);
  box(lever,[0,.154,0],[.046,.31,.054],'#a7b7a1');
  box(lever,[0,.31,0],[.13,.080,.065],'#c56e4b');
  box(scene,[-2.93,.57,1.45],[.92,1.13,.34],'#344c48');
  box(scene,[-2.93,1.04,1.267],[.81,.39,.065],'#748779');
  sign(scene,'BACKUP PUMP',-2.93,1.41,1.231,1.10,'#dce9bd').rotation.y=Math.PI;
  const lamp = box(scene,[-3.11,1.11,1.214],[.14,.092,.048],'#ff5951',false);
  lamp.material = lamp.material.clone();
  const reset = box(scene,[-2.77,.99,1.212],[.118,.098,.052],'#c79850',false);
  reset.material = reset.material.clone();
  sign(scene,'RESET',-2.76,.81,1.223,.29,'#e8d29c').rotation.y=Math.PI;

  box(scene,[2.63,.100,-.08],[1.38,.2,1.6],'#6c7460');
  box(scene,[2.63,.157,.745],[1.35,.038,.11],'#d1af67');
  box(scene,[3.43,2.56,-.93],[.17,5.12,1.82],'#535e55');
  box(scene,[2.59,2.59,-1.20],[1.63,5.16,.17],'#4a554b');
  for (let i=0;i<8;i++) box(scene,[2.62,.58+.554*i,-1.10],[1.58,.019,.036],'#6b7263');
  box(scene,[2.58,4.85,-1.04],[1.17,.082,.115],'#ffd08a',false);
  sign(scene,'ROOF',2.57,1.89,-1.072,.65,'#ead18c');
  const ladder = new THREE.Group();
  ladder.position.set(ladderX,roofY,ladderZ);
  scene.add(ladder);
  for (const side of [-1,1]) box(ladder,[side*.285,-2.37,0],[.074,4.75,.074],'#b5a36c');
  for (let i=0;i<16;i++) box(ladder,[0,-4.63+.292*i,0],[.59,.046,.077],'#b7ab84');
  box(scene,[2.60,4.98,.82],[1.54,.12,.70],'#596159');
  box(scene,[2.60,4.98,-1.13],[1.54,.12,.33],'#596159');
  const hatch = new THREE.Group();
  hatch.position.set(2.59,roofY,-.89);
  scene.add(hatch);
  box(hatch,[0,.02,.56],[1.05,.075,1.10],'#6a7568');
  box(hatch,[0,.072,.94],[.26,.063,.096],'#aea27b');
  const water = buildWater();
  water.surface.scale.set(.31,.30,1);
  water.surface.position.set(0,.04,0);
  scene.add(water.surface);

  const face = new THREE.Mesh(new THREE.PlaneGeometry(3.32,1.85),
    new THREE.MeshBasicMaterial({map:texture,alphaTest:.21,side:THREE.DoubleSide,toneMapped:false}));
  face.visible=Boolean(texture);
  scene.add(face);
  const contour = new THREE.Shape();
  contour.moveTo(-4.8,0);
  contour.bezierCurveTo(-3.0,.2,-2.3,1.02,-.5,.89);
  contour.bezierCurveTo(.6,1.05,1.65,.61,1.96,0);
  contour.bezierCurveTo(1.61,-.63,.55,-.92,-.64,-.84);
  contour.bezierCurveTo(-2.66,-.83,-3.2,-.21,-4.8,0);
  const back = new THREE.Mesh(new THREE.ShapeGeometry(contour),new THREE.MeshBasicMaterial({color:'#526c62'}));
  back.rotation.x = -Math.PI/2;
  scene.add(back);
  const outside = roofSet(helpers,exteriorProfile);
  return {scene,gate,lever,lamp,reset,ladder,hatch,water,face,back,outside};
}

function roofSet({box,sign},profile) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#132532');
  scene.fog = new THREE.FogExp2('#253543',.051);
  globe(scene,'#b2c9d4','#273640',1.38);
  box(scene,[0,2.43,.75],[10.1,4.96,7.65],'#384d55');
  box(scene,[0,4.955,.73],[10.17,.16,7.64],'#48595c');
  box(scene,[0,5.23,-3.0],[10.16,.45,.23],'#52636a');
  box(scene,[5.02,5.24,.75],[.23,.48,7.7],'#52636a');
  box(scene,[-4.98,5.24,.75],[.23,.48,7.7],'#52636a');
  for (const x of [-2.58,0,2.55]) {
    box(scene,[x,5.046,.67],[.033,.016,7.2],'#637370');
  }
  const lid = new THREE.Group();
  lid.position.set(2.59,5.10,-.89);
  scene.add(lid);
  box(lid,[0,.02,.55],[1.04,.078,1.09],'#6c7d75');
  box(lid,[0,.087,.92],[.25,.053,.081],'#b3a784');
  box(scene,[2.58,5.061,.22],[1.13,.08,.12],'#596c6d');
  box(scene,[2.03,5.06,-.34],[.097,.08,1.05],'#596c6d');
  for (const x of [-3.5,-2.53]) {
    box(scene,[x,5.29,-1.83],[.59,.5,.54],'#586a71');
    box(scene,[x,5.56,-1.83],[.71,.10,.68],'#384954');
    for (let i=0;i<4;i++) box(scene,[x,5.128+.077*i,-1.55],[.48,.023,.029],'#263844');
  }
  for (const [x,z,h] of [[-8,-13,4],[-4,-18,5],[2,-16,3.4],[8,-20,5.7],[12,-17,3.2]]) {
    box(scene,[x,h/2-1,z],[2.6,h,3.1],'#273a45');
    for (const offset of [-.69,.05,.75]) box(scene,[x+offset,h*.67-1,z+1.56],[.24,.16,.026],'#778473',false);
  }
  box(scene,[0,1.33,-3.17],[2.66,2.57,.17],'#1c323f');
  for (const x of [-1.10,-.56,0,.56,1.10]) box(scene,[x,1.41,-3.31],[.068,2.19,.065],'#526772');
  sign(scene,'INTAKE 02',0,2.90,-3.28,1.80,'#ccd9c9');
  for (const x of [-3.7,3.7]) {
    box(scene,[x,4.49,-3.35],[.55,.205,.15],'#e8dfbd',false);
    const flood = new THREE.PointLight('#d4ecd5',26,12);
    flood.position.set(x,4.4,-3.88);
    scene.add(flood);
  }
  const water = buildWater();
  water.surface.position.set(0,.035,-6.1);
  scene.add(water.surface);
  if (profile) {
    profile.rotation.y = 0;
    profile.scale.set(.75,.75,1);
    scene.add(profile);
  }
  const rain = new THREE.BufferGeometry();
  const data = new Float32Array(420*6);
  rain.setAttribute('position',new THREE.BufferAttribute(data,3));
  const rainLines = new THREE.LineSegments(rain,new THREE.LineBasicMaterial({
    color:'#c0dae2',transparent:true,opacity:.47,depthWrite:false,
  }));
  rainLines.frustumCulled = false;
  rainLines.renderOrder=8;
  scene.add(rainLines);
  return {scene,lid,water,profile,rain,data};
}

export function updateRoofRain({rain,data}, seconds) {
  for (let i=0;i<data.length/6;i++) {
    const x=((i*1.671)%14)-7;
    const z=((i*2.711)%16)-11;
    const y=1.3+((i*.413-seconds*5.65)%7+7)%7;
    data.set([x,y,z,x-.062,y-.31,z+.032],i*6);
  }
  rain.attributes.position.needsUpdate=true;
}
