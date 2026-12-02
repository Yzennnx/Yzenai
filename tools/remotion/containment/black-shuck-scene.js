import * as T from 'three';
import {key} from '../../../assets/stickman/motion-math.js';
import {blackShuckPaw} from '../../../assets/stickman/characters/black-shuck/source/black-shuck-rig.js';
import {paneZ} from './containment-room-scene.js';

export function breathPane(scene) {
  const geometry=new T.PlaneGeometry(1.05,.72,28,22).translate(-.055,.946,0);
  const points=geometry.attributes.position;
  for(let i=0;i<points.count;i++)points.setZ(i,paneZ(points.getX(i))+.011);
  geometry.computeVertexNormals();
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,
    uniforms:{cover:{value:0},spread:{value:0},age:{value:0}},
    vertexShader:`
      varying vec2 uvv;
      void main(){
        uvv=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader:`
      uniform float cover,spread,age;
      varying vec2 uvv;
      float rand(vec2 p){return fract(sin(dot(p,vec2(43.331,78.443)))*43758.5453);}
      float noise(vec2 p){
        vec2 a=floor(p), t=fract(p);
        t=t*t*(3.-2.*t);
        return mix(mix(rand(a),rand(a+vec2(1,0)),t.x),mix(rand(a+vec2(0,1)),rand(a+vec2(1)),t.x),t.y);
      }
      void main(){
        vec2 st=uvv-vec2(.51,.46+age*.021);
        float a=atan(st.y,st.x);
        float r=length(st*vec2(.86,1.13));
        float cloud=noise(uvv*9.+age*.10)*.59+noise(uvv*23.-age*.07)*.28+noise(uvv*41.)*.13;
        float width=spread*(.30+.08*sin(a*3.1)+.16*cloud);
        float core=1.-smoothstep(width*.43,width+.075,r);
        vec2 grid=uvv*vec2(95.,83.);
        float drops=step(.945,rand(floor(grid)))*(1.-smoothstep(.06,.38,length(fract(grid)-.5)));
        float tear=step(.96,rand(vec2(floor(uvv.x*217.),7.)))*.09*pow(uvv.y,.7);
        float alpha=cover*core*(.28+.66*cloud)+cover*.20*(drops+tear)*smoothstep(.32,.60,core);
        gl_FragColor=vec4(mix(vec3(.45,.57,.66),vec3(.77,.87,.91),cloud*.87),alpha);
        #include <colorspace_fragment>
      }
    `,
  });
  const layer=new T.Mesh(geometry,material);
  layer.renderOrder=19;
  scene.add(layer);
  return layer;
}

export function pawShadows(scene){
  const c=document.createElement('canvas');c.width=c.height=64;
  const ctx=c.getContext('2d');
  const ramp=ctx.createRadialGradient(32,32,1,32,32,31);
  ramp.addColorStop(0,'rgba(4,7,13,.94)');
  ramp.addColorStop(.48,'rgba(4,7,13,.48)');
  ramp.addColorStop(1,'rgba(4,7,13,0)');
  ctx.fillStyle=ramp;ctx.fillRect(0,0,64,64);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  return [false,true].flatMap(fore=>[-1,1].map(side=>{
    const shadow=new T.Mesh(new T.PlaneGeometry(.40,.47),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
    shadow.rotation.x=-Math.PI/2;
    shadow.renderOrder=3;
    scene.add(shadow);
    return {shadow,fore,side};
  }));
}
export function blackShuckCamera(camera,f){
  if(f<60){
    const push=key(f,[[0,0],[59,1,true]]);
    camera.position.set(-.56,-.023*push+1.14,5.17-.39*push);
    camera.lookAt(-.035,.88,.33);
    camera.fov=39.5;
  }else if(f<120){
    const push=key(f,[[60,0],[119,1,true]]);
    camera.position.set(-1.58+.11*push,.57-.045*push,3.88-.46*push);
    camera.lookAt(-.08,.60,.53+.18*push);
    camera.fov=34;
  }else{
    const push=key(f,[[120,0],[179,1,true]]);
    camera.position.set(-.31-.035*push,1.07,2.66-.28*push);
    camera.lookAt(-.122,.972+.042*push,1.04);
    camera.fov=32.5;
  }
  camera.updateProjectionMatrix();
}
export function setBlackShuckEffects(breath,shadows,f){
  const uniforms=breath.material.uniforms;
  uniforms.cover.value=key(f,[[119,0],[124,.11],[136,1.07,true],[143,.91],[155,.22,true],[164,.085],[179,.044]]);
  uniforms.spread.value=key(f,[[121,.26],[139,1,true],[179,1.08]]);
  uniforms.age.value=Math.max(0,(f-120)/30);
  breath.visible=uniforms.cover.value>.005;
  for(const {side,fore,shadow} of shadows){
    const paw=blackShuckPaw(f,side,fore);
    shadow.position.set(paw.x,.017,paw.z+.036);
    shadow.material.opacity=.78/(1+paw.y*21);
  }
}
