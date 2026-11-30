import React from 'react';
import {RunnerArm} from '../../assets/stickman/Stickman.jsx';

const ink = '#101820';
const pair = point => `${point.x},${point.y}`;
const line = (...points) => `M${points.map(pair).join(' L')}`;
const polygon = (...points) => `${line(...points)} Z`;
const between = (a, b, k) => ({x:a.x + (b.x-a.x)*k, y:a.y + (b.y-a.y)*k});

export function AngleRunner({angleView, legs, arms, head, neck, direction, gripping, sideStudy, headTilt = 0}) {
  const top = angleView === 'overhead';
  const rear = angleView === 'rear';
  const profile = angleView === 'side';
  const front = angleView === 'front';
  const [farLeg, nearLeg] = legs;
  const [farArm, nearArm] = arms;
  const order = Math.sign(nearArm.shoulder.x - farArm.shoulder.x) || 1;
  const pad = sideStudy ? 19 : profile ? 15 : 6;
  const hemFar = {...farLeg.hip, x:farLeg.hip.x - order * pad};
  const hemNear = {...nearLeg.hip, x:nearLeg.hip.x + order * pad};
  const shoulderFar = {...farArm.shoulder, x:farArm.shoulder.x - order * pad};
  const shoulderNear = {...nearArm.shoulder, x:nearArm.shoulder.x + order * pad};
  const chest = between(shoulderFar, shoulderNear, .5);
  const headWidth = top ? 24 : profile ? 23 : rear ? 27 : 28;

  function leg({hip, heel, toe}, far) {
    return <g fill="none" strokeLinecap="round">
      <path d={line(hip, heel)} stroke={ink} strokeWidth={11}/>
      <path d={line(hip, heel)} stroke={far ? '#263746' : '#455b6e'} strokeWidth={6.5}/>
      <path d={line(heel, toe)} stroke={ink} strokeWidth={top ? 12 : 11}/>
      <path d={line(heel, toe)} stroke={far ? '#566a79' : sideStudy ? '#627c91' : '#9bafb3'} strokeWidth={top ? 7 : 6}/>
      {sideStudy && <path d={line({...heel,y:heel.y+3}, {...toe,y:toe.y+3})}
        stroke={far ? '#758b99' : '#c6d4d4'} strokeWidth="2"/>}
    </g>;
  }

  function arm({shoulder, wrist, grip}, far) {
    const hand = grip ? between(grip, shoulder, Math.min(.30, 7 / Math.max(1, Math.hypot(grip.x - shoulder.x, grip.y - shoulder.y)))) : wrist;
    return <RunnerArm shoulder={shoulder} wrist={hand} far={far} shape={grip ? 'grip' : 'relaxed'} grip={grip ? 1 : 0}/>;
  }

  return <>
    <defs>
      <radialGradient id="angle-face" cx="34%" cy="27%" r="76%">
        <stop stopColor="#f9f5df"/><stop offset=".58" stopColor="#d1e3dd"/><stop offset="1" stopColor="#7e9aaa"/>
      </radialGradient>
    </defs>
    {leg(farLeg, true)}
    {leg(nearLeg, false)}
    {arm(farArm, true)}
    <path d={polygon(shoulderFar, shoulderNear, hemNear, hemFar)} fill="#27394c" stroke={ink} strokeWidth="5" strokeLinejoin="round"/>
    {sideStudy && <path d={`M${pair(chest)} Q${chest.x-18},${chest.y+21} ${chest.x-30},${chest.y+19}
      Q${chest.x-35},${chest.y+4} ${chest.x-18},${chest.y-4} Z`}
      fill="#405c72" stroke={ink} strokeWidth="3" strokeLinejoin="round"/>}
    {rear || top ? (
      <path d={polygon(shoulderFar, shoulderNear, between(chest, neck, -.45))} fill="#466079" stroke={ink} strokeWidth="2.6" strokeLinejoin="round"/>
    ) : (
      <path d={line(between(chest, shoulderNear, .15), between(chest, hemNear, .43))}
        fill="none" stroke="#e9b760" strokeWidth="3.1" strokeLinecap="round"/>
    )}
    <path d={line(chest, neck, head)} fill="none" stroke={ink} strokeWidth="12" strokeLinecap="round"/>
    <g transform={`translate(${head.x} ${head.y}) scale(${direction} 1) rotate(${headTilt})`}>
      {profile ? (
        <path d="M-23 2Q-26-21-10-28Q7-34 21-18L25-3 30 4 23 10Q16 27 0 28Q-21 25-23 2Z"
          fill="url(#angle-face)" stroke={ink} strokeWidth="4"/>
      ) : (
        <ellipse rx={headWidth} ry={top ? 22 : 28} fill="url(#angle-face)" stroke={ink} strokeWidth="4"/>
      )}
      {rear || top ? (
        <path d={top ? 'M-17 6Q-16 13-10 16' : 'M-21-6Q-19-18-10-23'} fill="none" stroke="#eef4e6" strokeWidth="2.5" opacity=".65"/>
      ) : (
        <g fill={ink} stroke={ink} strokeLinecap="round">
          {front && <circle cx="-9" cy="-1" r="2.7" stroke="none"/>}
          <circle cx={profile ? 17 : 12} cy="-1" r="3.2" stroke="none"/>
          <path d={profile ? 'M12-9L21-7' : 'M7-9L17-7 M-13-7L-5-9'} fill="none" strokeWidth="2.5"/>
          <path d={gripping ? 'M7 15Q13 10 19 15' : 'M10 14L17 13'} fill="none" strokeWidth="2.4"/>
        </g>
      )}
    </g>
    {arm(nearArm, false)}
  </>;
}
