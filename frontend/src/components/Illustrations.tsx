import type { ReactElement } from 'react';

// Small flat illustrations in the site palette. Decorative ones are hidden from screen readers.
const C = {
  glaze: '#3B3328',
  tea: '#9DB35A',
  teaDark: '#7C983C',
  foam: '#F1F5D9',
  milk: '#FAFBF4',
  line: '#76835F',
  wood: '#B08B5E',
  sakura: '#F3D3CF',
  deep: '#26370F',
  soft: '#DCE6BF',
};

function Ceremonial() {
  return (
    <>
      <circle cx="32" cy="32" r="26" fill={C.glaze} />
      <circle cx="32" cy="32" r="20" fill={C.tea} />
      <path d="M21 29l4 7 4-8 4 8 4-8 4 7" fill="none" stroke={C.foam} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
}

function Latte() {
  return (
    <>
      <path d="M19 12h26l-3 44H22z" fill={C.milk} stroke={C.line} strokeWidth="1.5" />
      <path d="M20.4 32h23.2l-1.6 24H22z" fill={C.tea} />
      <path d="M21.2 24h21.6l-.5 8H21.7z" fill={C.soft} />
      <path d="M35 6l-3 24" stroke={C.deep} strokeWidth="2.5" strokeLinecap="round" />
    </>
  );
}

function Seasonal() {
  return (
    <>
      <path d="M24 14c-2 4 2 6 0 10M32 12c-2 4 2 6 0 10M40 14c-2 4 2 6 0 10" fill="none" stroke={C.line} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M14 30h32v12a14 14 0 0 1-14 14h-4a14 14 0 0 1-14-14z" fill={C.glaze} />
      <path d="M46 34h3a6 6 0 0 1 0 12h-4" fill="none" stroke={C.glaze} strokeWidth="3" />
      <ellipse cx="30" cy="30" rx="16" ry="3.5" fill={C.teaDark} />
    </>
  );
}

function Sweets() {
  return (
    <>
      <ellipse cx="32" cy="50" rx="24" ry="5" fill={C.soft} />
      <path d="M12 44l38-22v22z" fill={C.tea} />
      <path d="M12 44l38-22v5L14.5 46z" fill={C.glaze} opacity="0.85" />
      <path d="M12 44h38" stroke={C.teaDark} strokeWidth="1.5" />
    </>
  );
}

function Retail() {
  return (
    <>
      <rect x="10" y="20" width="24" height="34" rx="3" fill={C.deep} />
      <rect x="10" y="16" width="24" height="7" rx="2" fill={C.glaze} />
      <circle cx="22" cy="38" r="6" fill={C.tea} />
      <path d="M44 54V40" stroke={C.wood} strokeWidth="4" strokeLinecap="round" />
      <path d="M44 40c-7 0-8-10-6-20M44 40c-3 0-3-12-2-22M44 40c3 0 3-12 2-22M44 40c7 0 8-10 6-20" fill="none" stroke={C.wood} strokeWidth="1.6" strokeLinecap="round" />
    </>
  );
}

const ART: Record<string, () => ReactElement> = {
  ceremonial: Ceremonial,
  lattes: Latte,
  seasonal: Seasonal,
  sweets: Sweets,
  retail: Retail,
};

export function CategoryArt({ id }: { id: string }) {
  const Art = ART[id];
  if (!Art) return null;
  return (
    <svg className="cat-art" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true" focusable="false">
      <Art />
    </svg>
  );
}

// Floor plan for the booking form: the chosen area lights up, one seat per guest.
export function SeatingPlan({ seating, party }: { seating: 'counter' | 'tearoom'; party: number }) {
  const stools = Array.from({ length: 8 }, (_, i) => 44 + i * 33);
  const cushions = [
    [196, 124], [226, 124], [256, 124],
    [196, 186], [226, 186], [256, 186],
  ];
  const counterOn = seating === 'counter';
  const where = counterOn ? 'at the counter' : 'in the tea room';
  const seat = (on: boolean, filled: boolean) => ({
    fill: filled ? '#3F5A1E' : on ? '#FAFBF4' : '#E6EBD6',
    stroke: on ? '#3F5A1E' : '#B9C39F',
  });

  return (
    <svg className="seating-plan" viewBox="0 0 320 224" role="img" aria-label={`Floor plan with ${party} ${party === 1 ? 'seat' : 'seats'} marked ${where}`}>
      <rect x="4" y="4" width="312" height="216" rx="10" fill="#FAFBF4" stroke="#CBD5B0" strokeWidth="1.5" />

      <g className={counterOn ? 'zone on' : 'zone'}>
        <rect x="18" y="16" width="284" height="66" rx="8" className="zone-bg" />
        <rect x="28" y="24" width="264" height="18" rx="4" fill="#B08B5E" />
        {stools.map((x, i) => (
          <circle key={x} cx={x} cy="62" r="10" strokeWidth="2" {...seat(counterOn, counterOn && i < party)} />
        ))}
        <text x="28" y="100" className="plan-label">Counter</text>
      </g>

      <g className={!counterOn ? 'zone on' : 'zone'}>
        <rect x="150" y="100" width="152" height="110" rx="8" className="zone-bg" />
        <rect x="181" y="141" width="90" height="28" rx="4" fill="#5C7A2E" />
        {cushions.map(([x, y], i) => (
          <rect key={`${x}-${y}`} x={x - 11} y={y - 9} width="22" height="18" rx="5" strokeWidth="2" {...seat(!counterOn, !counterOn && i < party)} />
        ))}
        <text x="140" y="159" textAnchor="end" className="plan-label">Tea room</text>
      </g>

      <path d="M18 210h40" stroke="#7A4E2D" strokeWidth="3" strokeLinecap="round" />
      <text x="18" y="200" className="plan-label">Entrance</text>
    </svg>
  );
}

// The free plan's stamp card: nine stamps, then a free drink.
export function StampCard() {
  const spots = Array.from({ length: 10 }, (_, i) => ({ x: 40 + (i % 5) * 52, y: 86 + Math.floor(i / 5) * 50, i }));
  return (
    <svg className="stamp-card" viewBox="0 0 300 172" role="img" aria-label="A Leaf stamp card with 6 of 9 stamps collected and a free drink on the tenth">
      <rect x="2" y="2" width="296" height="168" rx="14" fill="#26370F" />
      <circle cx="30" cy="34" r="11" fill="#3B3328" />
      <circle cx="30" cy="34" r="8" fill="#9DB35A" />
      <text x="50" y="40" className="card-title">Chasen stamp card</text>
      {spots.map(({ x, y, i }) =>
        i === 9 ? (
          <g key={i}>
            <circle cx={x} cy={y} r="19" fill="#F3D3CF" />
            <text x={x} y={y + 5} textAnchor="middle" className="card-free">Free</text>
          </g>
        ) : i < 6 ? (
          <g key={i} transform={`rotate(${(i * 23) % 30 - 12} ${x} ${y})`}>
            <circle cx={x} cy={y} r="19" fill="#9DB35A" />
            <path d={`M${x - 9} ${y - 1}l4 6 5-9 5 9 4-6`} fill="none" stroke="#F1F5D9" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ) : (
          <circle key={i} cx={x} cy={y} r="18" fill="none" stroke="#5C7A2E" strokeWidth="2" strokeDasharray="4 4" />
        ),
      )}
    </svg>
  );
}
