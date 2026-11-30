import {THREE} from '../../tools/remotion/scene-runtime.js';

const V = (x,y,z) => new THREE.Vector3(x,y,z);
const clamp = x => Math.max(0,Math.min(1,x));
const range = (t,a,b) => clamp((t-a)/(b-a));
const ease = (t,a,b) => {
  const p = range(t,a,b);
  return p*p*(3-2*p);
};
const mix = (a,b,p) => a+(b-a)*p;
export function walkBlocking(t,start,end,a,b,steps,options={}) {
  const dx=b[0]-a[0], dz=b[2]-a[2];
  const yaw=Math.atan2(dx,dz);
  const length=Math.hypot(dx,dz);
  const p=range(t,start,end);
  const s=p*steps;
  const cycle=Math.min(steps-1,Math.floor(s));
  const phase=s-cycle;
  const step=length/steps;
  const feet=[0,1].map(i=>{
    const planted=cycle%2===i;
    const station=(cycle+(planted?.42:-.58+2*ease(phase,0,.83)))*step;
    const lane=i?.103:-.103;
    const y=mix(a[1],b[1],clamp(station/Math.max(.001,length)))+.063
      +(planted?0:(options.lift??.087)*Math.sin(Math.PI*range(phase,0,.83)));
    return V(a[0]+Math.sin(yaw)*station+Math.cos(yaw)*lane,y,
      a[2]+Math.cos(yaw)*station-Math.sin(yaw)*lane);
  });
  const active=ease(p,0,.13)*(1-ease(p,.87,1));
  return {x:mix(a[0],b[0],p),y:mix(a[1],b[1],p)+.015*active*Math.sin(phase*Math.PI),
    z:mix(a[2],b[2],p),yaw,feet,swing:.94*active*Math.cos(s*Math.PI),
    lean:(options.lean??.035)*active,expression:options.expression??'focused'};
}
