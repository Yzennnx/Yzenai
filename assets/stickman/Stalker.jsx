import React, { useId } from 'react';
import { JointDiagram } from './JointDiagram.jsx';

const ink = '#101820';
const floor = 291;
const point = (x, y) => ({ x, y });
const clamp = (value) => Math.max(0, Math.min(1, value));
const mix = (from, to, amount) => from + (to - from) * amount;
const move = (from, to, amount) => point(mix(from.x, to.x, amount), mix(from.y, to.y, amount));
const angleBetween = (from, to) => Math.atan2(to.y - from.y, to.x - from.x) * 180 / Math.PI;

export function getStalkerPose({ view = 'front', reach = 0, palm = 0, step = 0, blocking } = {}) {
  const quarter = view === 'three-quarter';
  const extension = clamp(reach);
  const turn = clamp(palm);
  const stride = clamp(step);
  const farShoulder = point(quarter ? 96 : 86, 91);
  const farWrist = point(quarter ? 77 : 68, 178);
  const mirrorFront = ({ x, y }) => point(239 - x, y);
  const nearShoulder = move(quarter ? point(147, 92) : mirrorFront(farShoulder), point(155, 92), extension);
  const wrist = move(quarter ? point(157, 181) : mirrorFront(farWrist), point(233, 117), extension);
  const {tilt=4*extension, drop=0, hoodTilt=6*extension, farBoot, nearBoot, hand, handAngle} = blocking ?? {};
  const radians=tilt*Math.PI/180;
  const turnBody=({x,y})=>point(
    119+(x-119)*Math.cos(radians)-(y-172)*Math.sin(radians),
    172+drop+(x-119)*Math.sin(radians)+(y-172)*Math.cos(radians),
  );
  const place=blocking ? turnBody : (part)=>part;
  const nearRoot=place(nearShoulder);
  const nearTip=hand ?? place(wrist);
  const makeLeg = (hip, ankle) => ({ hip, ankle });
  return {
    quarter,
    tilt,drop,hoodTilt,
    nearArm: { shoulder: nearRoot, wrist: nearTip, handAngle: handAngle ?? mix(angleBetween(nearRoot,nearTip),-88,turn) },
    farArm: { shoulder: place(farShoulder), wrist: place(farWrist) },
    nearLeg: makeLeg(place(point(145+3*extension+13*stride,174+2*extension+3*stride)),nearBoot??point(145+24*stride,275-13*Math.sin(stride*Math.PI))),
    farLeg: makeLeg(place(point(94+3*extension,174+2*extension+2*stride)),farBoot??point(94,275)),
  };
}

const at = (point, angle) => `translate(${point.x} ${point.y}) rotate(${angle})`;

const unitNormal = (from, to) => {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  return point((from.y - to.y) / length, (to.x - from.x) / length);
};

const offset = (origin, normal, distance) => point(origin.x + normal.x * distance, origin.y + normal.y * distance);
const coords = ({ x, y }) => `${x} ${y}`;

const Limb = ({ root, tip, widths, fill, seam }) => {
  const normal = unitNormal(root, tip);
  const axis = point(normal.y, -normal.x);
  const edge = (side, inset = 0) => ({
    start: offset(root, normal, side * (widths[0] - inset)),
    end: offset(tip, normal, side * (widths[1] - inset)),
  });
  const left = edge(1);
  const right = edge(-1);
  const highlight = seam ? edge(-1, 3.8) : null;
  return (
    <>
      <path
        d={`M ${coords(left.start)} L ${coords(left.end)}
            Q ${coords(offset(tip, axis, 6))} ${coords(right.end)}
            L ${coords(right.start)} Q ${coords(offset(root, axis, -8))} ${coords(left.start)} Z`}
        fill={fill}
      />
      {highlight && (
        <path
          d={`M ${coords(move(highlight.start, highlight.end, .12))} L ${coords(move(highlight.start, highlight.end, .88))}`}
          fill="none" stroke={seam} strokeWidth="1.45"
        />
      )}
    </>
  );
};

export const StalkerHand = ({ open = 0, pressure = 0, curl = 0, skin = '#a9aea0' }) => {
  const grip=clamp(curl);
  const spread = clamp(open)*(1-grip);
  const flat = clamp(pressure);
  const tip = 23 + spread * 7 - grip * 8;
  const palmWidth = 6 + flat;
  return (
    <g stroke={ink} strokeWidth="1.65" strokeLinejoin="round" strokeLinecap="round">
      <path d={`M -1 -5 Q 5 -${palmWidth + 2} 13 -6
          L ${tip - 5} ${-7 - spread * 2} Q ${tip - 1} -10 ${tip + grip * 2} ${-7+grip*4}
          L ${tip - 8} -4 L ${tip} -5 Q ${tip + 3} -5 ${tip + 1} ${-2+grip*6}
          L ${tip - 7} 0 L ${tip - 2} 1 Q ${tip} 3 ${tip - 4} 4
          L ${tip - 10} 4 L ${tip - 7} 6 Q ${tip - 7} 8 ${tip - 11} 8
          L 13 6 L 14 ${8 + spread * 2} Q 12 13 8 10 L 6 6 Q 1 7 -2 4 Z`}
        fill={skin}
      />
      <path d={`M 8 -3 Q 13 -1 ${tip - 10} -4 M 6 3 Q 11 2 14 5`} fill="none" stroke="#69746e" strokeWidth=".9" />
      <path d="M 4 -5 Q 9 -7 13 -4" fill="none" stroke="#d3d5bc" strokeOpacity=".65" strokeWidth=".9" />
    </g>
  );
};

const Sleeve = ({ arm, near, coat, skin, palm = 0, pressure = 0, curl = 0, mirrorHand = false }) => {
  const sleeveAngle = angleBetween(arm.shoulder, arm.wrist);
  const handAngle = arm.handAngle ?? sleeveAngle;
  const seam = near ? '#adc1ba' : '#667a78';
  return (
    <>
      <Limb root={arm.shoulder} tip={arm.wrist} widths={near ? [14, 7.9] : [11, 6.3]} fill={coat} seam={seam} />
      <g transform={at(arm.wrist, sleeveAngle)}>
        <path d="M -8 -8 Q -4 -9 1 -7 L 1 7 Q -3 8 -8 8 Z" fill={near ? '#485c5e' : '#364849'} />
        <path d="M -6 -7 L -5 7" stroke={seam} strokeWidth="1.1" />
      </g>
      <g transform={at(arm.wrist, handAngle) + (mirrorHand ? ' scale(1 -1)' : '')}>
        <StalkerHand open={palm} pressure={pressure} curl={curl} skin={skin} />
      </g>
    </>
  );
};

const BootLeg = ({ leg, near, front }) => (
  <>
    <Limb root={leg.hip} tip={leg.ankle} widths={near ? [15, 8] : [13, 7]} fill={near ? '#526058' : '#404c47'} />
    <g transform={`translate(${leg.ankle.x} ${leg.ankle.y}) rotate(${leg.ankle.roll??0} 0 16)`}>
      <path d={front
        ? 'M -10 -22 Q 0 -23 10 -22 L 9 -2 Q 14 4 14 11 L 14 15 Q 0 18 -14 15 L -14 11 Q -14 4 -9 -2 Z'
        : near
        ? 'M -10 -22 L 10 -23 12 1 Q 17 7 24 7 L 29 11 29 16 -11 16 -12 10 -10 2 Z'
        : 'M -8 -20 L 9 -21 11 3 9 16 -24 16 -24 12 Q -20 8 -13 6 L -8 1 Z'}
        fill={near ? '#32413f' : '#293432'}
      />
      <path d={front
        ? 'M -12 12 Q 0 15 12 12 M -7 -16 Q 0 -17 7 -16 M -8 6 Q 0 3 8 6'
        : near ? 'M -8 13 H 27 M -8 -16 L 8 -17 M 13 7 L 22 9' : 'M -22 13 H 8 M -6 -15 L 7 -16'} stroke="#73847b" strokeWidth="1.1" fill="none" />
    </g>
  </>
);

export const STALKER_FLOOR = floor;

export const Stalker = ({ view = 'front', reach = 0, palm = 0, pressure = 0, step = 0, blocking, rigOnly = false, showParts = false }) => {
  const instance = useId();
  const coat = instance + '-coat';
  const skin = instance + '-skin';
  const material = 'url(#' + coat + ')';
  const complexion = 'url(#' + skin + ')';
  const { nearArm, farArm, nearLeg, farLeg, quarter, tilt, drop, hoodTilt } = getStalkerPose({ view, reach, palm, step, blocking });
  const faceTurn = quarter ? 7 : 0;
  const diagnosticFilter = (part) => showParts ? 'url(#' + instance + '-' + part + ')' : undefined;
  if (rigOnly) {
    return (
      <JointDiagram chains={[
        [point(119 + faceTurn, 47), point(119, 76), point(119, 174)],
        [farArm.wrist, farArm.shoulder, nearArm.shoulder, nearArm.wrist],
        [point(farLeg.ankle.x - (quarter ? 18 : 0), farLeg.ankle.y + 16), farLeg.ankle, farLeg.hip, nearLeg.hip, nearLeg.ankle, point(nearLeg.ankle.x + (quarter ? 20 : 0), nearLeg.ankle.y + 16)],
      ]} />
    );
  }
  const farSleeve = (
    <g filter={diagnosticFilter('far')}>
      <Sleeve arm={farArm} near={!quarter} mirrorHand={!quarter} coat={quarter ? '#384b4d' : material} skin={quarter ? '#828e83' : complexion} />
    </g>
  );

  return (
    <g stroke={ink} strokeWidth="2.3" strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <linearGradient id={coat} x2="1" y2=".8">
          <stop stopColor="#869f9b" /><stop offset=".5" stopColor="#4b6063" /><stop offset="1" stopColor="#283740" />
        </linearGradient>
        <linearGradient id={skin} x2="1" y2=".8">
          <stop stopColor="#bebfa9" /><stop offset=".62" stopColor="#858f86" /><stop offset="1" stopColor="#526264" />
        </linearGradient>
        {showParts && Object.entries({ far: '#e7a75b', near: '#5fbbc1', body: '#a9b0b6' }).map(([part, color]) => (
          <filter key={part} id={instance + '-' + part}>
            <feFlood floodColor={color} />
            <feComposite in2="SourceGraphic" operator="in" />
          </filter>
        ))}
      </defs>
      <BootLeg leg={farLeg} near={!quarter} front={!quarter} />
      <BootLeg leg={nearLeg} near front={!quarter} />
      {quarter && farSleeve}
      <g transform={`translate(0 ${drop}) rotate(${tilt} 119 172)`} filter={diagnosticFilter('body')}>
        <path d="M93 76Q118 66 141 73Q155 78 157 94L145 138Q151 164 157 185L134 193 117 193 100 189 83 194Q82 174 87 144L89 108Q82 98 86 89Q89 80 93 76Z" fill={material} />
        <path d="M133 81 148 92 139 135 149 185 134 191 124 175 128 142Z" fill="#2e3f44" stroke="none" />
        <path d="M105 88Q114 114 114 145L117 188M88 132q8 6 17 9m25 0 11-5m-51 51 13-5" fill="none" stroke="#a2b4a9" strokeWidth="1.45" opacity=".64" />
        <g transform={`translate(${faceTurn} 0) rotate(${(quarter ? 5 : 0) + hoodTilt} 119 74)`}>
          <path d="M88 73Q84 49 95 31Q108 15 128 19Q149 25 155 49L149 74 129 90 102 85Z" fill={material} />
          <path d="M100 55Q101 36 122 34Q140 35 145 49L140 69 128 83 111 75Z" fill="#182527" />
          <path d={quarter
            ? 'M116 49Q129 38 142 46L141 56 146 61 136 64 130 75 119 71 112 60Z'
            : 'M107 45Q120 36 136 45L136 58 131 71 121 78 111 71 105 57Z'} fill={complexion} strokeWidth="1.4" />
          <path d={quarter ? 'm120 53 13-3m-4 13 5 1m-12 5 10-1' : 'M111 53l6 1m9 0 7-2m-13 11 3 1m-9 5 13 0'} fill="none" stroke="#4d5a55" strokeWidth="1.35" />
          <path d="m129 54 3-1" stroke="#e1dfd1" strokeWidth="1.4" />
          <path d="M92 49Q99 27 123 27L134 30M93 71l10 9" fill="none" stroke="#a0b5ae" strokeWidth="1.5" opacity=".75" />
        </g>
      </g>
      {!quarter && farSleeve}
      <g filter={diagnosticFilter('near')}>
        <Sleeve arm={nearArm} near coat={material} skin={complexion} palm={palm} pressure={pressure} curl={blocking?.curl} />
      </g>
    </g>
  );
};
