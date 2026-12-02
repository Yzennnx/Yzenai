import * as T from 'three';
import {key} from '../../../assets/stickman/motion-math.js';
import {buildRunner3D,poseRunnerBlocking} from '../../../assets/stickman/runner-3d.js';
import {floorY} from './containment-room-scene.js';

const runnerZ=4.45;
const feet=[new T.Vector3(.124,floorY+.059,runnerZ-.036),new T.Vector3(-.124,floorY+.059,runnerZ+.045)];

export function buildRunnerReveal(scene){
  const rig=buildRunner3D(scene);
  const keyLight=new T.DirectionalLight('#e1e7f5',2.1);
  keyLight.position.set(.9,2,2.5);
  keyLight.target.position.set(0,.9,runnerZ);
  scene.add(keyLight,keyLight.target);
  rig.root.visible=false;
  keyLight.visible=false;
  return {rig,keyLight};
}

export function runnerRevealCamera(camera,frame,longReveal){
  const shot=longReveal
    ?frame<47
      ?{start:0,end:46,x:.67,y:.72,z:1.79,push:.28,target:.63}
      :frame<82
        ?{start:47,end:81,x:.36,y:1.04,z:2.83,push:.25,target:1.01}
        :{start:82,end:119,x:.063,y:1.25,z:3.67,push:.080,target:1.25}
    :frame<9
    ?{start:0,end:8,x:.67,y:.72,z:1.79,push:.14,target:.63}
    :frame<21
      ?{start:9,end:20,x:.36,y:1.04,z:2.91,push:.18,target:1.01}
      :{start:21,end:29,x:.063,y:1.25,z:3.71,push:.032,target:1.25};
  const advance=key(frame,[[shot.start,0],[shot.end,shot.push]]);
  camera.position.set(shot.x,shot.y,shot.z+advance);
  camera.lookAt(0,shot.target,runnerZ);
  camera.fov=39;
}

export function poseRunnerReveal({rig,keyLight},frame,longReveal){
  const tremor=Math.sin(frame*.95)+.38*Math.sin(frame*1.71+.9);
  const secondary=Math.sin(frame*1.25+1.1);
  const bodyShake=longReveal?key(frame,[[0,.19],[12,.35],[40,.92,true],[65,1.15,true],[83,.78,true],[119,.85]]):1;
  const handShake=longReveal?key(frame,[[0,.50],[12,.88],[40,1.12,true],[119,1.04]]):1;
  const caughtBreath=longReveal?.021*Math.sin(Math.PI*key(frame,[[53,0],[73,.50],[89,1]])):0;
  poseRunnerBlocking(rig,{
    x:.008*tremor*bodyShake,y:floorY-.025+.008*secondary*bodyShake+caughtBreath,z:runnerZ,yaw:Math.PI+.10,
    lean:.08+.024*tremor*bodyShake,tilt:.018*secondary*bodyShake,headTurn:-.10,gaze:-.23,expression:'alarm',
    feet,floor:floorY,
    hands:[
      new T.Vector3(.195-.017*secondary*handShake,floorY+.71+.017*tremor*handShake,runnerZ-.13),
      new T.Vector3(-.211+.016*tremor*bodyShake,floorY+.65+.021*secondary*bodyShake,runnerZ-.16),
    ],
  });
  rig.root.visible=true;
  keyLight.visible=true;
  if(longReveal)return key(frame,[[0,1.12],[44,1.12],[45,.65],[47,.07],[49,.68],[50,1.12],
    [79,1.12],[80,.65],[82,.07],[84,.68],[85,1.12],[119,1.12]]);
  return key(frame,[[0,1.12],[7,1.12],[8,.38],[9,.07],[10,.32],[11,1.12],
    [19,1.12],[20,.38],[21,.07],[22,.32],[23,1.12],[29,1.12]]);
}
