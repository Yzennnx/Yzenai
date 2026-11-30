import {THREE} from '../../tools/remotion/scene-runtime.js';
import {buildWater} from './basin-water.js';

export const deckHeight = 1.22;
const boxGeometry = new THREE.BoxGeometry();
const paint = new Map();
export function box(parent, xyz, size, color, lit = true) {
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

export function sign(parent, label, x, y, z, width, color) {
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
  return mesh;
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

export function buildBasin(scene) {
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
