import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, Composition, Html5Audio, Sequence, cancelRender, continueRender, delayRender,
  registerRoot, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {THREE, renderToStaticMarkup} from '../../tools/remotion/scene-runtime.js';
import {RunnerArm, RunnerLeg, Stickman} from '../../assets/stickman/Stickman.jsx';
import {CaptionTrack} from '../../assets/stickman/AtmosphereOverlay.jsx';
import {SurvivalRoulette} from '../../assets/stickman/SurvivalRoulette.jsx';
import {buildWater} from './basin-water.js';
import {runnerAction} from './runner-action.mjs';
import {AngleRunner} from './runner-angle-view.jsx';
import script from './script.json';
import captions from './assets/captions.json';

const unit = .008;
const deckHeight = 1.22;
const grabX = .62;
const grabY = deckHeight + .83;
const ramp = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const ease = (t, a, b) => {
  const n = ramp(t, a, b);
  return n * n * (3 - 2 * n);
};
const mix = (a, b, t) => a + (b - a) * t;
const boxGeometry = new THREE.BoxGeometry();
const paint = new Map();
function box(parent, xyz, size, color, lit = true) {
  const key = `${color}:${lit}`;
  if (!paint.has(key)) paint.set(key, lit
    ? new THREE.MeshStandardMaterial({color, roughness: .69, metalness: .22})
    : new THREE.MeshBasicMaterial({color}));
  const mesh = new THREE.Mesh(boxGeometry, paint.get(key));
  mesh.position.set(...xyz);
  mesh.scale.set(...size);
  parent.add(mesh);
  return mesh;
}

function sign(parent, label, x, y, z, width, color) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#19292d';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = color;
  ctx.lineWidth = 6;
  ctx.strokeRect(7, 7, 498, 114);
  ctx.font = 'bold 56px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = color;
  ctx.fillText(label, 256, 84, 445);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, width / 4), new THREE.MeshBasicMaterial({map}));
  mesh.position.set(x, y, z);
  parent.add(mesh);
}

function pump(scene, x, z, name) {
  const root = new THREE.Group();
  root.position.set(x, 1.77, z);
  scene.add(root);
  box(root, [0, -.54, -.01], [1.54, .25, .93], '#384c56');
  box(root, [0, -.04, -.12], [1.44, .97, .67], '#42575e');
  box(root, [0, .03, .24], [1.29, .86, .09], '#21353d');
  box(root, [-.55, .02, .32], [.17, .72, .07], '#5c6663');
  for (const [px, py] of [[-.55,-.27],[-.55,.28],[.53,-.29],[.53,.28]]) {
    box(root, [px, py, .368], [.052, .056, .034], '#b8b7a1');
  }
  const rim = new THREE.Mesh(new THREE.TorusGeometry(.34, .038, 10, 32),
    new THREE.MeshStandardMaterial({color: '#879a99', roughness: .45, metalness: .48}));
  rim.position.set(.11, -.015, .379);
  root.add(rim);
  const fan = new THREE.Group();
  fan.position.set(.11, -.015, .33);
  root.add(fan);
  for (let i = 0; i < 5; i++) {
    const angle = i * Math.PI * 2 / 5;
    box(fan, [.19 * Math.cos(angle), .19 * Math.sin(angle), 0], [.245, .098, .024], '#849f9c').rotation.z = angle + .2;
  }
  box(fan, [0, 0, .021], [.12, .12, .065], '#c2b99d');
  for (const dx of [-.23,-.115,0,.115,.23]) {
    box(root, [.11 + dx, -.015, .413], [.014, 2 * Math.sqrt(.315 ** 2 - dx ** 2), .014], '#73888a');
  }
  const lamp = box(root, [-.49, .40, .345], [.108, .087, .065], '#90faad', false);
  lamp.material = lamp.material.clone();
  sign(root, name, .10, .61, .315, 1.17, '#d5ddb5');
  return {root, fan, lamp};
}

function buildTrolley(bridge) {
  const cart = new THREE.Group();
  bridge.add(cart);
  box(cart, [0, .21, 0], [.66, .093, .428], '#687d78');
  box(cart, [.08, .32, 0], [.41, .158, .38], '#a17948');
  for (const z of [-.18,.18]) {
    box(cart, [-.295, .46, z], [.047, .58, .045], '#687d78');
    for (const x of [-.22,.22]) box(cart, [x, .075, z], [.14, .15, .08], '#182832');
  }
  box(cart, [-.295, .744, 0], [.067, .048, .424], '#9aab9b');
  return cart;
}

function buildBasin(scene) {
  scene.background = new THREE.Color('#111f28');
  scene.fog = new THREE.FogExp2('#253b45', .046);
  scene.add(new THREE.HemisphereLight('#bfdae4', '#354950', 1.52));
  const overhead = new THREE.DirectionalLight('#c2e1ea', 1.84);
  overhead.position.set(1, 6, 4);
  scene.add(overhead);
  box(scene, [0, -2.31, 5.1], [32, .45, 24], '#233a40');
  box(scene, [0, 1.10, -3.2], [30, 6.8, .38], '#4f646a');
  const ceiling = box(scene, [0, 4.50, -1.2], [30, .23, 6.5], '#344750');
  const ceilingBeams = [];
  box(scene, [0, .30, -2.96], [30, .19, .25], '#243b43');
  for (let x = -13.4; x <= 13.4; x += 2.05) {
    box(scene, [x, 1.78, -2.77], [.28, 5.35, .40], '#3a5059');
    box(scene, [x, 1.23, -2.53], [.32, .13, .1], '#9f9271');
    ceilingBeams.push(box(scene, [x, 4.26, -.34], [.23, .3, 5.6], '#37434c'));
    box(scene, [x + .55, 3.86, -2.7], [.67, .09, .12], '#bee0dd', false);
  }
  for (const [y, radius, color] of [[3.42,.19,'#57747a'], [3.11,.10,'#a07559']]) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 29, 16),
      new THREE.MeshStandardMaterial({color, metalness: .55, roughness: .48}));
    pipe.rotation.z = Math.PI / 2;
    pipe.position.set(0, y, -2.77);
    scene.add(pipe);
    for (let x = -10; x < 12; x += 2.6) box(scene, [x, y, -2.77], [.085, radius * 2.25, radius * 2.25], '#314751');
  }
  for (const x of [-5.65, 5.65]) {
    box(scene, [x, 3.0, 3.87], [.67, 7.0, .52], '#354b53');
    box(scene, [x, 2.71, 4.15], [.70, .14, .06], '#b29661');
  }
  for (const z of [2.85, 5.7, 8.5]) {
    box(scene, [0, 5.31, z], [23, .32, .32], '#384e55');
    box(scene, [0, 5.12, z], [23, .065, .49], '#516870');
    for (const x of [-4.1, 3.6]) box(scene, [x, 5.05, z], [.90, .06, .17], '#98bdc1', false);
  }

  const lamps = [];
  for (const x of [-4.8, -2.6, -.4, 1.8, 4, 6.2]) {
    box(scene, [x, -1.35, .98], [.61, .29, .38], '#223a41');
    const lens = box(scene, [x, -1.35, 1.20], [.48, .15, .06], '#b2fafa', false);
    lens.material = lens.material.clone();
    const cap = box(scene, [x, -1.195, 1.05], [.39, .029, .19], '#b2fafa', false);
    cap.material = lens.material;
    const light = new THREE.PointLight('#61d7da', 4, 3.8);
    light.position.set(x, -1.12, 1.37);
    scene.add(light);
    lamps.push({x, lens, light});
  }

  const bridge = new THREE.Group();
  bridge.position.set(-2.6, deckHeight, 0);
  scene.add(bridge);
  const nearRail = [];
  for (const z of [-.52, .52]) {
    box(bridge, [2.64, -.13, z], [5.42, .19, .13], '#273b43');
    const upper = box(bridge, [2.64, .83, z], [5.42, .064, .074], '#bc9b64');
    const middle = box(bridge, [2.64, .41, z], [5.42, .036, .053], '#6f7467');
    if (z > 0) nearRail.push(upper,middle);
    for (const x of [.06, 1.35, 2.68, 4.01, 5.26]) {
      const post = box(bridge, [x, .39, z], [.052, .84, .052], '#8b846f');
      if (z > 0) nearRail.push(post);
    }
  }
  const studyRail = [
    box(bridge, [3.75, .83, .52], [1.42, .064, .074], '#bc9b64'),
    box(bridge, [3.75, .41, .52], [1.42, .036, .053], '#6f7467'),
    box(bridge, [3.10, .40, .52], [.052, .84, .052], '#8b846f'),
    box(bridge, [4.39, .40, .52], [.052, .84, .052], '#8b846f'),
  ];
  for (const mesh of studyRail) mesh.visible = false;
  for (let i = 0; i < 57; i++) {
    box(bridge, [i * .095, -.025, 0], [.047, .063, 1.0], i % 7 === 0 ? '#667a7c' : '#51666c');
  }
  for (const z of [-.31, 0, .31]) box(bridge, [2.64,-.014,z], [5.36,.04,.024], '#65787a');
  box(scene, [-3.38, deckHeight - .12, -.96], [1.64, .24, 3.35], '#596b69');
  box(scene, [-3.44, 2.18, -2.83], [1.32, 2.18, .37], '#223e37');
  box(scene, [-3.44, 2.19, -2.628], [1.035, 1.89, .04], '#31584b');
  box(scene, [-3.44, 2.25, -2.60], [.64, .12, .05], '#adc69a');
  sign(scene, 'SERVICE', -3.44, 3.51, -2.54, 1.28, '#c8e8ac');
  sign(scene, 'INTAKE 02', -.54, 2.66, -2.92, 1.9, '#b6cbcd');
  const doorLight = new THREE.PointLight('#b1e680', 8, 5);
  doorLight.position.set(-3.46, 2.88, -2.08);
  scene.add(doorLight);
  box(scene, [-4.85, 1.1, -1.97], [1.68, .26, 1.45], '#526466');
  box(scene, [-1.52, 1.1, -1.98], [1.73, .26, 1.36], '#526466');
  const main = pump(scene, -4.85, -2.02, 'MAIN PUMP');
  const backup = pump(scene, -1.52, -2.04, 'BACKUP PUMP');
  box(scene, [-.36, -.035, -2.954], [2.98, .11, .05], '#dcaa43', false);
  sign(scene, 'HIGH WATER', -.36, .35, -2.81, .93, '#f3cc80');
  const cart = buildTrolley(bridge);

  const stairs = new THREE.Group();
  stairs.position.set(2.87, deckHeight, 0);
  scene.add(stairs);
  for (let i = 0; i < 8; i++) {
    box(stairs, [.19 + i * .22, i * .16, 0], [.22, .11, 1.03], '#637b81');
    box(stairs, [.09 + i * .22, i * .16 + .062, 0], [.023, .018, 1], '#c4ad75');
  }
  for (const z of [-.5, .5]) {
    box(stairs, [.99, .57, z], [2.22, .145, .071], '#364b54').rotation.z = .62;
    box(stairs, [.99, 1.44, z], [2.22, .059, .055], '#b4a277').rotation.z = .62;
    box(stairs, [.17, .46, z], [.054, .91, .054], '#b4a277');
    box(stairs, [1.76, 1.57, z], [.054, .91, .054], '#b4a277');
  }
  box(scene, [5.67, 2.22, -.25], [2.36, .22, 1.65], '#4c666c');
  sign(scene, 'STAIRS', 4.32, 3.44, -2.55, 1.35, '#e9d49c');

  const water = buildWater();
  scene.add(water.surface);
  const back = new THREE.Shape();
  back.moveTo(-8, 0);
  back.bezierCurveTo(-4.8, -.1, -3.7, -.99, -.9, -1.18);
  back.bezierCurveTo(1.1, -1.24, 3.3, -.76, 3.8, -.09);
  back.bezierCurveTo(2.9, .79, .5, 1.36, -2.1, .96);
  back.bezierCurveTo(-4.8, .67, -5.8, .14, -8, 0);
  const shadow = new THREE.Mesh(new THREE.ShapeGeometry(back), new THREE.MeshBasicMaterial({color: '#10282f'}));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -.64;
  shadow.position.z = .95;
  scene.add(shadow);
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(.026, 6, 5),
    new THREE.MeshBasicMaterial({color: '#c4e4db', transparent: true, opacity: .78, depthWrite: false}), 105);
  drops.frustumCulled = false;
  drops.renderOrder = 6;
  scene.add(drops);
  return {bridge, stairs, lights: lamps, water, drops, main, backup, cart, shadow, ceiling, ceilingBeams, nearRail, studyRail};
}

function rasterize(svg) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Could not rasterize an animation cel.'));
    image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
}

async function creatureCel(doc, id, bounds, width, height) {
  const art = doc.getElementById(id);
  const defs = doc.querySelector('defs');
  const [x, y, w, h] = bounds;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}">${defs.outerHTML}${art.outerHTML}</svg>`;
  const map = new THREE.Texture(await rasterize(svg));
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;
  return new THREE.Mesh(new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({map, alphaTest: .22, side: THREE.DoubleSide, toneMapped: false}));
}

function runnerCel(bridge) {
  const canvas = document.createElement('canvas');
  canvas.width = 452;
  canvas.height = 587;
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(200 * unit, 260 * unit),
    new THREE.MeshBasicMaterial({map, alphaTest: .28, toneMapped: false}));
  bridge.add(mesh);
  const ctx = canvas.getContext('2d');
  return {mesh, async draw(pose) {
    const image = await rasterize(renderToStaticMarkup(
      <svg xmlns="http://www.w3.org/2000/svg" width={452} height={587} viewBox="-100 -245 200 260">
        {pose.angleView ? <AngleRunner {...pose}/> : <Runner {...pose}/>}
      </svg>,
    ));
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0);
    map.needsUpdate = true;
  }};
}

function Runner({feet, direction, facing, hipY, lean, swing, armDrive, expression, contact, x, cartGrip, rear}) {
  const angle = lean * Math.PI / 180;
  const rotate = (x, y) => ({
    x: x * Math.cos(angle) - y * Math.sin(angle),
    y: hipY + x * Math.sin(angle) + y * Math.cos(angle),
  });
  const width = mix(23, 15, Math.abs(facing));
  const near = rotate(width, -61);
  const far = rotate(-width, -60);
  const armSwing = Math.max(-.65, Math.min(.65, swing / 46)) * armDrive;
  const wrist = (shoulder, angle) => ({x: shoulder.x + 59 * Math.sin(angle), y: shoulder.y + 59 * Math.cos(angle)});
  const nearWrist = wrist(near, armSwing + facing * .18 * armDrive);
  const farWrist = wrist(far, -armSwing + facing * .18 * armDrive);
  const rail = cartGrip ?? {x: (grabX - x) / unit, y: -(grabY - deckHeight) / unit};
  const reach = Math.atan2(rail.y - near.y, rail.x - near.x);
  const gripX = rail.x - 7 * Math.cos(reach);
  const gripY = rail.y - 7 * Math.sin(reach);
  const front = Math.abs(facing) < .57;
  return <>
    <RunnerLeg hip={9 * facing} hipY={hipY} foot={feet[0]} shoeDirection={direction} front={front} far/>
    <RunnerLeg hip={-9 * facing} hipY={hipY} foot={feet[1]} shoeDirection={direction} front={front}/>
    <RunnerArm shoulder={far} wrist={farWrist} far/>
    <g transform={`translate(0 ${hipY}) rotate(${lean}) translate(0 80)`}>
      {rear ? (
        <g stroke="#101820" strokeWidth="4" strokeLinejoin="round">
          <path d="M-23-145Q-31-139-29-125L-22-81H22L24-131 16-149Z" fill="#243447"/>
          <path d="M-25-145Q-5-155 17-150L19-140Q7-119-4-123-20-131-25-145Z" fill="#405a73"/>
          <path d="M-23-191Q-22-215 1-216 22-217 29-196 33-177 19-160 6-147-11-157-26-169-23-191Z" fill="#b9ccd9"/>
          <path d="M-20-194Q-17-208-6-211" fill="none" stroke="#e2eef0" strokeWidth="3"/>
          <path d="M-22-97L17-95" fill="none" stroke="#50677e" strokeWidth="2"/>
        </g>
      ) : front || expression === 'alert' || contact > .16 ? (
        <Stickman bodyOnly view={front ? 'front' : 'three-quarter'} expression={expression}
          facing={front ? 1 : direction} eyeX={front ? facing * 4 : 2} eyeY={expression === 'alert' ? 2 : 0}
          headTilt={expression === 'alert' ? 8 : -3} faceColors={['#f2f6e9','#c5d9d8','#678595']}/>
      ) : (
        <g transform={`scale(${direction} 1)`} stroke="#101820" strokeWidth="4" strokeLinejoin="round">
          <defs>
            <radialGradient id="profile-face" cx="64%" cy="28%" r="75%">
              <stop stopColor="#f2f6e9"/><stop offset=".62" stopColor="#c5d9d8"/>
              <stop offset="1" stopColor="#678595"/>
            </radialGradient>
          </defs>
          <path d="M-20-144Q-3-156 17-145L23-123 18-81H-22L-24-125Z" fill="#243447"/>
          <path d="M-22-143Q-32-137-26-121L-19-116-16-136Z" fill="#334f66"/>
          <path d="M16-142L17-113" stroke="#f5b82e" strokeWidth="3" strokeLinecap="round"/>
          <path d="M-24-183Q-26-209-8-215 12-219 24-202L27-187 30-179 23-173Q17-153 4-153-22-153-24-183Z" fill="url(#profile-face)"/>
          <ellipse cx="17" cy="-185" rx="3.4" ry="5.3" fill="#131c22" stroke="none"/>
          <path d="M11-194L21-191M16-166L22-166" fill="none" strokeWidth="3" strokeLinecap="round"/>
        </g>
      )}
    </g>
    <RunnerArm shoulder={near}
      wrist={{x:mix(nearWrist.x, gripX, contact), y:mix(nearWrist.y, gripY, contact)}}
      shape={contact >= .95 ? 'grip' : 'relaxed'} grip={contact}/>
  </>;
}

async function createView(canvas) {
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true});
  renderer.setSize(1080, 1920, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  const scene = new THREE.Scene();
  const set = buildBasin(scene);
  const camera = new THREE.PerspectiveCamera(46, 1080 / 1920, .09, 80);
  const lead = runnerCel(set.bridge);
  const response = await fetch(staticFile('leviathan-design.svg'));
  if (!response.ok) throw new Error('Could not load the Leviathan design sheet.');
  const doc = new DOMParser().parseFromString(await response.text(), 'image/svg+xml');
  const [profile, head] = await Promise.all([
    creatureCel(doc, 'leviathan-profile', [66, 130, 1152, 291], 23.8, 6.01),
    creatureCel(doc, 'leviathan-head', [415, 566, 727, 363], 6.37, 3.18),
  ]);
  scene.add(profile, head);
  return {renderer, scene, camera, set, lead, profile, head};
}

function setCamera(camera, t, leadX) {
  let eye, aim, lens;
  if (t < 6) {
    eye = [-4.60, 2.03, 1.62 - .18 * ease(t, 4, 6)];
    aim = [-4.78, 1.94, -1.72];
    lens = 47;
  } else if (t < 8) {
    eye = [.06, .51, -1.19];
    aim = [-.36, .08, -2.94];
    lens = 53;
  } else if (t < 10) {
    const reveal = ease(t, 8, 10);
    eye = [mix(-2.15,-1.59,reveal), 3.49, mix(10.65,10.17,reveal)];
    aim = [.29, 1.96, -.62];
    lens = 56;
  } else if (t < 12) {
    eye = [-.45, 7.25, 2.16];
    aim = [-.45, -.54, -.52];
    lens = 65;
  } else if (t < 14 || (t >= 21 && t < 21.53)) {
    eye = [-1.29, 2.38, .92];
    aim = [-1.45, 1.94, -1.75];
    lens = 48;
  } else if (t < 16.18) {
    eye = [1.85, .78, mix(4.77,4.32,ease(t,14,16.18))];
    aim = [1.32, .56, -.46];
    lens = 47;
  } else if (t < 17) {
    eye = [1.39, .67, 5.98];
    aim = [.72, .98, .18];
    lens = 47;
  } else if (t < 21) {
    const shake = .073 * Math.exp(-6 * Math.abs(t - 19.25)) * Math.sin(t * 62);
    eye = [.40 + shake, 4.05 + shake, 13.9];
    aim = [.50, 1.10, -.29];
    lens = 55;
  } else {
    eye = [leadX + 1.46, 2.92, 5.13];
    aim = [leadX - .33, 1.96, .12];
    lens = 44;
  }
  camera.position.set(...eye);
  camera.lookAt(...aim);
  camera.fov = lens;
  camera.updateProjectionMatrix();
}

const drop = new THREE.Object3D();
function splash(mesh, t, x, impact) {
  const age = t - impact;
  mesh.visible = age >= 0 && age < 1.2;
  if (!mesh.visible) return;
  for (let i = 0; i < mesh.count; i++) {
    const flight = age - (i % 13) * .017;
    const heading = i * 2.39996;
    const speed = .8 + (i % 9) * .31;
    const lift = 1.7 + (i % 8) * .31;
    const y = .04 + lift * flight - 4.7 * flight * flight;
    drop.position.set(x + Math.cos(heading) * speed * flight, y, .26 + Math.sin(heading) * speed * flight);
    drop.scale.setScalar(flight > 0 && y > 0 ? .46 + (i % 4) * .34 : 0);
    drop.updateMatrix();
    mesh.setMatrixAt(i, drop.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
}

async function drawFrame(view, t) {
  const {renderer, scene, camera, set, lead, profile, head} = view;
  const runnerTime = t < 9 ? 2.93 : t < 12 ? mix(2.95,5.23,ramp(t,9,12))
    : t < 17 ? 5.23 : t < 21 ? mix(7.02,10.71,ramp(t,17,21))
    : mix(10.71,12.24,ramp(t,21.53,23));
  const pose = runnerAction(runnerTime, unit);
  setCamera(camera, t, pose.x);
  const lift = ease(t, 16.77, 18.37);
  const release = ease(t, 19.36, 20.82);
  const angle = .23 * lift * (1 - .76 * release);
  set.bridge.rotation.z = angle;
  set.stairs.rotation.z = -.99 * ease(t, 18.39, 19.76);
  set.stairs.position.y = deckHeight + .39 * ease(t, 17.62, 18.4) - 2.24 * ease(t, 18.58, 20.17);
  set.stairs.position.x = 2.87 + .5 * ease(t, 18.58, 19.85);
  lead.mesh.position.set(pose.x + 2.6, .92, .552);

  const cartProgress = ease(t, 8.29, 8.89);
  set.cart.position.set(.81 + .17 * cartProgress, 0, .16 - .41 * cartProgress);
  const push = ease(t, 8.08, 8.29) * (1 - ease(t, 8.83, 9.05));
  if (push > 0) {
    set.bridge.updateMatrixWorld();
    const handle = set.cart.localToWorld(new THREE.Vector3(-.295,.744,.035));
    const ray = handle.sub(camera.position);
    const onCel = ray.multiplyScalar((.552 - camera.position.z) / ray.z).add(camera.position);
    pose.cartGrip = {x: (onCel.x - pose.x) / unit, y: (deckHeight - onCel.y) / unit};
    pose.contact = push;
    pose.lean += 19 * push;
    pose.hipY += 7 * push;
  }
  pose.rear = t >= 8 && t < 10;
  const winding = ramp(t, 4.71, 5.80);
  set.main.fan.rotation.z = -21 * (Math.min(t, 4.71) + 1.09 * (winding - winding * winding / 2));
  set.main.lamp.material.color.set(t < 4.71 ? '#9efaac' : '#344940');
  set.backup.fan.rotation.z = -15 * (ramp(t, 12, 21) * 9);
  set.backup.lamp.material.color.set(t < 12 ? '#3a5146' : t < 21 ? '#b1ffb4' : '#ff4e42');
  set.backup.root.position.y = 1.77 + (t >= 12 && t < 21 ? .015 * Math.sin((t - 12) * 27) : 0);

  const shoulder = mix(-9, .48, ease(t, 9.7, 17.7)) + 1.9 * ease(t, 18.4, 22.7);
  profile.rotation.z = .09 * lift * (1 - release);
  const contactX = shoulder + 1.05;
  const underside = deckHeight - .14 + Math.sin(angle) * (contactX + 2.60);
  const crest = 2.78 * Math.cos(profile.rotation.z) + 4.05 * Math.sin(profile.rotation.z);
  const shoulderY = mix(-3.25, underside - crest,
    ease(t, 15.88, 16.83) * (1 - ease(t, 19.12, 21.27)));
  profile.position.set(shoulder - 3, shoulderY, .13);
  profile.visible = t >= 16.18;
  head.visible = t >= 14 && t < 16.18;
  head.position.set(mix(.58,1.30,ease(t,14.5,16.18)), -1.45 + 1.23 * ease(t, 14, 16.13), .12);
  head.rotation.y = mix(.20,-.33,ease(t,14.43,16.10));
  set.shadow.visible = t >= 10 && t < 12;
  set.ceiling.visible = !set.shadow.visible;
  for (const beam of set.ceilingBeams) beam.visible = set.ceiling.visible;
  set.shadow.position.x = mix(-7.7, -.53, ramp(t, 10.0, 12));
  const surge = .25 * ease(t,10,16) + .95 * lift * (1 - .77 * ease(t, 19.39, 22.5));
  set.water.surface.position.y = mix(-.16,.13,ease(t,5.78,7.81));
  set.water.uniforms.time.value = t;
  set.water.uniforms.shoulder.value = shoulder;
  set.water.uniforms.surge.value = surge;
  for (const {x, lens, light} of set.lights) {
    const leadingEdge = t < 12 ? set.shadow.position.x + 3.78 : shoulder + 4.45;
    const cover = t < 10 ? 0 : ease(leadingEdge, x - .31, x + .32);
    lens.material.color.set('#b2fafa').lerp(new THREE.Color('#315456'), cover * .93);
    light.intensity = 4 * (1 - cover * .95);
  }
  splash(set.drops, t, t < 19.35 ? shoulder : 3.72, t < 19.35 ? 16.87 : 19.36);
  await lead.draw(pose);
  renderer.render(scene, camera);
}

const angleNames = ['Rear three-quarter', 'Side', 'Front three-quarter', 'Overhead'];
const angleViews = ['rear', 'side', 'front', 'overhead'];
const angleLength = 3.60;

async function drawAngleFrame(view, time, index) {
  const {renderer, scene, camera, set, lead, profile, head} = view;
  const sideStudy = index === 4;
  const angleView = sideStudy ? 'side' : angleViews[index];
  const t = index === 3 ? time + 1.12 : time;
  const pose = runnerAction(2.95 + Math.max(0, t - .86), unit);
  const push = ease(t, .05, .26) * (1 - ease(t, .73, .86));
  const shove = ease(t, .26, .77);
  const catchRail = ease(t, 2.79, 3.15);
  set.bridge.rotation.z = .044 * ease(t, 3.13, 3.46);
  set.cart.position.set(.81 + .15 * shove, 0, .24 - (sideStudy ? .54 : .42) * shove);
  for (const mesh of set.nearRail) mesh.visible = !sideStudy;
  for (const mesh of set.studyRail) mesh.visible = sideStudy;
  set.ceiling.visible = index !== 3;
  for (const beam of set.ceilingBeams) beam.visible = set.ceiling.visible;
  set.shadow.visible = set.drops.visible = profile.visible = head.visible = false;
  set.water.uniforms.time.value = t;
  set.water.uniforms.surge.value = .12;

  const offsets = [[-3.03,3.15,3.87], [.04,2.45,4.31], [3.58,2.83,3.89], [.20,5.83,1.37], [.08,2.93,4.56]];
  const [x, y, z] = offsets[index];
  camera.position.set(pose.x + x, y, z);
  camera.lookAt(pose.x + .24, index === 3 ? 1.38 : 2.00, .08);
  camera.fov = index === 3 ? 52 : 42;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();

  set.bridge.updateMatrixWorld();
  lead.mesh.position.set(pose.x + 2.60, .91, .06);
  lead.mesh.quaternion.copy(set.bridge.quaternion).invert().multiply(camera.quaternion);
  const center = set.bridge.localToWorld(lead.mesh.position.clone()).applyMatrix4(camera.matrixWorldInverse);
  const local = (x, y, z) => set.bridge.localToWorld(new THREE.Vector3(x + 2.60, y, z));
  const project = point => {
    const v = point.clone().applyMatrix4(camera.matrixWorldInverse);
    const ratio = center.z / v.z;
    return {x: (v.x * ratio - center.x) / unit, y: -115 + (center.y - v.y * ratio) / unit};
  };
  const lane = sideStudy ? .13 * ease(t, .82, 1.74) : 0;
  const hip = -pose.hipY * unit - (sideStudy ? .14 : .08) * push;
  const lean = (pose.lean + (sideStudy ? 35 : 18) * push) * Math.PI / 180;
  const shoulderX = pose.x + (sideStudy ? .057 : 0) * shove * push + .49 * Math.sin(lean);
  const shoulderY = hip + .49 * Math.cos(lean);
  const cartHandle = set.cart.localToWorld(new THREE.Vector3(-.295, .744, sideStudy ? .15 : -.06));
  const rail = local(grabX, .83, .52);
  const legs = pose.feet.map((foot, i) => {
    const z = (i ? .17 : -.11) + (sideStudy ? .13 * ease(t, i ? 1.50 : 1.14, i ? 1.73 : 1.44) : 0);
    const x = pose.x + foot.x * unit;
    const heel = -foot.y * unit;
    return {hip:project(local(pose.x + (i ? -.04 : .04), hip, z * .66)),
      heel:project(local(x, heel, z)), toe:project(local(x + .122, Math.max(.03, heel - foot.roll * .003), z))};
  });
  const arms = [-.142, .148].map((z, i) => {
    const shoulder = local(shoulderX + (i ? -.04 : .04), shoulderY, z * 1.34);
    const swing = Math.max(-.69, Math.min(.69, pose.swing / (sideStudy ? 41 : 55))) * pose.armDrive * (i ? 1 : -1);
    const free = local(shoulderX + .48 * Math.sin(swing), shoulderY - .48 * Math.cos(swing), z * 1.53);
    const contact = sideStudy ? (i ? Math.max(push, catchRail) : 0) : i ? catchRail : push;
    const target = sideStudy && push > 0 ? cartHandle : i ? rail : cartHandle;
    const hand = free.lerp(target, contact);
    return {shoulder:project(shoulder), wrist:project(hand), grip:contact > .95 ? project(hand) : null};
  });
  const headPoint = local(shoulderX + .10 + .08 * Math.sin(lean), shoulderY + .31 - (sideStudy ? .055 * push : 0), .018 + lane);
  await lead.draw({angleView, legs, arms, sideStudy, headTilt:sideStudy ? 15 * push + 7 * pose.armDrive : 0,
    head:project(headPoint), neck:project(local(shoulderX, shoulderY + .10, .018 + lane)),
    direction:project(local(pose.x + .14, hip, 0)).x >= project(local(pose.x, hip, 0)).x ? 1 : -1,
    gripping:catchRail > .6});
  renderer.render(scene, camera);
}

function BasinStage({angleIndex, angleTime}) {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const canvas = useRef(null);
  const stage = useRef(null);
  useLayoutEffect(() => {
    const view = createView(canvas.current);
    stage.current = view;
    return () => { view.then(({renderer}) => renderer.dispose()).catch(() => {}); };
  }, []);
  useLayoutEffect(() => {
    const handle = delayRender(`Intake basin frame ${frame}`);
    stage.current.then(view => angleIndex === undefined
      ? drawFrame(view, 4 + frame / fps) : drawAngleFrame(view, angleTime, angleIndex))
      .then(() => continueRender(handle)).catch(cancelRender);
    return () => continueRender(handle);
  }, [frame, fps, angleIndex, angleTime]);
  return <canvas ref={canvas} style={{width: '100%', height: '100%', display: 'block'}}/>;
}

function OverflowPreview() {
  return <AbsoluteFill style={{background: '#111f28'}}>
    <Sequence durationInFrames={4 * script.fps}>
      <SurvivalRoulette winningKillerId="leviathan"
        renderKiller={({id}) => id === 'leviathan' ? (
          <svg viewBox="0 0 290 220" width="290" height="220">
            <circle cx="158" cy="107" r="92" fill="#00bbf9" opacity=".12"/>
            <path d="M12 143C50 134 68 117 65 86Q107 116 146 77Q168 64 192 70Q216 59 244 75Q271 86 282 107Q279 126 244 133Q221 137 201 138Q178 156 154 167L161 148Q106 149 77 131Q44 152 12 143Z"
              fill="#435b5e" stroke="#101b25" strokeWidth="4"/>
            <path d="M162 89Q155 108 162 129M174 88Q168 108 175 127M187 89Q181 106 187 125"
              fill="none" stroke="#12272d" strokeWidth="5" strokeLinecap="round"/>
            <path d="M201 81Q244 72 277 103Q237 102 199 125Q187 115 201 81Z" fill="#7e8d7c"/>
            <path d="M276 111Q246 115 233 116Q221 124 204 126" fill="none" stroke="#17242b" strokeWidth="3"/>
            <ellipse cx="224" cy="96" rx="5.5" ry="4" fill="#d3e0d5" stroke="#192c30" strokeWidth="2"/>
            <path d="M246 83l-10 12 2 5M246 125l-4 13 15 2 3-13" fill="none" stroke="#c2a683" strokeWidth="2.5"/>
          </svg>
        ) : null}
        winningRole={{type:'RUNNER',roleId:'runner',subtitle:'HOODIE SURVIVOR',accent:'#2ec4b6'}}/>
    </Sequence>
    <Sequence from={4 * script.fps}>
      <BasinStage/>
    </Sequence>
    <Html5Audio src={staticFile('assets/master-audio.wav')}/>
    <CaptionTrack cues={captions.cues} fps={script.fps}/>
  </AbsoluteFill>;
}

function RunnerAngleProof() {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const seconds = frame / fps;
  const index = Math.min(3, Math.floor(seconds / angleLength));
  return <AbsoluteFill style={{background:'#111f28'}}>
    <BasinStage angleIndex={index} angleTime={seconds - index * angleLength}/>
    <div style={{position:'absolute', left:56, top:86, padding:'15px 24px', color:'#e5eadb',
      background:'#111d25', font:'600 37px Segoe UI, sans-serif', borderLeft:'5px solid #d9ad68'}}>
      {angleNames[index]}
    </div>
  </AbsoluteFill>;
}

function RunnerSidePoses() {
  const frame = useCurrentFrame();
  return <BasinStage angleIndex={4} angleTime={[.46, 1.99, 3.24][frame]}/>;
}

registerRoot(() => <>
  <Composition id={script.composition} component={OverflowPreview}
    width={1080} height={1920} fps={script.fps} durationInFrames={script.duration * script.fps}/>
  <Composition id="OverflowRunnerAngles" component={RunnerAngleProof}
    width={1080} height={1920} fps={30} durationInFrames={384}/>
  <Composition id="OverflowRunnerSidePoses" component={RunnerSidePoses}
    width={1080} height={1920} fps={30} durationInFrames={3}/>
</>);
