import * as T from 'three';
import {grain,key,range} from '../../../assets/stickman/motion-math.js';
import {buildPassingThreat,CONTAINMENT_ROSTER,ROSTER_LAP_LENGTH} from './containment-roster.js';

const HIT=91;
export const PANE_WIDTH=2.04;
const W=PANE_WIDTH/2, B=.024, TOP=2.64;
export const paneZ=x=>1.33-.20*(x/W)**2;
const impact=[.414,.58];
export const floorY=-.145;
const rgb=c=>new T.Color(c);
const v=(x,y,z)=>new T.Vector3(x,y,z);
const mat=(c,r=.84,m=.06)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const basic=(c)=>new T.MeshBasicMaterial({color:c});
const sphere=new T.SphereGeometry(1,20,13);

function obj(parent,geometry,material,p=[0,0,0]){
  const m=new T.Mesh(geometry,material);
  m.position.set(...p);parent.add(m);
  return m;
}
function box(parent,material,x,y,z,w,h,d){
  return obj(parent,new T.BoxGeometry(w,h,d),material,[x,y,z]);
}
function ellipsoid(parent,material,p,s){
  const m=obj(parent,sphere,material,p);
  m.scale.set(...s);
  return m;
}
function pipe(parent,material,points, radius=.035){
  const curve=new T.CatmullRomCurve3(points.map(p=>v(...p)));
  return obj(parent,new T.TubeGeometry(curve,32,radius,7,false),material);
}
function metalTexture(base,streak,bump=.027,roughness=.79){
  const size=256;
  const color=document.createElement('canvas'), relief=document.createElement('canvas');
  color.width=color.height=relief.width=relief.height=size;
  const ctx=color.getContext('2d'), hr=relief.getContext('2d');
  const ci=ctx.createImageData(size,size), hi=hr.createImageData(size,size);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const id=y*size+x,i=id*4;
    const noise=grain(id+59)-.5;
    const fall=(Math.sin(x*.08+Math.sin(y*.04)*2.1)+Math.sin(y*.099+x*.044))*.11;
    const abrasion=(Math.sin(x*.46+y*.027)*.035+Math.sin(x*2.16+y*.011)*.043)*streak;
    const pit=grain(id+112)>.978?-.26:0;
    for(let c=0;c<3;c++){
      ci.data[i+c]=base[c]+(noise*.24+fall+abrasion+pit)*(c===2?83:71);
      hi.data[i+c]=128+(noise*.48+fall+abrasion+pit)*95;
    }
    ci.data[i+3]=hi.data[i+3]=255;
  }
  ctx.putImageData(ci,0,0);hr.putImageData(hi,0,0);
  ctx.lineWidth=.65;
  for(let i=0;i<90;i++){
    const x=grain(i+659)*size,y=grain(i+74)*size;
    ctx.strokeStyle=i%3?'rgba(18,20,22,.25)':'rgba(192,184,163,.24)';
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(1+grain(i+6)*8)*streak,y+5+grain(i+22)*20);ctx.stroke();
  }
  const albedo=new T.CanvasTexture(color), bumpMap=new T.CanvasTexture(relief);
  albedo.colorSpace=T.SRGBColorSpace;
  return new T.MeshStandardMaterial({map:albedo,bumpMap,bumpScale:bump,roughness,metalness:.29});
}
function circularFade(rgbParts){
  const c=document.createElement('canvas');c.width=c.height=128;
  const ctx=c.getContext('2d');
  const g=ctx.createRadialGradient(64,64,2,64,64,62);
  g.addColorStop(0,`rgba(${rgbParts},1)`);
  g.addColorStop(.35,`rgba(${rgbParts},.73)`);
  g.addColorStop(.66,`rgba(${rgbParts},.30)`);
  g.addColorStop(1,`rgba(${rgbParts},0)`);
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
}
function paneMaterial(){
  return new T.ShaderMaterial({
    side:T.DoubleSide,transparent:true,depthWrite:false,
    uniforms:{breakLight:{value:0}},
    vertexShader:`
      varying vec2 uvv; varying vec3 n, world;
      void main(){
        uvv=uv;
        vec4 w=modelMatrix*vec4(position,1.);
        world=w.xyz; n=normalize(mat3(modelMatrix)*normal);
        gl_Position=projectionMatrix*viewMatrix*w;
      }`,
    fragmentShader:`
      uniform float breakLight;
      varying vec2 uvv; varying vec3 n,world;
      float noise(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      void main(){
        vec3 ray=normalize(cameraPosition-world);
        float rim=pow(1.-abs(dot(normalize(n),ray)),2.2);
        float edge=pow(abs(uvv.x-.5)*2.,9.);
        float u=uvv.x+ray.x*.18;
        float r1=exp(-pow((u-.13-uvv.y*.018)/.020,2.));
        float r2=exp(-pow((u-.88+uvv.y*.030)/.028,2.));
        float r3=exp(-pow((u-.37+uvv.y*.23)/.012,2.))*.18;
        float line=max(r1,max(r2,r3));
        float stain=pow(max(0.,sin(42.*uvv.x+sin(uvv.y*20.)*.34)
          *cos(27.*uvv.y+sin(uvv.x*31.))),4.)*.048;
        float fleck=noise(floor(uvv*vec2(108.,271.)));
        float flecks=step(.92,fleck)*.035*(.7+.4*sin(uvv.x*91.));
        float fog=.13*pow(1.-uvv.y,6.);
        float a=.045+rim*.39+edge*.23+line*.33+fog+flecks+stain;
        vec3 c=mix(vec3(.43,.63,.77),vec3(.84,.97,1.),clamp(line*.9+edge*.39+breakLight*.11,0.,1.));
        gl_FragColor=vec4(c,a);
        #include <colorspace_fragment>
      }`
  });
}
function curvedGeometry(shape=null){
  const g=shape?new T.ShapeGeometry(shape):new T.PlaneGeometry(2*W,TOP-B,48,40).translate(0,(TOP+B)/2,0);
  const p=g.attributes.position, uv=g.attributes.uv;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i);
    p.setZ(i,paneZ(x));
    uv.setXY(i,(x+W)/(2*W),(y-B)/(TOP-B));
  }
  g.computeVertexNormals();return g;
}
function outlineShape(){
  const shape=new T.Shape();
  shape.moveTo(-W,B);
  for(let i=1;i<=48;i++)shape.lineTo(-W+i*2*W/48,B);
  shape.lineTo(W,TOP);
  for(let i=1;i<=48;i++)shape.lineTo(W-i*2*W/48,TOP);
  shape.closePath();
  return shape;
}
const holePoints=range(20,i=>{
  const a=i/20*Math.PI*2;
  const r=.80+.25*grain(i+26);
  return [Math.max(-.58,Math.min(.965,impact[0]+Math.cos(a)*.73*r)),
    Math.max(.057,impact[1]+Math.sin(a)*1.02*r)];
});
const breachHole=holePoints.map(([x,y])=>[Math.max(-.68,x-.31*Math.max(0,(.535-x))),y]);
const sillCatchHole=breachHole.map(([x,y],i)=>{
  if(i===12)return [-.576,B+.0002];
  return y===.057?[x,B+.0002]:[x,y];
});
const bowAt=(x,y)=>.077*Math.exp(-((x-impact[0])**2+(y-impact[1])**2)/.075);

function crackFrom(edge,index){
  const [x,y]=edge,dx=x-impact[0],dy=y-impact[1];
  return [[Math.min(.997,x+dx*.13),Math.max(.031,y+dy*.22)],
    [Math.max(-.97,Math.min(.997,x+dx*.43)),Math.max(.031,y+dy*.46+(.02*grain(index)))]];
}

function makeBroken(group,material,detail,outline){
  const shape=outlineShape();
  const path=new T.Path();
  [...outline].reverse().forEach(([x,y],i)=>i?path.lineTo(x,y):path.moveTo(x,y));path.closePath();
  shape.holes.push(path);
  const panel=obj(group,curvedGeometry(shape),material);
  panel.renderOrder=12;
  const lineMat=new T.LineBasicMaterial({color:'#beebff',transparent:true,opacity:detail?.53:.75,depthWrite:false});
  const makeLine=(segments,flex=false)=>{
    const points=segments.map(([x,y])=>v(x,y,paneZ(x)+.006+(flex?bowAt(x,y):0)));
    const line=new T.Line(new T.BufferGeometry().setFromPoints(points),lineMat);
    line.renderOrder=13;group.add(line);return line;
  };
  const perimeter=makeLine([...outline,outline[0]]);
  const contactCracks=[];
  const cracks=range(8,i=>{
    const [x,y]=outline[i*2];
    const dx=x-impact[0],dy=y-impact[1];
    if(detail){
      const end=crackFrom([x,y],i);
      const fork=[impact[0]+dx*.41+.026*(grain(i+13)-.5),impact[1]+dy*.44-.018];
      contactCracks.push(makeLine([impact,fork,[x,y],...end],true));
      if(i%2===0)contactCracks.push(makeLine([fork,[fork[0]+.071,fork[1]+.076]],true));
      return makeLine([[x,y],...end]);
    }
    return makeLine([[x,y],[Math.min(.999,x+dx*.13),Math.max(.031,y+dy*.22)],
      [Math.max(-.97,Math.min(.999,x+dx*.43)),Math.max(.031,y+dy*.46)]]);
  });
  const broken=[panel,perimeter,...cracks];
  if(detail){
    const positions=[];
    outline.forEach(([ax,ay],i)=>{
      const [bx,by]=outline[(i+1)%outline.length];
      const a=[ax,ay,paneZ(ax)],b=[bx,by,paneZ(bx)];
      const backA=[ax,ay,a[2]-.014],backB=[bx,by,b[2]-.014];
      positions.push(...a,...b,...backB,...a,...backB,...backA);
    });
    const edge=new T.BufferGeometry();
    edge.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    edge.computeVertexNormals();
    broken.push(obj(group,edge,new T.MeshStandardMaterial({
      color:'#a2bfcb',metalness:.20,roughness:.22,side:T.DoubleSide,
    })));
  }
  return {broken,contactCracks};
}
const curve=(y,delta=0)=>range(16,i=>{
  const x=-W+i*2*W/15;return [x,y,paneZ(x)+delta];
});
function makePod(scene, x, palette, hero=false, safe=false, breachDetail=false, opening=holePoints){
  const group=new T.Group(); group.position.x=x;scene.add(group);
  const {steel,seal,sill,rim,wall,meshMat,light,glass}=palette;
  const rearZ=-.72;
  box(group,wall,0,1.34,rearZ,2.19,2.75,.19);
  for(let i=0;i<6;i++){
    box(group,steel,-.97+i*.39,1.35,rearZ+.102,.038,2.57,.019);
    box(group,seal,-.951+i*.39,1.32,rearZ+.114,.008,2.53,.013);
  }
  for(const side of [-1,1]){
    box(group,steel,side*1.078,1.31,.19,.16,2.63,1.93);
    box(group,seal,side*1.048,1.29,1.13,.055,2.6,.14);
    box(group,rim,side*1.094,1.31,1.10,.042,2.61,.047);
    for(const y of [.15,.51,1.3,2.15,2.56]){
      const screw=obj(group,new T.CylinderGeometry(.025,.026,.027,10),rim,[side*1.10,y,1.177]);
      screw.rotation.x=Math.PI/2;
    }
  }
  box(group,sill,0,-.098,.25,2.18,.195,2.22);
  box(group,steel,0,2.69,.24,2.22,.15,2.12);
  pipe(group,steel,curve(2.633,.016),.084);
  pipe(group,rim,curve(2.626,.088),.020);
  pipe(group,seal,curve(2.557,.013),.037);
  pipe(group,steel,curve(-.045,.035),.087);
  pipe(group,rim,curve(-.031,.10),.022);
  pipe(group,seal,curve(.004,.024),.035);
  box(group,seal,0,2.577,.78,.92,.080,.34);
  box(group,safe?palette.safeLight:light,0,2.540,.78,.75,.033,.18);
  if(safe)box(group,palette.safeLight,0,2.617,1.386,.18,.032,.033);
  box(group,seal,0,.004,.90,.52,.019,.146);
  for(let i=0;i<9;i++)box(group,meshMat,-.218+i*.055,.015,.90,.025,.015,.138);
  for(const side of [-1,1])box(group,steel,side*.73,.017,.17,.040,.033,1.91);
  const panel=obj(group,curvedGeometry(),glass);
  panel.renderOrder=12;
  const panePos=panel.geometry.attributes.position;
  const flatZ=range(panePos.count,i=>panePos.getZ(i));
  const {broken,contactCracks}=hero?makeBroken(group,glass,breachDetail,opening):{broken:[],contactCracks:[]};
  return {group,panel,broken,contactCracks,panePos,flatZ};
}
function makeRoom(scene,palette,aisleMarks){
  const {steel,seal,sill,rim,wall,warning,light}=palette;
  const extra=ROSTER_LAP_LENGTH;
  const off=-7.38-extra/2, extend=13+extra;
  box(scene,wall,off,2.36,-1.49,27+extend,5.3,.28);
  box(scene,seal,off,3.91,-1.10,28+extend,.22,.75);
  box(scene,rim,off,3.77,-.81,28+extend,.028,.062);
  box(scene,sill,off,floorY-.09,5,29+extend,.18,16);
  box(scene,seal,off,3.45,-.49,28+extend,.22,2.9);
  const first=-25-extra;
  for(let x=first;x<=12;x+=1.27){
    box(scene,steel,x,1.84,-1.29,.205,3.65,.21);
    box(scene,rim,x+.108,2.03,-1.15,.021,3.11,.027);
  }
  for(let i=0;i<3;i++)pipe(scene,steel,[[first-2,3.04+i*.105,-.79],[-4,3.04+i*.105,-.79],[4,3.04+i*.105,-.79],[14,3.04+i*.105,-.79]],.028);
  for(let x=first+1;x<=10;x+=2.6){
    box(scene,steel,x,3.085,.784,.92,.121,.335);
    box(scene,warning,x,3.015,.784,.73,.022,.23);
    box(scene,light,x,3.28,-.11,.42,.022,.10);
  }
  for(let i=0;i<11;i++)box(scene,seal,off,floorY+.006,1.58+i*.71,28+extend,.012,.013);
  for(let i=-22-Math.ceil(extra/1.14);i<=9;i++)box(scene,seal,i*1.14,floorY+.006,6.2,.019,.012,10.8);
  for(let i=0;aisleMarks&&i<32+Math.ceil(extra);i++){
    const stripe=box(scene,i%2===0?palette.paint:seal,-23.5-extra+i,floorY+.013,2.38,.6,.017,.102);
    stripe.rotation.y=.36;
  }
}

function bloodMaterial(){
  return new T.MeshStandardMaterial({color:'#8c2c32',roughness:.93,side:T.DoubleSide,
    polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-3});
}
function glassTransferMaterial(){
  const canvas=document.createElement('canvas');
  const size=128;
  canvas.width=canvas.height=size;
  const context=canvas.getContext('2d');
  const image=context.createImageData(size,size);
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const pixel=j*size+i,k=pixel*4,x=2*i/size-1,y=2*j/size-1;
    const body=Math.exp(-((x+.11+.2*y)**2/.22+(y+.03)**2/.13));
    const dragged=Math.exp(-((x-.26-.29*y)**2/.19+(y-.14)**2/.07));
    const edge=.19*Math.sin(39*y+13*x)+.15*grain(pixel+49);
    const wet=Math.max(0,body+.75*dragged-.19+edge*body);
    image.data[k]=92+grain(pixel+19)*27;
    image.data[k+1]=26+grain(pixel+7)*16;
    image.data[k+2]=31+grain(pixel+79)*12;
    image.data[k+3]=Math.min(.82,wet)*230;
  }
  context.putImageData(image,0,0);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  return new T.MeshStandardMaterial({map,transparent:true,depthWrite:false,roughness:.52,side:T.DoubleSide});
}
function mark(parent,material,x,y,z,rx,ry,onFloor=false){
  const shape=new T.Shape();
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,r=.72+grain(i+17)*.27;
    const px=Math.cos(a)*rx*r,py=Math.sin(a)*ry*r;
    if(i===0)shape.moveTo(px,py);else shape.lineTo(px,py);
  }
  shape.closePath();
  const m=obj(parent,new T.ShapeGeometry(shape),material,[x,y,z]);
  if(onFloor)m.rotation.x=-Math.PI/2;
  m.renderOrder=15;
  return m;
}
function shardGeometry(i){
  const q=.75+grain(i+43)*.47;
  const a=[-q,-.30,.016],b=[-.21,-.88,-.011],c=[.47,-.54,-.017],d=[.40,.78,.032],e=[-.52,.42,.013];
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...a,...c,...d,...a,...d,...e],3));
  g.computeVertexNormals();return g;
}
function thickShard(i){
  const outline=new T.Shape();
  const count=3+i%4;
  for(let n=0;n<count;n++){
    const angle=n/count*Math.PI*2+.24*grain(i*11+n);
    const radius=.43+.63*grain(i*17+n+55);
    const x=Math.cos(angle)*radius,y=Math.sin(angle)*radius*(.72+.41*grain(i+20));
    if(n)outline.lineTo(x,y);
    else outline.moveTo(x,y);
  }
  outline.closePath();
  return new T.ExtrudeGeometry(outline,{depth:.078,bevelEnabled:false,steps:1}).translate(0,0,-.039);
}

function shardSet(scene,shadeTexture,blood,detail,transfer,opening){
  const m=new T.MeshPhysicalMaterial({color:'#aee1f6',metalness:.20,roughness:.20,
    transparent:true,opacity:.40,side:T.DoubleSide,depthWrite:false,clearcoat:.59});
  const lineMat=new T.LineBasicMaterial({color:'#caefff',transparent:true,opacity:.75,depthWrite:false});
  const shades=[];
  const items=range(49,i=>{
    const g=new T.Group();scene.add(g);
    const geometry=detail?thickShard(i):shardGeometry(i);
    const mesh=obj(g,geometry,m);
    mesh.renderOrder=16;
    const edge=new T.LineSegments(new T.EdgesGeometry(geometry,15),lineMat);edge.renderOrder=17;g.add(edge);
    if(i<7){
      const stain=detail?obj(g,new T.PlaneGeometry(.57,.62),transfer,[-.20,-.19,.041]):
        mark(g,blood,-.20,-.19,.038,.29,.34);
      stain.rotation.z=.10*i;stain.renderOrder=18;
    }
    const shadeMat=new T.MeshBasicMaterial({map:shadeTexture,opacity:.55,transparent:true,depthWrite:false});
    const shadow=obj(scene,new T.PlaneGeometry(1,1),shadeMat);
    shadow.rotation.x=-Math.PI/2;
    shades.push(shadow);
    return g;
  });
  return {items,shades,detail,opening};
}
function animateShards({items,shades,detail,opening},f,blocking){
  const t=(f-HIT+(detail?.65:0))/30;
  for(let i=0;i<items.length;i++){
    const g=items[i],shadow=shades[i],on=f>=HIT&&!blocking;
    g.visible=shadow.visible=on;
    if(!on)continue;
    const a=grain(i+33), b=grain(i+73), c=grain(i+99);
    const border=opening[i%opening.length];
    const start=detail&&i<10
      ?[i%3===0?-.33-.12*a:.46+.26*a,.28+.37*b]
      :detail
      ?[T.MathUtils.lerp(impact[0],border[0],.15+.72*a),T.MathUtils.lerp(impact[1],border[1],.17+.76*b)]
      :i<16?impact:border;
    const size=i<10?.075+.085*c:.012+.052*c;
    const endY=floorY+size*.58;
    const dy=.58+1.9*b;
    const fall=(dy+Math.sqrt(dy*dy+19.6*(start[1]-endY)))/9.8;
    const air=Math.min(t,fall);
    const aft=Math.max(0,t-fall);
    const slide=air+.105*(1-Math.exp(-aft*7));
    const vx=detail&&i<10?(start[0]<0?-1:1)*(.94+a*1.40):(a-.52)*(i<10?4.4:3.0);
    const vz=.53+3.8*c;
    const x=start[0]+vx*slide,z=paneZ(start[0])+vz*slide;
    const y=aft?endY+.10*Math.abs(Math.sin(aft*22))*Math.exp(-aft*7):start[1]+dy*air-4.9*air*air;
    g.position.set(x,y,z);g.scale.setScalar(size);
    g.rotation.set(i+air*(7+c*8),i*.71+air*(11+a*4),i*1.9+air*(7+b*10));
    if(aft>.22)g.rotation.x=Math.PI/2;
    shadow.position.set(x,floorY+.016,z);
    shadow.scale.setScalar((.18+size)*(1+Math.max(0,y-endY)*.36));
    shadow.material.opacity=.48/(1+Math.max(0,y-endY)*3);
  }
}
export function makeContainment(scene,{lineup=true,slots=CONTAINMENT_ROSTER,detailed=[],runnerReveal=false,
  breachDetail=false,clearSill=false,aisleMarks=true}={}){
  const palette={
    steel:metalTexture([86,99,116],1.6,.035,.72), rim:metalTexture([151,162,168],1.2,.018,.52),
    wall:metalTexture([65,51,54],.47,.052,.87), sill:metalTexture([63,72,82],1.32,.043,.93),
    meshMat:mat('#8e9ca3'),seal:mat('#15161d',1),light:basic('#effaff'),warning:basic('#dd5039'),
    paint:mat('#736344',.91),glass:paneMaterial(),safeLight:basic('#91dbaa'),
  };
  makeRoom(scene,palette,aisleMarks);
  const runnerWall=runnerReveal?new T.Group():null;
  if(runnerWall){
    runnerWall.visible=false;
    scene.add(runnerWall);
    box(runnerWall,palette.wall,0,1.55,8,14,3.4,.18);
    for(let x=-6;x<=6;x+=1.5){
      box(runnerWall,palette.steel,x,1.53,7.84,.095,3.3,.16);
      box(runnerWall,palette.sill,x+.75,.42,7.81,1.34,.89,.09);
    }
    pipe(runnerWall,palette.steel,[[-7,2.18,7.78],[7,2.18,7.78]],.045);
  }
  const repeat=group=>{
    const copy=group.clone(true);
    copy.position.x-=ROSTER_LAP_LENGTH;
    scene.add(copy);
  };
  const opening=clearSill?sillCatchHole:breachDetail?breachHole:holePoints;
  const hero=makePod(scene,0,palette,true,false,breachDetail,opening);
  const cast=[];
  if(!lineup){
    makePod(scene,-2.46,palette);
    makePod(scene,2.46,palette);
  }else{
    makePod(scene,-ROSTER_LAP_LENGTH,palette);
    for(const slot of slots){
      if(slot.x===0)continue;
      const pod=makePod(scene,slot.x,palette,false,slot.id==='safe');
      repeat(pod.group);
      if(slot.id!=='safe'&&!detailed.includes(slot.id)){
        const threat=buildPassingThreat(scene,slot);
        cast.push(threat);
        repeat(threat.root);
      }
    }
  }
  const blood=bloodMaterial();
  const transfer=breachDetail?glassTransferMaterial():null;
  const smear=breachDetail?obj(scene,new T.PlaneGeometry(.29,.17),transfer,
    [impact[0],impact[1],paneZ(impact[0])+.016]):
    mark(scene,blood,impact[0],impact[1],paneZ(impact[0])+.016,.122,.071);
  if(breachDetail)smear.renderOrder=15;
  smear.rotation.z=.28;
  const stains=[mark(scene,blood,.421,.042,1.329,.116,.043,true),
    mark(scene,blood,.44,floorY+.017,1.85,.086,.054,true),
    mark(scene,blood,.71,floorY+.018,2.31,.032,.024,true)];
  const cleanRim=mark(scene,blood,.914,.24,paneZ(.914)+.014,.061,.092);
  stains.push(cleanRim);
  const shade=circularFade('0,3,10');
  const dynamicShadow=obj(scene,new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:shade,transparent:true,opacity:.77,depthWrite:false}));
  dynamicShadow.rotation.x=-Math.PI/2; dynamicShadow.scale.set(1.9,1.5,1);
  const mistTexture=circularFade('153,197,229');
  const fog=range(11,i=>{
    const mist=obj(scene,new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
      map:mistTexture,transparent:true,opacity:.104,depthWrite:false,
      blending:T.AdditiveBlending,
    }));
    mist.position.set(-6+i*1.27,.109,1.62+i%3*.15);
    mist.scale.set(2.0,.22+.11*grain(i+9),1);
    mist.renderOrder=5;
    return mist;
  });
  const alarm=new T.PointLight('#ff462b',17,12,2);
  alarm.position.set(-2.2,3.38,1.7);scene.add(alarm);
  return {hero,smear,stains,fog,cast,shards:shardSet(scene,shade,blood,breachDetail,transfer,opening),
    alarm,dynamicShadow,palette,runnerWall};
}
export function updateContainment(set,rig,f,blocking,frame,cameraX,decoy='mimic'){
  const broken=f>=HIT&&!blocking;
  const bow=f===90&&!blocking;
  set.hero.panel.visible=!broken;
  set.hero.broken.forEach(m=>m.visible=broken);
  set.hero.contactCracks.forEach(m=>m.visible=bow);
  if(set.hero.bowed!==bow){
    set.hero.bowed=bow;
    const p=set.hero.panePos;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i);
      const push=bow?bowAt(x,y):0;
      p.setZ(i,set.hero.flatZ[i]+push);
    }
    p.needsUpdate=true;set.hero.panel.geometry.computeVertexNormals();
  }
  set.smear.visible=bow;
  set.smear.position.z=paneZ(impact[0])+(bow?.083:.016);
  set.stains.forEach(m=>m.visible=broken);
  set.fog.forEach((mesh,i)=>{
    mesh.position.x=cameraX-6+i*1.27+Math.sin(f*.051+i*2.1)*.52;
    mesh.material.opacity=.082+.033*Math.sin(i+f*.095);
  });
  const tease=frame-28;
  set.cast.forEach(({head,id},i)=>{
    if(!head)return;
    if(id===decoy){
      const mimic=id==='mimic';
      const tilt=mimic?.29:.17;
      head.rotation.z=(mimic?-.112:0)+key(tease,[[60,0],[66,0],[73,tilt,true],[79,tilt],[85,.06,true],[98,.06]]);
      head.rotation.y=mimic?.11+.15*key(tease,[[65,0],[75,1,true],[98,1]]):.028*Math.sin(tease*.19);
    }else head.rotation.z=.018*Math.sin(frame*.084+i);
  });
  set.alarm.position.x=f<45?cameraX-1.8:f>=129?key(f,[[129,-3],[150,.3],[179,3.6]]):-2.2;
  set.alarm.intensity=f>=91?26+8*Math.sin((f-91)*.37):17;
  const chest=rig.torso.position;
  set.dynamicShadow.position.set(chest.x,.013,chest.z-.14);
  animateShards(set.shards,f,blocking);
}
