import React from 'react';

export const JointDiagram = ({ chains }) => (
  <g strokeLinecap="round" strokeLinejoin="round">
    {chains.map((chain, index) => (
      <g key={index}>
        <polyline points={chain.map(({ x, y }) => x + ',' + y).join(' ')} fill="none" stroke={index === 0 ? '#435e68' : '#20343d'} strokeWidth="5" />
        {chain.map(({ x, y }, joint) => (
          <circle key={joint} cx={x} cy={y} r="3.6" fill="#efbd54" stroke="#20343d" strokeWidth="1.3" />
        ))}
      </g>
    ))}
  </g>
);
