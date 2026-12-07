/**
 * Line diagrams for the service tiles. Each one is the shape of the work, drawn
 * in the brand's electric blue: lines draw in when the tile is revealed, and the
 * flows keep moving gently afterwards. Motion lives in globals.css (.dg-*).
 */

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

/** Custom software: three tiers of one system, with data moving between them. */
export function SystemDiagram() {
  const tiers = [
    { y: 18, label: "Interface" },
    { y: 92, label: "Services" },
    { y: 166, label: "Data" },
  ];
  return (
    <svg viewBox="0 0 260 220" className="h-full w-full" aria-hidden>
      {tiers.map((t, i) => (
        <g key={t.label} className="dg-draw" style={{ "--d": `${i * 0.18}s` } as React.CSSProperties}>
          <rect x="30" y={t.y} width="200" height="40" rx="10" pathLength={1} {...stroke} />
          <text x="48" y={t.y + 25} className="fill-current text-[11px] font-medium" stroke="none">
            {t.label}
          </text>
          {[0, 1, 2].map((k) => (
            <rect key={k} x={150 + k * 22} y={t.y + 14} width="14" height="12" rx="3" pathLength={1} {...stroke} strokeWidth={1.2} />
          ))}
        </g>
      ))}
      {[95, 165].map((x) =>
        [58, 132].map((y) => (
          <g key={`${x}-${y}`}>
            <path d={`M${x} ${y} V${y + 34}`} pathLength={1} {...stroke} className="dg-draw" style={{ "--d": "0.5s" } as React.CSSProperties} opacity={0.35} />
            <path d={`M${x} ${y} V${y + 34}`} pathLength={1} {...stroke} className="dg-flow" strokeWidth={2} />
          </g>
        ))
      )}
    </svg>
  );
}

/** Web applications: a dashboard composing itself inside a browser window. */
export function WebDiagram() {
  return (
    <svg viewBox="0 0 240 140" className="h-full w-full" aria-hidden>
      <g className="dg-draw">
        <rect x="10" y="10" width="220" height="120" rx="10" pathLength={1} {...stroke} />
        <path d="M10 32 H230" pathLength={1} {...stroke} />
      </g>
      {[24, 34, 44].map((x) => (
        <circle key={x} cx={x} cy="21" r="2.5" fill="currentColor" className="dg-pop" />
      ))}
      <rect x="22" y="44" width="40" height="74" rx="6" pathLength={1} {...stroke} className="dg-draw" style={{ "--d": "0.25s" } as React.CSSProperties} />
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x="74"
          y={44 + i * 26}
          width={[144, 110, 128][i]}
          height="16"
          rx="5"
          fill="currentColor"
          className="dg-bar-x"
          style={{ "--d": `${0.4 + i * 0.12}s`, opacity: 0.22 + i * 0.12 } as React.CSSProperties}
        />
      ))}
    </svg>
  );
}

/** Mobile: a phone with its screen filling in, row by row. */
export function MobileDiagram() {
  return (
    <svg viewBox="0 0 240 140" className="h-full w-full" aria-hidden>
      <g className="dg-draw">
        <rect x="88" y="6" width="64" height="128" rx="14" pathLength={1} {...stroke} />
        <path d="M110 15 H130" pathLength={1} {...stroke} strokeWidth={3} />
      </g>
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          x="98"
          y={30 + i * 20}
          width={[44, 36, 44, 30][i]}
          height="12"
          rx="4"
          fill="currentColor"
          className="dg-bar-x"
          style={{ "--d": `${0.3 + i * 0.1}s`, opacity: 0.25 + i * 0.1 } as React.CSSProperties}
        />
      ))}
      <rect x="98" y="112" width="44" height="12" rx="6" fill="currentColor" className="dg-pop" style={{ "--d": "0.8s" } as React.CSSProperties} />
      {/* signal arcs: the app talks to the outside world */}
      {[18, 30].map((r, i) => (
        <path
          key={r}
          d={`M${170 + r * 0.2} ${48 - r * 0.6} a${r} ${r} 0 0 1 0 ${r * 1.4}`}
          pathLength={1}
          {...stroke}
          className="dg-pulse"
          style={{ "--d": `${i * 0.4}s` } as React.CSSProperties}
        />
      ))}
    </svg>
  );
}

/** Automation: a manual chain of steps becomes one flowing pipeline. */
export function FlowDiagram() {
  const nodes = [30, 90, 150, 210];
  return (
    <svg viewBox="0 0 240 140" className="h-full w-full" aria-hidden>
      <path d="M30 70 C60 30 60 30 90 70 S120 110 150 70 S180 30 210 70" pathLength={1} {...stroke} opacity={0.3} className="dg-draw" />
      <path d="M30 70 C60 30 60 30 90 70 S120 110 150 70 S180 30 210 70" pathLength={1} {...stroke} strokeWidth={2.2} className="dg-flow" />
      {nodes.map((x, i) => (
        <g key={x} className="dg-pop" style={{ "--d": `${0.2 + i * 0.15}s` } as React.CSSProperties}>
          <circle cx={x} cy="70" r="12" {...stroke} className="fill-[var(--c-base)]" />
          {i === nodes.length - 1 ? (
            <path d={`M${x - 5} 70 l3.5 3.5 l6.5 -7`} {...stroke} strokeWidth={2} />
          ) : (
            <circle cx={x} cy="70" r="3" fill="currentColor" />
          )}
        </g>
      ))}
    </svg>
  );
}

/** Data and dashboards: bars rise, and a trend line reads across them. */
export function DataDiagram() {
  const bars = [38, 56, 48, 72, 64, 90];
  return (
    <svg viewBox="0 0 240 140" className="h-full w-full" aria-hidden>
      <path d="M20 122 H224 M20 122 V14" pathLength={1} {...stroke} opacity={0.45} className="dg-draw" />
      {bars.map((h, i) => (
        <rect
          key={i}
          x={34 + i * 32}
          y={122 - h}
          width="18"
          height={h}
          rx="4"
          fill="currentColor"
          className="dg-bar-y"
          style={{ "--d": `${0.15 + i * 0.08}s`, opacity: 0.22 + i * 0.09 } as React.CSSProperties}
        />
      ))}
      <path
        d={bars.map((h, i) => `${i ? "L" : "M"}${43 + i * 32} ${112 - h}`).join(" ")}
        pathLength={1}
        {...stroke}
        strokeWidth={2}
        className="dg-draw"
        style={{ "--d": "0.7s" } as React.CSSProperties}
      />
    </svg>
  );
}
