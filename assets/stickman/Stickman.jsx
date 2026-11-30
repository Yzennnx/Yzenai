import React from 'react';
import { JointDiagram } from './JointDiagram.jsx';

/**
 * Original Channel Mascot: "The Hoodie Survivor" + Fighter Role Outfit Swaps.
 * - Default (`role="runner"`): Slate-navy hoodie with signature amber-yellow drawstrings & pocket.
 * - Fighter roles (`cop`, `firefighter`, `ranger`, `mechanic`, `soldier`, `security`):
 *   Same iconic shaded rounded-squircle stickman head, automatically dressed in role gear!
 */
const ROLE_STYLES = {
  runner:      { coat: '#243447', accent: '#f5b82e', badge: null, hat: 'hood',        prop: null },
  cop:         { coat: '#1b2b4a', accent: '#f4c430', badge: '★',  hat: 'police-cap',  prop: 'pistol' },
  firefighter: { coat: '#3c2424', accent: '#f5b82e', badge: null, hat: 'fire-helmet', prop: 'axe' },
  ranger:      { coat: '#2f4534', accent: '#d4a359', badge: '▲',  hat: 'ranger-hat',  prop: 'flare' },
  mechanic:    { coat: '#2b3942', accent: '#e07a38', badge: null, hat: 'cap',         prop: 'crowbar' },
  soldier:     { coat: '#364030', accent: '#b7c4a0', badge: null, hat: 'helmet',      prop: 'knife' },
  security:    { coat: '#222b38', accent: '#4ea8de', badge: '◆',  hat: 'police-cap',  prop: 'flashlight' },
};
const DEFAULT_FACE_COLORS = ['#ffffff', '#e5ecf4', '#aebdce'];

export const RUNNER_STEP_LENGTH = 48;
const swingArm = (x, y, angle) => ({
  x: x + 66 * Math.sin(angle),
  y: y + 66 * Math.cos(angle),
});

const walkingFoot = (phase, settle) => {
  const cycle = ((phase % 1) + 1) % 1;
  const halfStep = RUNNER_STEP_LENGTH / 2;
  if (cycle < 0.5) {
    const stance = cycle * 2;
    return {
      x: halfStep - RUNNER_STEP_LENGTH * stance,
      y: 0,
      roll: (1 - settle) * (-18 * Math.max(0, 1 - stance * 5) + 24 * Math.max(0, (stance - 0.7) / 0.3)),
    };
  }
  const swing = (cycle - 0.5) * 2;
  const eased = swing * swing * (3 - 2 * swing);
  return {
    x: -halfStep + RUNNER_STEP_LENGTH * eased,
    y: -15 * Math.sin(Math.PI * swing),
    roll: (1 - settle) * (24 - 42 * swing),
  };
};

export const RunnerArm = ({ shoulder, wrist, shape = 'relaxed', grip = 0, far = false }) => {
  const arm = `M ${shoulder.x} ${shoulder.y} L ${wrist.x} ${wrist.y}`;
  const angle = Math.atan2(wrist.y - shoulder.y, wrist.x - shoulder.x) * 180 / Math.PI;
  return (
    <g stroke="#0e141c" strokeLinejoin="round">
      <path d={arm} fill="none" strokeWidth="15" strokeLinecap="round" />
      <path d={arm} fill="none" stroke={far ? '#293d52' : '#405c79'} strokeWidth="10" strokeLinecap="round" />
      <g transform={`translate(${wrist.x} ${wrist.y}) rotate(${angle})`}>
        <rect x="-6" y="-6" width="7" height="12" rx="2" fill={far ? '#ad9f89' : '#e8d6af'} strokeWidth="2" />
        {shape === 'relaxed' ? (
          <path d="M 0 -4 Q 9 -6 10 0 Q 9 6 0 4 Z" fill="#596779" strokeWidth="2" />
        ) : shape === 'palm' ? (
          <path d="M 0 -4 Q 4 -6 8 -5 L 15 -4 Q 19 -3 17 0 L 13 1 Q 15 4 12 5 L 0 4 Z" fill="#67788b" strokeWidth="2" />
        ) : (
          <path
            d={`M 0 -4 Q 5 -8 10 -6 Q ${16 - 4 * grip} -5 ${16 - 4 * grip} ${3 + 3 * grip}
                Q 12 ${4 + 4 * grip} 9 ${1 + 4 * grip} Q 6 ${8 - grip} 0 4 Z`}
            fill="#67788b"
            strokeWidth="2"
          />
        )}
      </g>
    </g>
  );
};

export const RunnerLeg = ({ hip, hipY, foot, far = false, front = false, shoeDirection = 1 }) => {
  const leg = `M ${hip} ${hipY} L ${foot.x} ${foot.y}`;
  const roll = foot.roll ?? 0;
  const pivot = roll < 0 ? -6 : 15;
  return (
    <g strokeLinejoin="round">
      <path d={leg} fill="none" stroke="#0e141c" strokeWidth="12" strokeLinecap="round" />
      <path d={leg} fill="none" stroke={far ? '#263240' : '#485c70'} strokeWidth="7" strokeLinecap="round" />
      <g transform={`translate(${foot.x} ${foot.y}) scale(${shoeDirection} 1) rotate(${roll} ${pivot} 4)`}>
        <path d={front ? 'M -10 4 L -10 0 Q -9 -6 0 -6 Q 9 -6 10 0 L 10 4 Q 0 6 -10 4 Z' : 'M -6 4 L -6 -3 Q -4 -7 4 -5 L 13 -2 Q 16 -1 15 4 Z'} fill={far ? '#293544' : '#405164'} stroke="#0a0e14" strokeWidth="2.5" />
        <path d={front ? 'M -8 3 Q 0 4.4 8 3' : 'M -5 3 H 14'} fill="none" stroke={far ? '#667782' : '#a6b4ba'} strokeWidth="2" />
      </g>
    </g>
  );
};

export const Stickman = ({
  x = 0,
  y = 0,
  scale = 1,
  facing = 1,
  role = 'runner', // runner | cop | firefighter | ranger | mechanic | soldier | security
  hoodUp = false,
  expression = 'neutral', // neutral | alert | dread | panic | shock | determined | closed
  sweat = false,
  sweatProgress = 0,
  blink = false,
  eyeX = 0,
  eyeY = 0,
  pose = 'idle', // idle | walk | run | reach | knock | clutch | aim
  phase = 0,
  reach = pose === 'reach' ? 1 : 0,
  grip = 0,
  weightShift = 0,
  footSettle = 0,
  faceColors = DEFAULT_FACE_COLORS,
  headTilt = 0,
  view = 'front',
  rigOnly = false,
  bodyOnly = false,
}) => {
  const style = ROLE_STYLES[role] || ROLE_STYLES.runner;
  const isRunner = role === 'runner';
  const threeQuarter = isRunner && view === 'three-quarter';
  const frontFeet = isRunner && view === 'front' && pose === 'idle';
  const breathe = Math.sin(phase * Math.PI * 2) * 2.0;
  const walkSin = Math.sin(phase * Math.PI * 2);
  const walkCos = Math.cos(phase * Math.PI * 2);

  let lFoot = { x: -16, y: 0 };
  let rFoot = { x: 16, y: 0 };
  let lHand = { x: -24, y: -76 };
  let rHand = { x: 24, y: -76 };
  let bodyY = breathe * 0.6;
  let bodyTilt = 0;

  if (pose === 'walk') {
    bodyY = -Math.abs(walkSin) * 5;
    bodyTilt = 4;
    lFoot = { x: walkSin * 26, y: Math.min(0, -walkCos * 10) };
    rFoot = { x: -walkSin * 26, y: Math.min(0, walkCos * 10) };
    lHand = swingArm(-26, -142 + bodyY, -walkSin * .43);
    rHand = swingArm(26, -142 + bodyY, walkSin * .43);
    if (isRunner) {
      lFoot = walkingFoot(phase + 0.5, footSettle);
      rFoot = walkingFoot(phase, footSettle);
    }
  } else if (pose === 'run') {
    bodyY = -Math.abs(walkSin) * 10;
    bodyTilt = 13;
    lFoot = { x: walkSin * 42, y: Math.min(0, -walkCos * 22) };
    rFoot = { x: -walkSin * 42, y: Math.min(0, walkCos * 22) };
    lHand = swingArm(-26, -142 + bodyY, -walkSin * .70);
    rHand = swingArm(26, -142 + bodyY, walkSin * .70);
  } else if (pose === 'aim') {
    bodyTilt = -3;
    rHand = { x: 76, y: -136 };
    lHand = { x: 64, y: -132 };
  } else if (pose === 'knock') {
    const k = Math.sin(phase * Math.PI * 4) * 10;
    rHand = { x: 44 + k * 0.4, y: -182 + k };
  } else if (pose === 'clutch') {
    bodyTilt = 6;
    rHand = { x: 4, y: -124 };
    lHand = { x: -12, y: -118 };
  }

  if (isRunner && pose === 'idle' && !threeQuarter) {
    lHand = { x: -28, y: -77 };
    rHand = { x: 28, y: -77 };
    lFoot = { x: -20, y: 0 };
    rFoot = { x: 20, y: 0 };
  }
  rHand = { x: rHand.x + (76 - rHand.x) * reach, y: rHand.y + (-158 - rHand.y) * reach };
  if (threeQuarter) {
    lHand = { x: lHand.x + 8, y: lHand.y - 4 };
    lFoot = { ...lFoot, x: lFoot.x + 6, y: lFoot.y - 2 };
    eyeX += 5;
  }

  const headY = -182 + bodyY;
  const gradId = `hoodie-head-${role}-${Math.round(x)}`;
  if (rigOnly) {
    return (
      <g transform={`translate(${x} ${y}) scale(${facing * scale} ${scale})`}>
        <JointDiagram chains={[
          [{ x: lFoot.x + (frontFeet ? 0 : 10), y: lFoot.y + 4 }, lFoot, { x: -14 + weightShift, y: -80 + bodyY },
            { x: 14 + weightShift, y: -80 + bodyY }, rFoot, { x: rFoot.x + (frontFeet ? 0 : 10), y: rFoot.y + 4 }],
        ]} />
        <g transform={`translate(${weightShift} 0) rotate(${bodyTilt} 0 ${-86 + bodyY})`}>
          <JointDiagram chains={[
            [{ x: 0, y: headY }, { x: 0, y: -151 + bodyY }, { x: 0, y: -80 + bodyY }],
            [lHand, { x: threeQuarter ? -21 : -26, y: -142 + bodyY }, { x: 26, y: -142 + bodyY }, rHand],
          ]} />
        </g>
      </g>
    );
  }

  const renderFace = () => {
    if (expression === 'closed' || blink) {
      return (
        <g stroke="#0e141c" strokeWidth="3.5" strokeLinecap="round" fill="none">
          <line x1={-15 + eyeX} y1={headY - 2 + eyeY} x2={-5 + eyeX} y2={headY - 2 + eyeY} />
          <line x1={5 + eyeX} y1={headY - 2 + eyeY} x2={15 + eyeX} y2={headY - 2 + eyeY} />
          <line x1={-7} y1={headY + 14} x2={7} y2={headY + 14} />
        </g>
      );
    }
    const eyeRy = expression === 'shock' || expression === 'panic' ? 6.5 : 5.5;
    const eyeRx = expression === 'dread' ? 3.5 : 4.2;
    return (
      <g>
        <ellipse cx={-11 + eyeX} cy={headY - 3 + eyeY} rx={eyeRx} ry={eyeRy} fill="#0e141c" />
        <ellipse cx={11 + eyeX} cy={headY - 3 + eyeY} rx={eyeRx} ry={eyeRy} fill="#0e141c" />
        <circle cx={-12.5 + eyeX} cy={headY - 5.2 + eyeY} r="1.4" fill="#ffffff" />
        <circle cx={9.5 + eyeX} cy={headY - 5.2 + eyeY} r="1.4" fill="#ffffff" />

        {expression === 'dread' || expression === 'panic' ? (
          <g stroke="#0e141c" strokeWidth="3.2" strokeLinecap="round">
            <line x1={-19} y1={headY - 12} x2={-5} y2={headY - 16} />
            <line x1={19} y1={headY - 12} x2={5} y2={headY - 16} />
          </g>
        ) : expression === 'determined' ? (
          <g stroke="#0e141c" strokeWidth="3.6" strokeLinecap="round">
            <line x1={-19} y1={headY - 16} x2={-5} y2={headY - 11} />
            <line x1={19} y1={headY - 16} x2={5} y2={headY - 11} />
          </g>
        ) : null}

        {expression === 'shock' || expression === 'panic' ? (
          <ellipse cx="0" cy={headY + 14} rx="5.5" ry="7.2" fill="#0e141c" />
        ) : expression === 'dread' || expression === 'alert' ? (
          <path d={`M -8 ${headY + 16} Q 0 ${headY + 10} 8 ${headY + 16}`} stroke="#0e141c" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        ) : (
          <line x1="-8" y1={headY + 14} x2="8" y2={headY + 14} stroke="#0e141c" strokeWidth="3.5" strokeLinecap="round" />
        )}

        {sweat && (
          <path
            d={`M 22 ${headY - 18 + sweatProgress * 12} C 27 ${headY - 10 + sweatProgress * 12}, 27 ${headY - 4 + sweatProgress * 12}, 22 ${headY - 4 + sweatProgress * 12} C 17 ${headY - 4 + sweatProgress * 12}, 17 ${headY - 10 + sweatProgress * 12}, 22 ${headY - 18 + sweatProgress * 12} Z`}
            fill="#d9f0ff"
            stroke="#101820"
            strokeWidth="2.2"
          />
        )}
      </g>
    );
  };

  const renderHeadgear = () => {
    if (style.hat === 'police-cap') {
      return (
        <g>
          <path d={`M -30 ${headY - 17} L -24 ${headY - 38} L 24 ${headY - 38} L 30 ${headY - 17} Z`} fill="#142038" stroke="#0b1018" strokeWidth="3.8" />
          <rect x="-34" y={headY - 20} width="68" height="7" rx="3" fill="#0b1018" />
          <circle cx="0" cy={headY - 28} r="4.5" fill={style.accent} />
        </g>
      );
    }
    if (style.hat === 'fire-helmet') {
      return (
        <g>
          <path d={`M -36 ${headY - 14} C -34 ${headY - 44}, 34 ${headY - 44}, 36 ${headY - 14} Z`} fill="#c92a2a" stroke="#0b1018" strokeWidth="4" />
          <rect x="-40" y={headY - 18} width="80" height="8" rx="4" fill="#a61e1e" stroke="#0b1018" strokeWidth="3.2" />
          <rect x="-8" y={headY - 32} width="16" height="14" rx="3" fill={style.accent} />
        </g>
      );
    }
    if (style.hat === 'ranger-hat') {
      return (
        <g>
          <path d={`M -26 ${headY - 18} L -18 ${headY - 38} L 18 ${headY - 38} L 26 ${headY - 18} Z`} fill="#6b5335" stroke="#0b1018" strokeWidth="3.8" />
          <rect x="-42" y={headY - 21} width="84" height="7" rx="3.5" fill="#544028" stroke="#0b1018" strokeWidth="3.2" />
        </g>
      );
    }
    return null;
  };

  const renderProp = () => {
    if (!style.prop) return null;
    if (style.prop === 'pistol') {
      return (
        <g transform={`translate(${rHand.x + 4}, ${rHand.y - 6})`}>
          <rect x="0" y="-6" width="24" height="9" rx="2" fill="#1e2732" stroke="#080c12" strokeWidth="3" />
          <rect x="0" y="2" width="8" height="12" rx="2" fill="#141a22" stroke="#080c12" strokeWidth="2.5" />
        </g>
      );
    }
    if (style.prop === 'axe') {
      return (
        <g transform={`translate(${rHand.x}, ${rHand.y}) rotate(-35)`}>
          <rect x="-3" y="-42" width="6" height="58" rx="2" fill="#8b5a2b" stroke="#0a0f14" strokeWidth="2.5" />
          <path d="M 2 -40 L 22 -46 L 20 -24 L 2 -28 Z" fill="#c92a2a" stroke="#0a0f14" strokeWidth="2.8" />
        </g>
      );
    }
    return null;
  };

  return (
    <g transform={`translate(${x}, ${y}) scale(${facing * scale}, ${scale})`}>
      <defs>
        <radialGradient id={gradId} cx="38%" cy="30%" r="70%">
          <stop offset="0%" stopColor={faceColors[0]} />
          <stop offset="70%" stopColor={faceColors[1]} />
          <stop offset="100%" stopColor={faceColors[2]} />
        </radialGradient>
      </defs>

      {/* Contact shadow */}
      {!bodyOnly && <ellipse cx="0" cy="4" rx="28" ry="6" fill="rgba(4, 8, 14, 0.58)" />}

      {/* Legs + Sneaker Tips */}
      {!bodyOnly && (isRunner ? (
        <>
          <RunnerLeg hip={-14 + weightShift} hipY={-80 + bodyY} foot={lFoot} far={!frontFeet} front={frontFeet} />
          <RunnerLeg hip={14 + weightShift} hipY={-80 + bodyY} foot={rFoot} front={frontFeet} />
        </>
      ) : (
        <>
          <g stroke="#0e141c" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d={`M -14 ${-80 + bodyY} L ${lFoot.x} ${lFoot.y}`} />
            <path d={`M 14 ${-80 + bodyY} L ${rFoot.x} ${rFoot.y}`} />
          </g>
          <ellipse cx={lFoot.x + 5} cy={lFoot.y} rx="10" ry="5" fill="#1b2430" stroke="#0a0e14" strokeWidth="3" />
          <ellipse cx={rFoot.x + 5} cy={rFoot.y} rx="10" ry="5" fill="#1b2430" stroke="#0a0e14" strokeWidth="3" />
        </>
      ))}

      <g transform={`translate(${weightShift}, 0) rotate(${bodyTilt}, 0, ${-86 + bodyY})`}>
        {/* Back/Left Arm */}
        {!bodyOnly && (isRunner ? (
          !frontFeet && <RunnerArm shoulder={{ x: threeQuarter ? -21 : -26, y: -142 + bodyY }} wrist={lHand} far />
        ) : (
          <>
            <path d={`M -26 ${-142 + bodyY} L ${lHand.x} ${lHand.y}`} stroke="#0e141c" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d={`M -26 ${-142 + bodyY} L ${lHand.x} ${lHand.y}`} stroke={style.coat} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <circle cx={lHand.x} cy={lHand.y} r="7.5" fill="#0e141c" />
          </>
        ))}

        {/* Oversized Hoodie / Role Jacket Torso */}
        <rect x={threeQuarter ? -24 : -30} y={-152 + bodyY} width={threeQuarter ? 54 : 60} height="74" rx="14" fill={style.coat} stroke="#0c1118" strokeWidth="4.2" />

        {/* Hoodie Kangaroo Pocket + Signature Amber Drawstrings (Runner) OR Role Trim/Badge */}
        {role === 'runner' ? (
          <g>
            <path d={`M -20 ${-104 + bodyY} L 20 ${-104 + bodyY} L 24 ${-84 + bodyY} L -24 ${-84 + bodyY} Z`} fill="#1a2636" stroke="#0c1118" strokeWidth="3" />
            <path d={`M -16 ${-150 + bodyY} Q 0 ${-134 + bodyY} 16 ${-150 + bodyY}`} fill="none" stroke="#15202e" strokeWidth="7" strokeLinecap="round" />
            <line x1="-8" y1={-142 + bodyY} x2="-10" y2={-114 + bodyY} stroke={style.accent} strokeWidth="3.5" strokeLinecap="round" />
            <line x1="8" y1={-142 + bodyY} x2="10" y2={-114 + bodyY} stroke={style.accent} strokeWidth="3.5" strokeLinecap="round" />
          </g>
        ) : (
          <g>
            <line x1="0" y1={-150 + bodyY} x2="0" y2={-80 + bodyY} stroke="#0c1118" strokeWidth="3" />
            <rect x="-28" y={-98 + bodyY} width="56" height="8" fill={style.accent} opacity="0.88" />
            {style.badge && (
              <circle cx="14" cy={-130 + bodyY} r="7" fill={style.accent} stroke="#0c1118" strokeWidth="2.2" />
            )}
          </g>
        )}

        {/* Front/Right Arm + Role Prop */}
        {!bodyOnly && frontFeet && <RunnerArm shoulder={{ x: -26, y: -142 + bodyY }} wrist={lHand} />}
        {!bodyOnly && (isRunner ? (
          <RunnerArm
            shoulder={{ x: 26, y: -142 + bodyY }}
            wrist={rHand}
            shape={reach > 0.2 ? 'reach' : 'relaxed'}
            grip={grip}
          />
        ) : (
          <>
            <path d={`M 26 ${-142 + bodyY} L ${rHand.x} ${rHand.y}`} stroke="#0e141c" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d={`M 26 ${-142 + bodyY} L ${rHand.x} ${rHand.y}`} stroke={style.coat} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            {renderProp()}
            <circle cx={rHand.x} cy={rHand.y} r="7.5" fill="#0e141c" />
          </>
        ))}

        <g transform={`rotate(${headTilt}, 0, ${headY + 29})`}>
          {hoodUp && role === 'runner' && (
            <rect x="-40" y={headY - 40} width="80" height="78" rx="34" fill={style.coat} stroke="#0c1118" strokeWidth="4.5" />
          )}
          <rect x="-33" y={headY - 31} width="66" height="62" rx="28" fill={`url(#${gradId})`} stroke="#0e141c" strokeWidth="4.5" />
          {renderHeadgear()}
          {renderFace()}
        </g>
      </g>
    </g>
  );
};
