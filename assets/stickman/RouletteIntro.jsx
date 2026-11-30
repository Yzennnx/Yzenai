import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

/**
 * Reusable @sana.animations–style "DEATH ROULETTE" Conveyor Intro (9:16 1080x1920).
 * Pass any array of catchy random slots + winningIndex; handles high-speed spin,
 * spring slam-stop, overhead spotlight cone, and red/yellow threat badge reveal.
 */
export const RouletteIntro = ({
  titleWhite = 'DEATH',
  titleRed = 'ROULETTE',
  subtitle = 'HOW DO YOU DIE TONIGHT?',
  slots = [
    { label: '3 AM MICROWAVE', threat: 'THREAT: HIGH', safe: false, icon: '⚡' },
    { label: 'A SINGLE MOSQUITO', threat: 'THREAT: EXTREME', safe: false, icon: '🦟' },
    { label: 'EMPTY', threat: 'YOU SURVIVE', safe: true, icon: '☁' },
    { label: 'VENDING MACHINE', threat: 'THREAT: EXTREME', safe: false, icon: '🥤' },
    { label: 'FLOOR -1', threat: 'THREAT: EXTREME', safe: false, icon: '🛗' },
    { label: 'YOUR SHADOW', threat: 'THREAT: UNKNOWN', safe: false, icon: '👤' },
  ],
  winningIndex = 3,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardWidth = 540;
  const cardGap = 48;
  const stride = cardWidth + cardGap;

  // Spin through 1.5 full loops and slam-stop cleanly onto winningIndex by frame 85 (~2.8s)
  const spinProgress = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 42, mass: 1.4 },
    durationInFrames: 92,
  });

  const repeatedSlots = [...slots, ...slots, ...slots];
  const targetSlotIndex = slots.length + winningIndex;
  const startOffset = -cardWidth * 0.5;
  const targetOffset = 540 - targetSlotIndex * stride - cardWidth * 0.5;
  const trackX = interpolate(spinProgress, [0, 1], [startOffset, targetOffset]);

  // Impact zoom + winner title slam at frame 92..135
  const slam = spring({
    frame: Math.max(0, frame - 88),
    fps,
    config: { damping: 12, stiffness: 180 },
  });
  const stageScale = interpolate(slam, [0, 1], [1.0, 1.12]);
  const winner = slots[winningIndex];

  return (
    <AbsoluteFill style={{ backgroundColor: '#131922', overflow: 'hidden', fontFamily: 'Segoe UI, Arial Black, sans-serif' }}>
      {/* Ambient dark industrial wall gradient */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at 50% 45%, #243140 0%, #111720 68%, #080b10 100%)',
        }}
      />

      {/* Top Header */}
      <div style={{ position: 'absolute', top: 105, width: '100%', textAlign: 'center', zIndex: 20 }}>
        <div style={{ fontSize: 82, fontWeight: 900, letterSpacing: 4, lineHeight: 1 }}>
          <span style={{ color: '#f4f7fa' }}>{titleWhite} </span>
          <span style={{ color: '#e62e38', textShadow: '0 0 28px rgba(230,46,56,0.55)' }}>{titleRed}</span>
        </div>
        <div style={{ marginTop: 14, fontSize: 30, fontWeight: 700, letterSpacing: 5, color: '#a8b7c7' }}>
          {subtitle}
        </div>
      </div>

      {/* Scrolling Containment Door Track */}
      <div
        style={{
          position: 'absolute',
          top: 470,
          left: 0,
          right: 0,
          height: 820,
          transform: `scale(${stageScale})`,
          transformOrigin: '50% 50%',
        }}
      >
        <div
          style={{
            position: 'absolute',
            display: 'flex',
            gap: cardGap,
            transform: `translateX(${trackX}px)`,
          }}
        >
          {repeatedSlots.map((slot, idx) => {
            const isWinner = idx === targetSlotIndex && frame >= 88;
            return (
              <div
                key={idx}
                style={{
                  width: cardWidth,
                  height: 760,
                  borderRadius: 16,
                  background: '#1c2430',
                  border: `8px solid ${isWinner ? '#e62e38' : '#2f3d4d'}`,
                  boxShadow: isWinner ? '0 0 60px rgba(230,46,56,0.45)' : '0 24px 48px rgba(0,0,0,0.6)',
                  position: 'relative',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '44px 28px 34px',
                }}
              >
                {/* Industrial Yellow/Black Hazard Stripes Left & Right */}
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    bottom: 0,
                    width: 24,
                    background: 'repeating-linear-gradient(-45deg, #e8b923 0 18px, #12161c 18px 36px)',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: 0,
                    bottom: 0,
                    width: 24,
                    background: 'repeating-linear-gradient(-45deg, #e8b923 0 18px, #12161c 18px 36px)',
                  }}
                />

                {/* Overhead Spotlight Cone */}
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: 420,
                    height: 520,
                    background: isWinner
                      ? 'linear-gradient(180deg, rgba(255,220,200,0.34) 0%, rgba(255,220,200,0) 100%)'
                      : 'linear-gradient(180deg, rgba(210,235,255,0.16) 0%, rgba(210,235,255,0) 100%)',
                    clipPath: 'polygon(36% 0%, 64% 0%, 100% 100%, 0% 100%)',
                    pointerEvents: 'none',
                  }}
                />

                {/* Slot Label */}
                <div
                  style={{
                    marginTop: 28,
                    padding: '10px 22px',
                    background: 'rgba(10, 14, 20, 0.85)',
                    borderRadius: 10,
                    color: slot.safe ? '#ffe26a' : '#f2f6fa',
                    fontSize: 34,
                    fontWeight: 900,
                    letterSpacing: 2,
                    textAlign: 'center',
                    zIndex: 2,
                  }}
                >
                  {slot.label}
                </div>

                {/* Center Emblem / Silhouette Pedestal */}
                <div
                  style={{
                    fontSize: 165,
                    filter: isWinner ? 'drop-shadow(0 0 28px rgba(255,80,80,0.6))' : 'drop-shadow(0 12px 18px rgba(0,0,0,0.6))',
                    zIndex: 2,
                  }}
                >
                  {slot.icon}
                </div>

                {/* Threat Pedestal Plate */}
                <div
                  style={{
                    width: '86%',
                    padding: '16px 12px',
                    borderRadius: 10,
                    background: slot.safe ? '#d4a626' : '#c92630',
                    border: '4px solid #0e1319',
                    color: slot.safe ? '#12161c' : '#ffffff',
                    fontSize: 28,
                    fontWeight: 900,
                    letterSpacing: 3,
                    textAlign: 'center',
                    zIndex: 2,
                  }}
                >
                  {slot.threat}
                </div>
              </div>
            );
          })}
        </div>

        {/* Center Red Pointer Triangle */}
        <div
          style={{
            position: 'absolute',
            bottom: 18,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 0,
            height: 0,
            borderLeft: '24px solid transparent',
            borderRight: '24px solid transparent',
            borderBottom: '36px solid #ff303c',
            filter: 'drop-shadow(0 0 14px rgba(255,48,60,0.9))',
            zIndex: 30,
          }}
        />
      </div>

      {/* Winner Slam Banner */}
      {frame >= 88 && (
        <div
          style={{
            position: 'absolute',
            bottom: 185,
            width: '100%',
            textAlign: 'center',
            transform: `scale(${interpolate(slam, [0, 1], [1.45, 1.0])})`,
            opacity: slam,
            zIndex: 40,
          }}
        >
          <div
            style={{
              fontSize: 78,
              fontWeight: 900,
              color: '#ff3640',
              letterSpacing: 4,
              textShadow: '0 6px 28px rgba(0,0,0,0.9), 0 0 36px rgba(255,54,64,0.65)',
            }}
          >
            {winner.label}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
