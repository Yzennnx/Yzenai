import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';

/**
 * First-person waking-up eyelid blink transition (like @sana.animations 0:06).
 */
export const EyelidBlink = ({ startFrame = 0, duration = 28 }) => {
  const frame = useCurrentFrame();
  const local = frame - startFrame;
  if (local < 0 || local > duration) return null;

  // Double flutter open: closed -> half open -> brief blink -> fully open
  const openFrac = interpolate(
    local,
    [0, duration * 0.35, duration * 0.52, duration * 0.68, duration],
    [0, 0.55, 0.25, 0.85, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const lidHeight = `${(1 - openFrac) * 54}%`;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 80 }}>
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: lidHeight,
          background: 'linear-gradient(180deg, #020408 75%, rgba(2,4,8,0) 100%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: lidHeight,
          background: 'linear-gradient(0deg, #020408 75%, rgba(2,4,8,0) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * Floating glowing horror fireflies / dust motes (deterministic seeded motion).
 */
export const Fireflies = ({ count = 18, color = '#d9ff8f' }) => {
  const frame = useCurrentFrame();
  const items = Array.from({ length: count }, (_, i) => {
    const seed = i * 137.5;
    const baseX = (seed * 7.3) % 1080;
    const baseY = 300 + ((seed * 11.7) % 1300);
    const dx = Math.sin(frame * 0.03 + i) * 38;
    const dy = Math.cos(frame * 0.025 + i * 1.7) * 28;
    const alpha = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(frame * 0.08 + i * 2.1));
    const size = 6 + (i % 4) * 3;
    return { x: baseX + dx, y: baseY + dy, alpha, size };
  });

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 35 }}>
      {items.map((f, idx) => (
        <div
          key={idx}
          style={{
            position: 'absolute',
            left: f.x,
            top: f.y,
            width: f.size,
            height: f.size,
            borderRadius: '50%',
            backgroundColor: color,
            opacity: f.alpha,
            boxShadow: `0 0 ${f.size * 3.5}px ${f.size * 1.2}px ${color}`,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

/**
 * Shared dark edge vignette + subtle horror atmosphere tint.
 */
export const Vignette = ({ strength = 0.72 }) => (
  <AbsoluteFill
    style={{
      pointerEvents: 'none',
      zIndex: 60,
      background: `radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 44%, rgba(4,7,12,${strength}) 100%)`,
    }}
  />
);

/**
 * Bold centered kinetic captions (@sana.animations style: white text + red/yellow emphasis).
 */
export const CaptionTrack = ({ cues = [], fps = 30, emphasisColor = '#ff3842' }) => {
  const frame = useCurrentFrame();
  const t = frame / fps;
  const active = cues.find((c) => t >= c.start && t <= c.end);
  if (!active) return null;

  const emphSet = new Set((active.emphasis || []).map((w) => w.toUpperCase().replace(/[.,!?]/g, '')));
  const words = active.text.split(' ');

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingBottom: 250,
        pointerEvents: 'none',
        zIndex: 90,
      }}
    >
      <div
        style={{
          width: '86%',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          columnGap: 16,
          rowGap: 6,
          textAlign: 'center',
          fontFamily: 'Segoe UI, Arial Black, sans-serif',
          fontSize: 56,
          fontWeight: 900,
          lineHeight: 1.15,
          letterSpacing: 1,
          textTransform: 'uppercase',
          textShadow: '0 4px 0 #080c12, 0 -4px 0 #080c12, 4px 0 0 #080c12, -4px 0 0 #080c12, 0 10px 24px rgba(0,0,0,0.85)',
        }}
      >
        {words.map((w, idx) => {
          const clean = w.toUpperCase().replace(/[.,!?]/g, '');
          const isEmph = emphSet.has(clean);
          return (
            <span key={idx} style={{ color: isEmph ? emphasisColor : '#ffffff' }}>
              {w}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
