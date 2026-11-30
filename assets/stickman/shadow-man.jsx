import React, {useId} from 'react';

export const ShadowMan = ({x, y, scale=1, step=0, ankles, lean, armSwing=0, castShadow=true, view='front'}) => {
  const fillId = useId();
  const stride = Math.max(0, Math.min(1, step));
  const hip = ankles ? 0 : stride * 12;
  const side=view==='side';
  const rear=view==='rear';
  const hipWidth=side?9:rear?-15:15;
  const [far,front] = ankles ?? [{x:-18,y:0},{x:17+stride*42,y:0}];
  const farFoot = far.x;
  const frontFoot = front.x;
  const nearHand = 39+stride*9+armSwing;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <defs>
        <linearGradient id={fillId} x1="0%" y1="15%" x2="100%" y2="85%">
          <stop stopColor="#151d29" />
          <stop offset="1" stopColor="#030609" />
        </linearGradient>
      </defs>
      {castShadow && <path d={`M -20 -2 Q -58 7 -111 8 L -162 23 Q -96 23 -60 15 Q -28 10 ${frontFoot+12} 4 L ${frontFoot} -4 Z`}
        fill="#05080c" opacity=".8" />}
      <g fill="none" strokeLinecap="round">
        <path d={`M ${hip-hipWidth} -119 L ${farFoot} ${far.y-9}`} stroke="#101723" strokeWidth="15" />
        <path d={`M ${hip+hipWidth} -119 L ${frontFoot} ${front.y-9}`} stroke="#06090e" strokeWidth="18" />
      </g>
      <g transform={`translate(${far.x} ${far.y})`} fill="#080d14">
        <path d="M -8 -11 Q 0 -16 8 -9 L 15 -4 Q 17 0 8 0 H -10 Z" />
      </g>
      <g transform={`translate(${front.x} ${front.y})`} fill="#080d14">
        <path d="M -8 -12 Q 0 -16 8 -9 L 19 -4 Q 21 0 12 0 H -10 Z" />
      </g>
      <g transform={`translate(${hip} 0) rotate(${lean ?? stride*7} 0 -125) scale(${side?.73:1} 1)`}>
        <path d={`M -26 -211 L ${-39+stride*10-armSwing} ${-114-Math.abs(armSwing)*.3}`} stroke="#111925" strokeWidth="13" strokeLinecap="round"/>
        <path d="M -15 -217 Q -32 -217 -36 -203 L -27 -164 -31 -111 Q -28 -95 -23 -92 L -8 -108 3 -101 17 -108 27 -99 Q 33 -108 29 -143 L 34 -195 Q 34 -211 17 -218 Z"
          fill={`url(#${fillId})`} stroke="#070a0e" strokeWidth="3.5" />
        <path d="M -25 -204 Q -18 -211 -9 -211 M -22 -193 L -19 -160 -22 -135"
          fill="none" stroke="#627185" strokeWidth="1.5" opacity=".5" strokeLinecap="round"/>
        {rear && <path d="M -21 -209 Q 1 -200 23 -209 M 0 -202 L -1 -131"
          fill="none" stroke="#475666" strokeWidth="2.2" opacity=".65"/>}
        <path d={`M 27 -201 L ${nearHand} ${-108-Math.abs(armSwing)*.3}`} stroke="#080c12" strokeWidth="15" strokeLinecap="round"/>
        <path d={`M ${nearHand-1} ${-114-Math.abs(armSwing)*.3} l2 13`} stroke="#273241" strokeWidth="7" strokeLinecap="round"/>
        <path d="M -9 -209 L -12 -228 H 13 L 12 -209 Z" fill="#0a0e14"/>
        <g transform={`rotate(${stride*8} 0 -225)`}>
          <path d={side
            ? 'M -2 -291 C 14 -291 24 -279 26 -267 L 35 -253 25 -248 C 24 -235 16 -229 6 -225 C -13 -227 -28 -242 -29 -263 C -30 -278 -19 -290 -2 -291 Z'
            : 'M -2 -291 C 16 -292 29 -278 28 -258 C 27 -242 17 -229 7 -225 C -12 -227 -28 -243 -30 -260 C -32 -278 -19 -289 -2 -291 Z'}
            fill="#070c15" stroke="#06090d" strokeWidth="3"/>
          <path d="M -28 -255 C -32 -272 -22 -286 -8 -289" fill="none" stroke="#62758b" strokeWidth="1.5" opacity=".75" strokeLinecap="round"/>
          {!rear && <path d={side?'M 16 -256 h8':`M ${-14+stride*6} -258 h6 m7 0 h6`}
            stroke="#c6d2db" strokeWidth="3.8" strokeLinecap="round" opacity={1-stride*.15}/>}
        </g>
      </g>
    </g>
  );
};
