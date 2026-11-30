import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { KillerArt } from './KillerArt.jsx';
import { Stickman } from './Stickman.jsx';

const DEFAULT_KILLERS = [
  { id: 'trex', label: 'T-REX', threat: 'THREAT: EXTREME', accent: '#e63946', safe: false },
  { id: 'skinwalker', label: 'THE SKINWALKER', threat: 'THREAT: EXTREME', accent: '#dce8f5', safe: false },
  { id: 'spinosaurus', label: 'SPINOSAURUS', threat: 'THREAT: EXTREME', accent: '#2ec4b6', safe: false },
  { id: 'mimic', label: 'THE MIMIC', threat: 'THREAT: UNKNOWN', accent: '#ff4d6d', safe: false },
  { id: 'huntsman', label: 'GIANT HUNTSMAN', threat: 'THREAT: HIGH', accent: '#e5383b', safe: false },
  { id: 'wendigo', label: 'THE WENDIGO', threat: 'THREAT: EXTREME', accent: '#8ecae6', safe: false },
  { id: 'safe', label: 'EMPTY — YOU SURVIVE', threat: 'SAFE', accent: '#f4c430', safe: true },
  { id: 'velociraptor', label: 'VELOCIRAPTOR', threat: 'THREAT: EXTREME', accent: '#ff9f1c', safe: false },
  { id: 'stalker', label: 'THE STALKER', threat: 'THREAT: EXTREME', accent: '#ff3842', safe: false },
  { id: 'leviathan', label: 'DEEP LEVIATHAN', threat: 'THREAT: EXTREME', accent: '#00bbf9', safe: false },
];

const DEFAULT_ROLES = [
  { type: 'RUNNER', roleId: 'runner', subtitle: 'UNARMED · HOODIE SURVIVOR', accent: '#2ec4b6' },
  { type: 'FIGHTER', roleId: 'cop', subtitle: 'NIGHT-SHIFT COP · 9MM PISTOL', accent: '#e63946' },
  { type: 'RUNNER', roleId: 'runner', subtitle: 'UNARMED · PURE SPEED', accent: '#2ec4b6' },
  { type: 'FIGHTER', roleId: 'firefighter', subtitle: 'FIREFIGHTER · FIRE AXE', accent: '#ff6b35' },
  { type: 'FIGHTER', roleId: 'ranger', subtitle: 'PARK RANGER · FLARE GUN', accent: '#f4c430' },
];

/**
 * Redesigned 2-Reel Industrial Horror Slot Machine (9:16 1080x1920, 5.5s = 165 frames @ 30fps).
 * - 0.00s..0.45s (f0..14): Physical red-knobbed steel lever pulls down with 2-frame cabinet jolt
 * - 0.45s..2.65s (f14..80): Reel 1 (THE THREAT) spins fast through custom SVG vector killers, barely passes SAFE, slams onto winningKillerId
 * - 2.65s..3.45s (f80..104): Reel 2 (YOUR ROLE) flips rapidly RUNNER vs FIGHTER, locks onto winningRole with live Stickman preview!
 * - 3.45s..5.50s (f104..165): Verdict LED readout + dramatic punch-in zoom
 */
export const SurvivalRoulette = ({
  titleWhite = 'SURVIVAL',
  titleRed = 'ROULETTE',
  subtitle = 'WHO HUNTS YOU TONIGHT?',
  killers = DEFAULT_KILLERS,
  winningKillerId = 'velociraptor',
  roles = DEFAULT_ROLES,
  winningRole = { type: 'FIGHTER', roleId: 'cop', subtitle: 'NIGHT-SHIFT COP · 9MM PISTOL', accent: '#e63946' },
  renderKiller,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Pulsing red warning beacon on top of machine
  const beaconPulse = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(frame * 0.32));

  // Lever pull at frames 4..18 then springs back 18..34
  const leverAngle = interpolate(frame, [4, 14, 28], [-22, 48, -22], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const cabinetShakeY =
    (frame >= 12 && frame <= 16 ? Math.sin(frame * 3.1) * 10 : 0) +
    (frame >= 79 && frame <= 85 ? Math.sin(frame * 3.5) * 14 : 0) +
    (frame >= 103 && frame <= 108 ? Math.sin(frame * 3.8) * 10 : 0);

  // Reel 1 (Vertical Threat Chamber): lands on winningKillerId right after SAFE at frame 80 (~2.65s)
  const safeSlot = killers.find((k) => k.id === 'safe') || DEFAULT_KILLERS[6];
  const winnerSlot = killers.find((k) => k.id === winningKillerId) || DEFAULT_KILLERS[7];
  const nonWinner = killers.filter((k) => k.id !== winningKillerId && k.id !== 'safe');
  const reel1Strip = [...nonWinner, ...nonWinner.slice(0, 4), safeSlot, winnerSlot];
  const itemH = 440;
  const reel1TargetIndex = reel1Strip.length - 1;

  const reel1Spin = spring({
    frame: Math.max(0, frame - 12),
    fps,
    config: { damping: 16, stiffness: 36, mass: 1.3 },
    durationInFrames: 70,
  });
  const reel1Y = interpolate(reel1Spin, [0, 1], [0, -reel1TargetIndex * itemH]);
  const reel1Speed = frame >= 14 && frame < 68 ? 1 : 0;
  const reel1Locked = frame >= 79;

  // Reel 2 (Delayed Role Chamber): spins faster and locks at frame 104 (~3.45s)
  const roleStrip = [...roles, ...roles, winningRole];
  const roleItemH = 210;
  const roleTargetIndex = roleStrip.length - 1;
  const reel2Spin = spring({
    frame: Math.max(0, frame - 16),
    fps,
    config: { damping: 15, stiffness: 34, mass: 1.25 },
    durationInFrames: 88,
  });
  const reel2Y = interpolate(reel2Spin, [0, 1], [0, -roleTargetIndex * roleItemH]);
  const reel2Locked = frame >= 103;

  // Final punch-in zoom after both reels lock (frame 108..165)
  const punch = interpolate(frame, [106, 165], [1.0, 1.12], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#090d12', overflow: 'hidden', fontFamily: 'Segoe UI, Arial Black, sans-serif' }}>
      {/* Moody industrial radial glow */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(circle at 50% 44%, rgba(230, 57, 70, ${0.14 + beaconPulse * 0.1}) 0%, #101720 48%, #06090d 100%)`,
        }}
      />

      {/* Entire Machine Container with Recoil + Punch-In */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translateY(${cabinetShakeY}px) scale(${punch})`,
          transformOrigin: '50% 50%',
        }}
      >
        {/* Top Red Warning Beacon */}
        <div
          style={{
            position: 'absolute',
            top: 95,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 110,
            height: 66,
            borderRadius: '55px 55px 10px 10px',
            background: 'radial-gradient(circle at 50% 40%, #ff7b82 0%, #e62230 62%, #7a0f18 100%)',
            border: '6px solid #1b242f',
            boxShadow: `0 0 ${40 + beaconPulse * 55}px ${12 + beaconPulse * 18}px rgba(255, 42, 54, ${0.45 + beaconPulse * 0.4})`,
            zIndex: 5,
          }}
        />

        {/* Physical Steel Lever on Right Side */}
        <div
          style={{
            position: 'absolute',
            top: 640,
            right: 26,
            width: 72,
            height: 260,
            zIndex: 4,
          }}
        >
          {/* Pivot Housing */}
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              width: 58,
              height: 92,
              borderRadius: '0 16px 16px 0',
              background: 'linear-gradient(180deg, #334252, #18212b)',
              border: '5px solid #0b0f14',
            }}
          />
          {/* Rotating Lever Arm + Red Ball Handle */}
          <div
            style={{
              position: 'absolute',
              bottom: 42,
              left: 26,
              width: 18,
              height: 215,
              borderRadius: 9,
              background: 'linear-gradient(90deg, #9fb0c2, #4d5d6e)',
              border: '4px solid #0b0f14',
              transformOrigin: '50% 100%',
              transform: `rotate(${leverAngle}deg)`,
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: -34,
                left: -24,
                width: 60,
                height: 60,
                borderRadius: '50%',
                background: 'radial-gradient(circle at 35% 30%, #ff6b72 0%, #d91c28 65%, #750d14 100%)',
                border: '5px solid #0b0f14',
                boxShadow: '0 0 24px rgba(255, 50, 60, 0.55)',
              }}
            />
          </div>
        </div>

        {/* Main Brushed Dark-Steel Vault Cabinet */}
        <div
          style={{
            position: 'absolute',
            top: 155,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 900,
            height: 1530,
            borderRadius: 34,
            background: 'linear-gradient(180deg, #222d3a 0%, #141b24 48%, #0e141b 100%)',
            border: '10px solid #2e3d4f',
            boxShadow: '0 36px 90px rgba(0,0,0,0.85), inset 0 2px 18px rgba(255,255,255,0.08)',
            padding: '44px 44px 36px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            zIndex: 10,
          }}
        >
          {/* Corner Steel Rivets */}
          {[
            { top: 20, left: 20 },
            { top: 20, right: 20 },
            { bottom: 20, left: 20 },
            { bottom: 20, right: 20 },
          ].map((pos, idx) => (
            <div
              key={idx}
              style={{
                position: 'absolute',
                ...pos,
                width: 22,
                height: 22,
                borderRadius: '50%',
                background: 'radial-gradient(circle at 35% 35%, #6c7f94, #1c2632)',
                border: '3px solid #0a0e14',
              }}
            />
          ))}

          {/* Top Marquee Plate */}
          <div
            style={{
              width: '100%',
              padding: '24px 16px',
              borderRadius: 18,
              background: '#0b1017',
              border: '5px solid #2a394a',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: 66, fontWeight: 900, letterSpacing: 4, lineHeight: 1.05 }}>
              <span style={{ color: '#f3f7fc' }}>{titleWhite} </span>
              <span style={{ color: '#ff3640', textShadow: '0 0 26px rgba(255,54,64,0.65)' }}>{titleRed}</span>
            </div>
            <div style={{ marginTop: 10, fontSize: 25, fontWeight: 800, letterSpacing: 5, color: '#8fa3b8' }}>
              {subtitle}
            </div>
          </div>

          {/* REEL 1 LABEL */}
          <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 8px' }}>
            <span style={{ fontSize: 22, fontWeight: 900, letterSpacing: 4, color: '#9ab0c4' }}>REEL 01 · THE THREAT</span>
            <span
              style={{
                fontSize: 20,
                fontWeight: 900,
                letterSpacing: 3,
                color: reel1Locked ? '#ff4650' : '#f4c430',
              }}
            >
              {reel1Locked ? '● LOCKED' : '◌ SPINNING'}
            </span>
          </div>

          {/* REEL 1: Curved-Glass Threat Chamber */}
          <div
            style={{
              width: '100%',
              height: itemH,
              borderRadius: 20,
              background: '#090e14',
              border: `7px solid ${reel1Locked ? winnerSlot.accent : '#2c3c4e'}`,
              boxShadow: reel1Locked
                ? `0 0 42px ${winnerSlot.accent}55, inset 0 0 45px rgba(0,0,0,0.85)`
                : 'inset 0 0 45px rgba(0,0,0,0.9)',
              overflow: 'hidden',
              position: 'relative',
            }}
          >
            {/* Overhead Spotlight Cone inside chamber */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(180deg, rgba(220,240,255,0.12) 0%, rgba(0,0,0,0) 70%)',
                clipPath: 'polygon(30% 0%, 70% 0%, 96% 100%, 4% 100%)',
                pointerEvents: 'none',
                zIndex: 5,
              }}
            />
            {/* Scrolling Custom SVG Killer Strip */}
            <div
              style={{
                transform: `translateY(${reel1Y}px)`,
                filter: reel1Speed ? 'blur(2.5px)' : 'none',
              }}
            >
              {reel1Strip.map((k, idx) => (
                <div
                  key={idx}
                  style={{
                    height: itemH,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 10,
                    padding: '16px 24px',
                  }}
                >
                  {renderKiller?.(k) ?? <KillerArt id={k.id} accent={k.accent} />}
                  <div
                    style={{
                      fontSize: 50,
                      fontWeight: 900,
                      letterSpacing: 3,
                      color: k.safe ? '#f4c430' : '#f5f8fc',
                      textShadow: '0 4px 14px rgba(0,0,0,0.9)',
                    }}
                  >
                    {k.label}
                  </div>
                  <div
                    style={{
                      padding: '8px 24px',
                      borderRadius: 8,
                      background: k.safe ? '#f4c430' : '#c9222c',
                      color: k.safe ? '#10151c' : '#ffffff',
                      fontSize: 24,
                      fontWeight: 900,
                      letterSpacing: 3,
                    }}
                  >
                    {k.threat}
                  </div>
                </div>
              ))}
            </div>
            {/* Subtle CRT Scanlines + Glass Glare */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.16) 0 2px, transparent 2px 6px)',
                pointerEvents: 'none',
                zIndex: 10,
              }}
            />
          </div>

          {/* REEL 2 LABEL */}
          <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 8px' }}>
            <span style={{ fontSize: 22, fontWeight: 900, letterSpacing: 4, color: '#9ab0c4' }}>REEL 02 · YOUR ROLE</span>
            <span
              style={{
                fontSize: 20,
                fontWeight: 900,
                letterSpacing: 3,
                color: reel2Locked ? winningRole.accent : '#f4c430',
              }}
            >
              {reel2Locked ? '● LOCKED' : '◌ ROLLING'}
            </span>
          </div>

          {/* REEL 2: Tactical Role Chamber + Live Stickman Outfit Preview */}
          <div
            style={{
              width: '100%',
              height: roleItemH,
              borderRadius: 18,
              background: '#0a0f16',
              border: `6px solid ${reel2Locked ? winningRole.accent : '#2c3c4e'}`,
              boxShadow: reel2Locked ? `0 0 36px ${winningRole.accent}44` : 'inset 0 0 35px rgba(0,0,0,0.9)',
              overflow: 'hidden',
              position: 'relative',
            }}
          >
            <div style={{ transform: `translateY(${reel2Y}px)` }}>
              {roleStrip.map((r, idx) => (
                <div
                  key={idx}
                  style={{
                    height: roleItemH,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0 44px',
                  }}
                >
                  <div>
                    <div style={{ fontSize: 56, fontWeight: 900, letterSpacing: 4, color: r.accent, lineHeight: 1 }}>
                      {r.type}
                    </div>
                    <div style={{ marginTop: 10, fontSize: 24, fontWeight: 800, letterSpacing: 2, color: '#dce6f2' }}>
                      {r.subtitle}
                    </div>
                  </div>
                  <svg viewBox="-65 -225 130 240" width="120" height="190">
                    <Stickman
                      x={0}
                      y={0}
                      scale={0.92}
                      role={r.roleId}
                      expression={r.type === 'FIGHTER' ? 'determined' : 'alert'}
                      pose={r.type === 'FIGHTER' ? 'aim' : 'run'}
                      phase={(frame % 24) / 24}
                    />
                  </svg>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom LED Dot-Matrix Status Readout */}
          <div
            style={{
              width: '100%',
              padding: '22px 24px',
              borderRadius: 14,
              background: '#070b10',
              border: '4px solid #243344',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                fontSize: 28,
                fontWeight: 900,
                letterSpacing: 3,
                color: reel2Locked ? '#ff4650' : '#f4c430',
                fontFamily: 'Consolas, monospace',
              }}
            >
              {reel2Locked
                ? `${winnerSlot.label}  VS  ${winningRole.type}`
                : reel1Locked
                  ? `THREAT LOCKED · ASSIGNING ROLE...`
                  : `SPINNING CONTAINMENT REELS...`}
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
