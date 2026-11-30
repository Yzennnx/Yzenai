const limit = value => Math.max(0, Math.min(1, value));
const between = (t, a, b) => limit((t - a) / (b - a));
const smooth = value => value * value * (3 - 2 * value);
const ease = (t, a, b) => smooth(between(t, a, b));
const mix = (a, b, amount) => a + (b - a) * amount;

// Time, deck position, and velocity in metres per second.
const runIn = [
  [2.95,-2.20,0], [3.20,-2.29,0], [3.53,-2.02,1.25], [3.82,-1.62,1.52],
  [4.10,-1.17,1.66], [4.38,-.69,1.69], [4.67,-.24,1.45], [5.03,.14,.39], [5.23,.18,0],
];
const runOut = [
  [10.88,.18,0], [11.17,.30,0], [11.53,.03,-1.2], [11.77,-.33,-1.67],
  [12.04,-.79,-1.86], [12.32,-1.31,-1.87], [12.60,-1.83,-1.74],
  [12.90,-2.30,-1.32], [13.24,-2.65,-.83], [13.68,-2.87,0],
];

// Each shoe retains its own deck coordinate between a landing and the next lift.
const leftSteps = [
  [3.23,3.53,-1.76,18], [3.78,4.10,-.84,18], [4.34,4.67,.37,21],
  [11.55,11.77,-.73,21], [12.00,12.32,-1.69,20], [12.57,12.90,-2.57,18],
  [13.43,13.68,-3.05,11],
];
const rightSteps = [
  [3.59,3.82,-1.33,19], [4.07,4.38,-.38,21], [4.77,5.03,-.03,13],
  [11.21,11.53,-.36,15], [11.82,12.04,-1.19,20], [12.28,12.60,-2.15,20],
  [12.95,13.24,-2.84,15],
];

function deckPosition(t, path) {
  if (t <= path[0][0]) return path[0][1];
  for (let i = 1; i < path.length; i++) {
    const [end, to, endSpeed] = path[i];
    if (t > end) continue;
    const [start, from, startSpeed] = path[i - 1];
    const p = between(t, start, end);
    const tangent = (end - start) * p * (1 - p);
    return mix(from, to, smooth(p)) + tangent * ((1 - p) * startSpeed - p * endSpeed);
  }
  return path.at(-1)[1];
}

function shoe(t, x, steps) {
  for (const [lift, land, target, height] of steps) {
    if (t < lift) break;
    if (t < land) {
      const p = between(t, lift, land);
      return {x: mix(x, target, smooth(p)), y: -4 - height * Math.sin(Math.PI * p),
        roll: 26 * (1 - p) - 15 * p};
    }
    x = target;
    if (t < land + .07) return {x, y: -4, roll: -15 * (1 - between(t, land, land + .07))};
  }
  return {x, y: -4, roll: 0};
}

export function runnerAction(t, unit) {
  const x = deckPosition(t, t < 10.88 ? runIn : runOut);
  const turn = ease(t, 10.90, 11.45);
  const facing = 1 - 2 * turn;
  const direction = facing < 0 ? -1 : 1;
  const windup = ease(t, 2.95, 3.20) * (1 - ease(t, 3.20, 3.53));
  const forward = ease(t, 3.19, 3.63) * (1 - ease(t, 4.61, 5.17));
  const brake = ease(t, 4.59, 4.83) * (1 - ease(t, 4.90, 5.29));
  const brace = ease(t, 7.13, 7.78) * (1 - ease(t, 9.58, 10.80));
  const retreat = ease(t, 11.34, 11.75) * (1 - ease(t, 12.90, 13.74));
  const turnDip = Math.sin(Math.PI * turn);
  const feet = [shoe(t, -2.42, leftSteps), shoe(t, -2.01, rightSteps)];
  const push = Math.max(forward, retreat);
  const bounce = Math.max(...feet.map(foot => (-4 - foot.y) / 21)) * push;
  return {
    x, facing, direction,
    feet: feet.map(foot => ({...foot, x: (foot.x - x) / unit})),
    hipY: -80 + 11 * windup + 12 * brake + 14 * brace + 9 * turnDip - 8 * bounce,
    lean: 4 - 11 * windup + 19 * forward - 17 * brake - 12 * brace - 24 * retreat,
    armDrive: Math.max(.63 * windup, push),
    swing: (feet[0].x - feet[1].x) * 44,
    contact: ease(t, 4.98, 5.32) * (1 - ease(t, 10.71, 10.99)),
    expression: t < 3.25 ? 'alert' : t < 5 || t > 11.26 ? 'determined' : t < 7.28 ? 'dread' : 'panic',
  };
}
