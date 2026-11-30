import React from 'react';

export const KitchenAnimatedProps: React.FC = () => {
  return (
    <g pointerEvents="none">
      <defs>
        {/* Strict dual-pane clip inside the wooden sash kitchen window */}
        <clipPath id="kitchen-95-rain-window">
          <rect x={764} y={74} width={132} height={70} />
          <rect x={764} y={158} width={132} height={66} />
        </clipPath>
      </defs>

      {/* Rain falling strictly behind the back-garden window glass */}
      <g clipPath="url(#kitchen-95-rain-window)">
        {[
          { x: 774, y: 80, delay: '0.05s' },
          { x: 794, y: 92, delay: '0.38s' },
          { x: 816, y: 78, delay: '0.66s' },
          { x: 838, y: 88, delay: '0.22s' },
          { x: 860, y: 82, delay: '0.51s' },
          { x: 884, y: 94, delay: '0.17s' },
          { x: 782, y: 164, delay: '0.29s' },
          { x: 808, y: 170, delay: '0.72s' },
          { x: 834, y: 161, delay: '0.14s' },
          { x: 862, y: 167, delay: '0.47s' },
          { x: 886, y: 162, delay: '0.61s' },
        ].map((drop, i) => (
          <line
            key={`kitchen_rain_${i}`}
            x1={drop.x}
            y1={drop.y}
            x2={drop.x - 3.5}
            y2={drop.y + 18}
            stroke="rgba(196, 228, 255, 0.62)"
            strokeWidth={1.35}
            strokeLinecap="round"
            className="rain-streak"
            style={{ animationDelay: drop.delay }}
          />
        ))}
      </g>

      {/* Subtle warm steam wisps rising from the electric kettle on the table */}
      <g transform="translate(754, 336)">
        <path
          d="M 0,0 Q -6,-14 2,-26 Q 8,-36 0,-46"
          fill="none"
          stroke="rgba(240, 245, 255, 0.38)"
          strokeWidth={2}
          strokeLinecap="round"
          className="kettle-steam"
        />
        <path
          d="M 8,2 Q 14,-11 6,-22 Q 0,-32 8,-42"
          fill="none"
          stroke="rgba(240, 245, 255, 0.28)"
          strokeWidth={1.7}
          strokeLinecap="round"
          className="kettle-steam"
          style={{ animationDelay: '1.1s' }}
        />
      </g>
    </g>
  );
};
