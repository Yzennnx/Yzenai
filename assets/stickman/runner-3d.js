import {THREE} from '../../tools/remotion/scene-runtime.js';

const gradient = new THREE.DataTexture(new Uint8Array([
  78,78,78,255, 151,151,151,255, 220,220,220,255, 255,255,255,255,
]), 4, 1, THREE.RGBAFormat);
gradient.minFilter = gradient.magFilter = THREE.NearestFilter;
gradient.needsUpdate = true;
const toon = color => new THREE.MeshToonMaterial({color, gradientMap:gradient});
const ink = new THREE.MeshBasicMaterial({color:'#18232d'});
const face = toon('#dca984');
const jacket = toon('#b68b60');
const lapel = toon('#ceb087');
const jacketShade = toon('#98714f');
const trousers = toon('#3f4c5b');
const trousersShade = toon('#35414e');
const shirt = toon('#eee9dc');
const tie = toon('#903739');
const hand = toon('#c99675');
const leather = toon('#322a26');
const sole = toon('#25272b');
const eyeWhite = new THREE.MeshBasicMaterial({color:'#f5efe0'});
const iris = new THREE.MeshBasicMaterial({color:'#5e5147'});
const hair = toon('#4c3328');
const hairLight = toon('#77513c');
const mouthDark = new THREE.MeshBasicMaterial({color:'#412f31'});
const sweatBlue = new THREE.MeshBasicMaterial({color:'#75bfd6'});
const sphere = new THREE.SphereGeometry(1, 32, 24);
const axis = new THREE.Vector3(0,1,0);
const jawProfile = [
  [-1,0],[-.975,.058],[-.90,.100],[-.72,.144],[-.55,.174],[-.30,.201],
  [-.08,.214],[.27,.211],[.52,.203],[.74,.183],[.90,.129],[.98,.062],[1,0],
];
const angularProfile = [
  [-1,0],[-.986,.069],[-.94,.096],[-.76,.134],[-.62,.162],[-.55,.176],
  [-.18,.207],[-.01,.208],[.33,.201],[.57,.194],[.74,.177],
  [.90,.126],[.98,.059],[1,0],
];
const pt = (x, y, z) => new THREE.Vector3(x,y,z);
const mesh = (parent, geo, material) => {
  const value = new THREE.Mesh(geo, material);
  parent.add(value);
  return value;
};
function volume(parent, position, scale, material) {
  const part = mesh(parent,sphere,material);
  part.position.set(...position);
  part.scale.set(...scale);
  return part;
}
function line(parent, points, radius, material = ink) {
  return mesh(parent, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 18, radius, 7, false), material);
}

function faceWidth(y, profile) {
  for (let i = 1; i < profile.length; i++) {
    const [upper, wide] = profile[i];
    if (y > upper) continue;
    const [lower, narrow] = profile[i-1];
    return THREE.MathUtils.lerp(narrow,wide,(y-lower)/(upper-lower));
  }
  return 0;
}

const expressions = {
  focused: {eye:.023,brow:.080,browEdge:.102,gaze:.004,pupil:1},
  effort: {eye:.012,brow:.071,browEdge:.104,gaze:.006,pupil:.84},
  alarm: {eye:.040,brow:.124,browEdge:.119,gaze:.001,pupil:.73},
  wary: {eye:.017,brow:.088,browEdge:.100,gaze:0,pupil:.95},
};

function hairCap(group, profile) {
  const geometry = new THREE.SphereGeometry(1,64,32);
  const positions = geometry.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    const y0 = positions.getY(i);
    const radial = Math.max(1e-5,Math.sqrt(Math.max(0,1-y0*y0)));
    const side = positions.getX(i)/radial;
    const forward = positions.getZ(i)/radial;
    const sideburn = .27 * Math.exp(-(((forward-.31)/.155)**2)) * Math.abs(side);
    const hairline = .16 + .50*Math.max(0,forward) - .41*Math.max(0,-forward)
      + .065*side*Math.max(0,forward) - sideburn;
    const y = Math.cos(Math.acos(y0)/Math.PI*Math.acos(hairline));
    const width = faceWidth(y,profile)+.019*Math.sqrt(Math.max(0,1-y*y));
    const x = Math.sign(side)*Math.abs(side)**.88*width;
    const z = forward*.205*Math.sqrt(Math.max(0,1-y*y));
    const sweep = .035 * Math.max(0,-side) * Math.max(0,forward) * Math.max(0,y);
    positions.setXYZ(i,x,.285*y+.019+sweep,z);
  }
  geometry.computeVertexNormals();
  mesh(group,geometry,hair);
}

export function buildRunnerHead(expression='focused', style='reduced') {
  const group = new THREE.Group();
  const compact = style !== 'previous';
  const reduced = style === 'reduced';
  const profile = compact ? angularProfile : jawProfile;
  const geometry = new THREE.SphereGeometry(1, 64, 48);
  const positions = geometry.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    const y = positions.getY(i);
    const low = Math.max(0,-y);
    const latitudeRadius = Math.max(.0001,Math.sqrt(Math.max(0,1-y*y)));
    const side = positions.getX(i) / latitudeRadius;
    const cheekTaper = 1-.035*Math.exp(-(((y+.31)/.29)**2));
    const taper = reduced ? cheekTaper : compact ? 1 : 1-.115*Math.max(0,-y+.10);
    const x = Math.sign(side)*Math.abs(side)**(compact ? .76 : .88)*faceWidth(y,profile)*taper;
    const z = positions.getZ(i);
    const height = y * .285;
    const nose = z > 0 ? .039 * Math.exp(-((x / .033) ** 2) - (((height - .005) / .061) ** 2)) : 0;
    const chin = z > 0 ? (compact ? .014 : .023) * Math.exp(-((x / .092) ** 2) - (((height + .188) / .066) ** 2)) : 0;
    const cheek = z > 0 ? .009 * Math.exp(-(((Math.abs(x)-.135) / .046) ** 2) - (((height+.016) / .081) ** 2)) : 0;
    positions.setXYZ(i, x, height, z * (z > 0 ? .177 : .185) + nose + chin + cheek + .041*low);
  }
  geometry.computeVertexNormals();
  const outline = mesh(group, geometry, new THREE.MeshBasicMaterial({color:'#17242f',side:THREE.BackSide}));
  outline.scale.set(1.036,1.024,1.033);
  const base = mesh(group, geometry, face);
  const raycaster = new THREE.Raycaster();
  const facePoint = (x,y, offset = .004) => {
    raycaster.set(pt(x,y,1),pt(0,0,-1));
    const hit = raycaster.intersectObject(base,false)[0];
    return pt(x,y,(hit?.point.z ?? .16) + offset);
  };
  const mark = (parent,points,radius,material) => line(parent,points.map(([x,y])=>facePoint(x,y,.009)),radius,material);
  function patch(parent,shape,material,offset) {
    const geometry = new THREE.ShapeGeometry(shape,22);
    const vertices = geometry.attributes.position;
    for (let i = 0; i < vertices.count; i++) {
      vertices.setZ(i, facePoint(vertices.getX(i),vertices.getY(i),offset).z);
    }
    geometry.computeVertexNormals();
    return mesh(parent,geometry,material);
  }
  for (const side of [-1,1]) volume(group,[side*.180,-.009,-.014],[.036,.059,.035],face);
  hairCap(group,profile);
  const sweep = new THREE.Shape();
  sweep.moveTo(.154,.201);
  sweep.quadraticCurveTo(.089,.246,-.057,.236);
  sweep.quadraticCurveTo(-.151,.221,-.174,.133);
  sweep.lineTo(-.084,.170);
  sweep.lineTo(-.112,.111);
  sweep.lineTo(-.023,.167);
  sweep.lineTo(-.041,.126);
  sweep.lineTo(.058,.179);
  sweep.lineTo(.066,.139);
  sweep.lineTo(.122,.183);
  sweep.lineTo(.156,.150);
  sweep.closePath();
  patch(group,sweep,hair,.032);
  const highlight = new THREE.Shape();
  highlight.moveTo(.109,.232);
  highlight.quadraticCurveTo(-.025,.264,-.150,.191);
  highlight.quadraticCurveTo(-.052,.227,.109,.232);
  patch(group,highlight,hairLight,.057);
  const part = new THREE.Shape();
  part.moveTo(.104,.236);
  part.quadraticCurveTo(.155,.215,.184,.163);
  part.quadraticCurveTo(.140,.190,.104,.236);
  patch(group,part,hairLight,.027);
  mark(group,[[.001,.027],[.019,-.027],[.003,-.040]],.0037);
  const sweat = new THREE.Shape();
  sweat.moveTo(.153,.057);
  sweat.quadraticCurveTo(.181,.019,.163,.009);
  sweat.quadraticCurveTo(.139,.020,.153,.057);
  const drop = patch(group,sweat,sweatBlue,.015);
  drop.visible = false;

  const faces = {};
  const pupils = {};
  for (const [name,{eye:open,brow,browEdge,gaze,pupil:scale}] of Object.entries(expressions)) {
    const features = new THREE.Group();
    faces[name] = features;
    pupils[name] = [];
    group.add(features);
    for (const side of [-1,1]) {
      const x = .079*side;
      const centerY = .043;
      const eye = new THREE.Shape();
      eye.moveTo(x-.044,centerY-.004);
      eye.quadraticCurveTo(x,centerY+open*1.60,x+.045,centerY+.004);
      eye.quadraticCurveTo(x,centerY-open*1.39,x-.044,centerY-.004);
      patch(features,eye,eyeWhite,.010);
      const irisShape = new THREE.Shape();
      irisShape.absellipse(x+gaze,centerY,.011*scale,Math.min(open*.65,.019*scale),0,Math.PI*2,false);
      const center = facePoint(x+gaze,centerY,.019);
      const eyeMove = new THREE.Group();
      features.add(eyeMove);
      patch(eyeMove,irisShape,iris,.015);
      volume(eyeMove,[center.x,center.y,center.z],[.0054*scale,Math.min(.009*scale,open*.47),.003],ink);
      const next = facePoint(x+gaze+.026,centerY,.019);
      pupils[name].push({eyeMove, dz:next.z-center.z});
      mark(features,[[x-.044,centerY-.002],[x-.022,centerY+open*.59],[x+.009,centerY+open*.78],[x+.045,centerY+.004]],.004);
      const rise = name === 'wary' && side === 1 ? .017 : 0;
      mark(features,[[side*.032,brow+rise],[side*.077,browEdge+rise],[side*.130,browEdge-.004+rise]],.005);
    }
    if (name === 'alarm' || name === 'effort') {
      const mouth = new THREE.Shape();
      mouth.absellipse(name === 'effort' ? .006 : .002,-.124,
        name === 'effort' ? .042 : .028,name === 'effort' ? .012 : .030,0,Math.PI*2,false);
      patch(features,mouth,mouthDark,.011);
      if (name === 'effort') mark(features,[[-.030,-.122],[.004,-.122],[.037,-.125]],.0031,eyeWhite);
    } else {
      mark(features,[[-.040,-.120],[-.012,-.116],[.016,-.120],[.039,name==='wary' ? -.115 : -.124]],.004);
    }
  }
  group.userData.setExpression = name => {
    for (const [key,features] of Object.entries(faces)) features.visible = key === name;
  };
  group.userData.setGaze = (name,amount,sweatVisible=false) => {
    for (const {eyeMove,dz} of pupils[name]) eyeMove.position.set(.026*amount,0,dz*amount);
    drop.visible = sweatVisible;
  };
  group.userData.setExpression(expression);
  group.scale.set(...(compact ? [.602,.598,.64] : [.895,.93,.875]));
  if (reduced) group.scale.multiplyScalar(.92);
  return group;
}

function panel(parent, points, depth, material) {
  const shape = new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y)));
  const geometry = new THREE.ShapeGeometry(shape);
  return mesh(parent,typeof depth === 'number' ? geometry.translate(0,0,depth)
    : projectPanel(geometry,depth),material);
}

function projectPanel(shape,depth) {
  const coords = shape.toNonIndexed().attributes.position;
  const vertices = [];
  function subdivide(a,b,c,level) {
    if (level === 0) {
      for (const p of [a,b,c]) vertices.push(p.x,p.y,depth(p.x,p.y));
      return;
    }
    const ab = a.clone().lerp(b,.5);
    const bc = b.clone().lerp(c,.5);
    const ca = c.clone().lerp(a,.5);
    subdivide(a,ab,ca,level-1);
    subdivide(ab,b,bc,level-1);
    subdivide(ca,bc,c,level-1);
    subdivide(ab,bc,ca,level-1);
  }
  for (let i=0;i<coords.count;i+=3) {
    const point = j => new THREE.Vector2(coords.getX(j),coords.getY(j));
    subdivide(point(i),point(i+1),point(i+2),3);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geometry.computeVertexNormals();
  return geometry;
}

const jacketSections = [
  [-.255,0,0,0],[-.252,.122,.082,.070],[-.237,.165,.096,.084],
  [-.174,.155,.105,.086],[-.105,.135,.111,.089],[-.040,.145,.120,.094],
  [.039,.163,.131,.098],[.105,.176,.138,.101],[.154,.186,.132,.100],
  [.182,.181,.120,.092],[.210,.149,.104,.080],[.230,.104,.079,.063],
  [.244,.070,.051,.046],[.248,0,0,0],
];

function jacketSection(y) {
  const upper = jacketSections.findIndex(row=>row[0]>=y);
  if (upper<1) return jacketSections[upper<0 ? jacketSections.length-1 : 0].slice(1);
  const a = jacketSections[upper-1];
  const b = jacketSections[upper];
  const t = (y-a[0])/(b[0]-a[0]);
  return a.slice(1).map((value,i)=>THREE.MathUtils.lerp(value,b[i+1],t));
}

function tailoredSurface() {
  const vertices = [];
  const indices = [];
  const slices = 64;
  const rings = 62;
  for (let ring=0;ring<=rings;ring++) {
    const y = THREE.MathUtils.lerp(-.255,.248,ring/rings);
    const [halfWidth,front,back] = jacketSection(y);
    for (let slice=0;slice<slices;slice++) {
      const theta = slice/slices*Math.PI*2;
      const s = Math.sin(theta);
      const c = Math.cos(theta);
      const x = Math.sign(s)*Math.abs(s)**.72*halfWidth;
      const z = Math.sign(c)*Math.abs(c)**.72*(c>=0 ? front : back);
      const opening = .024*Math.exp(-((x/.028)**2))*Math.max(0,c)*Math.max(0,(-.17-y)/.085);
      vertices.push(x,y+opening,z);
      if (ring===rings) continue;
      const a = ring*slices+slice;
      const b = ring*slices+(slice+1)%slices;
      indices.push(a,b,a+slices,b,b+slices,a+slices);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function torso(parent, fit) {
  const group = new THREE.Group();
  parent.add(group);
  const tailored = fit === 'tailored';
  const jacketShape = new THREE.Shape([
    [-.168,-.25],[-.149,-.11],[-.193,.177],[-.168,.219],[-.095,.238],
    [.095,.238],[.168,.219],[.193,.177],[.149,-.11],[.165,-.25],
  ].map(([x,y])=>new THREE.Vector2(x,y)));
  const blazer = mesh(group,tailored ? tailoredSurface() : new THREE.ExtrudeGeometry(jacketShape,{
    depth:.181,bevelEnabled:true,bevelSize:.022,bevelThickness:.016,bevelSegments:3,
  }),jacket);
  blazer.position.z = tailored ? 0 : -.091;
  const surfaceDepth = (offset, fallback) => tailored ? (x,y) => {
    const [width,front] = jacketSection(y);
    const fill = Math.min(.98,Math.abs(x)/Math.max(.001,width));
    return front*Math.pow(1-Math.pow(fill,2/.72),.72/2)+offset;
  } : fallback;
  panel(group,[[-.091,.223],[.091,.223],[.071,.142],[.007,-.065],[-.071,.142]],surfaceDepth(.006,.110),shirt);
  panel(group,[[-.024,.168],[.027,.168],[.015,.124],[.030,-.069],[.002,-.102],[-.029,-.067],[-.012,.125]],surfaceDepth(.011,.132),tie);
  for (const side of [-1,1]) {
    const mirror = points => points.map(([x,y])=>[x*side,y]);
    panel(group,mirror([[.086,.222],[.126,.168],[.088,.126],[.116,.100],[.010,-.081],[.065,.135]]),surfaceDepth(.009,.125),lapel);
    panel(group,mirror([[.055,.224],[.085,.202],[.037,.151],[.010,.178]]),surfaceDepth(.016,.143),shirt);
    panel(group,mirror([[.064,-.110],[.114,-.110],[.119,-.126],[.064,-.127]]),surfaceDepth(.007,.109),jacketShade);
  }
  const seamDepth = surfaceDepth(.008,()=>.109);
  line(group,[[-.073,.003],[-.110,.004],[-.165,.005],[-.225,.007]]
    .map(([y,x])=>pt(x,y,seamDepth(x,y))),.0035,jacketShade);
  for (const y of [-.087,-.162]) volume(group,[.010,y,seamDepth(.010,y)+.005],[.008,.008,.005],jacketShade);
  return group;
}

function segment(parent, material) {
  return mesh(parent,new THREE.CylinderGeometry(1,1,1,12),material);
}

function span(part, a, b, radius) {
  part.position.copy(a).lerp(b,.5);
  const direction = b.clone().sub(a);
  part.scale.set(radius, direction.length(),radius);
  part.quaternion.setFromUnitVectors(axis,direction.normalize());
}

function limb(parent, material, radius) {
  return {upper:segment(parent,material),lower:segment(parent,material),
    joint:volume(parent,[0,0,0],[radius,radius,radius],material),radius};
}
function fold(parts, start, end, bend, amount) {
  const direction = end.clone().sub(start).normalize();
  const outward = bend.clone().addScaledVector(direction,-bend.dot(direction)).normalize();
  const joint = start.clone().lerp(end,.51).addScaledVector(outward,amount);
  span(parts.upper,start,joint,parts.radius);
  span(parts.lower,joint,end,parts.radius*.90);
  parts.joint.position.copy(joint);
}

export function buildRunner3D(parent, fit='tailored', headStyle='reduced') {
  const root = new THREE.Group();
  parent.add(root);
  const blazer = torso(root,fit);
  const head = buildRunnerHead('focused',headStyle);
  root.add(head);
  const neck = segment(root,hand);
  const legs = [limb(root,trousersShade,.037),limb(root,trousers,.040)];
  const arms = [limb(root,jacketShade,.035),limb(root,jacket,.038)];
  const hands = [0,1].map(() => volume(root,[0,0,0],[.042,.037,.034],hand));
  const cuffs = [segment(root,shirt),segment(root,shirt)];
  const shoes = [0,1].map(() => {
    const foot = new THREE.Group();
    root.add(foot);
    volume(foot,[.048,-.025,0],[.123,.034,.065],sole);
    volume(foot,[.044,.003,0],[.115,.043,.061],leather);
    volume(foot,[.051,.027,0],[.040,.015,.052],leather);
    return foot;
  });
  const shoeShadows = [0,1].map(() => {
    const shadow = mesh(root,new THREE.CircleGeometry(1,24),
      new THREE.MeshBasicMaterial({color:'#0e1820',transparent:true,depthWrite:false,opacity:.4}));
    shadow.rotation.x = -Math.PI/2;
    shadow.scale.set(.14,.069,1);
    return shadow;
  });
  return {root,blazer,head,neck,legs,arms,hands,cuffs,shoes,shoeShadows,fit,headStyle};
}

const clamp = n => Math.max(0,Math.min(1,n));
const ease = (t,a,b) => {
  const n = clamp((t-a)/(b-a));
  return n*n*(3-2*n);
};
export function poseRunner3D(rig, stride, t, cart, reactionTime=t) {
  const push = ease(t,.08,.25) * (1-ease(t,.74,.86));
  const shove = ease(t,.25,.77);
  const grab = stride.walking ? ease(t,3.75,4.11) : ease(t,2.84,3.17);
  const sidestep = ease(t,.89,1.76);
  const x = stride.x + 2.60;
  const hips = pt(x + .14 * shove * push,-stride.hipY*.008 + .149 - .12*push,
    .024+.12*sidestep+(stride.sway??0));
  const pitch = (stride.lean + 29*push - 7*grab) * Math.PI/180;
  const turn = .22 * push;
  const shoulders = hips.clone().add(pt(Math.sin(pitch)*.48,Math.cos(pitch)*.48,-.14*push));
  rig.blazer.position.copy(hips).lerp(shoulders,.45);
  rig.blazer.rotation.set(0,Math.PI/2+turn,-pitch,'ZYX');
  rig.blazer.scale.set(.86,.96,.87);
  const headHeight = rig.headStyle === 'reduced' ? .149 : .173;
  rig.head.position.copy(shoulders).add(pt(.037+.045*push,headHeight,-.006));
  const reaction = reactionTime<.12 ? 'wary' : reactionTime<.82 ? 'effort'
    : reactionTime<2.91 ? 'focused' : reactionTime<3.38 ? 'alarm' : 'wary';
  const glance = ease(reactionTime,3.38,3.48);
  const tilt = ease(reactionTime,3.65,4.02);
  rig.head.userData.setExpression(reaction);
  rig.head.userData.setGaze(reaction,glance,reactionTime>=3.45);
  rig.head.rotation.set(.015,1.35 + .20*push - .23*grab + .18*tilt,
    (-.11*push+.075*grab)*(1-tilt),'ZYX');
  rig.head.rotateZ(Math.PI/15*tilt);
  const tailored = rig.fit === 'tailored';
  const neckBase = tailored ? shoulders.clone().add(pt(0,-.060,0)) : shoulders;
  span(rig.neck,neckBase,rig.head.position,.048);
  for (let i = 0; i < 2; i++) {
    const side = i ? 1 : -1;
    const step = stride.feet[i];
    const z = (i ? .178 : -.112) + (step.lane ?? .123*ease(t,i ? 1.50 : 1.14,i ? 1.73 : 1.44));
    const ankle = pt(x + step.x*.008, .062 + (-4-step.y)*.008, z);
    const hip = hips.clone().add(pt(0,0,side*.088));
    fold(rig.legs[i],hip,ankle,pt(1,0,side*.14),
      (stride.walking ? .034 : .063)+.33*Math.max(0,ankle.y-.078));
    rig.shoes[i].position.copy(ankle);
    rig.shoes[i].rotation.set(0,-.08*side,-step.roll*Math.PI/180*.67);
    rig.shoeShadows[i].position.set(ankle.x+.055,.010,ankle.z);
    rig.shoeShadows[i].material.opacity = .45 * (1-clamp((ankle.y-.061)/.12));
    const shoulder = shoulders.clone().add(pt(i ? -.029 : .029,
      tailored ? -.087 : -.029,side*(tailored ? .138 : .145)));
    const swing = Math.max(-.83,Math.min(.83,stride.swing/39))*stride.armDrive*side;
    const wrist = shoulder.clone().add(pt(.54*Math.sin(swing),-.54*Math.cos(swing),.047*side));
    const cartGrip = cart.position.clone().add(pt(-.295,.744,i ? .13 : -.13));
    wrist.lerp(cartGrip,push*(i ? 1 : .84));
    if (i) wrist.lerp(pt(3.22,.853,.52),grab);
    fold(rig.arms[i],shoulder,wrist,pt(-.52,-.19,side),.078*(1-.52*push));
    const cuffStart = wrist.clone().lerp(rig.arms[i].joint.position,.085);
    span(rig.cuffs[i],cuffStart,wrist,.031);
    rig.hands[i].position.copy(wrist);
  }
}

// Authored world contacts drive the gallery, ladder, and hatch poses.
export function poseRunnerBlocking(rig, pose) {
  const {x,y=0,z,yaw=0,lean=0,expression='focused',gaze=0,headTurn=0,tilt=0} = pose;
  const forward = pt(Math.sin(yaw),0,Math.cos(yaw));
  const right = pt(Math.cos(yaw),0,-Math.sin(yaw));
  const at = (width,height,depth=0) => pt(x,y+height,z)
    .addScaledVector(right,width).addScaledVector(forward,depth);
  const hips = at(0,.76);
  const chest = at(0,1.19,lean*.42);
  rig.blazer.position.copy(hips).lerp(chest,.53);
  rig.blazer.rotation.set(lean,yaw,0,'YXZ');
  rig.blazer.scale.set(.86,.96,.87);
  rig.head.position.copy(at(0,1.365,lean*.49));
  rig.head.rotation.set(pose.lookDown??0,yaw+headTurn,0,'YXZ');
  rig.head.rotateZ(tilt);
  rig.head.userData.setExpression(expression);
  rig.head.userData.setGaze(expression,gaze,pose.sweat??false);
  span(rig.neck,at(0,1.12,lean*.35),rig.head.position,.048);
  for (let i=0;i<2;i++) {
    const side = i ? 1 : -1;
    const ankle = pose.feet?.[i] ?? at(.10*side,.062,.050*side);
    const shoulder = at(.140*side,1.115,lean*.36);
    const swing = (pose.swing??0)*side;
    const wrist = pose.hands?.[i] ?? shoulder.clone().addScaledVector(forward,swing*.38)
      .add(pt(0,-.52+Math.abs(swing)*.08,0)).addScaledVector(right,.056*side);
    fold(rig.legs[i],at(.084*side,.75),ankle,forward,.058);
    fold(rig.arms[i],shoulder,wrist,right.clone().multiplyScalar(side).addScaledVector(forward,-.35),.071);
    span(rig.cuffs[i],wrist.clone().lerp(rig.arms[i].joint.position,.085),wrist,.031);
    rig.hands[i].position.copy(wrist);
    rig.shoes[i].position.copy(ankle);
    rig.shoes[i].rotation.set(0,yaw-Math.PI/2,pose.rolls?.[i]??0,'YXZ');
    rig.shoeShadows[i].position.set(ankle.x,.011+(pose.floor??y),ankle.z);
    rig.shoeShadows[i].material.opacity = .39*(1-clamp((ankle.y-(pose.floor??y)-.06)/.13));
    rig.shoeShadows[i].visible = !pose.climbing;
  }
}
