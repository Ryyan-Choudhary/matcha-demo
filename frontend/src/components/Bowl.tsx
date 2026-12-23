// The hero illustration: a chawan of whisked matcha seen from above.
// The whisk trail draws across the foam once on load (skipped with reduced motion).
export default function Bowl() {
  return (
    <svg className="bowl" viewBox="0 0 440 440" role="img" aria-label="A bowl of freshly whisked matcha, seen from above">
      <defs>
        <radialGradient id="glaze" cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#62523F" />
          <stop offset="0.6" stopColor="#3A3127" />
          <stop offset="1" stopColor="#231D17" />
        </radialGradient>
        <radialGradient id="tea" cx="44%" cy="40%" r="62%">
          <stop offset="0" stopColor="#D3DF9B" />
          <stop offset="0.5" stopColor="#ABC164" />
          <stop offset="1" stopColor="#7C983C" />
        </radialGradient>
      </defs>

      <circle cx="220" cy="220" r="212" fill="url(#glaze)" />
      <path d="M78 120 A178 178 0 0 1 250 44" fill="none" stroke="#9C8A70" strokeWidth="7" strokeLinecap="round" opacity="0.35" />
      <path d="M378 300 A178 178 0 0 1 300 378" fill="none" stroke="#9C8A70" strokeWidth="4" strokeLinecap="round" opacity="0.25" />
      <circle cx="220" cy="220" r="178" fill="#1C1712" opacity="0.5" />
      <circle cx="220" cy="224" r="166" fill="url(#tea)" />

      <g fill="#EEF3D2" opacity="0.55">
        <circle cx="168" cy="150" r="3" />
        <circle cx="270" cy="138" r="2" />
        <circle cx="300" cy="240" r="2.6" />
        <circle cx="150" cy="292" r="2.2" />
        <circle cx="236" cy="318" r="3" />
        <circle cx="196" cy="236" r="1.8" />
      </g>

      <path
        className="whisk-trail"
        pathLength={1}
        d="M112 176 Q130 270 152 262 Q172 252 184 170 Q198 160 214 264 Q232 276 248 168 Q262 158 282 262 Q300 270 326 180"
        fill="none"
        stroke="#F1F5D9"
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.7"
      />
    </svg>
  );
}
