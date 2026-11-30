import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { CAR_WASH_ROULETTE_SLOTS, RouletteFigure } from './RouletteFigure.jsx';
import roster from './roster.json';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const spacing = 172;
const track = [...CAR_WASH_ROULETTE_SLOTS.slice(0, 4), ...CAR_WASH_ROULETTE_SLOTS];

export const InspectionTrack = () => {
  const frame = useCurrentFrame();
  const cursor = interpolate(frame, [0, 13, 35, 51, 64, 72, 79], [.65, 2.2, 6.25, 7.65, 8, 8.12, 9], clamp);
  const locked = frame >= 79;
  const push = interpolate(frame, [112, 149], [0, 1], clamp);
  const role = frame >= 94;
  return (
    <svg width="100%" height="100%" viewBox={`${95 * push} ${133 * push} ${432 - 198 * push} ${768 - 352 * push}`} style={{ background: '#101c23' }}>
      <defs>
        <linearGradient id="track-wall" x2="0" y2="1"><stop stopColor="#0d151d" /><stop offset="1" stopColor="#30464e" /></linearGradient>
        <radialGradient id="track-beam"><stop stopColor="#a0c1b7" stopOpacity=".47" /><stop offset="1" stopColor="#6a999b" stopOpacity="0" /></radialGradient>
        <linearGradient id="track-floor" x2="0" y2="1"><stop stopColor="#334447" /><stop offset="1" stopColor="#13212a" /></linearGradient>
      </defs>
      <path d="M0 0H432V768H0Z" fill="url(#track-wall)" />
      <path d="M0 516H432V768H0Z" fill="url(#track-floor)" />
      <path d="M0 522H432 M0 542H432 M0 634H432" stroke="#7b9a9a" strokeOpacity=".34" fill="none" />
      {track.map((id, index) => {
        const x = 216 + (index - cursor) * spacing;
        const lit = locked && index === 9;
        const empty = id === 'safe';
        const entry = roster.killers.find((item) => item.id === id);
        return (
          <g key={index} transform={`translate(${x} 0)`}>
            <path d="M-75 495V208L-52 177H52L75 208V495Z" fill={lit ? '#526f72' : '#2e444b'} stroke="#101c25" strokeWidth="4" />
            <path d="M-66 478V213L-45 189H45L66 213V478" fill="none" stroke={lit ? '#b5c9b7' : '#668086'} strokeOpacity=".75" strokeWidth="1.4" />
            <rect x="-19" y="188" width="38" height="5" rx="2" fill={empty ? '#b5c79e' : lit ? '#f3e1ac' : '#87a5a5'} />
            <ellipse cx="0" cy="365" rx="80" ry="176" fill="url(#track-beam)" opacity={lit ? 1 : .46} />
            {lit && <path d="M-17 198H17L69 486H-69Z" fill="#d6ead7" opacity=".12" />}
            <g transform="translate(-80 253)"><RouletteFigure id={id} width={160} height={263} /></g>
            <path d="M-75 472H75L84 496H-84Z" fill="#1c313b" stroke="#14232b" strokeWidth="2" />
            <path d="M-80 493H80" stroke={lit ? '#dbb063' : empty ? '#c9d4a3' : '#567880'} strokeWidth="3" />
            {(!locked || !lit) && <text x="0" y="514" textAnchor="middle" fontFamily="Segoe UI" fontSize="12.5" fontWeight="850" fill={empty ? '#e1eabd' : '#cbd7d5'}>{empty ? 'EMPTY' : entry.label}</text>}
          </g>
        );
      })}
      <text x="216" y="99" textAnchor="middle" fontFamily="Segoe UI" fontSize="27" fontWeight="900" letterSpacing="1.4" fill="#e8efe9">SURVIVAL ROULETTE</text>
      <path d="M184 151H248L216 167Z" fill={locked ? '#e2b879' : '#9bb6b2'} />
      {frame >= 54 && frame < 73 && <text x="216" y="568" textAnchor="middle" fontFamily="Segoe UI" fontSize="39" fontWeight="900" fill="#e1eabd">EMPTY</text>}
      {locked && (
        <g fontFamily="Segoe UI" textAnchor="middle" opacity={1 - push} fontWeight="900">
          <text x="216" y="568" fontSize="43" fill="#f7e8cd">THE STALKER</text>
          {role && <g><rect x="164" y="584" width="104" height="27" rx="3" fill="#b6d5cb" /><text x="216" y="603" fontSize="14" fill="#152b2e" letterSpacing="2">RUNNER</text></g>}
        </g>
      )}
    </svg>
  );
};
