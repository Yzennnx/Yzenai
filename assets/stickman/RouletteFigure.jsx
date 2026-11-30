import React, { useId } from 'react';

import { Stalker } from './Stalker.jsx';

const Mimic = ({ coat }) => (
  <g stroke="#171b21" strokeWidth="2.5" strokeLinejoin="round">
    <path d="M90 165 127 169 128 214 107 271 86 272 90 222 82 192ZM125 166l26 6 6 49-7 52-21 1-1-53-10-34Z" fill="#526363" />
    <path d="m88 260 21 5 2 13-12 11-34-1 2-8 19-7Zm42 9 21-4 5 9 14 6 4 8h-39l-6-7Z" fill="#292e34" />
    <path d="M85 81q18-11 41-10l27 14 3 41-4 56-62 3-15-66Z" fill={coat} />
    <path d="M83 84q-13 4-19 20l-7 39 6 31 18 1 2-17-7-19 12-39Zm67 1q16 4 18 23l6 39-6 29-20-2 4-31-7-36Z" fill={coat} />
    <path d="m118 83 9 28 2 65m-40-29 22 2m29-7 13-2m-92-1 14 3" fill="none" stroke="#cbb392" strokeWidth="1.5" opacity=".8" />
    <path d="m61 168 19 2 5 10-4 11-5-1-2-9-3 10-6-2-5-11Zm88 3 18 1 3 9-4 11-4-1-2-9-3 9-6-2Z" fill="#8f8880" />
    <path d="M105 34q16-15 32-1l12 20-7 24-24 12-17-16-4-23Z" fill="#3b373a" />
    <path d="M105 45q12-15 27-10 11 7 12 22l-5 15-18 11-16-15-3-13Z" fill="#d4d1c4" />
    <path d="m109 54 7-3 4 4-7 4Zm18 2 7-3 4 4-7 3Zm-15 8 8 4 16-5q0 9-13 13l-9-5Z" fill="#343135" stroke="none" />
  </g>
);

const Wendigo = ({ coat }) => (
  <g stroke="#191e22" strokeWidth="2.7" strokeLinejoin="round">
    <path d="m110 157 27 6 9 35-4 27 7 36-13 19-13-1 5-15-8-37-1-24-20-22Z" fill="#444c47" />
    <path d="m96 158 24 14-10 30-21 27-6 38-15 21-18 1 3-9 16-17 1-42 13-30Z" fill={coat} />
    <path d="m129 272 17-4 12 14-3 7h-36l-2-6Zm-64 3 15-3 1 10-14 7H47l-1-6Z" fill="#2b3231" />
    <path d="M98 72q15-13 39-6l18 25-11 39-1 27-23 25-31-15-2-40-13-32Z" fill={coat} />
    <path d="M83 86q-21 4-26 22l-8 43-21 45 14 8 24-42 14-32 12-26Zm67 2 20 12 5 33 26 43-12 10-36-38-9-37Z" fill={coat} />
    <path d="m27 191 17 8-5 13-14 12-4-1 7-16-12 10-5-4Z M189 175l12-5 12 9 7 14-4 2-8-10 1 12-4 2-8-13Z" fill="#878879" />
    <path d="m96 95 15 8-4 18 5 17-8 20m-9-41 39 4m-35 10 30 4m-26 10 22 3" fill="none" stroke="#bdb39b" strokeWidth="2" opacity=".64" />
    <path d="M110 61 96 37 79 28 70 12m24 27 3-24m25 36 15-29 19-7 8-12m-27 19 0-15" fill="none" stroke="#a49983" strokeWidth="5" strokeLinecap="round" />
    <path d="m98 52 17-12 20 11 1 27-11 22-13 4-4-18-14-15Z" fill="#b0ab94" />
    <path d="m99 60 10-4 5 8-6 9-8-3Zm21 2 11-5 2 8-8 9-6-3Zm-10 24 7-11 7 10-5 13-7 1Z" fill="#323632" stroke="none" />
  </g>
);

const WeepingWoman = ({ coat, skin }) => (
  <g stroke="#171e24" strokeWidth="2.5" strokeLinejoin="round">
    <path d="m106 244 18 7-8 27-16 12H79l2-8 17-10Zm28 1 19 1 5 29 14 6 1 7h-29l-6-7Z" fill="#3d4245" />
    <path d="M110 74q15-9 33 2l13 39-1 34 12 70 17 49-44 12-13-8-40 4-13-16 14-48 5-72-1-40Z" fill={coat} />
    <path d="m144 86 13 34 1 33 13 70 12 44-44 12-12-7 20-54-7-65 6-33Z" fill="#455560" stroke="none" />
    <path d="m81 256 25 6 16-9 18 14 35-10-3 12-32 11-13-8-40 4-12-15Z" fill="#45595d" stroke="none" />
    <path d="m112 131-10 75 1 48m31-87 15 53-11 43m-46-21-5 19" fill="none" stroke="#c8ccc4" strokeWidth="1.7" opacity=".74" />
    <path d="M101 89q-12 4-17 19l-8 37 15 19 24-15-7-15-14 6 13-29Zm45-5 13 9 13 34-18 21-26-11 3-14 20 5-6-20Z" fill={coat} />
    <path d="m105 133 15-9 14 3-1 5-10-2-9 13-8 5Zm17-1 18 1 1 8-13 6-16-3 2-5 10 1Z" fill={skin} />
    <path d="M108 83q-10-5-15-24-2-22 18-37 18-13 33 4l8 20-6 30-16 15Z" fill="#2d333b" />
    <path d="M121 44q15-8 25 0l-4 15-10 19-9 5-12-10 2-16Z" fill={skin} />
    <path d="m116 57 8 4 7-4m-12 14 9 4M100 60q-4-18 11-29l19-5" fill="none" stroke="#6c757a" strokeWidth="1.7" />
  </g>
);

const huntsmanLegs = [
  'M105 207 47 156 23 217 12 272', 'M97 219 36 190 34 247 29 288',
  'M98 232 49 215 54 256 49 289', 'M103 240 73 242 72 272 64 289',
  'M136 207 193 153 218 211 229 269', 'M143 219 204 184 213 238 212 287',
  'M142 230 194 211 185 255 191 289', 'M135 240 167 236 169 269 178 288',
].join(' ');

const Huntsman = ({ coat }) => (
  <>
    <g fill="none" strokeLinejoin="round" strokeLinecap="round">
      <path d={huntsmanLegs} stroke="#251f22" strokeWidth="10" />
      <path d={huntsmanLegs} stroke="#886f59" strokeWidth="5" />
    </g>
    <path d="M86 214q-6-28 17-44 22-14 43 4 19 18 4 49l-26 17Z" fill={coat} stroke="#211a1a" strokeWidth="3.5" />
    <path d="M109 174l7 17 19 12-11 30m-22-40 26-1m-22 15 34 5" fill="none" stroke="#bba48b" strokeWidth="1.6" opacity=".7" />
    <path d="M94 228q26-21 53 0l-6 22-19 9-22-9Z" fill="#625145" stroke="#211a1a" strokeWidth="3" />
    <path d="m111 247-4 13 7 4m19-17 6 13-7 5" fill="none" stroke="#3c302d" strokeWidth="3.7" />
    <g fill="#d1b697">
      <circle cx="110" cy="235" r="2.1" /><circle cx="118" cy="232" r="2.6" /><circle cx="127" cy="232" r="2.6" /><circle cx="135" cy="235" r="2.1" />
    </g>
  </>
);

const figures = {
  mimic: [Mimic, '#a98964', '#6c5848', '#3b3638'],
  wendigo: [Wendigo, '#a89b81', '#686d5c', '#353f3f'],
  'weeping-woman': [WeepingWoman, '#afbfbb', '#828b98', '#465463'],
  huntsman: [Huntsman, '#ad9376', '#795d4d', '#373033'],
};

export const CAR_WASH_ROULETTE_SLOTS = ['mimic', 'wendigo', 'huntsman', 'weeping-woman', 'safe', 'stalker'];

// Use the same floor line for every slot and preserve the spider's low stance.
export const RouletteFigure = ({ id, width = 240, height = 320 }) => {
  const instance = useId();
  if (id === 'stalker') {
    return (
      <svg width={width} height={height} viewBox="0 0 240 320" aria-hidden="true">
        <ellipse cx="120" cy="291" rx="60" ry="7" fill="#10171b" opacity=".65" />
        <Stalker />
      </svg>
    );
  }
  const figure = Object.hasOwn(figures, id) ? figures[id] : null;
  if (!figure) return <svg width={width} height={height} viewBox="0 0 240 320" aria-hidden="true" />;

  const [Figure, lit, mid, shade] = figure;
  const coatId = instance + '-material';
  const skinId = instance + '-skin';
  return (
    <svg width={width} height={height} viewBox="0 0 240 320" aria-hidden="true">
      <defs>
        <linearGradient id={coatId} x2="1" y2=".77">
          <stop stopColor={lit} /><stop offset=".44" stopColor={mid} /><stop offset="1" stopColor={shade} />
        </linearGradient>
        <linearGradient id={skinId} x2="1" y2=".75">
          <stop stopColor="#c5c4ac" /><stop offset=".56" stopColor="#8b968e" /><stop offset="1" stopColor="#505f63" />
        </linearGradient>
      </defs>
      <ellipse cx="120" cy="291" rx={id === 'huntsman' ? 105 : 60} ry="7" fill="#10171b" opacity=".65" />
      <Figure coat={'url(#' + coatId + ')'} skin={'url(#' + skinId + ')'} />
    </svg>
  );
};
