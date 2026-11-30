import React from 'react';

/**
 * Custom 2D SVG Vector Illustrations for all 12 Season 1 Killers + 1 Safe Slot.
 * Zero emojis — crisp, high-contrast horror silhouettes built for the 2-Reel Survival Slot Machine.
 */
export const KillerArt = ({ id = 'velociraptor', accent = '#ff9f1c' }) => {
  switch (id) {
    case 'velociraptor':
      return (
        <svg viewBox="0 0 260 220" width="260" height="220">
          <defs>
            <radialGradient id="rapGlow" cx="55%" cy="42%" r="55%">
              <stop offset="0%" stopColor={accent} stopOpacity="0.45" />
              <stop offset="100%" stopColor={accent} stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="135" cy="105" r="95" fill="url(#rapGlow)" />
          {/* Sleek Velociraptor Head & Snout Silhouette */}
          <path
            d="M 48 195 C 58 145, 72 108, 92 78 C 110 52, 148 42, 198 52 C 218 56, 228 66, 224 78 L 170 84 L 214 96 C 212 110, 196 118, 162 116 L 132 126 C 122 148, 118 172, 126 195 Z"
            fill="#141c24"
            stroke="#06090d"
            strokeWidth="6"
            strokeLinejoin="round"
          />
          {/* Razor Teeth */}
          <path
            d="M 176 83 L 182 93 L 189 82 L 196 92 L 203 80 L 210 89 L 217 78"
            fill="#eef4fa"
            stroke="#06090d"
            strokeWidth="2"
          />
          {/* Glowing Amber Slit Eye */}
          <ellipse cx="144" cy="70" rx="13" ry="8" fill={accent} />
          <ellipse cx="146" cy="70" rx="3" ry="7.5" fill="#090d12" />
          {/* Curved Sickle Claw foreground accent */}
          <path
            d="M 52 162 C 74 148, 92 152, 96 178 C 80 166, 68 168, 56 184 Z"
            fill="#dce6f0"
            stroke="#06090d"
            strokeWidth="4"
          />
        </svg>
      );

    case 'trex':
      return (
        <svg viewBox="0 0 260 220" width="260" height="220">
          <circle cx="130" cy="105" r="95" fill={accent} opacity="0.16" />
          {/* Towering T-Rex Jaw */}
          <path
            d="M 42 200 L 56 122 C 62 72, 92 38, 148 38 C 194 38, 224 54, 226 80 L 154 96 L 218 118 C 212 144, 186 154, 142 146 L 122 156 L 126 200 Z"
            fill="#151b22"
            stroke="#06090d"
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <path d="M 158 95 L 166 112 L 175 91 L 184 109 L 194 87 L 204 104 L 214 82" fill="#f2f6fa" />
          <circle cx="132" cy="68" r="9" fill={accent} />
          <circle cx="134" cy="68" r="3.5" fill="#080c12" />
        </svg>
      );

    case 'spinosaurus':
      return (
        <svg viewBox="0 0 260 220" width="260" height="220">
          <circle cx="130" cy="115" r="92" fill={accent} opacity="0.16" />
          {/* Massive Dorsal Sail rising from dark river */}
          <path
            d="M 38 164 C 54 78, 108 38, 152 44 C 188 48, 212 96, 220 164 Z"
            fill="#142029"
            stroke="#060a0e"
            strokeWidth="6"
          />
          {[80, 108, 136, 164, 190].map((sx) => (
            <line key={sx} x1={sx} y1="62" x2={sx - 6} y2="162" stroke={accent} strokeWidth="3.5" opacity="0.55" />
          ))}
          <rect x="20" y="160" width="220" height="40" fill="#0d1822" />
          <line x1="34" y1="168" x2="226" y2="168" stroke={accent} strokeWidth="3" strokeDasharray="18 12" opacity="0.7" />
        </svg>
      );

    case 'titanoboa':
      return (
        <svg viewBox="0 0 260 220" width="260" height="220">
          <circle cx="130" cy="110" r="90" fill={accent} opacity="0.15" />
          <path
            d="M 46 188 C 36 144, 96 144, 130 144 C 176 144, 214 134, 210 100 C 206 66, 150 64, 126 76 C 102 88, 96 58, 128 46"
            fill="none"
            stroke="#16221c"
            strokeWidth="30"
            strokeLinecap="round"
          />
          <ellipse cx="130" cy="52" rx="28" ry="18" fill="#1b2c22" stroke="#070d0a" strokeWidth="5" />
          <circle cx="120" cy="49" r="5" fill={accent} />
          <circle cx="140" cy="49" r="5" fill={accent} />
          <path d="M 130 68 L 130 88 M 130 88 L 122 98 M 130 88 L 138 98" stroke="#e63946" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'skinwalker':
      return (
        <svg viewBox="0 0 260 220" width="260" height="220">
          <circle cx="130" cy="100" r="90" fill={accent} opacity="0.14" />
          {/* Antlered Twisted Silhouette */}
          <path
            d="M 105 72 C 88 52, 74 34, 62 24 M 84 48 L 96 26 M 155 72 C 172 52, 186 34, 198 24 M 176 48 L 164 26"
            stroke="#dce8f5"
            strokeWidth="7"
            strokeLinecap="round"
            fill="none"
          />
          <ellipse cx="130" cy="96" rx="34" ry="44" fill="#131922" stroke="#05080c" strokeWidth="6" />
          <path d="M 86 200 C 92 154, 108 138, 130 138 C 152 138, 168 154, 174 200 Z" fill="#131922" stroke="#05080c" strokeWidth="6" />
          <circle cx="116" cy="92" r="7" fill="#ffffff" />
          <circle cx="144" cy="92" r="7" fill="#ffffff" />
        </svg>
      );

    case 'wendigo':
      return (
        <svg viewBox="0 0 260 220" width="260" height="220">
          <circle cx="130" cy="102" r="92" fill={accent} opacity="0.18" />
          <path d="M 102 68 L 64 26 M 84 48 L 62 56 M 158 68 L 196 26 M 176 48 L 198 56" stroke="#c8d8e6" strokeWidth="8" strokeLinecap="round" />
          {/* Pale Deer Skull */}
          <path d="M 96 74 C 96 50, 164 50, 164 74 L 150 148 L 130 162 L 110 148 Z" fill="#e2ecf5" stroke="#0b1118" strokeWidth="5" />
          <ellipse cx="114" cy="96" rx="10" ry="13" fill="#090e14" />
          <ellipse cx="146" cy="96" rx="10" ry="13" fill="#090e14" />
          <circle cx="114" cy="96" r="3" fill={accent} />
          <circle cx="146" cy="96" r="3" fill={accent} />
        </svg>
      );

    case 'weeping-woman':
      return (
        <svg viewBox="0 0 260 220" width="260" height="220">
          <circle cx="130" cy="105" r="90" fill={accent} opacity="0.14" />
          <path d="M 80 198 L 92 78 C 96 42, 164 42, 168 78 L 180 198 Z" fill="#0d1218" stroke="#04070a" strokeWidth="5" />
          <ellipse cx="130" cy="98" rx="30" ry="38" fill="#e6eef5" />
          <path d="M 100 66 L 106 154 M 114 60 L 112 146 M 148 60 L 150 150 M 160 66 L 154 156" stroke="#0d1218" strokeWidth="6" />
          <circle cx="118" cy="96" r="5" fill="#090d12" />
          <circle cx="142" cy="96" r="5" fill="#090d12" />
        </svg>
      );

    case 'mimic':
      return (
        <svg viewBox="0 0 260 220" width="260" height="220">
          <circle cx="130" cy="105" r="88" fill={accent} opacity="0.18" />
          <circle cx="130" cy="104" r="54" fill="#edf2f7" stroke="#0a0f14" strokeWidth="6" />
          <circle cx="110" cy="88" r="7" fill="#0a0f14" />
          <circle cx="150" cy="88" r="7" fill="#0a0f14" />
          {/* Unnaturally wide grin */}
          <path d="M 88 114 Q 130 154 172 114 Q 130 130 88 114 Z" fill="#0a0f14" />
          <path d="M 102 122 L 106 130 M 118 126 L 120 136 M 136 126 L 136 136 M 154 122 L 152 130" stroke="#ffffff" strokeWidth="3" />
        </svg>
      );

    case 'stalker':
      return (
        <svg viewBox="0 0 260 220" width="260" height="220">
          <circle cx="130" cy="108" r="90" fill={accent} opacity="0.2" />
          <path d="M 66 200 C 72 120, 86 52, 130 46 C 174 52, 188 120, 194 200 Z" fill="#161f2b" stroke="#070a0f" strokeWidth="6" />
          <ellipse cx="130" cy="102" rx="34" ry="38" fill="#080c12" />
          <ellipse cx="116" cy="98" rx="9" ry="5" fill={accent} />
          <ellipse cx="144" cy="98" rx="9" ry="5" fill={accent} />
        </svg>
      );

    case 'huntsman':
      return (
        <svg viewBox="0 0 260 220" width="260" height="220">
          <circle cx="130" cy="110" r="90" fill={accent} opacity="0.16" />
          <g stroke="#0e141c" strokeWidth="8" strokeLinecap="round" fill="none">
            <path d="M 110 105 L 54 62 L 32 118" />
            <path d="M 108 118 L 46 112 L 28 168" />
            <path d="M 112 130 L 60 156 L 48 198" />
            <path d="M 150 105 L 206 62 L 228 118" />
            <path d="M 152 118 L 214 112 L 232 168" />
            <path d="M 148 130 L 200 156 L 212 198" />
          </g>
          <ellipse cx="130" cy="88" rx="28" ry="34" fill="#141b24" stroke="#06090d" strokeWidth="5" />
          <circle cx="130" cy="134" r="22" fill="#141b24" stroke="#06090d" strokeWidth="5" />
          {[[-10, 132], [0, 128], [10, 132], [-6, 140], [6, 140]].map(([ex, ey], i) => (
            <circle key={i} cx={130 + ex} cy={ey} r="3.2" fill={accent} />
          ))}
        </svg>
      );

    case 'shadow-man':
      return (
        <svg viewBox="0 0 260 220" width="260" height="220">
          <rect x="64" y="24" width="132" height="176" fill="#0b1017" stroke="#2c3a4a" strokeWidth="5" />
          <ellipse cx="130" cy="84" rx="28" ry="32" fill="#030508" />
          <path d="M 86 200 L 96 116 L 164 116 L 174 200 Z" fill="#030508" />
          <circle cx="120" cy="82" r="4.5" fill="#ffffff" />
          <circle cx="140" cy="82" r="4.5" fill="#ffffff" />
        </svg>
      );

    case 'leviathan':
      return (
        <svg viewBox="0 0 260 220" width="260" height="220">
          <circle cx="130" cy="110" r="95" fill={accent} opacity="0.16" />
          <path d="M 30 120 C 70 46, 190 46, 230 120 C 190 190, 70 190, 30 120 Z" fill="#0d1b26" stroke="#050b10" strokeWidth="6" />
          <circle cx="130" cy="118" r="26" fill={accent} />
          <ellipse cx="130" cy="118" rx="6" ry="22" fill="#060d14" />
        </svg>
      );

    case 'safe':
    default:
      return (
        <svg viewBox="0 0 260 220" width="260" height="220">
          <circle cx="130" cy="110" r="88" fill="#f4c430" opacity="0.22" />
          {/* Peaceful Golden Cloud & Crescent */}
          <path
            d="M 74 146 C 54 146, 46 120, 66 110 C 68 82, 106 72, 126 88 C 146 72, 186 84, 186 112 C 206 118, 202 146, 178 146 Z"
            fill="#fff4cc"
            stroke="#1a222c"
            strokeWidth="5"
          />
          <path d="M 164 44 A 22 22 0 1 0 194 74 A 16 16 0 1 1 164 44 Z" fill="#f4c430" stroke="#1a222c" strokeWidth="3.5" />
          <text x="96" y="70" fill="#f4c430" fontSize="28" fontWeight="900" fontFamily="Segoe UI, sans-serif">Z</text>
          <text x="118" y="54" fill="#f4c430" fontSize="22" fontWeight="900" fontFamily="Segoe UI, sans-serif">z</text>
        </svg>
      );
  }
};
