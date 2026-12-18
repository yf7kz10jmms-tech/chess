/* IWantCheckmate Variant Arena — game, piece models, board FX and win animations */
// 1. COMPACT PIECE RENDERING
const PATHS = {
  P:'<path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z"/>',
  N:'<path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.04-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.99-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.99 2.5-3c1 0 1 3 1 3"/>',
  B:'<path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.94 3-2 3-2zm6-4c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><circle cx="22.5" cy="8" r="2.5"/><path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" fill="none"/>',
  R:'<path d="M9 39h27v-3H9v3zm3-3v-4h21v4H12zm-1-22V9h4v2h5V9h5v2h5V9h4v5m-3 0l-3 3H14l-3-3m20 3v12.5H14V17m17 12.5l1.5 2.5h-20l1.5-2.5M11 14h23"/>',
  Q:'<circle cx="6" cy="12" r="2.2"/><circle cx="14" cy="9" r="2.2"/><circle cx="22.5" cy="8" r="2.2"/><circle cx="31" cy="9" r="2.2"/><circle cx="39" cy="12" r="2.2"/><path d="M9 26c8.5-1.5 21-1.5 27 0l2-12-7 11V11l-5.5 13.5-3-15-3 15-5.5-14V25L7 14l2 12zm0 0c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z"/>',
  K:'<path d="M22.5 11.63V6M20 8h5" fill="none"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z"/><path d="M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0" fill="none"/>'
};
const svgWrap = (inner) => `<svg viewBox="0 0 45 45" class="piece-svg">${inner}</svg>`;
const getPieceSvg = (c, t) => svgWrap(`<g fill="${c === 'w' ? '#FBF6EA' : '#231B36'}" stroke="${c === 'w' ? '#17131F' : '#EFE7D6'}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${PATHS[t.toUpperCase()]}</g>`);
// Special piece models (idle animations keep their phase across re-renders)
const SIDE = c => c === 'w' ? { fill:'#FBF6EA', shade:'#D9CCB2', stroke:'#17131F' } : { fill:'#2A2140', shade:'#0E0B15', stroke:'#EFE7D6' };
const animPhase = p => `animation-delay:-${((performance.now() / 1000) % p).toFixed(2)}s`;
const pedestal = (c, accent) => { const s = SIDE(c); return `<path d="M10.5 36.5h24l1.8 4.3H8.7z" fill="${s.fill}" stroke="${s.stroke}" stroke-width="${c === 'w' ? 1.3 : .8}" stroke-linejoin="round"/><path d="M12.2 37.9h20.6" stroke="${accent}" stroke-width="1.1" stroke-linecap="round"/>`; };
// ===================================================================
// SPECIAL PIECE MODELS — drawn in the same 45×45 space as the chess set.
// Idle animations keep their phase across re-renders (animPhase).
// ===================================================================
const getMahoSvg = (c, used = 0) => {
  // Mahoraga: pale giant with head-wings over the eyes, the eight-handled Dharma Wheel overhead,
  // and the Sword of Extermination bound to his right arm. Lit handles = adaptations used.
  const w = c === 'w', id = 'mh' + c, s = SIDE(c);
  const g = w ? '#f5a524' : '#fb7185', g2 = w ? '#fde68a' : '#fecdd3', g3 = w ? '#92400e' : '#9f1239';
  const k0 = w ? '#FFFDF7' : '#41365A', k1 = w ? '#CDBFA6' : '#15101F', ln = w ? '#17131F' : '#EFE7D6', mk = w ? '#6B5A9E' : '#B9ACE6';
  const X = 22.5, Y = 7.2, R = 5.1;
  let spokes = '', handles = '';
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 4, ca = Math.cos(a), sa = Math.sin(a), px = r => (X + ca * r).toFixed(2), py = r => (Y + sa * r).toFixed(2);
    spokes += `M${px(1.7)} ${py(1.7)}L${px(R)} ${py(R)}`;
    const lit = i < used, hx = px(R + 2.05), hy = py(R + 2.05), rot = (a * 180 / Math.PI + 90).toFixed(1);
    handles += `<path d="M${px(R)} ${py(R)}L${px(R + 1.45)} ${py(R + 1.45)}" stroke="${g}" stroke-width="1.05"/>`
      + (lit ? `<circle cx="${hx}" cy="${hy}" r="1.75" fill="${g2}" opacity=".6"/>` : '')
      + `<rect x="${(+hx - .8).toFixed(2)}" y="${(+hy - .55).toFixed(2)}" width="1.6" height="1.1" rx=".35" transform="rotate(${rot} ${hx} ${hy})" fill="${lit ? '#fff' : g}" stroke="${lit ? g : g3}" stroke-width=".4"/>`;
  }
  const wing = (m) => { const f = x => (m ? 45 - x : x).toFixed(2); return `<path d="M${f(20.9)} 15.1C${f(19.3)} 13.8 ${f(18.2)} 12.1 ${f(17.4)} 10.1C${f(19.2)} 10.7 ${f(20.7)} 12.2 ${f(21.7)} 14.1Z" /><path d="M${f(20.7)} 16.5C${f(18.7)} 16.1 ${f(16.8)} 15.1 ${f(15.2)} 13.4C${f(17.3)} 13.4 ${f(19.3)} 14.2 ${f(21)} 15.5Z"/><path d="M${f(20.2)} 13.6L${f(18.4)} 11.4M${f(19.6)} 15.6L${f(16.9)} 14.1" fill="none" stroke="${mk}" stroke-width=".4"/>`; };
  const limb = (d, wd) => `<path d="${d}" fill="none" stroke="${ln}" stroke-width="${wd + 1.1}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="url(#${id}k)" stroke-width="${wd}" stroke-linecap="round"/>`;
  return svgWrap(`<defs>
      <radialGradient id="${id}a"><stop offset="0" stop-color="${g}" stop-opacity=".7"/><stop offset="1" stop-color="${g}" stop-opacity="0"/></radialGradient>
      <linearGradient id="${id}k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${k0}"/><stop offset="1" stop-color="${k1}"/></linearGradient>
      <linearGradient id="${id}s" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="${g3}"/><stop offset=".45" stop-color="${g2}"/><stop offset="1" stop-color="#fff"/></linearGradient>
    </defs>
    <circle class="sp-pulse" style="${animPhase(2.4)}" cx="${X}" cy="${Y}" r="11" fill="url(#${id}a)"/>
    <path d="M15.6 30.4H29.4L32.7 36.6H12.3Z" fill="url(#${id}k)" stroke="${ln}" stroke-width="1" stroke-linejoin="round"/>
    <path d="M18.6 31L17.3 36.4M22.5 31V36.4M26.4 31L27.7 36.4" stroke="${mk}" stroke-width=".55"/>
    <path d="M16 21.3C18.2 20.2 26.8 20.2 29 21.3L29.8 25.2C29.2 27.6 28.6 29.3 28.3 30.6H16.7C16.4 29.3 15.8 27.6 15.2 25.2Z" fill="url(#${id}k)" stroke="${ln}" stroke-width="1" stroke-linejoin="round"/>
    <path d="M17.7 23.3Q20 24.9 22.2 23.5M22.8 23.5Q25 24.9 27.3 23.3M22.5 24.3V30.2M20.5 26.3H24.5M20.7 28.3H24.3" fill="none" stroke="${mk}" stroke-width=".5" stroke-linecap="round"/>
    <path d="M16 30H29V31.7H16Z" fill="${g}" stroke="${g3}" stroke-width=".45"/><path d="M23.7 31.7L24.5 35.3" stroke="${g}" stroke-width="1" stroke-linecap="round"/><circle cx="24.6" cy="35.6" r=".6" fill="${g}"/>
    ${limb('M14.7 23.5C13.5 25.6 13.1 27.8 13.4 30', 2.1)}<path d="M12.6 27.4L14.5 27.7" stroke="${g}" stroke-width="1.3" stroke-linecap="round"/><circle cx="13.45" cy="30.6" r="1.2" fill="url(#${id}k)" stroke="${ln}" stroke-width=".7"/>
    <path d="M35.3 19.7L37.3 20.5L42.9 7.9L41.8 6.6Z" fill="${g}" opacity=".35" stroke="${g}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M35.3 19.7L37.3 20.5L42.9 7.9L41.8 6.6Z" fill="url(#${id}s)" stroke="${g3}" stroke-width=".55" stroke-linejoin="round"/>
    <path d="M36.5 19.8L42.3 7.3" stroke="#fff" stroke-width=".45" opacity=".85"/>
    ${limb('M30.3 23.4C32.4 24.6 33.7 25.1 34.5 23.6C35 22.5 35.4 21.6 35.8 20.6', 2.1)}
    <path d="M34.2 18.9L37.9 21.4" stroke="${g}" stroke-width="1.5" stroke-linecap="round"/><circle cx="35.9" cy="20.3" r="1.25" fill="url(#${id}k)" stroke="${ln}" stroke-width=".7"/>
    <circle cx="15.9" cy="22.3" r="2.3" fill="url(#${id}k)" stroke="${ln}" stroke-width=".9"/><circle cx="29.1" cy="22.3" r="2.3" fill="url(#${id}k)" stroke="${ln}" stroke-width=".9"/>
    <path d="M14.6 21.6Q15.9 20.6 17.2 21.6M27.8 21.6Q29.1 20.6 30.4 21.6" fill="none" stroke="${mk}" stroke-width=".45"/>
    <path d="M21.3 18.9H23.7V20.9H21.3Z" fill="url(#${id}k)" stroke="${ln}" stroke-width=".6"/>
    <circle cx="22.5" cy="16.3" r="3.1" fill="url(#${id}k)" stroke="${ln}" stroke-width=".9"/>
    <path d="M21.5 18.2H23.5" stroke="${ln}" stroke-width=".55" stroke-linecap="round"/><path d="M22.5 13.4V14.6" stroke="${mk}" stroke-width=".6" stroke-linecap="round"/>
    <g fill="url(#${id}k)" stroke="${ln}" stroke-width=".6" stroke-linejoin="round">${wing(false)}${wing(true)}</g>
    <g class="maho-wheel" style="${animPhase(9)}" fill="none" stroke-linecap="round">
      <circle cx="${X}" cy="${Y}" r="${R}" stroke="${g}" stroke-width="1.45"/><circle cx="${X}" cy="${Y}" r="${R - .95}" stroke="${g3}" stroke-width=".4" stroke-dasharray=".9 .7"/>
      <path d="${spokes}" stroke="${g}" stroke-width=".95"/>${handles}
      <circle cx="${X}" cy="${Y}" r="1.75" fill="${g2}" stroke="${g3}" stroke-width=".45"/><circle cx="${X}" cy="${Y}" r=".65" fill="${g3}"/>
    </g>
    ${pedestal(c, g)}`);
};

const getGojoSvg = (c) => {
  // Gojo Satoru: spiked white hair, blindfold, high-collared Jujutsu High uniform with the swirl button,
  // his Domain hand sign, and Lapse: Blue / Reversal: Red orbiting inside Infinity.
  const id = 'gj' + c, line = c === 'w' ? '#0f172a' : '#7dd3fc';
  return svgWrap(`<defs>
      <radialGradient id="${id}b" cx=".35" cy=".35"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#60a5fa"/><stop offset="1" stop-color="#1e3a8a"/></radialGradient>
      <radialGradient id="${id}r" cx=".35" cy=".35"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#f87171"/><stop offset="1" stop-color="#7f1d1d"/></radialGradient>
      <radialGradient id="${id}a"><stop offset=".5" stop-color="#38bdf8" stop-opacity="0"/><stop offset=".86" stop-color="#38bdf8" stop-opacity=".4"/><stop offset="1" stop-color="#38bdf8" stop-opacity="0"/></radialGradient>
      <linearGradient id="${id}j" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#334155"/><stop offset="1" stop-color="#0b1120"/></linearGradient>
      <linearGradient id="${id}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#dbeafe"/></linearGradient>
      <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdebd9"/><stop offset="1" stop-color="#f1c9a9"/></linearGradient>
    </defs>
    <circle class="sp-pulse" style="${animPhase(2.4)}" cx="22.5" cy="21.5" r="21" fill="url(#${id}a)"/>
    <circle class="gojo-aura" style="${animPhase(14)}" cx="22.5" cy="21.5" r="19.3" fill="none" stroke="#7dd3fc" stroke-width=".9" stroke-dasharray="3 2.4"/>
    <circle class="gojo-aura gojo-aura-rev" style="${animPhase(20)}" cx="22.5" cy="21.5" r="17.6" fill="none" stroke="#c4b5fd" stroke-width=".45" stroke-dasharray=".6 1.6" opacity=".8"/>
    <path d="M11.6 36.6C12 29 15.2 24.4 22.5 23.6 29.8 24.4 33 29 33.4 36.6Z" fill="url(#${id}j)" stroke="${line}" stroke-width="1.15" stroke-linejoin="round"/>
    <path d="M15.6 27.6C14.7 30.4 14.4 33.4 14.8 36.4M29.4 27.6C30.3 30.4 30.6 33.4 30.2 36.4" fill="none" stroke="#475569" stroke-width=".6"/>
    <path d="M22.5 27V36.4" stroke="#64748b" stroke-width="1.1" stroke-dasharray=".55 .55"/><path d="M22.5 27V36.4" stroke="#1e293b" stroke-width=".3"/>
    <path d="M17.6 21.1H27.4L26.8 26.2Q22.5 27.9 18.2 26.2Z" fill="#0b1120" stroke="${line}" stroke-width="1" stroke-linejoin="round"/>
    <path d="M18.4 22.4Q22.5 23.3 26.6 22.4" fill="none" stroke="#334155" stroke-width=".45"/>
    <circle cx="25.4" cy="24.4" r="1.05" fill="#fbbf24" stroke="#92400e" stroke-width=".35"/><path d="M25.4 24.4m-.45 0a.45.45 0 1 1 .45.45a.8.8 0 0 1-.8-.8" fill="none" stroke="#92400e" stroke-width=".3"/>
    <path d="M26.2 30.9L30.4 30.2" stroke="#0b1120" stroke-width="1.7" stroke-linecap="round"/>
    <ellipse cx="28.4" cy="29.3" rx="1.45" ry="1.75" fill="url(#${id}s)" stroke="#9a3412" stroke-width=".4"/>
    <path d="M27.9 27.8L28.8 24.9M28.9 27.8L28 24.9" stroke="#9a3412" stroke-width="1.3" stroke-linecap="round"/><path d="M27.9 27.8L28.8 24.9M28.9 27.8L28 24.9" stroke="#fdebd9" stroke-width=".8" stroke-linecap="round"/>
    <path d="M21.2 19.4H23.8V21.6H21.2Z" fill="url(#${id}s)"/>
    <circle cx="22.5" cy="15" r="5.6" fill="url(#${id}s)" stroke="#0f172a" stroke-width=".9"/>
    <path d="M15.2 15.6L12.8 8.6L16.6 10.6L16.4 5.2L19.8 8.4L21.4 3.4L23.6 7.6L26.6 3.8L27 8.6L30.6 6.6L29.4 11L32.2 10.8L29.8 15.6Q22.5 10.6 15.2 15.6Z" fill="#cbd5e1" stroke="#94a3b8" stroke-width=".55" stroke-linejoin="round"/>
    <path d="M16.4 15.4 14.2 7.8l3.6 2.4.3-5.6 3 3.6 1.4-5 1.6 5 3-3.4.2 5.4 3.6-2.2-2.1 7.4q-6.1-4.2-12.3 0z" fill="url(#${id}h)" stroke="#94a3b8" stroke-width=".8" stroke-linejoin="round"/>
    <path d="M18.2 9.8L19.5 12.4M22.6 6.8V11.2M26.7 9.2L25.4 12.2M20.4 8.4L21.1 11.6" stroke="#cbd5e1" stroke-width=".45" stroke-linecap="round"/>
    <rect x="16.4" y="13.2" width="12.2" height="3.4" rx="1.3" fill="#0f172a"/><path d="M17.5 14.1H21.2" stroke="#475569" stroke-width=".5" stroke-linecap="round"/>
    <path d="M28.4 14.3L31.1 16.6M28.4 15.3L30.5 18.1" stroke="#0f172a" stroke-width="1" stroke-linecap="round"/>
    <path d="M21.1 18.9Q22.5 19.7 23.9 18.7" fill="none" stroke="#9a3412" stroke-width=".55" stroke-linecap="round"/>
    <g class="sp-orb" style="${animPhase(1.8)}"><circle cx="7.3" cy="20" r="3.6" fill="none" stroke="#60a5fa" stroke-width=".4" stroke-dasharray=".8 .6"/><circle cx="7.3" cy="20" r="2.7" fill="url(#${id}b)"/><path d="M5.6 19.2Q7.3 17.6 9 19.6M5.9 21.2Q7.6 22.6 8.9 20.8" fill="none" stroke="#dbeafe" stroke-width=".4"/></g>
    <g class="sp-orb" style="animation-delay:-${(((performance.now() / 1000) + .9) % 1.8).toFixed(2)}s"><path d="M37.7 15.6V16.6M37.7 23.4V24.4M33.3 20H34.3M41.1 20H42.1M34.6 16.9L35.3 17.6M40.1 22.4L40.8 23.1M40.8 16.9L40.1 17.6M35.3 22.4L34.6 23.1" stroke="#fca5a5" stroke-width=".5" stroke-linecap="round"/><circle cx="37.7" cy="20" r="2.7" fill="url(#${id}r)"/></g>
    ${pedestal(c, '#38bdf8')}`);
};

const getDiavoloSvg = (c) => {
  // Diavolo with King Crimson looming behind: lattice-patterned Stand head with Epitaph on its brow.
  const id = 'dv' + c, w = c === 'w', mesh = w ? '#be123c' : '#fb7185';
  return svgWrap(`<defs>
      <radialGradient id="${id}a"><stop offset="0" stop-color="#f43f5e" stop-opacity=".6"/><stop offset="1" stop-color="#f43f5e" stop-opacity="0"/></radialGradient>
      <linearGradient id="${id}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbcfe8"/><stop offset="1" stop-color="#ec4899"/></linearGradient>
      <linearGradient id="${id}k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fb7185" stop-opacity=".55"/><stop offset="1" stop-color="#9f1239" stop-opacity=".25"/></linearGradient>
      <pattern id="${id}m" width="2.2" height="2.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H2.2M0 0V2.2" stroke="${mesh}" stroke-width=".38"/></pattern>
      <pattern id="${id}l" width="1.8" height="1.8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H1.8M0 0V1.8" stroke="#fda4af" stroke-width=".25"/></pattern>
    </defs>
    <circle class="sp-pulse" style="${animPhase(2.4)}" cx="22.5" cy="17" r="20" fill="url(#${id}a)"/>
    <g class="kc-aura" style="${animPhase(1.6)}">
      <path d="M15.4 10.8C15 5 18.3 1.4 22.5 1.4S30 5 29.6 10.8L27.9 12.6H17.1Z" fill="url(#${id}k)" stroke="#f43f5e" stroke-width=".8" stroke-linejoin="round"/>
      <path d="M15.4 10.8C15 5 18.3 1.4 22.5 1.4S30 5 29.6 10.8L27.9 12.6H17.1Z" fill="url(#${id}l)" opacity=".8"/>
      <ellipse cx="22.5" cy="4.3" rx="1.6" ry="1.05" fill="#fb7185" stroke="#881337" stroke-width=".35"/><circle cx="21.9" cy="4.2" r=".28" fill="#fff"/><circle cx="23.1" cy="4.2" r=".28" fill="#fff"/>
      <path d="M8.4 31C6.6 24.2 8.2 18.2 13.4 15.2L16.6 16.6M36.6 31C38.4 24.2 36.8 18.2 31.6 15.2L28.4 16.6" fill="none" stroke="#f43f5e" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="7.9" cy="32" r="1.5" fill="url(#${id}k)" stroke="#f43f5e" stroke-width=".7"/><circle cx="37.1" cy="32" r="1.5" fill="url(#${id}k)" stroke="#f43f5e" stroke-width=".7"/>
    </g>
    <path d="M13 36.6c.4-7.2 3.6-11.8 9.5-12.6 5.9.8 9.1 5.4 9.5 12.6z" fill="${w ? '#fde4d8' : '#2a0c16'}" stroke="#e11d48" stroke-width="1.15" stroke-linejoin="round"/>
    <path d="M13 36.6c.4-7.2 3.6-11.8 9.5-12.6 5.9.8 9.1 5.4 9.5 12.6z" fill="url(#${id}m)"/>
    <path d="M19.6 24.6Q22.5 27.4 25.4 24.6" fill="none" stroke="#e11d48" stroke-width=".7"/>
    <path d="M13.6 34.6H31.4" stroke="#4c0519" stroke-width="1.3"/><circle cx="22.5" cy="34.6" r=".7" fill="#fbbf24"/>
    <path d="M21.4 20.8H23.6V23.4H21.4Z" fill="#fde7d4"/>
    <circle cx="22.5" cy="16.2" r="5" fill="#fde7d4" stroke="#7f1d1d" stroke-width=".95"/>
    <path d="M17 17c-1.5-7.5 2-11 5.5-11s7 3.5 5.5 11l2.8 8.5-3.4-2.4-.6-6.2c-1.4-2.6-3.1-4.2-4.3-4.6-1.2.4-2.9 2-4.3 4.6l-.6 6.2-3.4 2.4z" fill="url(#${id}h)" stroke="#be185d" stroke-width=".85" stroke-linejoin="round"/>
    <path d="M16.6 20.4C15.2 22.6 14.4 24.8 14.6 27.2M28.4 20.4C29.8 22.6 30.6 24.8 30.4 27.2M18.4 10.2Q20.4 8.4 22.5 8.8" fill="none" stroke="#f9a8d4" stroke-width=".5" stroke-linecap="round"/>
    <g fill="#365314"><circle cx="18.6" cy="11" r=".75"/><circle cx="26.5" cy="10.6" r=".75"/><circle cx="17.4" cy="19.8" r=".7"/><circle cx="27.8" cy="19.4" r=".7"/><circle cx="22.5" cy="7.6" r=".7"/><circle cx="16.2" cy="23.4" r=".6"/><circle cx="28.8" cy="23.2" r=".6"/><circle cx="20.4" cy="8.6" r=".5"/><circle cx="24.8" cy="8.4" r=".5"/><circle cx="15.9" cy="16.4" r=".5"/><circle cx="29.2" cy="16.1" r=".5"/></g>
    <path d="M20.1 16.7l1.4-.45M24.9 16.7l-1.4-.45" stroke="#7f1d1d" stroke-width=".85" stroke-linecap="round"/>
    <path d="M20.4 15.4l1.3-.5M24.6 15.4l-1.3-.5" stroke="#9f1239" stroke-width=".45" stroke-linecap="round"/>
    <path d="M21.3 19.3q1.2.5 2.4 0" fill="none" stroke="#9f1239" stroke-width=".65" stroke-linecap="round"/>
    ${pedestal(c, '#f43f5e')}`);
};

const getDoppioSvg = (c) => {
  // Vinegar Doppio, exposed: curly pink hair, open-knit sweater, taking a call on whatever he's holding.
  const id = 'dp' + c, w = c === 'w';
  return svgWrap(`<defs>
      <radialGradient id="${id}a"><stop offset="0" stop-color="#fb7185" stop-opacity=".45"/><stop offset="1" stop-color="#fb7185" stop-opacity="0"/></radialGradient>
      <linearGradient id="${id}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fda4af"/><stop offset="1" stop-color="#e11d48"/></linearGradient>
      <pattern id="${id}k" width="2" height="2" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".45" fill="${w ? '#7c3aed' : '#2e1065'}" opacity=".55"/></pattern>
    </defs>
    <circle class="sp-pulse" style="${animPhase(2.4)}" cx="22.5" cy="20" r="17" fill="url(#${id}a)"/>
    <path d="M13.4 36.6c.4-6.8 3.6-11 9.1-11.8 5.5.8 8.7 5 9.1 11.8z" fill="${w ? '#c4b5fd' : '#4c1d95'}" stroke="#6d28d9" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M13.4 36.6c.4-6.8 3.6-11 9.1-11.8 5.5.8 8.7 5 9.1 11.8z" fill="url(#${id}k)"/>
    <path d="M19.4 25.4Q22.5 28 25.6 25.4" fill="none" stroke="#6d28d9" stroke-width=".8"/>
    <path d="M21.4 21H23.6V24H21.4Z" fill="#fde7d4"/>
    <circle cx="22.5" cy="16.6" r="4.8" fill="#fde7d4" stroke="#7f1d1d" stroke-width=".9"/>
    <path d="M17.6 16.8C17 11.2 19.4 8.8 22.5 8.8S28 11.2 27.4 16.8C26.8 14.2 25.4 12.8 24 12.4 23 13.2 21.6 13.2 20.6 12.6 19.4 13.2 18.2 14.6 17.6 16.8Z" fill="url(#${id}h)" stroke="#9f1239" stroke-width=".8" stroke-linejoin="round"/>
    <g fill="url(#${id}h)" stroke="#9f1239" stroke-width=".55"><circle cx="19.4" cy="9.6" r="1.4"/><circle cx="22.5" cy="8.4" r="1.5"/><circle cx="25.6" cy="9.6" r="1.4"/><circle cx="17.9" cy="12" r="1.1"/></g>
    <ellipse cx="20.7" cy="16.7" rx=".95" ry="1.15" fill="#fff" stroke="#7f1d1d" stroke-width=".35"/><ellipse cx="24.3" cy="16.7" rx=".95" ry="1.15" fill="#fff" stroke="#7f1d1d" stroke-width=".35"/>
    <circle cx="20.8" cy="16.9" r=".45" fill="#1f2937"/><circle cx="24.2" cy="16.9" r=".45" fill="#1f2937"/>
    <path d="M19.8 15.1l1.6.3M25.2 15.1l-1.6.3" stroke="#9f1239" stroke-width=".45" stroke-linecap="round"/>
    <ellipse cx="19.3" cy="18.6" rx=".8" ry=".4" fill="#fda4af" opacity=".7"/><ellipse cx="25.7" cy="18.6" rx=".8" ry=".4" fill="#fda4af" opacity=".7"/>
    <path d="M21.6 19.6q.9.6 1.8 0" fill="none" stroke="#9f1239" stroke-width=".55" stroke-linecap="round"/>
    <path d="M27.8 12.4C29.6 12.2 30.4 13.4 30 15L29.2 18.4C28.8 20 27.4 20.8 26 20.2" fill="none" stroke="#881337" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M27.8 12.4C29.6 12.2 30.4 13.4 30 15L29.2 18.4C28.8 20 27.4 20.8 26 20.2" fill="none" stroke="#fb7185" stroke-width="1.7" stroke-linecap="round"/>
    <ellipse cx="29.3" cy="20.6" rx="1.4" ry="1.7" fill="#fde7d4" stroke="#7f1d1d" stroke-width=".45"/>
    <path d="M31.6 11.4q1.2 1.4 0 2.8M33 10.4q2 2.4 0 4.8" fill="none" stroke="#fecdd3" stroke-width=".55" stroke-linecap="round" class="sp-pulse" style="${animPhase(.8)}"/>
    ${pedestal(c, '#fb7185')}`);
};

const getGiornoSvg = (c, req = false) => {
  const id = 'gi' + c + (req ? 'r' : '');
  const bug = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="1.15" fill="#dc2626" stroke="#111" stroke-width=".4"/><path d="M0 -1.15V1.15" stroke="#111" stroke-width=".35"/><circle cy="-1.2" r=".45" fill="#111"/><circle cx="-.5" cy=".35" r=".25" fill="#111"/><circle cx=".5" cy=".35" r=".25" fill="#111"/><ellipse cx="-.35" cy="-.55" rx=".3" ry=".15" fill="#fff" opacity=".6"/></g>`;
  if (!req) {
    // Giorno Giovanna: three cornet curls, long braid, pink suit with heart cut-outs and ladybug brooches,
    // Golden Experience watching over his shoulder.
    return svgWrap(`<defs>
      <radialGradient id="${id}a"><stop offset="0" stop-color="#facc15" stop-opacity=".55"/><stop offset="1" stop-color="#facc15" stop-opacity="0"/></radialGradient>
      <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f9a8d4"/><stop offset="1" stop-color="#be185d"/></linearGradient>
      <linearGradient id="${id}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fef9c3"/><stop offset="1" stop-color="#eab308"/></linearGradient>
      <linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fef3c7" stop-opacity=".85"/><stop offset="1" stop-color="#ca8a04" stop-opacity=".35"/></linearGradient>
    </defs>
    <circle class="sp-pulse" style="${animPhase(2.4)}" cx="22.5" cy="20" r="19" fill="url(#${id}a)"/>
    <g class="kc-aura" style="${animPhase(2.2)}">
      <path d="M8.8 18.6C8.4 13.4 10.6 10.2 13.6 10.2S18.8 13.4 18.4 18.6L17 21.6H10.2Z" fill="url(#${id}g)" stroke="#ca8a04" stroke-width=".7" stroke-linejoin="round"/>
      <path d="M10.6 15.4l1.6.5M16.6 15.4l-1.6.5" stroke="#0e7490" stroke-width=".7" stroke-linecap="round"/>
      <path d="M11.2 12.2l-1.4-1.6M16 12.2l1.4-1.6" stroke="#ca8a04" stroke-width=".6"/>${bug(13.6, 12.6, .55)}
      <path d="M7.4 30C6.6 25.6 7.6 22.6 10.6 21.2M18 21.6L19.6 23" fill="none" stroke="#ca8a04" stroke-width=".9" stroke-linecap="round" opacity=".8"/>
    </g>
    <path d="M27.5 15.5c2.6 1.5 2.4 4.2 1.6 6.4-.7 1.9-.4 3.6.8 5.1" fill="none" stroke="#a16207" stroke-width="2.7" stroke-linecap="round"/>
    <path d="M27.5 15.5c2.6 1.5 2.4 4.2 1.6 6.4-.7 1.9-.4 3.6.8 5.1" fill="none" stroke="#fde047" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="1.5 .8"/>
    <circle cx="29.9" cy="27.3" r=".75" fill="#f472b6" stroke="#9d174d" stroke-width=".3"/>
    <path d="M12.5 36.6c.4-7.6 3.6-12.2 10-13 6.4.8 9.6 5.4 10 13z" fill="url(#${id}s)" stroke="#831843" stroke-width="1.15" stroke-linejoin="round"/>
    <path d="M19.2 23.9l3.3 6.6 3.3-6.6" fill="none" stroke="#fde047" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M19.2 23.9l3.3 6.6 3.3-6.6" fill="none" stroke="#831843" stroke-width=".4" stroke-linejoin="round"/>
    <path d="M22.5 30.6V36.4M16.4 31.6L15.6 36.2M28.6 31.6L29.4 36.2" stroke="#9d174d" stroke-width=".5"/>
    <path d="M17.6 29.6c-.9-1.1.4-2.4 1.3-1.4.9-1 2.2.3 1.3 1.4l-1.3 1.3zM24.8 29.6c-.9-1.1.4-2.4 1.3-1.4.9-1 2.2.3 1.3 1.4l-1.3 1.3z" fill="#fde7d4" stroke="#831843" stroke-width=".5"/>
    ${bug(22.5, 25.3, .95)}${bug(17.4, 33.2, .7)}${bug(27.6, 33.2, .7)}
    <path d="M21.4 21H23.6V23.6H21.4Z" fill="#fde7d4"/>
    <circle cx="22.5" cy="16" r="5" fill="#fde7d4" stroke="#713f12" stroke-width=".95"/>
    <path d="M17.3 16.2c-.6-5.6 2.2-8.4 5.2-8.4s5.8 2.8 5.2 8.4c-.4-2.4-1.6-4-2.8-4.6-1.6.5-3.3.5-4.9 0-1.2.6-2.3 2.2-2.7 4.6z" fill="url(#${id}h)" stroke="#a16207" stroke-width=".85" stroke-linejoin="round"/>
    <path d="M18.6 10.4Q20.4 8.8 22.5 8.8M26.8 13.4Q26.4 11.2 24.8 10.2" fill="none" stroke="#fef9c3" stroke-width=".5" stroke-linecap="round"/>
    <g fill="url(#${id}h)" stroke="#a16207" stroke-width=".7"><circle cx="20.3" cy="11.9" r="1.3"/><circle cx="22.5" cy="11.2" r="1.35"/><circle cx="24.7" cy="11.9" r="1.3"/></g>
    <g fill="none" stroke="#a16207" stroke-width=".45" stroke-linecap="round"><path d="M20.3 11.9m-.7 0a.7.7 0 1 1 .7.7a.35.35 0 0 1-.35-.35"/><path d="M22.5 11.2m-.75 0a.75.75 0 1 1 .75.75a.35.35 0 0 1-.35-.35"/><path d="M24.7 11.9m-.7 0a.7.7 0 1 1 .7.7a.35.35 0 0 1-.35-.35"/></g>
    <path d="M19.9 15.3l1.6-.3M25.1 15.3l-1.6-.3" stroke="#a16207" stroke-width=".5" stroke-linecap="round"/>
    <ellipse cx="20.9" cy="16.7" rx=".8" ry=".55" fill="#fff"/><ellipse cx="24.1" cy="16.7" rx=".8" ry=".55" fill="#fff"/>
    <circle cx="21" cy="16.75" r=".38" fill="#0e7490"/><circle cx="24" cy="16.75" r=".38" fill="#0e7490"/>
    <path d="M21.6 19.2q.9.4 1.8 0" fill="none" stroke="#9a3412" stroke-width=".55" stroke-linecap="round"/>
    ${pedestal(c, '#facc15')}`);
  }
  // Gold Experience Requiem: the Arrow's beetle crowning the brow, radiant halo, ladybug-studded armour.
  let rays = '';
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, ca = Math.cos(a), sa = Math.sin(a); rays += `<line x1="${(22.5 + ca * 10.4).toFixed(2)}" y1="${(13 + sa * 10.4).toFixed(2)}" x2="${(22.5 + ca * (i % 2 ? 12.2 : 13.2)).toFixed(2)}" y2="${(13 + sa * (i % 2 ? 12.2 : 13.2)).toFixed(2)}"/>`; }
  return svgWrap(`<defs>
      <radialGradient id="${id}a"><stop offset="0" stop-color="#fde047" stop-opacity=".8"/><stop offset="1" stop-color="#facc15" stop-opacity="0"/></radialGradient>
      <linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fef9c3"/><stop offset=".5" stop-color="#facc15"/><stop offset="1" stop-color="#a16207"/></linearGradient>
      <linearGradient id="${id}e" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fbbf24"/></linearGradient>
    </defs>
    <circle class="sp-pulse" style="${animPhase(2.4)}" cx="22.5" cy="17" r="21" fill="url(#${id}a)"/>
    <g class="gi-rays" style="${animPhase(10)}" stroke="#fde047" stroke-width=".85" stroke-linecap="round" opacity=".85">${rays}</g>
    <circle class="gojo-aura" style="${animPhase(14)}" cx="22.5" cy="13" r="9.4" fill="none" stroke="#fde047" stroke-width="1" stroke-dasharray="2.2 1.6"/>
    <path d="M11.8 36.6c.3-6.8 2.6-10.9 6.4-12.4l4.3 2.2 4.3-2.2c3.8 1.5 6.1 5.6 6.4 12.4z" fill="url(#${id}g)" stroke="#713f12" stroke-width="1.15" stroke-linejoin="round"/>
    <path d="M14.4 25.5c-1.9-.2-3.3.9-3.6 2.7M30.6 25.5c1.9-.2 3.3.9 3.6 2.7" fill="none" stroke="#713f12" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M22.5 26.4v10.2M18 30.4l4.5 2.4 4.5-2.4M15.6 34.2h4.2M25.2 34.2h4.2" fill="none" stroke="#a16207" stroke-width=".75"/>
    <path d="M19.8 27.8l2.7 1.5 2.7-1.5" fill="none" stroke="#fef9c3" stroke-width=".45"/>
    ${bug(16.4, 28, 1)}${bug(28.6, 28, 1)}${bug(22.5, 34.2, 1.1)}
    <path d="M17.4 17.2c-.4-5.4 2-8.6 5.1-8.6s5.5 3.2 5.1 8.6l-1.4 3.6h-7.4z" fill="url(#${id}g)" stroke="#713f12" stroke-width="1" stroke-linejoin="round"/>
    <path d="M18.2 12.8Q22.5 10.6 26.8 12.8" fill="none" stroke="#a16207" stroke-width=".5"/>
    <path d="M17.6 12.5l-2.6-1.5.8 3.2M27.4 12.5l2.6-1.5-.8 3.2" fill="none" stroke="#713f12" stroke-width=".85" stroke-linejoin="round"/>
    <path d="M19.5 14.4h6l-.5 4.8h-5z" fill="#fef3c7" stroke="#713f12" stroke-width=".55" stroke-linejoin="round"/>
    <path d="M20.3 16.2l1.5.4M24.7 16.2l-1.5.4" stroke="#0891b2" stroke-width="1" stroke-linecap="round"/>
    <circle cx="21.1" cy="16.4" r="1.1" fill="#67e8f9" opacity=".35"/><circle cx="23.9" cy="16.4" r="1.1" fill="#67e8f9" opacity=".35"/>
    <path d="M22.5 7.4l2 3-1.1.15v2.6h-1.8v-2.6l-1.1-.15z" fill="url(#${id}e)" stroke="#713f12" stroke-width=".5" stroke-linejoin="round"/>
    <ellipse cx="22.5" cy="10.3" rx=".55" ry=".35" fill="#713f12"/><circle cx="22.5" cy="8.9" r=".4" fill="#0891b2"/>
    ${pedestal(c, '#facc15')}`);
};

// Shared canvas drawings for Giorno's effects (board FX and the win animation)
function roundRectPath(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
const FIST_GOLD = ['rgba(255,244,200,.75)', '#fff7cc', '#facc15', '#a16207', '#713f12'], FIST_CRIMSON = ['rgba(255,205,205,.7)', '#ffd1d6', '#e5484d', '#8a1325', '#3b0812'];
function drawGoldFist(c, x, y, s, ang, a, pal) {
  const P = pal || FIST_GOLD;
  if (a <= .01 || s <= .5) return;
  c.save(); c.translate(x, y); c.rotate(ang); c.globalAlpha = Math.min(1, a); c.globalCompositeOperation = 'source-over'; c.lineCap = 'round';
  c.strokeStyle = P[0]; c.lineWidth = Math.max(1, s * .07);
  c.beginPath(); for (let i = -2; i <= 2; i++) { c.moveTo(-s * 1.15, i * s * .2); c.lineTo(-s * 2.2 - Math.abs(i) * s * .2, i * s * .2); } c.stroke();
  const g = c.createLinearGradient(0, -s * .6, 0, s * .6); g.addColorStop(0, P[1]); g.addColorStop(.45, P[2]); g.addColorStop(1, P[3]);
  c.fillStyle = g; c.strokeStyle = P[4]; c.lineWidth = Math.max(1, s * .08);
  roundRectPath(c, -s * 1.05, -s * .42, s * .7, s * .84, s * .18); c.fill(); c.stroke();
  roundRectPath(c, -s * .5, -s * .62, s * .95, s * 1.24, s * .28); c.fill(); c.stroke();
  for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(s * .42, -s * .46 + i * s * .31, s * .2, s * .15, 0, 0, Math.PI * 2); c.fill(); c.stroke(); }
  c.beginPath(); c.ellipse(-s * .05, s * .5, s * .32, s * .14, -.2, 0, Math.PI * 2); c.fill(); c.stroke();
  c.restore();
}
function drawLadybug(c, x, y, s, ang, a) {
  if (a <= .01 || s <= .3) return;
  c.save(); c.translate(x, y); c.rotate(ang); c.globalAlpha = Math.min(1, a); c.globalCompositeOperation = 'source-over';
  c.fillStyle = '#111'; c.beginPath(); c.arc(s * .78, 0, s * .42, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#dc2626'; c.strokeStyle = '#111'; c.lineWidth = Math.max(.6, s * .1); c.beginPath(); c.ellipse(0, 0, s * .85, s * .75, 0, 0, Math.PI * 2); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-s * .85, 0); c.lineTo(s * .85, 0); c.stroke();
  c.fillStyle = '#111'; [[-.35, -.38], [.25, -.42], [-.35, .38], [.25, .42], [-.62, 0]].forEach(([dx, dy]) => { c.beginPath(); c.arc(dx * s, dy * s * .9, s * .15, 0, Math.PI * 2); c.fill(); });
  c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-s * .2, -s * .45, s * .22, s * .1, -.3, 0, Math.PI * 2); c.fill();
  c.restore();
}
function drawFrog(c, x, y, s, a) {
  if (a <= .01 || s <= .5) return;
  c.save(); c.translate(x, y); c.globalAlpha = Math.min(1, a); c.globalCompositeOperation = 'source-over';
  c.fillStyle = '#22c55e'; c.strokeStyle = '#14532d'; c.lineWidth = Math.max(1, s * .08);
  [-1, 1].forEach(d => { c.beginPath(); c.ellipse(d * s * .75, s * .35, s * .35, s * .2, d * .4, 0, Math.PI * 2); c.fill(); c.stroke(); });
  c.beginPath(); c.ellipse(0, 0, s * .8, s * .55, 0, 0, Math.PI * 2); c.fill(); c.stroke();
  [-1, 1].forEach(d => { c.fillStyle = '#22c55e'; c.beginPath(); c.arc(d * s * .38, -s * .45, s * .24, 0, Math.PI * 2); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(d * s * .38, -s * .47, s * .14, 0, Math.PI * 2); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(d * s * .38, -s * .45, s * .07, 0, Math.PI * 2); c.fill(); });
  c.beginPath(); c.arc(0, s * .02, s * .35, .3, Math.PI - .3); c.stroke();
  c.fillStyle = 'rgba(250,204,21,.95)'; c.beginPath(); c.arc(0, s * .2, s * .1, 0, Math.PI * 2); c.fill();
  c.restore();
}
function drawStandArrow(c, x, y, L, ang, a) { // (x, y) is the arrow's tip
  if (a <= .01 || L <= 2) return;
  c.save(); c.translate(x, y); c.rotate(ang); c.globalAlpha = Math.min(1, a); c.globalCompositeOperation = 'source-over'; c.lineCap = 'round';
  c.fillStyle = '#e5e7eb'; [-1, 1].forEach(s => { c.beginPath(); c.moveTo(-L, 0); c.lineTo(-L * 1.12, s * L * .07); c.lineTo(-L * .9, s * L * .07); c.lineTo(-L * .82, 0); c.closePath(); c.fill(); });
  c.strokeStyle = '#78350f'; c.lineWidth = L * .035 + 2; c.beginPath(); c.moveTo(-L, 0); c.lineTo(-L * .18, 0); c.stroke();
  c.strokeStyle = '#fbbf24'; c.lineWidth = L * .018 + 1; c.stroke();
  const h = L * .2, g = c.createLinearGradient(-h, 0, 0, 0); g.addColorStop(0, '#a16207'); g.addColorStop(1, '#fef3c7');
  c.fillStyle = g; c.strokeStyle = '#713f12'; c.lineWidth = Math.max(1, L * .01);
  c.beginPath(); c.moveTo(0, 0); c.lineTo(-h * .75, -h * .42); c.lineTo(-h * .55, -h * .12); c.lineTo(-h * 1.05, -h * .2); c.lineTo(-h * .9, 0); c.lineTo(-h * 1.05, h * .2); c.lineTo(-h * .55, h * .12); c.lineTo(-h * .75, h * .42); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#78350f'; c.beginPath(); c.ellipse(-h * .62, 0, h * .16, h * .09, 0, 0, Math.PI * 2); c.fill();
  c.restore();
}

// 2. 20 IWANTCHECKMATE BOTS
const BOTS = [
  { id:'panicfish', name:'PanicFish', tag:'-300 ELO/Chk', avatar:'😱', elo:3600, desc:'Loses 300 ELO every time you put its King in check!', intro:'"Please don\'t check me..."', stat:s=>`ELO: ${s.elo} (Checks: ${s.checks})`, choose:(g,m,s)=>pickElo(m,s.elo) },
  { id:'checkfish', name:'CheckFish', tag:'Forced Checks', avatar:'⚡', elo:3600, desc:'Must give check whenever possible!', intro:'"SEE CHECK. PLAY CHECK."', stat:s=>`Checks: ${s.fc}`, choose:(g,m,s)=>{const c=m.filter(x=>x.chk);if(c.length){s.fc++;return{move:c[0].move,quote:'"CHECK!!"'};}return{move:m[0].move};} },
  { id:'knightmatefish', name:'KnightMateFish', tag:'Knight Mates', avatar:'🐴', elo:3600, desc:'Can ONLY checkmate you with a Knight!', intro:'"Knight checkmates only."', stat:s=>`Skipped: ${s.ms}`, choose:(g,m,s)=>{const a=m.filter(x=>!x.mate||x.move.piece==='n');if(a.length){s.ms+=m.length-a.length;return{move:a[0].move};}return{move:m[0].move};} },
  { id:'pointlossfish', name:'BleedingFish', tag:'-100 ELO/Pt', avatar:'🩸', elo:3600, desc:'Loses 100 ELO per material point lost!', intro:'"Every piece costs 100 ELO!"', stat:s=>`ELO: ${s.elo}`, choose:(g,m,s)=>pickElo(m,s.elo) },
  { id:'scaredfish', name:'ScaredFish', tag:'No Captures', avatar:'😨', elo:3400, desc:'Never initiates captures if a peaceful move exists.', intro:'"No violence!"', stat:s=>`Peaceful: ${s.pc}`, choose:(g,m,s)=>{const n=m.filter(x=>!x.move.captured);if(n.length){s.pc++;return{move:n[0].move};}return{move:m[0].move};} },
  { id:'simpfish', name:'SimpFish', tag:'Spares Queen', avatar:'💐', elo:3500, desc:'Refuses to ever capture your Queen.', intro:'"I spare Her Majesty."', stat:s=>`Spared: ${s.sp}`, choose:(g,m,s)=>{const q=m.filter(x=>x.move.captured==='q'),ok=m.filter(x=>x.move.captured!=='q');if(q.length&&ok.length){s.sp++;return{move:ok[0].move};}return{move:(ok[0]||m[0]).move};} },
  { id:'rampfish', name:'5-Sec RampFish', tag:'+600 ELO/Turn', avatar:'🚀', elo:600, desc:'Starts at 600 ELO and gains +600 ELO per turn up to 3600!', intro:'"Ramping up from 600 ELO!"', stat:s=>`Power: ${s.elo}/3600`, choose:(g,m,s)=>{const r=pickElo(m,s.elo);s.elo=Math.min(3600,s.elo+600);return r;} },
  { id:'geometricfish', name:'GeometricFish', tag:'Longest Moves', avatar:'📐', elo:3500, desc:'Always plays the longest Euclidean distance move.', intro:'"Maximum distance!"', stat:s=>`Dist: ${s.dist.toFixed(1)}`, choose:(g,m,s)=>{let b=m[0],md=-1;m.forEach(x=>{const d=Math.hypot(x.move.to.charCodeAt(0)-x.move.from.charCodeAt(0),+x.move.to[1]-+x.move.from[1]);if(d>md){md=d;b=x;}});s.dist+=md;return{move:b.move};} },
  { id:'31pieces', name:'CollectorFish', tag:'31 Pieces', avatar:'🧹', elo:3600, desc:'Refuses to mate until all 31 other pieces are captured!', intro:'"Clearing all pieces first."', stat:s=>`Pieces: ${countPieces(game)}/32`, choose:(g,m)=>{if(countPieces(g)>2){const nm=m.filter(x=>!x.mate);if(nm.length)return{move:nm[0].move};}return{move:m[0].move};} },
  { id:'nthbest', name:'CoinFlipFish', tag:'P(n)=(1/2)^n', avatar:'🪙', elo:3600, desc:'#1 move 50%, #2 25%, #3 12.5%...', intro:'"Flipping coins..."', stat:s=>`Rank: #${s.br}`, choose:(g,m,s)=>{let n=0;while(n<m.length-1&&Math.random()<.5)n++;s.br=n+1;return{move:m[n].move};} },
  { id:'secondbest', name:'RunnerUpFish', tag:'Always #2', avatar:'🥈', elo:3400, desc:'Always plays the 2nd best engine move.', intro:'"Silver medal moves."', stat:()=>`Always #2`, choose:(g,m)=>({move:m[m.length>1?1:0].move}) },
  { id:'lightdark', name:'CheckerboardFish', tag:'Light/Dark', avatar:'🏁', elo:3600, desc:'Alternates between Light and Dark destination squares.', intro:'"Light, dark, light..."', stat:s=>`Next: ${s.tc%2===0?'LIGHT':'DARK'}`, choose:(g,m,s)=>{const l=s.tc++%2===0,f=m.filter(x=>((x.move.to.charCodeAt(0)-97+ +x.move.to[1]-1)%2===1)===l);return{move:(f[0]||m[0]).move};} },
  { id:'capturetoggle', name:'Jekyll & Hyde', tag:'250↔3600', avatar:'🧪', elo:3600, desc:'Toggles between 3600 and 250 ELO on every capture!', intro:'"Captures flip my ELO!"', stat:s=>`Mode: ${s.elo}`, choose:(g,m,s)=>{const r=pickElo(m,s.elo);if(r.move.captured)s.elo=s.elo===3600?250:3600;return r;} },
  { id:'queenassassin', name:'QueenHunter', tag:'Targets Queen', avatar:'🎯', elo:3500, desc:'Prioritizes capturing your Queen above all else.', intro:'"Where is your Queen?!"', stat:()=>`Hunting Queen`, choose:(g,m)=>({move:(m.find(x=>x.move.captured==='q'&&!x.wasted)||m[0]).move}) },
  { id:'alternatefish', name:'0 / 3600 Fish', tag:'0 or 3600', avatar:'🎭', elo:3600, desc:'Alternates between 3600 ELO and 0 ELO random moves.', intro:'"Genius then potato."', stat:s=>`Next: ${s.tc%2===0?'3600':'0'}`, choose:(g,m,s)=>{if(s.tc++%2===0){s.elo=3600;return{move:m[0].move};}s.elo=0;return{move:m[Math.floor(Math.random()*m.length)].move};} },
  { id:'decayfish', name:'DecayFish', tag:'-50 ELO/Move', avatar:'⏳', elo:3600, desc:'Starts at 3600 ELO and loses 50 ELO every move.', intro:'"Draining 50 ELO/turn..."', stat:s=>`ELO: ${s.elo}`, choose:(g,m,s)=>{const r=pickElo(m,s.elo);s.elo=Math.max(0,s.elo-50);return r;} },
  { id:'mirrorfish', name:'MirrorFish', tag:'Copies Rank', avatar:'🪞', elo:3600, desc:'Copies the move rank of your previous move!', intro:'"Mirroring your move quality."', stat:s=>`Your Rank: #${s.pr}`, choose:(g,m,s)=>({move:m[Math.min(m.length-1,Math.max(0,s.pr-1))].move}) },
  { id:'tony', name:'Tony (2100)', tag:'+200 Punisher', avatar:'🤓', elo:2100, desc:'Gains +200 ELO when you miss the #1 engine move!', intro:'"Play accurately or I power up."', stat:s=>`Tony: ${s.elo}`, choose:(g,m,s)=>pickElo(m,s.elo) },
  { id:'blunderfish', name:'5% BlunderFish', tag:'5% Blunder', avatar:'🎲', elo:3600, desc:'95% Stockfish, 5% worst move on the board.', intro:'"95% god. 5% chaos."', stat:s=>`Blunders: ${s.bl}`, choose:(g,m,s)=>{if(Math.random()<.05&&m.length>1){s.bl++;return{move:m[m.length-1].move};}return{move:m[0].move};} },
  { id:'equalizer', name:'0.00 Equalizer', tag:'0.00 Eval', avatar:'⚖️', elo:3000, desc:'Keeps evaluation as close to 0.00 as possible.', intro:'"Perfectly balanced."', stat:()=>`Target: 0.00`, choose:(g,m)=>{let b=m[0],d=Infinity;m.forEach(x=>{if(Math.abs(x.ev)<d){d=Math.abs(x.ev);b=x;}});return{move:b.move};} }
];

// 3. SPECIAL PIECES STATE (MAHORAGA, GOJO, DOPPIO/DIAVOLO KING CRIMSON)
const TNAMES = { p:'Pawn', n:'Knight', b:'Bishop', r:'Rook', q:'Queen', k:'King' };
let isTwoPlayer = false, autoFlip = true, playerColor = 'w', orientation = 'w';
let cfg = { w:{maho:false,gojo:false,kc:false,gi:false}, b:{maho:false,gojo:false,kc:false,gi:false} };
let maho = {w:null,b:null}, gojo = {w:null,b:null}, kc = {w:null,b:null}, giorno = {w:null,b:null};
let giMode = null; // Giorno targeting: 'life' | 'ward' | 'muda'
let game = new Chess(), selectedSq = null, legalTargets = [], lastMove = null;
let currentBot = BOTS[0], botState = {}, isBotThinking = false, isGameOver = false, historyLog = [];
let gameEndingSpecial = null, lastCheckKey = null;
let kcActionMode = null; // 'pickIdentity' | 'swapPawn' | 'epitaphPiece' | 'epitaphDest' | 'timeEraseTele'
let epitaphChosenFrom = null;
let pendingTimeErase = null; // { victimColor, preFen, preState, oppMove, postFen }

const oppOf = c => c === 'w' ? 'b' : 'w';
const cName = c => c === 'w' ? 'White' : 'Black';
const getMoveSpecial = (mv, side) => mv.isMaho ? 'maho'
  : mv.isDiavolo ? 'diavolo'
  : mv.isGiorno ? 'giorno'
  : giorno[side]?.active && giorno[side].sq === mv.from ? 'giorno'
  : gojo[side]?.active && gojo[side].sq === mv.from ? 'gojo'
  : kc[side]?.active && kc[side].sq === mv.from ? 'diavolo'
  : null;
const toRC = sq => ({ r: 8 - +sq[1], c: sq.charCodeAt(0) - 97 });
const toSq = (r, c) => (r >= 0 && r < 8 && c >= 0 && c < 8) ? String.fromCharCode(97 + c) + (8 - r) : null;
const hasKing = (ch, c) => ch.board().some(row => row.some(p => p && p.color === c && p.type === 'k'));
const countPieces = ch => ch.board().reduce((a, r) => a + r.filter(Boolean).length, 0);

function safeLoad(ch, fen) {
  try { const p = new Chess(); if (p.load(fen)) { ch.load(fen); return true; } } catch (e) {}
  return false;
}

function resetSpecials() {
  if (!isTwoPlayer) cfg[oppOf(playerColor)] = { maho:false, gojo:false, kc:false, gi:false };
  giMode = null; kcActionMode = null; epitaphChosenFrom = null; pendingTimeErase = null;

  ['w','b'].forEach(c => {
    maho[c] = { active: cfg[c].maho, sq: cfg[c].maho ? (c==='w'?'d1':'d8') : null, charges: 8, adapted: new Set() };
    gojo[c] = { active: cfg[c].gojo, sq: cfg[c].gojo ? (c==='w'?'a1':'a8') : null, purpleCd: 0, voidUsed: false, voidCenter: null, voidTurns: 0, aimingPurple: false };
    // Giorno replaces the kingside Rook
    giorno[c] = cfg[c].gi ? { active: true, sq: c==='w'?'h1':'h8', requiem: false, arrow: 0, lifeCd: 0, wardCd: 0, mudaCd: 0, rtzCd: 0, ward: null } : { active: false };

    if (cfg[c].kc) {
      // Replace f-file Bishop (f1/f8) with a Pawn (giving 8 Pawns)
      const bSq = c === 'w' ? 'f1' : 'f8';
      const defaultPawn = c === 'w' ? 'e2' : 'e7';
      game.remove(bSq);
      game.put({ type: 'p', color: c }, bSq);
      kc[c] = {
        active: true,
        sq: defaultPawn,          // Secretly Doppio in disguise among the 8 Pawns
        form: 'doppio',           // 'doppio' | 'diavolo'
        revealed: false,          // Secret identity until revealed or switched
        privacyHidden: false,     // Allows hiding secret marker in 2P pass-and-play
        switchCd: 0,
        swapCd: 0,
        epitaphCd: 0,
        eraseCd: 0,
        eraseMaxCd: 3,            // Permanently drops to 2 on disguised pawn promotion
        donutSafeTurns: 0,        // Cannot be recaptured by P/N/B on next turn after Diavolo capture
        epitaphLock: null,        // { from, to } forced next move for opponent
        afterTimeEraseTurn: false // Cannot checkmate on exact follow-up turn after Time Erase
      };
    } else {
      kc[c] = { active: false };
    }
  });

  // If White enabled Doppio/Diavolo, prompt secret identity selection before first move
  if (kc.w.active) {
    kcActionMode = 'pickIdentity';
  } else if (isTwoPlayer && kc.b.active) {
    kcActionMode = 'pickIdentity';
  }
}

// Unlimited Void & Donut helpers
function isFrozenByVoid(sq, side) {
  if (giorno[side]?.active && giorno[side].requiem && giorno[side].sq === sq) return false; // Requiem can't be frozen
  const g = gojo[oppOf(side)];
  if (!g || !g.voidCenter || g.voidTurns <= 0) return false;
  const a = toRC(g.voidCenter), b = toRC(sq);
  return Math.abs(a.r - b.r) <= 1 && Math.abs(a.c - b.c) <= 1;
}

function isAnyVoid(sq) {
  return ['w','b'].some(c => {
    const g = gojo[c];
    if (!g || !g.voidCenter || g.voidTurns <= 0) return false;
    const a = toRC(g.voidCenter), b = toRC(sq);
    return Math.abs(a.r - b.r) <= 1 && Math.abs(a.c - b.c) <= 1;
  });
}

// Mahoraga reach & check helpers
function getMahoReach(ch, side) {
  const reach = new Set(), m = maho[side];
  if (!m || !m.active || !m.sq) return reach;
  const { r, c } = toRC(m.sq), b = ch.board(), opp = oppOf(side);
  const add = (tr, tc) => { const s = toSq(tr, tc); if (s && s !== m.sq && b[tr][tc]?.color !== side) reach.add(s); };
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (dr || dc) add(r + dr, c + dc);
  if (m.adapted.has('n')) [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]].forEach(([dr, dc]) => add(r + dr, c + dc));
  if (m.adapted.has('p')) {
    const d = side === 'w' ? -1 : 1, sr = side === 'w' ? 6 : 1;
    if (r + d >= 0 && r + d < 8 && !b[r + d][c]) { add(r + d, c); if (r === sr && !b[r + 2 * d][c]) add(r + 2 * d, c); }
    [-1, 1].forEach(dc => { const tr = r + d, tc = c + dc; if (tr >= 0 && tr < 8 && tc >= 0 && tc < 8 && b[tr][tc]?.color === opp) add(tr, tc); });
  }
  const dirs = [];
  if (m.adapted.has('r') || m.adapted.has('q')) dirs.push([-1,0],[1,0],[0,-1],[0,1]);
  if (m.adapted.has('b') || m.adapted.has('q')) dirs.push([-1,-1],[-1,1],[1,-1],[1,1]);
  dirs.forEach(([dr, dc]) => {
    let tr = r + dr, tc = c + dc;
    while (tr >= 0 && tr < 8 && tc >= 0 && tc < 8) {
      if (!b[tr][tc]) add(tr, tc);
      else { if (b[tr][tc].color === opp) add(tr, tc); break; }
      tr += dr; tc += dc;
    }
  });
  return reach;
}

// Diavolo custom movement: Full-range Bishop + up to 2 squares orthogonally + can jump over 1 friendly piece per move
function getDiavoloMoves(ch, side) {
  const k = kc[side];
  if (!k || !k.active || !k.sq || k.form !== 'diavolo' || isFrozenByVoid(k.sq, side)) return [];
  const { r, c } = toRC(k.sq), b = ch.board(), moves = [];

  // Diagonal rays (full-range Bishop, can jump over at most 1 friendly piece)
  [[-1,-1],[-1,1],[1,-1],[1,1]].forEach(([dr, dc]) => {
    let tr = r + dr, tc = c + dc, jumpedFriendly = 0;
    while (tr >= 0 && tr < 8 && tc >= 0 && tc < 8) {
      const occ = b[tr][tc], to = toSq(tr, tc);
      if (!occ) {
        moves.push({ from: k.sq, to, piece: 'b', color: side, isDiavolo: true });
      } else if (occ.color === side) {
        jumpedFriendly++;
        if (jumpedFriendly > 1) break;
      } else {
        moves.push({ from: k.sq, to, piece: 'b', color: side, captured: occ.type, isDiavolo: true });
        break;
      }
      tr += dr; tc += dc;
    }
  });

  // Orthogonal rays (up to 2 squares, can jump over 1 friendly piece)
  [[-1,0],[1,0],[0,-1],[0,1]].forEach(([dr, dc]) => {
    let jumpedFriendly = 0;
    for (let step = 1; step <= 2; step++) {
      const tr = r + dr * step, tc = c + dc * step;
      if (tr < 0 || tr >= 8 || tc < 0 || tc >= 8) break;
      const occ = b[tr][tc], to = toSq(tr, tc);
      if (!occ) {
        moves.push({ from: k.sq, to, piece: 'b', color: side, isDiavolo: true });
      } else if (occ.color === side) {
        jumpedFriendly++;
        if (jumpedFriendly > 1) break;
      } else {
        moves.push({ from: k.sq, to, piece: 'b', color: side, captured: occ.type, isDiavolo: true });
        break;
      }
    }
  });

  return moves.filter(mv => {
    if (k.afterTimeEraseTurn && mv.captured === 'k') return false;
    if (mv.captured === 'k') return true;
    const sim = new Chess(ch.fen());
    sim.remove(mv.from); sim.remove(mv.to);
    sim.put({ type: 'b', color: side }, mv.to);
    const parts = sim.fen().split(' '); parts[1] = side;
    const probe = new Chess();
    if (safeLoad(probe, parts.join(' ')) && probe.in_check()) return false;
    if (k.afterTimeEraseTurn) {
      parts[1] = oppOf(side);
      if (safeLoad(probe, parts.join(' ')) && probe.in_checkmate()) return false;
    }
    return true;
  });
}

function getDiavoloReach(ch, side) {
  return new Set(getDiavoloMoves(ch, side).map(m => m.to));
}

function isKingCheckedCustom(ch, kingColor) {
  const opp = oppOf(kingColor), b = ch.board();
  let kSq = null;
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (b[r][c]?.color === kingColor && b[r][c]?.type === 'k') kSq = toSq(r, c);
  if (!kSq) return false;
  if (isFrozenByVoid(kSq, kingColor)) return true;
  if (maho[opp]?.active && getMahoReach(ch, opp).has(kSq)) return true;
  if (kc[opp]?.active && kc[opp].form === 'diavolo' && getDiavoloReach(ch, opp).has(kSq)) return true;
  const gi = giorno[opp];
  if (gi?.active && gi.requiem && gi.sq && !isFrozenByVoid(gi.sq, opp)) { const a = toRC(gi.sq), k2 = toRC(kSq); if (Math.abs(a.r - k2.r) === 1 && Math.abs(a.c - k2.c) === 1) return true; }
  return false;
}

function getEnemyAttackers(ch, targetSq, atkColor) {
  if (!hasKing(ch, 'w') || !hasKing(ch, 'b')) return [];
  const parts = ch.fen().split(' '); parts[1] = atkColor; parts[3] = '-';
  const probe = new Chess();
  if (!safeLoad(probe, parts.join(' '))) return [];
  return probe.moves({ verbose: true }).filter(m => m.to === targetSq && !isFrozenByVoid(m.from, atkColor)).map(m => ({ sq: m.from, type: m.piece }));
}

function getMahoThreat(ch, side) {
  const m = maho[side];
  if (!m || !m.active || !m.sq) return { unadapted: new Set(), lethal: false };
  const unadapted = new Set(getEnemyAttackers(ch, m.sq, oppOf(side)).filter(a => !m.adapted.has(a.type)).map(a => a.type));
  return { unadapted, lethal: unadapted.size >= 2 };
}

// Standard moves filtered by Void, Gojo Infinity, Mahoraga, Doppio Tururururu pin/check immunity, Diavolo Donut, and Epitaph lock
function getLegalStdMoves(ch, side = ch.turn(), sqFilter = null) {
  const opp = oppOf(side), oppGojo = gojo[opp], oppMaho = maho[opp], myKc = kc[side], oppKc = kc[opp];
  let moves = ch.moves(sqFilter ? { verbose: true, square: sqFilter } : { verbose: true });

  // Doppio Passive "Tururururu...": While in Doppio form, cannot be put in check or pinned
  if (myKc?.active && myKc.form === 'doppio' && myKc.sq && (!sqFilter || sqFilter === myKc.sq)) {
    const parts = ch.fen().split(' ');
    // Generate pseudo-legal pawn moves for Doppio even if pinned
    const { r, c } = toRC(myKc.sq), dir = side === 'w' ? -1 : 1, sr = side === 'w' ? 6 : 1, b = ch.board();
    const extra = [];
    if (r + dir >= 0 && r + dir < 8 && !b[r + dir][c]) {
      extra.push({ from: myKc.sq, to: toSq(r + dir, c), piece: 'p', color: side, flags: 'n', san: toSq(r + dir, c) });
      if (r === sr && !b[r + 2 * dir][c]) extra.push({ from: myKc.sq, to: toSq(r + 2 * dir, c), piece: 'p', color: side, flags: 'b', san: toSq(r + 2 * dir, c) });
    }
    [-1, 1].forEach(dc => {
      const tr = r + dir, tc = c + dc;
      if (tr >= 0 && tr < 8 && tc >= 0 && tc < 8 && b[tr][tc]?.color === opp) {
        extra.push({ from: myKc.sq, to: toSq(tr, tc), piece: 'p', color: side, captured: b[tr][tc].type, flags: 'c', san: `myKc.sq[0]x{toSq(tr, tc)}` });
      }
    });
    extra.forEach(em => { if (!moves.some(m => m.from === em.from && m.to === em.to)) moves.push(em); });
  }

  if (oppGojo?.voidCenter && oppGojo.voidTurns > 0) moves = moves.filter(m => !isFrozenByVoid(m.from, side));
  if (oppGojo?.active && oppGojo.sq) moves = moves.filter(m => !(m.to === oppGojo.sq && m.piece === 'p'));

  if (oppMaho?.active && oppMaho.sq) {
    const threat = getMahoThreat(ch, opp);
    moves = moves.filter(m => m.to !== oppMaho.sq || (!oppMaho.adapted.has(m.piece) && (threat.lethal || oppMaho.charges > 0)));
  }

  // Diavolo Donut Passive: Cannot be recaptured on the very next turn by P, N, or B
  if (oppKc?.active && oppKc.form === 'diavolo' && oppKc.sq && oppKc.donutSafeTurns > 0) {
    moves = moves.filter(m => !(m.to === oppKc.sq && ['p','n','b'].includes(m.piece)));
  }

  // Epitaph Forced Fate: Opponent is locked into declared { from, to }
  if (oppKc?.active && oppKc.epitaphLock) {
    const locked = moves.filter(m => m.from === oppKc.epitaphLock.from && m.to === oppKc.epitaphLock.to);
    return locked; // If empty (became illegal), opponent must pass turn!
  }

  if (isKingCheckedCustom(ch, side)) {
    moves = moves.filter(m => {
      // Attacking the checking special only escapes check if the capture will actually land:
      // Mahoraga just adapts unless the threat is lethal, and Requiem returns the attack to zero.
      if (oppMaho?.active && m.to === oppMaho.sq) return getMahoThreat(ch, opp).lethal;
      if (giorno[opp]?.active && m.to === giorno[opp].sq) return !giRTZReady(opp);
      if (oppKc?.active && m.to === oppKc.sq) return true;
      const sim = new Chess(ch.fen());
      if (!sim.move(m)) return false;
      return !isKingCheckedCustom(sim, side);
    });
  }
  return moves;
}

function getMahoragaMoves(ch, side) {
  const m = maho[side];
  if (!m || !m.active || !m.sq || isFrozenByVoid(m.sq, side)) return [];
  const b = ch.board(), list = [];
  for (const to of getMahoReach(ch, side)) {
    const { r, c } = toRC(to), occ = b[r][c];
    list.push({ from: m.sq, to, piece: 'q', color: side, captured: occ?.type, isMaho: true });
  }
  return list.filter(mv => {
    if (mv.captured === 'k') return true;
    const sim = new Chess(ch.fen());
    sim.remove(mv.from); sim.remove(mv.to); sim.put({ type: 'q', color: side }, mv.to);
    const parts = sim.fen().split(' '); parts[1] = side;
    const probe = new Chess();
    return (!safeLoad(probe, parts.join(' ')) || !probe.in_check()) && !isKingCheckedCustom(sim, side);
  });
}

function isSideCheckmated(ch, side) {
  if (ch.turn() !== side || !hasKing(ch, 'w') || !hasKing(ch, 'b')) return false;
  if (kc[oppOf(side)]?.epitaphLock) return false; // Epitaph pass rule
  const chk = ch.in_check() || isKingCheckedCustom(ch, side);
  return chk && !getLegalStdMoves(ch, side).length && !getMahoragaMoves(ch, side).length && !getDiavoloMoves(ch, side).length && !getGiornoMoves(ch, side).length;
}

function applyCustomPieceMove(ch, mv, side, typeChar, labelChar) {
  const opp = oppOf(side), cap = ch.get(mv.to);
  ch.remove(mv.from);
  if (cap) ch.remove(mv.to);
  ch.put({ type: typeChar, color: side }, mv.to);
  if (mv.isMaho) maho[side].sq = mv.to;
  if (mv.isGiorno) giorno[side].sq = mv.to;
  if (giorno[opp]?.active && giorno[opp].sq === mv.to) { giorno[opp].active = false; giorno[opp].sq = null; }
  if (mv.isDiavolo) {
    kc[side].sq = mv.to;
    if (cap) kc[side].donutSafeTurns = 1; // Donut passive!
  }
  if (gojo[opp]?.active && gojo[opp].sq === mv.to) { gojo[opp].active = false; gojo[opp].sq = null; }
  if (maho[opp]?.active && maho[opp].sq === mv.to && !(mv.isDiavolo && cap)) { maho[opp].active = false; maho[opp].sq = null; }

  const both = hasKing(ch, 'w') && hasKing(ch, 'b');
  if (both) {
    const parts = ch.fen().split(' '); parts[1] = opp; parts[3] = '-';
    if (opp === 'w') parts[5] = String(+parts[5] + 1);
    safeLoad(ch, parts.join(' '));
  }
  const mate = cap?.type === 'k' || (both && (ch.in_checkmate() || isSideCheckmated(ch, opp)));
  const chk = both && !mate && (ch.in_check() || isKingCheckedCustom(ch, opp));
  return { from: mv.from, to: mv.to, captured: cap?.type, san: `labelChar{cap?'x':''}mv.to{mate?'#':(chk?'+':'')}` };
}

// 4. GOJO & DOPPIO/DIAVOLO ABILITIES
function getHollowPurpleDirs(ch, side) {
  const g = gojo[side];
  if (!g || !g.active || !g.sq || g.purpleCd > 0 || isFrozenByVoid(g.sq, side)) return [];
  const { r, c } = toRC(g.sq), b = ch.board(), enemy = oppOf(side), out = [];
  [[-1,0],[1,0],[0,-1],[0,1]].forEach(([dr, dc]) => {
    const hits = [], line = [];
    let tr = r + dr, tc = c + dc;
    while (tr >= 0 && tr < 8 && tc >= 0 && tc < 8) {
      const sq = toSq(tr, tc); line.push(sq);
      const occ = b[tr][tc];
      if (occ) {
        if (occ.type === 'k' || (occ.color === enemy && giRTZReady(enemy) && giorno[enemy].sq === sq)) break; // Kings and Requiem (Return to Zero) stop the ray
        if (occ.color === enemy) hits.push({ sq, type: occ.type });
        if (occ.color === side || hits.length >= 2) break;
      }
      tr += dr; tc += dc;
    }
    if (hits.length) out.push({ line, hits });
  });
  return out;
}

function fireHollowPurple(ray, side) {
  const opp = oppOf(side);
  BoardFX.play('purple', { from: gojo[side].sq, line: ray.line, hits: ray.hits.map(h => h.sq) });
  ray.hits.forEach(h => {
    game.remove(h.sq);
    if (maho[opp]?.sq === h.sq) { maho[opp].active = false; maho[opp].sq = null; }
    if (gojo[opp]?.sq === h.sq) { gojo[opp].active = false; gojo[opp].sq = null; }
    if (kc[opp]?.sq === h.sq) { kc[opp].active = false; kc[opp].sq = null; }
    if (giorno[opp]?.sq === h.sq) { giorno[opp].active = false; giorno[opp].sq = null; }
  });
  gojo[side].aimingPurple = false; gojo[side].purpleCd = 3;
  gameEndingSpecial = 'gojo';
  passTurnClean(side, `🟣Purple(${ray.hits.length})`);
  toast('🟣 HOLLOW PURPLE!', `${cName(side)} erased ${ray.hits.map(h=>TNAMES[h.type]+'@'+h.sq).join(', ')}!`);
}

function activateVoid() {
  const side = game.turn(), g = gojo[side];
  if (!g || !g.active || !g.sq || g.voidUsed || isBotThinking || isGameOver || !isHumanTurn()) return;
  g.voidUsed = true; g.voidCenter = g.sq; g.voidTurns = 1; g.aimingPurple = false;
  BoardFX.play('void', { center: g.sq });
  gameEndingSpecial = 'gojo';
  passTurnClean(side, `🌌Void@${g.sq}`);
  toast('🌌 UNLIMITED VOID!', `${cName(side)} froze all enemies in a 3x3 domain!`);
}

function switchKcForm() {
  const side = game.turn(), k = kc[side];
  if (!k || !k.active || !k.sq || k.switchCd > 0 || isBotThinking || isGameOver || !isHumanTurn()) return;
  const toDiavolo = k.form === 'doppio';
  k.form = toDiavolo ? 'diavolo' : 'doppio';
  k.revealed = true;
  k.switchCd = 1;
  BoardFX.play('kcSwitch', { sq: k.sq, toDiavolo });
  game.remove(k.sq);
  game.put({ type: toDiavolo ? 'b' : 'p', color: side }, k.sq); safeLoad(game, game.fen());
  selectedSq = null; legalTargets = []; kcActionMode = null;
  toast(toDiavolo ? '👹 KING CRIMSON!' : '📞 TURURURURU...', `${cName(side)} switched to ${toDiavolo ? 'Diavolo' : 'Doppio'} (Free Action)!`);
  updateAllUI();
}

function triggerEpitaph() {
  const side = game.turn(), k = kc[side];
  if (!k || !k.active || k.epitaphCd > 0 || isBotThinking || isGameOver || !isHumanTurn()) return;
  if (giRTZReady(oppOf(side))) { toast('♾️ RETURN TO ZERO', 'Epitaph cannot foresee a fate that returns to zero.'); return; }
  if (isTwoPlayer) {
    kcActionMode = 'epitaphPiece';
    epitaphChosenFrom = null;
    toast('👁️ EPITAPH DECLARED!', `${cName(oppOf(side))}: Select the exact piece & square you will move next turn!`);
    updateAllUI();
  } else {
    // Against Bot: forecast & lock the bot's top engine move for next turn!
    const parts = game.fen().split(' '); parts[1] = oppOf(side); parts[3] = '-';
    const sim = new Chess();
    if (safeLoad(sim, parts.join(' '))) {
      const ranked = getRankedMoves(sim, 2);
      if (ranked.length) {
        k.epitaphLock = { from: ranked[0].move.from, to: ranked[0].move.to };
        k.epitaphCd = 2;
        BoardFX.play('epitaph', k.epitaphLock);
        toast('👁️ EPITAPH FORECAST!', `Foreseen fate: Bot is locked into ${ranked[0].move.from} → ${ranked[0].move.to}!`);
        updateAllUI();
      }
    }
  }
}

function triggerTimeErase() {
  const side = isTwoPlayer ? (pendingTimeErase?.victimColor || game.turn()) : playerColor;
  const k = kc[side];
  if (!k || !k.active || !pendingTimeErase || pendingTimeErase.victimColor !== side) return;
  const isEpitaphCounter = Boolean(k.epitaphLock);
  if (!isEpitaphCounter && k.eraseCd > 0) return;

  // Restore pre-move board, then replay ONLY the opponent's destination movement without capture/check
  const { preFen, oppMove } = pendingTimeErase;
  const movingPiece = new Chess(preFen).get(oppMove.from);
  safeLoad(game, preFen);
  if (movingPiece) {
    game.remove(oppMove.from);
    game.put(movingPiece, oppMove.to); // Destination square keeps opponent's piece; captured friendly piece stays alive!
  }
  // Set turn back to `side`!
  const parts = game.fen().split(' '); parts[1] = side; parts[3] = '-';
  safeLoad(game, parts.join(' '));

  // Transform into Diavolo if still Doppio so he can teleport into the Blind Spot
  if (k.form === 'doppio') {
    k.form = 'diavolo'; k.revealed = true;
    game.remove(k.sq); game.put({ type: 'b', color: side }, k.sq);
  }

  k.eraseCd = isEpitaphCounter ? 0 : k.eraseMaxCd;
  k.epitaphLock = null;
  k.afterTimeEraseTurn = true;
  pendingTimeErase = null;
  kcActionMode = 'timeEraseTele';
  BoardFX.play('timeErase');
  if (isTwoPlayer && autoFlip) orientation = side;

  historyLog.push('⏱️TimeErase!');
  toast('⏱️ KING CRIMSON!', 'Time Erased! Click ANY empty square to teleport Diavolo into the Blind Spot!');
  updateHistory(); updateAllUI();
}

function passTurnClean(side, tag) {
  const opp = oppOf(side);
  const parts = game.fen().split(' '); parts[1] = opp; parts[3] = '-';
  if (opp === 'w') parts[5] = String(+parts[5] + 1);
  safeLoad(game, parts.join(' '));
  historyLog.push(tag);
  afterHumanAction(side);
}

// Ability messages go to the Feed panel instead of popping up over the board.
function toast(title, msg) {
  const feed = document.getElementById('bot-chat');
  if (feed) feed.textContent = `${title} ${msg}`;
}

// 4b. GIORNO GIOVANNA — GOLDEN EXPERIENCE / GOLD EXPERIENCE REQUIEM
const GI_ARROW_MAX = 3;
const giRTZReady = side => Boolean(giorno[side]?.active && giorno[side].requiem && giorno[side].rtzCd === 0);
const giAdj = sq => { const { r, c } = toRC(sq), out = []; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (dr || dc) { const s = toSq(r + dr, c + dc); if (s) out.push(s); } return out; };

// Requiem adds one diagonal step on top of normal Rook movement
function getGiornoMoves(ch, side) {
  const g = giorno[side];
  if (!g?.active || !g.requiem || !g.sq || isFrozenByVoid(g.sq, side)) return [];
  const { r, c } = toRC(g.sq), b = ch.board(), out = [];
  [[-1,-1],[-1,1],[1,-1],[1,1]].forEach(([dr, dc]) => {
    const to = toSq(r + dr, c + dc); if (!to) return;
    const occ = b[r + dr][c + dc]; if (occ?.color === side) return;
    out.push({ from: g.sq, to, piece: 'r', color: side, captured: occ?.type, isGiorno: true });
  });
  return out.filter(mv => {
    if (mv.captured === 'k') return true;
    const sim = new Chess(ch.fen()); sim.remove(mv.from); sim.remove(mv.to); sim.put({ type: 'r', color: side }, mv.to);
    const parts = sim.fen().split(' '); parts[1] = side; const probe = new Chess();
    return (!safeLoad(probe, parts.join(' ')) || !probe.in_check()) && !isKingCheckedCustom(sim, side);
  });
}

// Pieces Golden Experience can bring back to life (most valuable first)
function giLostPieces(side) {
  const start = cfg[side].kc ? { p: 9, n: 2, b: 1 } : { p: 8, n: 2, b: 2 }, cur = { p: 0, n: 0, b: 0 };
  game.board().forEach(row => row.forEach(p => { if (p && p.color === side && cur[p.type] !== undefined) cur[p.type]++; }));
  if (kc[side]?.active && kc[side].form === 'diavolo') { cur.b--; cur.p++; }
  return { n: Math.max(0, start.n - cur.n), b: Math.max(0, start.b - cur.b), p: Math.max(0, start.p - cur.p) };
}
function giReviveType(side) { const l = giLostPieces(side); return l.n ? 'n' : l.b ? 'b' : l.p ? 'p' : null; }
function giLifeTargets(side) {
  const g = giorno[side], t = giReviveType(side);
  if (!g?.active || !t) return [];
  return giAdj(g.sq).filter(s => !game.get(s) && !(t === 'p' && (s[1] === '1' || s[1] === '8')));
}
function giMudaTargets(side) {
  const g = giorno[side];
  if (!g?.active || !g.requiem) return [];
  return giAdj(g.sq).filter(s => { const p = game.get(s); return p && p.color !== side && p.type !== 'k'; });
}
function giCanAct(side) { const g = giorno[side]; return Boolean(g?.active && !isBotThinking && !isGameOver && isHumanTurn() && !kcActionMode && !isFrozenByVoid(g.sq, side)); }

// Remove a piece owned by oppOf(side), switching off any special piece standing there
function giDestroy(sq, side) {
  const opp = oppOf(side); game.remove(sq);
  if (maho[opp]?.sq === sq) { maho[opp].active = false; maho[opp].sq = null; }
  if (gojo[opp]?.sq === sq) { gojo[opp].active = false; gojo[opp].sq = null; }
  if (kc[opp]?.sq === sq) { kc[opp].active = false; kc[opp].sq = null; }
  if (giorno[opp]?.sq === sq) { giorno[opp].active = false; giorno[opp].sq = null; }
  safeLoad(game, game.fen()); // resync chess.js history after editing the board directly
}

function giToggleMode(mode) {
  const side = game.turn();
  if (!giCanAct(side)) return;
  giMode = giMode === mode ? null : mode; selectedSq = null; legalTargets = [];
  if (gojo[side]) gojo[side].aimingPurple = false;
  updateAllUI();
}

// Golden Experience: give life — revive a lost Knight, Bishop or Pawn next to Giorno (uses the turn)
function giLifeGiver(side, sq) {
  const g = giorno[side], t = giReviveType(side); if (!t) return;
  game.put({ type: t, color: side }, sq);
  g.lifeCd = 4; if (!g.requiem) g.arrow = Math.min(GI_ARROW_MAX, g.arrow + 1);
  BoardFX.play('life', { from: g.sq, to: sq });
  gameEndingSpecial = 'giorno';
  passTurnClean(side, `🌱${TNAMES[t]}@${sq}`);
  toast('🌱 GOLDEN EXPERIENCE!', `${cName(side)} gave life to a ${TNAMES[t]} on ${sq}.`);
}

// Life Reflection (free action): the next enemy that captures this piece is destroyed too
function giSetWard(side, sq) {
  const g = giorno[side]; g.ward = { sq, armed: false }; g.wardCd = 4;
  BoardFX.play('ward', { sq });
  toast('🐸 LIFE REFLECTION!', `${cName(side)} gave life to ${sq}. Whoever captures it takes the damage back.`);
  updateAllUI();
}

// Requiem: MUDA MUDA MUDA — destroy an adjacent enemy piece (not the King; uses the turn)
function giMuda(side, sq) {
  const g = giorno[side], victim = game.get(sq);
  BoardFX.play('muda', { from: g.sq, to: sq });
  giDestroy(sq, side); g.mudaCd = 3;
  gameEndingSpecial = 'giorno';
  passTurnClean(side, `👊Muda×${TNAMES[victim.type]}@${sq}`);
  toast('👊 MUDA MUDA MUDA!', `Gold Experience Requiem destroyed the ${TNAMES[victim.type]} on ${sq}.`);
}

// The Arrow pierces Golden Experience (free action, permanent)
function giAwaken() {
  const side = game.turn(), g = giorno[side];
  if (!giCanAct(side) || g.requiem || g.arrow < GI_ARROW_MAX) return;
  g.requiem = true; g.rtzCd = 0; giMode = null;
  BoardFX.play('requiem', { sq: g.sq });
  historyLog.push('🏹Requiem'); updateHistory();
  toast('🏹 GOLD EXPERIENCE REQUIEM!', `${cName(side)}'s Giorno was pierced by the Arrow. Return to Zero is active.`);
  updateAllUI();
}

// Return to Zero: an attack on Requiem never reaches the truth. The attacker is sent back and its turn is lost.
function giReturnToZero(atkSide, mv) {
  const def = oppOf(atkSide), g = giorno[def];
  g.rtzCd = 3;
  const parts = game.fen().split(' '); parts[1] = def; parts[3] = '-';
  if (def === 'w') parts[5] = String(+parts[5] + 1);
  safeLoad(game, parts.join(' '));
  lastMove = { from: mv.from, to: mv.to }; selectedSq = null; legalTargets = [];
  historyLog.push(`(${mv.from}→0)`);
  BoardFX.play('rtz', { from: mv.from, to: mv.to });
  toast('♾️ RETURN TO ZERO!', `${cName(atkSide)}'s attack on Giorno was returned to zero.`);
}

// Life Reflection trigger, shared by human and bot moves
function giCheckReflect(capSide, exec, to) {
  const owner = oppOf(capSide), g = giorno[owner];
  if (!exec?.captured || !g?.ward?.armed || g.ward.sq !== to) return;
  g.ward = null;
  if (game.get(to)?.type === 'k') { toast('🐸 LIFE REFLECTION', 'The King shrugged off the reflected damage.'); return; }
  giDestroy(to, owner);
  BoardFX.play('reflect', { sq: to });
  historyLog.push('🐸Reflect');
  toast('🐸 LIFE REFLECTION!', `The damage bounced back. The attacker on ${to} was destroyed.`);
}

// 5. MINIMAX ENGINE
const VALS = { p:100, n:320, b:330, r:500, q:900, k:20000 }, PTS = { p:1, n:3, b:3, r:5, q:9, k:0 };
function evalBoard(ch) {
  // Variant-aware: a "checkmate" that a special piece can still escape is not scored as mate
  if (!hasKing(ch,'b') || isSideCheckmated(ch,'b')) return 99999;
  if (!hasKing(ch,'w') || isSideCheckmated(ch,'w')) return -99999;
  if (ch.in_draw() || ch.in_stalemate()) return 0;
  let s = 0; const b = ch.board();
  for (let r=0;r<8;r++) for (let c=0;c<8;c++) { const p=b[r][c]; if(p) s += (p.color==='w'?1:-1)*((VALS[p.type]||0)+(p.type==='k'?0:(3.5-Math.abs(3.5-r))*4+(3.5-Math.abs(3.5-c))*4)); }
  return s;
}
const hasSpecialMoves = (ch, side) => getMahoragaMoves(ch, side).length > 0 || getDiavoloMoves(ch, side).length > 0 || getGiornoMoves(ch, side).length > 0;
function minimax(ch, d, a, b, max) {
  if (d===0 || !hasKing(ch,'w') || !hasKing(ch,'b') || isSideCheckmated(ch, ch.turn())) return evalBoard(ch);
  const moves = getLegalStdMoves(ch, ch.turn());
  if (!moves.length) return hasSpecialMoves(ch, ch.turn()) ? evalBoard(ch) : 0; // only special moves left, or stalemate
  moves.sort((x,y)=>(y.captured?10:0)-(x.captured?10:0));
  let best = max ? -Infinity : Infinity, searched = 0;
  for (const mv of moves) {
    if (!ch.move(mv)) continue; // e.g. Doppio's pin-immune pawn move: chess.js can't play it, and undo() would rewind the wrong move
    searched++;
    const v = minimax(ch, d-1, a, b, !max);
    ch.undo();
    if (max) { best=Math.max(best,v); a=Math.max(a,best); } else { best=Math.min(best,v); b=Math.min(b,best); }
    if (b<=a) break;
  }
  return searched ? best : evalBoard(ch);
}
// Ranks the side-to-move's moves. Always searches a private copy, never the live game.
function getRankedMoves(live, d=2) {
  const ch = new Chess(live.fen());
  const t = ch.turn(), max = t==='w', opp = oppOf(t), moves = getLegalStdMoves(ch, t), res = [];
  const lethal = maho[opp]?.active && getMahoThreat(ch, opp).lethal, ward = giorno[opp]?.ward;
  for (const mv of moves) {
    if (!ch.move(mv)) continue;
    const chk = ch.in_check() || isKingCheckedCustom(ch, opp), mate = isSideCheckmated(ch, opp);
    let ev = minimax(ch, d-1, -Infinity, Infinity, !max);
    ch.undo();
    // Moves the variant rules will turn against the bot
    let wasted = false;
    if (maho[opp]?.active && mv.to === maho[opp].sq && !lethal) { ev += t==='b'?850:-850; wasted = true; }   // Mahoraga just adapts
    if (giRTZReady(opp) && mv.to === giorno[opp].sq) { ev += t==='b'?850:-850; wasted = true; }              // Requiem returns it to zero
    if (ward?.armed && mv.to === ward.sq && mv.piece !== 'k') ev += (t==='b'?1:-1) * (VALS[mv.piece] || 0); // Life Reflection kills the attacker
    res.push({ move:mv, score:max?ev:-ev, ev, chk, mate, wasted });
  }
  return res.sort((a,b)=>b.score-a.score);
}
// Plays like the given ELO: 2800+ always picks the best move; lower ratings sample from the ranked list
// with a temperature, so weak bots make human-looking mistakes instead of always choosing the single worst move.
function pickElo(ranked, elo) {
  if (ranked.length<=1 || elo>=2800) return { move:ranked[0].move };
  const ratio = Math.max(0, Math.min(1, elo/2800)), T = 8 + 900 * Math.pow(1 - ratio, 3), best = ranked[0].score; // temperature in centipawns
  const w = ranked.map(x => Math.exp(Math.max(-2500, x.score - best) / T)), total = w.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < ranked.length; i++) { r -= w[i]; if (r <= 0) return { move:ranked[i].move }; }
  return { move:ranked[0].move };
}

// 6. GAME FLOW & INTERACTION
const isHumanTurn = () => isTwoPlayer ? true : game.turn() === playerColor;

function resetGame() {
  botTurnToken++;
  game = new Chess(); selectedSq = null; legalTargets = []; lastMove = null;
  isBotThinking = false; isGameOver = false; historyLog = [];
  gameEndingSpecial = null; clearVictoryAnimation(); BoardFX.clear();
  botState = { elo:currentBot.elo, checks:0, fc:0, tc:0, pr:1, br:1, bl:0, ms:0, ptsLost:0, pc:0, sp:0, dist:0 };
  resetSpecials();
  orientation = isTwoPlayer ? 'w' : playerColor;
  document.getElementById('modal').classList.add('hidden');
  document.getElementById('modal').classList.remove('flex');
  document.getElementById('bot-chat').textContent = isTwoPlayer ? 'Pass and play. White moves first.' : currentBot.intro;
  document.getElementById('move-history').innerHTML = '<li class="mv-empty">No moves yet.</li>';
  updateAllUI();
  if (!isTwoPlayer && playerColor === 'b' && !kcActionMode) triggerBotTurn();
}

function handleSquareClick(sq) {
  if (isBotThinking || isGameOver) return;
  const side = game.turn();

  // Mode 1: Secret Doppio Pawn selection before first move
  if (kcActionMode === 'pickIdentity') {
    const picker = kc.w.active && !kc.w.picked ? 'w' : (isTwoPlayer && kc.b.active && !kc.b.picked ? 'b' : null);
    if (picker) {
      const p = game.get(sq);
      if (p && p.color === picker && p.type === 'p') {
        kc[picker].sq = sq; kc[picker].picked = true;
        toast('🎭 SECRET IDENTITY LOCKED!', `${cName(picker)} hid Doppio on ${sq}!`);
        if (isTwoPlayer && kc.b.active && !kc.b.picked) {
          orientation = 'b';
        } else {
          kcActionMode = null;
          if (isTwoPlayer) orientation = 'w';
          if (!isTwoPlayer && playerColor === 'b') { updateAllUI(); triggerBotTurn(); return; }
        }
        updateAllUI();
      }
    }
    return;
  }

  // Mode 2: Doppio friendly Pawn Swap
  if (kcActionMode === 'swapPawn') {
    const k = kc[side], p = game.get(sq);
    if (p && p.color === side && p.type === 'p' && sq !== k.sq) {
      BoardFX.play('swap', { from: k.sq, to: sq });
      k.sq = sq; k.swapCd = 2; kcActionMode = null;
      gameEndingSpecial = 'diavolo';
      toast('📞 TURURURURU...', `Doppio swapped places to ${sq}!`);
      passTurnClean(side, `📞Swap→${sq}`);
    } else {
      kcActionMode = null; updateAllUI();
    }
    return;
  }

  // Mode 3: Epitaph opponent move declaration (in 2P)
  if (kcActionMode === 'epitaphPiece') {
    const opp = oppOf(side);
    if (!epitaphChosenFrom) {
      const p = game.get(sq);
      if (p && p.color === opp) { epitaphChosenFrom = sq; updateAllUI(); }
    } else {
      kc[side].epitaphLock = { from: epitaphChosenFrom, to: sq };
      kc[side].epitaphCd = 2;
      BoardFX.play('epitaph', kc[side].epitaphLock);
      kcActionMode = null; epitaphChosenFrom = null;
      toast('👁️ FATE LOCKED!', `${cName(opp)} must move ${kc[side].epitaphLock.from} → ${sq}!`);
      updateAllUI();
    }
    return;
  }

  // Mode 4: Time Erase Blind Spot Teleport
  if (kcActionMode === 'timeEraseTele') {
    const k = kc[side];
    if (!game.get(sq)) {
      BoardFX.play('blindSpot', { from: k.sq, to: sq });
      game.remove(k.sq);
      game.put({ type: 'b', color: side }, sq);
      k.sq = sq; kcActionMode = null;
      toast('👁️ BLIND SPOT!', `Diavolo materialized on ${sq}! Now make your follow-up move!`);
      updateAllUI();
    }
    return;
  }

  if (!isHumanTurn()) return;
  const g = gojo[side], m = maho[side], k = kc[side], gi = giorno[side];

  // Giorno targeting modes
  if (giMode) {
    const mode = giMode; giMode = null;
    if (mode === 'life' && giLifeTargets(side).includes(sq)) { giLifeGiver(side, sq); return; }
    if (mode === 'ward') { const p = game.get(sq); if (p && p.color === side && p.type !== 'k') { giSetWard(side, sq); return; } }
    if (mode === 'muda' && giMudaTargets(side).includes(sq)) { giMuda(side, sq); return; }
    updateAllUI(); return;
  }

  if (g?.aimingPurple) {
    const ray = getHollowPurpleDirs(game, side).find(r => r.line.includes(sq));
    if (ray) { fireHollowPurple(ray, side); return; }
    g.aimingPurple = false; updateAllUI(); return;
  }

  const chosen = legalTargets.find(mv => mv.to === sq);
  if (chosen) { executeMove(chosen, side); return; }

  if (m?.active && m.sq === sq) { selectedSq = sq; legalTargets = getMahoragaMoves(game, side); renderBoard(); return; }
  if (k?.active && k.sq === sq && k.form === 'diavolo') { selectedSq = sq; legalTargets = getDiavoloMoves(game, side); renderBoard(); return; }
  if (gi?.active && gi.requiem && gi.sq === sq) { selectedSq = sq; legalTargets = [...getLegalStdMoves(game, side, sq), ...getGiornoMoves(game, side)]; renderBoard(); return; }

  const p = game.get(sq);
  if (p && p.color === side) { selectedSq = sq; legalTargets = getLegalStdMoves(game, side, sq); }
  else { selectedSq = null; legalTargets = []; }
  renderBoard();
}

function executeMove(mv, side) {
  const opp = oppOf(side), myMaho = maho[side], oppMaho = maho[opp], myGojo = gojo[side], oppGojo = gojo[opp], myKc = kc[side], oppKc = kc[opp];
  const preFen = game.fen();
  const mahoThreatBefore = myMaho?.active && myMaho.sq && getEnemyAttackers(game, myMaho.sq, opp);
  gameEndingSpecial = null;

  // Clear Epitaph lock once opponent executes their locked move
  if (oppKc?.epitaphLock) oppKc.epitaphLock = null;

  // 1. Disguised Doppio ambush passive: "No One Shall Know My Identity"
  if (oppKc?.active && oppKc.sq === mv.to && oppKc.form === 'doppio' && !oppKc.revealed) {
    oppKc.form = 'diavolo'; oppKc.revealed = true;
    game.remove(oppKc.sq);
    game.put({ type: 'b', color: opp }, oppKc.sq);
    const parts = game.fen().split(' '); parts[1] = opp; parts[3] = '-';
    if (opp === 'w') parts[5] = String(+parts[5] + 1);
    safeLoad(game, parts.join(' '));
    lastMove = { from: mv.from, to: mv.to }; selectedSq = null; legalTargets = [];
    historyLog.push(`🎭Ambush@${oppKc.sq}!`); BoardFX.play('ambush', { sq: oppKc.sq });
    toast('👹 NO ONE SHALL KNOW MY IDENTITY!', `Doppio revealed himself as Diavolo on ${oppKc.sq} and repelled the attack!`);
    afterHumanAction(side);
    return;
  }

  // Gold Experience Requiem: Return to Zero nullifies any attack on him
  if (giRTZReady(opp) && giorno[opp].sq === mv.to) { giReturnToZero(side, mv); afterHumanAction(side); return; }

  // 2. Mahoraga single-strike adaptation in 2P
  if (isTwoPlayer && oppMaho?.active && oppMaho.sq === mv.to && !mv.isDiavolo) {
    const threat = getMahoThreat(game, opp), atk = mv.isMaho ? 'q' : mv.piece;
    if (!threat.lethal && !oppMaho.adapted.has(atk) && oppMaho.charges > 0) {
      oppMaho.charges--; oppMaho.adapted.add(atk);
      const parts = game.fen().split(' '); parts[1] = opp; parts[3] = '-';
      safeLoad(game, parts.join(' '));
      lastMove = { from: mv.from, to: mv.to }; selectedSq = null; legalTargets = [];
      historyLog.push(`(${TNAMES[atk]}→☸️)`); BoardFX.play('adapt', { sq: oppMaho.sq, piece: atk });
      toast('☸️ Dharma Wheel Turned!', `${cName(opp)}'s Mahoraga adapted to ${TNAMES[atk]}!`);
      afterHumanAction(side);
      return;
    }
  }

  if (!isTwoPlayer && !mv.isMaho && !mv.isDiavolo && (currentBot.id==='mirrorfish'||currentBot.id==='tony')) {
    const ranked = getRankedMoves(game, 2), idx = ranked.findIndex(x => x.move.from===mv.from && x.move.to===mv.to);
    botState.pr = idx >= 0 ? idx + 1 : 1;
    if (currentBot.id === 'tony' && botState.pr > 1) botState.elo = Math.min(3600, botState.elo + 200);
  }

  const endingSpecial = getMoveSpecial(mv, side);
  const exec = mv.isMaho ? applyCustomPieceMove(game, mv, side, 'q', 'M')
             : mv.isDiavolo ? applyCustomPieceMove(game, mv, side, 'b', 'KC')
             : mv.isGiorno ? applyCustomPieceMove(game, mv, side, 'r', 'G')
             : game.move({ from: mv.from, to: mv.to, promotion: 'q' });
  if (!exec) return;
  gameEndingSpecial = endingSpecial;

  // Giorno's Arrow charge: his own captures and every piece his side loses
  const myGi = giorno[side], oppGi = giorno[opp];
  if (exec.captured) {
    if (myGi?.active && !myGi.requiem && (mv.isGiorno || myGi.sq === mv.from)) myGi.arrow = Math.min(GI_ARROW_MAX, myGi.arrow + 1);
    if (oppGi?.active && !oppGi.requiem && oppGi.sq !== mv.to) oppGi.arrow = Math.min(GI_ARROW_MAX, oppGi.arrow + 1);
  }
  if (myGi?.active) {
    if (myGi.sq === mv.from) myGi.sq = mv.to;
    else if (exec.flags?.includes('k') && myGi.sq === (side==='w'?'h1':'h8')) myGi.sq = side==='w'?'f1':'f8';
  }
  if (myGi?.ward?.sq === mv.from) myGi.ward.sq = mv.to;

  // Track moving piece positions (Gojo + queenside castling, Doppio/Diavolo + promotion)
  if (myGojo?.active) {
    if (myGojo.sq === mv.from) myGojo.sq = mv.to;
    else if (exec.flags?.includes('q') && myGojo.sq === (side==='w'?'a1':'a8')) myGojo.sq = side==='w'?'d1':'d8';
  }
  if (myKc?.active && myKc.sq === mv.from) {
    myKc.sq = mv.to;
    // Disguised Doppio reaching 8th rank transforms into Diavolo & permanently lowers Time Erase cooldown to 2!
    if (myKc.form === 'doppio' && (mv.to[1] === '8' || mv.to[1] === '1')) {
      myKc.form = 'diavolo'; myKc.revealed = true; myKc.eraseMaxCd = 2; BoardFX.play('ascend', { sq: mv.to });
      game.remove(mv.to); game.put({ type: 'b', color: side }, mv.to); safeLoad(game, game.fen());
      toast('👑 BOSS ASCENSION!', 'Doppio promoted into Diavolo! Time Erase cooldown permanently reduced to 2 turns!');
    }
  }

  if (oppGojo?.active && oppGojo.sq === mv.to) { oppGojo.active = false; oppGojo.sq = null; }
  if (oppMaho?.active && oppMaho.sq === mv.to) { oppMaho.active = false; oppMaho.sq = null; }
  if (oppKc?.active && oppKc.sq === mv.to) { oppKc.active = false; oppKc.sq = null; }
  if (oppGi?.active && oppGi.sq === mv.to) { oppGi.active = false; oppGi.sq = null; }

  // Record Time Erase window if `opp` has active Diavolo/Doppio and `side` just moved
  if (oppKc?.active && (oppKc.eraseCd === 0 || oppKc.epitaphLock) && !giRTZReady(side)) { // Requiem's moves can't be erased
    pendingTimeErase = { victimColor: opp, preFen, oppMove: { from: mv.from, to: mv.to } };
  } else {
    pendingTimeErase = null;
  }

  lastMove = exec; selectedSq = null; legalTargets = [];
  if (exec.captured && mv.isMaho) BoardFX.play('slash', { sq: mv.to });
  if (exec.captured && mv.isDiavolo) BoardFX.play('donut', { sq: mv.to });
  if (window.SFX && !(exec.captured && (mv.isMaho || mv.isDiavolo))) SFX.play(exec.captured ? 'capture' : 'move');
  historyLog.push(exec.san);
  giCheckReflect(side, exec, mv.to);

  if (!hasKing(game, opp) || exec.captured === 'k') {
    isGameOver = true; updateHistory(); updateAllUI();
    showModal('🏆', `${cName(side)} wins`, `${cName(opp)}'s King was captured.`);
    return;
  }

  if (myMaho?.active && !mv.isMaho && mahoThreatBefore?.length) {
    const still = getEnemyAttackers(game, myMaho.sq, opp).find(a => !myMaho.adapted.has(a.type));
    if (still && myMaho.charges > 0) {
      myMaho.charges--; myMaho.adapted.add(still.type); BoardFX.play('adapt', { sq: myMaho.sq, piece: still.type });
      toast('☸️ Dharma Wheel Turned!', `Adapted to ${TNAMES[still.type]}!`);
    }
  }

  if (!isTwoPlayer) {
    if (currentBot.id==='panicfish' && (game.in_check()||isKingCheckedCustom(game,opp))) { botState.checks++; botState.elo=Math.max(0,botState.elo-300); }
    if (currentBot.id==='pointlossfish' && exec.captured) { const pts=PTS[exec.captured]||1; botState.ptsLost+=pts; botState.elo=Math.max(0,botState.elo-pts*100); }
    if (currentBot.id==='capturetoggle' && exec.captured) botState.elo = botState.elo===3600?250:3600;
  }

  afterHumanAction(side);
}

function afterHumanAction(side) {
  const opp = oppOf(side);
  if (gojo[side]?.purpleCd > 0) gojo[side].purpleCd--;
  if (gojo[opp]?.voidTurns > 0) { gojo[opp].voidTurns--; if (!gojo[opp].voidTurns) gojo[opp].voidCenter = null; }

  if (kc[side]?.active) {
    if (kc[side].switchCd > 0) kc[side].switchCd--;
    if (kc[side].swapCd > 0) kc[side].swapCd--;
    if (kc[side].epitaphCd > 0) kc[side].epitaphCd--;
    if (kc[side].eraseCd > 0) kc[side].eraseCd--;
    kc[side].afterTimeEraseTurn = false;
  }
  if (kc[opp]?.active && kc[opp].donutSafeTurns > 0) kc[opp].donutSafeTurns--;

  // Giorno cooldowns; Life Reflection arms after the owner's turn and fades after the enemy's
  const gs = giorno[side], go = giorno[opp];
  if (gs?.active) { ['lifeCd','wardCd','mudaCd','rtzCd'].forEach(key => { if (gs[key] > 0) gs[key]--; }); if (gs.ward && !gs.ward.armed) gs.ward.armed = true; }
  if (go?.ward?.armed) go.ward = null;
  ['w','b'].forEach(c => { const w = giorno[c]?.ward; if (w && game.get(w.sq)?.color !== c) giorno[c].ward = null; });
  giMode = null;

  // Check Epitaph forced pass if opponent's locked move became illegal
  if (kc[side]?.epitaphLock && getLegalStdMoves(game, opp).length === 0) {
    toast('👁️ EPITAPH PARADOX!', `${cName(opp)}'s fated move became illegal — turn skipped!`);
    kc[side].epitaphLock = null;
    const parts = game.fen().split(' '); parts[1] = side; parts[3] = '-';
    safeLoad(game, parts.join(' '));
    historyLog.push('(Pass)');
  }

  if (isTwoPlayer && autoFlip && !isGameOver) orientation = game.turn();
  updateHistory(); updateAllUI();
  if (checkGameOver()) return;
  if (!isTwoPlayer && game.turn() !== playerColor) triggerBotTurn();
}

let botTurnToken = 0;
function triggerBotTurn() {
  const token = ++botTurnToken;
  const botColor = oppOf(playerColor), pMaho = maho[playerColor], pGojo = gojo[playerColor], pKc = kc[playerColor], pGi = giorno[playerColor];
  const preFen = game.fen();
  isBotThinking = true;
  document.getElementById('thinking').classList.remove('hidden');
  document.getElementById('thinking').classList.add('flex');
  updateHUD();

  setTimeout(() => {
    // Ignore this timer if the game was reset, the mode changed, or it's no longer the bot's turn
    if (token !== botTurnToken || isTwoPlayer || isGameOver || game.turn() !== botColor) return;
    gameEndingSpecial = null;
    const ranked = getRankedMoves(game, 2);
    if (!ranked.length && !isSideCheckmated(game, botColor)) {
      // Every bot piece is frozen or blocked by a variant rule, but it isn't checkmated: it passes
      const parts = game.fen().split(' '); parts[1] = playerColor; parts[3] = '-';
      if (playerColor === 'w') parts[5] = String(+parts[5] + 1);
      safeLoad(game, parts.join(' '));
      historyLog.push('(Pass)');
      toast('⏸️ NO MOVES', `${currentBot.name} has no legal move and passes.`);
    }
    if (ranked.length) {
      const mv = currentBot.choose(game, ranked, botState).move;
      if (pKc?.epitaphLock) pKc.epitaphLock = null;

      // Return to Zero against the bot
      if (giRTZReady(playerColor) && pGi.sq === mv.to) {
        giReturnToZero(botColor, mv);
      // Disguised Doppio ambush against Bot!
      } else if (pKc?.active && pKc.sq === mv.to && pKc.form === 'doppio' && !pKc.revealed) {
        pKc.form = 'diavolo'; pKc.revealed = true;
        game.remove(pKc.sq); game.put({ type: 'b', color: playerColor }, pKc.sq);
        const parts = game.fen().split(' '); parts[1] = playerColor; parts[3] = '-';
        safeLoad(game, parts.join(' '));
        lastMove = { from: mv.from, to: mv.to }; historyLog.push(`🎭Ambush!`); BoardFX.play('ambush', { sq: pKc.sq });
        toast('👹 NO ONE SHALL KNOW MY IDENTITY!', 'Doppio transformed into Diavolo and repelled the bot!');
      } else if (pMaho?.active && mv.to === pMaho.sq && !getMahoThreat(game, playerColor).lethal) {
        pMaho.charges--; pMaho.adapted.add(mv.piece);
        const parts = game.fen().split(' '); parts[1] = playerColor; parts[3] = '-';
        safeLoad(game, parts.join(' '));
        lastMove = { from: mv.from, to: mv.to }; historyLog.push(`(${TNAMES[mv.piece]}→☸️)`); BoardFX.play('adapt', { sq: pMaho.sq, piece: mv.piece });
        toast('☸️ Dharma Wheel Turned!', `Adapted to ${TNAMES[mv.piece]}!`);
      } else {
        gameEndingSpecial = getMoveSpecial(mv, botColor);
        if (pGojo?.active && pGojo.sq === mv.to) { pGojo.active = false; pGojo.sq = null; }
        if (pKc?.active && pKc.sq === mv.to) { pKc.active = false; pKc.sq = null; }
        if (pGi?.active && pGi.sq === mv.to) { pGi.active = false; pGi.sq = null; }
        if (pMaho?.active && pMaho.sq === mv.to) { pMaho.active = false; pMaho.sq = null; } // lethal capture: Mahoraga falls
        const exec = game.move(mv);
        if (!exec) { console.warn('bot move rejected', mv); }
        if (exec?.captured && pGi?.active && !pGi.requiem) pGi.arrow = Math.min(GI_ARROW_MAX, pGi.arrow + 1);
        if (window.SFX && exec) SFX.play(exec.captured ? 'capture' : 'move');
        lastMove = exec || lastMove; if (exec) historyLog.push(exec.san);
        giCheckReflect(botColor, exec, mv.to);
        if (pKc?.active && (pKc.eraseCd === 0 || pKc.epitaphLock)) {
          pendingTimeErase = { victimColor: playerColor, preFen, oppMove: { from: mv.from, to: mv.to } };
        } else pendingTimeErase = null;
      }
    }
    if (pGojo?.voidTurns > 0) { pGojo.voidTurns--; if (!pGojo.voidTurns) pGojo.voidCenter = null; }
    if (pKc?.donutSafeTurns > 0) pKc.donutSafeTurns--;
    if (pGi?.ward?.armed) pGi.ward = null;

    isBotThinking = false;
    document.getElementById('thinking').classList.add('hidden');
    document.getElementById('thinking').classList.remove('flex');
    updateHistory(); updateAllUI(); checkGameOver();
  }, 250);
}

// 7. UI UPDATES & BOARD RENDERING
// Safety net: a special piece only stays alive while its owner still holds its square
function syncSpecials() {
  ['w','b'].forEach(c => [maho, gojo, kc, giorno].forEach(st => {
    const s = st[c]; if (s?.active && s.sq && game.get(s.sq)?.color !== c) { s.active = false; s.sq = null; }
  }));
}
function updateAllUI() { syncSpecials(); updatePanels(); updateEvalBar(); updateHUD(); renderBoard(); }

function updatePanels() {
  const side = isTwoPlayer ? game.turn() : playerColor;
  document.getElementById('btn-mode').textContent = isTwoPlayer ? '👥 2 players' : '🤖 vs Bot';
  document.getElementById('btn-mode').title = isTwoPlayer ? 'Switch to playing a bot' : 'Switch to two players on one screen';
  document.getElementById('btn-autoflip').classList.toggle('hidden', !isTwoPlayer);
  document.getElementById('btn-autoflip').textContent = '🔄 Auto-flip';
  document.getElementById('bot-roster-box').classList.toggle('hidden', isTwoPlayer);
  document.getElementById('pvp-setup-box').classList.toggle('hidden', !isTwoPlayer);

  document.getElementById('btn-maho').textContent = '☸️ Mahoraga';
  document.getElementById('btn-gojo').textContent = '🤞 Gojo';
  document.getElementById('btn-kc').textContent = '🎭 Doppio';
  document.getElementById('btn-gi').textContent = '🐞 Giorno';
  document.getElementById('loadout-label').textContent = isTwoPlayer ? `${cName(side)}'s special pieces` : 'Your special pieces';
  ['maho','gojo','kc','gi'].forEach(k => { const b = document.getElementById(`btn-${k}`); b.classList.toggle('is-on', cfg[side][k]); b.setAttribute('aria-pressed', String(!!cfg[side][k])); });
  document.getElementById('btn-autoflip').classList.toggle('is-on', autoFlip); document.getElementById('btn-autoflip').setAttribute('aria-pressed', String(autoFlip));

  if (isTwoPlayer) {
    ['w','b'].forEach(c => {
      document.getElementById(`pvp-${c}-maho`).textContent = '☸️ Mahoraga';
      document.getElementById(`pvp-${c}-gojo`).textContent = '🤞 Gojo';
      document.getElementById(`pvp-${c}-kc`).textContent = '🎭 Doppio';
      document.getElementById(`pvp-${c}-gi`).textContent = '🐞 Giorno';
      ['maho','gojo','kc','gi'].forEach(k => { const b = document.getElementById(`pvp-${c}-${k}`); b.classList.toggle('is-on', cfg[c][k]); b.setAttribute('aria-pressed', String(!!cfg[c][k])); });
    });
  }

  // ---------- Doppio / Diavolo ----------
  const k = kc[side], showKc = Boolean(k?.active || cfg[side].kc);
  document.getElementById('kc-panel').classList.toggle('hidden', !showKc);
  if (showKc) {
    const isDopp = k.form === 'doppio', canAct = k.active && !isBotThinking && !isGameOver && isHumanTurn();
    const canErase = Boolean(pendingTimeErase && pendingTimeErase.victimColor === side && !isBotThinking && !isGameOver);
    const zeroBlocks = giRTZReady(oppOf(side));
    setPortrait('kc-portrait', isDopp ? getDoppioSvg(side) : getDiavoloSvg(side), `${side}${k.form}`);
    document.getElementById('kc-title').textContent = `${isTwoPlayer ? cName(side) + ': ' : ''}${isDopp ? 'Vinegar Doppio' : 'Diavolo'}`;
    document.getElementById('kc-badge').textContent = !k.active ? 'Eliminated' : (isDopp ? (k.revealed ? `Exposed on ${k.sq}` : `Hidden on ${k.privacyHidden ? '??' : k.sq}`) : `On ${k.sq}`);
    document.getElementById('kc-desc').textContent = isDopp
      ? 'Hidden among your Pawns in place of the f-file Bishop. Only you know which one he is.'
      : 'The Boss, with King Crimson. Moves as a Bishop, or up to 2 squares straight, and can leap one of your own pieces.';
    document.getElementById('kc-hide-box').classList.toggle('hidden', !(isTwoPlayer && k.active && isDopp && !k.revealed));
    document.getElementById('btn-kc-privacy').textContent = k.privacyHidden ? '👁️ Show my secret square' : '🙈 Hide secret square before passing';

    const sw = document.getElementById('btn-kc-switch'), swap = document.getElementById('btn-kc-swap'), epi = document.getElementById('btn-kc-epitaph'), er = document.getElementById('btn-kc-erase');
    sw.disabled = !canAct || k.switchCd > 0;
    swap.disabled = !canAct || !isDopp || k.swapCd > 0;
    epi.disabled = !canAct || k.epitaphCd > 0 || zeroBlocks;
    er.disabled = !canErase;
    setAbility('btn-kc-switch', { icon: isDopp ? '👹' : '📞', name: isDopp ? 'Become Diavolo' : 'Back to Doppio', desc: isDopp ? 'Reveal the Boss on this square.' : 'Hide again as Doppio the Pawn.', ...cdInfo(k.switchCd, 1, true) });
    setAbility('btn-kc-swap', { icon: '🔁', name: 'Pawn Swap', desc: 'Doppio trades places with another of your Pawns. Uses your turn.', ...(isDopp ? cdInfo(k.swapCd, 2) : { status: 'Doppio only' }) });
    setAbility('btn-kc-epitaph', { icon: '👁️', name: 'Epitaph', desc: isTwoPlayer ? 'Your opponent declares their next move, and they must play it.' : "See the bot's next move and lock it in.", ...(zeroBlocks ? { status: 'Blocked' } : cdInfo(k.epitaphCd, 2)) });
    setAbility('btn-kc-erase', { icon: '⏱️', name: 'Time Erase', desc: "Right after the enemy moves: erase its capture or check, then teleport Diavolo.", ...(canErase ? { status: 'Now', max: k.eraseMaxCd, fill: k.eraseMaxCd, ready: true } : k.eraseCd > 0 ? cdInfo(k.eraseCd, k.eraseMaxCd) : { status: 'After their move', max: k.eraseMaxCd, fill: k.eraseMaxCd }) });
    setPassives('kc-passives', isDopp ? [
      ['📞', 'Tururururu', "Doppio can't be pinned, so he can always step forward."],
      ['🎭', 'No one shall know my identity', 'If the enemy attacks him while he\'s hidden, he becomes Diavolo and the attack fails.'],
      ['👑', 'Boss ascension', 'Reaching the last rank turns him into Diavolo for good, and Time Erase recharges in 2 turns.'],
    ] : [
      ['🍩', 'Donut punch', k.donutSafeTurns > 0 ? 'Active now: Pawns, Knights and Bishops can\'t retake him this turn.' : 'After he captures, Pawns, Knights and Bishops can\'t retake him on the next turn.', k.donutSafeTurns > 0 ? true : undefined],
      ['⏳', 'King Crimson', `Time Erase recharges in ${k.eraseMaxCd} turns. Using it on the move your Epitaph forced costs nothing.`],
      ['🚫', 'After erasing time', "He can't deliver checkmate on the move right after Time Erase."],
    ]);
    const banner = document.getElementById('kc-action-banner');
    const msg = kcActionMode === 'pickIdentity' ? 'Click one of your Pawns to hide Doppio there.'
      : kcActionMode === 'swapPawn' ? 'Click another of your Pawns to swap places with Doppio.'
      : kcActionMode === 'epitaphPiece' ? (epitaphChosenFrom ? `${epitaphChosenFrom} chosen. Now click the square it will move to.` : `${cName(oppOf(side))}: click the piece you will move next turn.`)
      : kcActionMode === 'timeEraseTele' ? 'Time erased. Click any empty square to teleport Diavolo.'
      : canErase ? 'Your opponent just moved. Use Time Erase now to undo its capture or check.' : '';
    banner.textContent = msg; banner.classList.toggle('hidden', !msg);
  }

  // ---------- Giorno ----------
  const gi = giorno[side], showGi = Boolean(gi?.active || cfg[side].gi);
  document.getElementById('gi-panel').classList.toggle('hidden', !showGi);
  if (showGi) {
    const req = gi.requiem, can = giCanAct(side), rev = giReviveType(side), lifeTargets = giLifeTargets(side);
    setPortrait('gi-portrait', getGiornoSvg(side, req), `${side}${req}`);
    document.getElementById('gi-title').textContent = `${isTwoPlayer ? cName(side) + ': ' : ''}${req ? 'Gold Experience Requiem' : 'Giorno Giovanna'}`;
    document.getElementById('gi-badge').textContent = !gi.active ? 'Defeated' : `${req ? 'GER' : 'GE'} on ${gi.sq}`;
    document.getElementById('gi-desc').textContent = req
      ? 'Awakened by the Arrow. Moves as a Rook plus one diagonal step.'
      : 'Replaces the kingside Rook and moves like one. Golden Experience gives life to whatever it touches.';
    const life = document.getElementById('btn-gi-life'), ward = document.getElementById('btn-gi-ward'), arrow = document.getElementById('btn-gi-arrow'), muda = document.getElementById('btn-gi-muda');
    life.disabled = !can || gi.lifeCd > 0 || !lifeTargets.length;
    ward.disabled = !can || gi.wardCd > 0;
    arrow.disabled = !can || req || gi.arrow < GI_ARROW_MAX;
    muda.disabled = !can || !req || gi.mudaCd > 0 || !giMudaTargets(side).length;
    setAbility('btn-gi-life', { icon: '🌱', name: 'Life Giver', desc: rev ? `Revive a lost ${TNAMES[rev]} on an empty square next to Giorno. Uses your turn.` : 'Revive a lost Knight, Bishop or Pawn next to Giorno. Uses your turn.', ...(gi.lifeCd > 0 ? cdInfo(gi.lifeCd, 4) : !rev ? { status: 'Nothing lost', max: 4, fill: 4 } : !lifeTargets.length ? { status: 'No space', max: 4, fill: 4 } : cdInfo(0, 4)) });
    setAbility('btn-gi-ward', { icon: '🐸', name: 'Life Reflection', desc: 'Give life to one of your pieces. Whatever captures it next turn is destroyed too.', ...cdInfo(gi.wardCd, 4, true) });
    setAbility('btn-gi-arrow', { icon: req ? '✨' : '🏹', name: req ? 'Requiem awakened' : 'Stand Arrow', desc: req ? 'The Arrow chose Giorno. This form is permanent.' : 'Pierce Golden Experience to awaken Requiem. Free action.', status: req ? 'Awakened' : gi.arrow >= GI_ARROW_MAX ? 'Ready' : `${gi.arrow} / ${GI_ARROW_MAX}`, max: GI_ARROW_MAX, fill: req ? GI_ARROW_MAX : gi.arrow, ready: !req && gi.arrow >= GI_ARROW_MAX });
    setAbility('btn-gi-muda', { icon: '👊', name: 'MUDA MUDA MUDA', desc: 'Requiem destroys an enemy piece next to him (not the King). Uses your turn.', ...(!req ? { status: 'Requiem only' } : gi.mudaCd > 0 ? cdInfo(gi.mudaCd, 3) : !giMudaTargets(side).length ? { status: 'No targets', max: 3, fill: 3 } : cdInfo(0, 3)) });
    [[life,'life'],[ward,'ward'],[muda,'muda']].forEach(([b, m]) => b.classList.toggle('gi-armed', giMode === m));
    setPassives('gi-passives', req ? [
      ['♾️', 'Return to Zero', gi.rtzCd ? `Recharging: ${gi.rtzCd} turn${gi.rtzCd > 1 ? 's' : ''}. He can be captured until then.` : 'Ready. Any capture aimed at him is sent back and the attacker loses the turn.', gi.rtzCd ? false : true],
      ['🛡️', 'Never reaches the truth', 'While Return to Zero is ready, Hollow Purple, Epitaph and Time Erase can\'t touch his side.'],
      ['🌌', 'Beyond the Void', 'Unlimited Void can never freeze him.'],
    ] : [
      ['🏹', 'The Arrow', 'Charges when Giorno captures, when you lose a piece, and when you use Life Giver.'],
      ['🐞', 'Golden Experience', 'Life Giver and Life Reflection stay with him after he awakens.'],
    ]);
    const banner = document.getElementById('gi-banner');
    const msg = giMode === 'life' ? `Click a glowing square next to Giorno to revive a ${TNAMES[rev] || 'piece'}.`
      : giMode === 'ward' ? 'Click one of your pieces (not the King). Whoever captures it next turn is destroyed too.'
      : giMode === 'muda' ? 'Click an enemy piece next to Giorno to destroy it.'
      : gi.ward ? `🐸 Life Reflection on ${gi.ward.sq} (${gi.ward.armed ? 'live' : 'arms after your move'})` : '';
    banner.textContent = msg; banner.classList.toggle('hidden', !msg);
  }

  // ---------- Gojo ----------
  const g = gojo[side], showGojo = Boolean(g?.active || cfg[side].gojo);
  document.getElementById('gojo-panel').classList.toggle('hidden', !showGojo);
  if (showGojo) {
    const can = g.active && !isBotThinking && !isGameOver && isHumanTurn(), rays = getHollowPurpleDirs(game, side);
    setPortrait('gojo-portrait', getGojoSvg(side), side);
    document.getElementById('gojo-title').textContent = `${isTwoPlayer ? cName(side) + ': ' : ''}Gojo Satoru`;
    document.getElementById('gojo-badge').textContent = g.active ? `On ${g.sq}` : 'Captured';
    document.getElementById('btn-hp').disabled = !can || g.purpleCd > 0 || !rays.length;
    document.getElementById('btn-uv').disabled = !can || g.voidUsed;
    setAbility('btn-hp', { icon: '🟣', name: 'Hollow Purple', desc: 'Blue and Red collide. Erase up to 2 enemy pieces along a rank or file. Uses your turn.', ...(g.aimingPurple ? { status: 'Aiming', max: 3, fill: 3, ready: true } : g.purpleCd > 0 ? cdInfo(g.purpleCd, 3) : !rays.length ? { status: 'No targets', max: 3, fill: 3 } : cdInfo(0, 3)) });
    setAbility('btn-uv', { icon: '🌌', name: 'Unlimited Void', desc: 'Domain Expansion. Freeze every enemy piece in the 3×3 around Gojo for one turn.', status: g.voidUsed ? 'Used' : 'Once per game', max: 1, fill: g.voidUsed ? 0 : 1, ready: !g.voidUsed });
    setPassives('gojo-passives', [
      ['∞', 'Infinity', "Enemy Pawns can never reach him, so they can't capture Gojo."],
      ...(g.voidCenter && g.voidTurns > 0 ? [['🌌', 'Domain active', `Enemy pieces around ${g.voidCenter} are frozen this turn, and a King inside counts as checked.`, true]] : []),
    ]);
    document.getElementById('hp-banner').classList.toggle('hidden', !g.aimingPurple);
  }

  // ---------- Mahoraga ----------
  const m = maho[side], showMaho = Boolean(m?.active || cfg[side].maho);
  document.getElementById('maho-panel').classList.toggle('hidden', !showMaho);
  if (showMaho) {
    setPortrait('maho-portrait', getMahoSvg(side, 8 - m.charges), `${side}${m.charges}`);
    document.getElementById('maho-title').textContent = `${isTwoPlayer ? cName(side) + ': ' : ''}Mahoraga`;
    document.getElementById('maho-charges').textContent = m.active ? `${m.charges} / 8 turns left` : 'Shattered';
    document.getElementById('maho-desc').textContent = 'The Eight-Handled Sword Divine General. Replaces the Queen. Moves one square any way, plus the moves of every piece type he has adapted to.';
    const GLYPH = { p:'♟', n:'♞', b:'♝', r:'♜', q:'♛', k:'♚' }, ad = Array.from(m.adapted);
    setHTML(document.getElementById('maho-adapts'), Array.from({ length: 8 }, (_, i) => i < ad.length
      ? `<span class="w-slot is-on" title="Adapted to ${TNAMES[ad[i]]}"><b>${GLYPH[ad[i]]}</b><small>${TNAMES[ad[i]]}</small></span>`
      : i < 8 - m.charges ? `<span class="w-slot is-spent"><b>·</b><small>Spent</small></span>` : `<span class="w-slot"><b>${i + 1}</b><small>Open</small></span>`).join(''));
    const th = document.getElementById('maho-threat');
    let tMsg = '', tCls = 'threat';
    if (m.active && m.sq) {
      const atk = getEnemyAttackers(game, m.sq, oppOf(side)), threat = getMahoThreat(game, side);
      const names = [...new Set(atk.map(a => TNAMES[a.type]))], un = [...threat.unadapted].map(t => TNAMES[t]);
      if (!atk.length) tMsg = 'Nothing is attacking him.';
      else if (threat.lethal) { tMsg = `Danger: ${un.join(' and ')} both attack him. Two unadapted types can capture him.`; tCls += ' is-danger'; }
      else if (un.length) { tMsg = `${un[0]} attacks him. If it strikes, he adapts instead of falling.`; tCls += ' is-warn'; }
      else tMsg = `${names.join(' and ')} attack${names.length > 1 ? '' : 's'} him, but he has already adapted.`;
    } else tMsg = 'Mahoraga has fallen.';
    th.className = tCls; th.textContent = tMsg;
    setPassives('maho-passives', [
      ['☸️', 'Adaptation', 'Each attack he survives turns the wheel and makes him immune to that piece type.'],
      ['⚔️', 'Lethal blow', 'Attacked by two different unadapted piece types at once, he can be captured.'],
      ['🔁', 'Learning', 'While he is under attack, your other moves also let him adapt to one attacker.'],
    ]);
  }
}

// ----- panel helpers -----
function setHTML(el, html) { if (el && el._html !== html) { el._html = html; el.innerHTML = html; } }
function setPortrait(id, svg, key) { const el = document.getElementById(id); if (el && el.dataset.key !== key) { el.dataset.key = key; el.innerHTML = svg; } }
const pipsHTML = (n, filled) => n ? `<span class="pips">${Array.from({ length: n }, (_, i) => `<i class="pip${i < filled ? ' on' : ''}"></i>`).join('')}</span>` : '';
const cdInfo = (cd, max, free) => cd > 0 ? { status: `${cd} turn${cd > 1 ? 's' : ''}`, max, fill: max - cd } : { status: free ? 'Free action' : 'Ready', max, fill: max, ready: true };
function setAbility(id, o) {
  setHTML(document.getElementById(id), `<span class="ab-icon" aria-hidden="true">${o.icon}</span><span class="ab-main"><span class="ab-name">${o.name}</span><span class="ab-desc">${o.desc}</span></span><span class="ab-state${o.ready ? ' is-ready' : ''}"><span class="ab-status">${o.status}</span>${pipsHTML(o.max || 0, o.fill || 0)}</span>`);
}
function setPassives(id, list) {
  // the collapsed summary still flags any passive that is live right now
  const live = list.find(x => x[3] === true), pill = document.getElementById(id + '-live');
  if (pill) { pill.textContent = live ? live[1] : ''; pill.classList.toggle('hidden', !live); }
  setHTML(document.getElementById(id), list.map(([icon, name, text, on]) => `<li class="${on === true ? 'is-live' : on === false ? 'is-off' : ''}"><span class="pv-icon" aria-hidden="true">${icon}</span><span><b>${name}.</b> ${text}</span></li>`).join(''));
}

// On-board status strip under a special piece
function specialStrip(kind, owner) {
  const pip = (on, cls = '') => `<i class="pip${on ? ' on' : ''} ${cls}"></i>`;
  if (kind === 'maho') {
    const GLYPH = { p:'♟', n:'♞', b:'♝', r:'♜', q:'♛', k:'♚' }, ad = Array.from(maho[owner].adapted);
    return ad.length ? `<span class="sq-strip strip-maho" title="Adapted to ${ad.map(t => TNAMES[t]).join(', ')}">${ad.map(t => GLYPH[t]).join('')}</span>` : '';
  }
  if (kind === 'gojo') {
    const g = gojo[owner];
    return `<span class="sq-strip strip-gojo" title="Hollow Purple ${g.purpleCd ? 'recharging' : 'ready'} · Unlimited Void ${g.voidUsed ? 'used' : 'ready'}">${[0,1,2].map(i => pip(i < 3 - g.purpleCd, 'pip-purple')).join('')}<span class="strip-gap"></span>${pip(!g.voidUsed, 'pip-void')}</span>`;
  }
  if (kind === 'diavolo') {
    const k = kc[owner], max = k.eraseMaxCd;
    return `<span class="sq-strip strip-kc" title="Time Erase ${k.eraseCd ? 'recharging' : 'ready'}">${k.donutSafeTurns > 0 ? '<span class="strip-icon">🍩</span>' : ''}${Array.from({ length: max }, (_, i) => pip(i < max - k.eraseCd)).join('')}</span>`;
  }
  if (kind === 'giorno') {
    const gi = giorno[owner];
    if (gi.requiem) return `<span class="sq-strip strip-ger${gi.rtzCd ? '' : ' is-ready'}" title="Return to Zero ${gi.rtzCd ? 'recharging' : 'ready'}">${[0,1,2].map(i => pip(i < 3 - gi.rtzCd)).join('')}</span>`;
    return `<span class="sq-strip strip-gi" title="Arrow ${gi.arrow}/${GI_ARROW_MAX}">${Array.from({ length: GI_ARROW_MAX }, (_, i) => pip(i < gi.arrow)).join('')}</span>`;
  }
  return '';
}

function updateHUD() {
  const btnSide = document.getElementById('btn-side'), btnResign = document.getElementById('btn-resign');
  if (isTwoPlayer) {
    const top = orientation==='w'?'b':'w';
    document.getElementById('bot-avatar').textContent = top==='w'?'⬜':'⬛';
    document.getElementById('bot-name').textContent = top==='w'?'Player 1 (White)':'Player 2 (Black)';
    document.getElementById('bot-elo').textContent = [cfg[top].maho?'☸️':'',cfg[top].gojo?'🤞':'',cfg[top].kc?'🎭':'',cfg[top].gi?'🐞':''].filter(Boolean).join(' ')||'Standard';
    document.getElementById('bot-status').textContent = isGameOver ? 'Game Over' : (game.turn()===top?'● Active Turn':'Waiting');
    document.getElementById('bottom-badge').textContent = orientation==='w'?'P1':'P2';
    document.getElementById('bottom-name').textContent = orientation==='w'?'Player 1':'Player 2';
    document.getElementById('side-label').textContent = cName(orientation);
    btnSide.classList.add('hidden'); btnResign.classList.remove('hidden'); btnResign.disabled = isGameOver;
    btnResign.textContent = `🏳️ ${cName(game.turn())} resigns`;
    document.getElementById('rule-header').textContent = 'Pass and play';
    document.getElementById('rule-title').textContent = `${cName(game.turn())}'s turn`;
    document.getElementById('rule-desc').textContent = 'The board turns to face whoever is moving. Each player can bring Mahoraga, Gojo, Doppio/Diavolo or Giorno.';
    document.getElementById('rule-stat').textContent = `Auto-flip ${autoFlip?'on':'off'}`;
  } else {
    btnSide.classList.remove('hidden'); btnResign.classList.add('hidden');
    document.getElementById('bot-avatar').textContent = currentBot.avatar;
    document.getElementById('bot-name').textContent = currentBot.name;
    document.getElementById('bot-elo').textContent = `${botState.elo} ELO`;
    document.getElementById('bot-status').textContent = isGameOver ? 'Game Over' : (isBotThinking ? 'Thinking...' : 'Your turn');
    document.getElementById('bottom-badge').textContent = 'YOU';
    document.getElementById('bottom-name').textContent = 'Challenger';
    document.getElementById('side-label').textContent = cName(playerColor);
    btnSide.textContent = playerColor==='w'?'Play as Black':'Play as White';
    document.getElementById('rule-header').textContent = 'How this bot plays';
    document.getElementById('rule-title').textContent = currentBot.name;
    document.getElementById('rule-desc').textContent = currentBot.desc;
    document.getElementById('rule-stat').textContent = currentBot.stat(botState);
  }
}

function renderBoard() {
  const boardEl = document.getElementById('board'); boardEl.innerHTML = '';
  const b = game.board(), files = ['a','b','c','d','e','f','g','h'], ranks = ['8','7','6','5','4','3','2','1'];
  const rows = orientation==='w'?[0,1,2,3,4,5,6,7]:[7,6,5,4,3,2,1,0], cols = orientation==='w'?[0,1,2,3,4,5,6,7]:[7,6,5,4,3,2,1,0];

  let checkSq = null;
  if (!isGameOver && hasKing(game,'w') && hasKing(game,'b')) {
    const tc = game.turn();
    if (game.in_check() || isKingCheckedCustom(game, tc)) {
      for (let r=0;r<8;r++) for (let c=0;c<8;c++) if (b[r][c]?.type==='k' && b[r][c]?.color===tc) checkSq = files[c]+ranks[r];
    }
  }

  if (checkSq && window.SFX && game.fen() !== lastCheckKey) { lastCheckKey = game.fen(); SFX.play('check'); }
  const activeSide = isTwoPlayer ? game.turn() : playerColor;
  const giLife = new Set(giMode==='life' ? giLifeTargets(activeSide) : []), giMuda = new Set(giMode==='muda' ? giMudaTargets(activeSide) : []);
  const epiLock = ['w','b'].map(col => kc[col]?.active && kc[col].epitaphLock).find(Boolean);
  const purpleSet = new Set();
  if (gojo[activeSide]?.aimingPurple) getHollowPurpleDirs(game, activeSide).forEach(r => r.line.forEach(s => purpleSet.add(s)));

  rows.forEach((r, vr) => cols.forEach((c, vc) => {
    const sq = files[c]+ranks[r], light = (r+c)%2===0, p = b[r][c];
    const mOwner = ['w','b'].find(col => maho[col]?.active && maho[col].sq===sq);
    const gOwner = ['w','b'].find(col => gojo[col]?.active && gojo[col].sq===sq);
    const dOwner = ['w','b'].find(col => kc[col]?.active && kc[col].sq===sq && kc[col].form==='diavolo');
    const doppOwner = ['w','b'].find(col => kc[col]?.active && kc[col].sq===sq && kc[col].form==='doppio');
    const giOwner = ['w','b'].find(col => giorno[col]?.active && giorno[col].sq===sq);
    const wardOwner = ['w','b'].find(col => giorno[col]?.ward?.sq===sq);

    const div = document.createElement('div');
    div.className = `square relative flex items-center justify-center cursor-pointer ${light?'sq-l':'sq-d'}`;
    if (selectedSq===sq) div.classList.add('sq-sel');
    if (lastMove && (lastMove.from===sq||lastMove.to===sq)) div.classList.add('sq-last');
    if (checkSq===sq) div.classList.add('sq-chk');
    if (isAnyVoid(sq)) div.classList.add('sq-void');
    if (purpleSet.has(sq)) div.classList.add('sq-target');
    if (kcActionMode==='swapPawn' && p?.color===activeSide && p?.type==='p' && sq!==kc[activeSide]?.sq) div.classList.add('sq-swap');
    if (kcActionMode==='timeEraseTele' && !p) div.classList.add('sq-target');
    if (mOwner) div.classList.add(getMahoThreat(game, mOwner).lethal ? 'sq-maho-danger' : 'sq-maho');
    if (gOwner) div.classList.add('sq-gojo');
    if (dOwner) div.classList.add('sq-diavolo');
    if (giOwner) div.classList.add(giorno[giOwner].requiem ? 'sq-ger' : 'sq-giorno');
    if (giLife.has(sq)) div.classList.add('sq-life');
    if (giMuda.has(sq)) div.classList.add('sq-target');
    if (giMode==='ward' && p?.color===activeSide && p.type!=='k') div.classList.add('sq-swap');
    if (epiLock && (sq === epiLock.from || sq === epiLock.to)) div.classList.add('sq-epitaph', sq === epiLock.to ? 'epi-to' : 'epi-from');

    if (vc===0) div.insertAdjacentHTML('beforeend', `<span class="coord coord-rank ${light ? 'on-l' : 'on-d'}">${ranks[r]}</span>`);
    if (vr===7) div.insertAdjacentHTML('beforeend', `<span class="coord coord-file ${light ? 'on-l' : 'on-d'}">${files[c]}</span>`);

    if (mOwner) { div.insertAdjacentHTML('beforeend', getMahoSvg(mOwner, 8 - maho[mOwner].charges)+`<span class="piece-badge absolute top-0.5 right-0.5 bg-amber-500 text-gray-950 font-mono font-extrabold text-[9px] px-1 rounded">${maho[mOwner].charges}☸</span>`+specialStrip('maho', mOwner)); }
    else if (gOwner) { div.insertAdjacentHTML('beforeend', getGojoSvg(gOwner)+`<span class="piece-badge absolute top-0.5 right-0.5 bg-sky-400 text-gray-950 font-mono font-extrabold text-[9px] px-1 rounded">∞</span>`+specialStrip('gojo', gOwner)); }
    else if (giOwner) { div.insertAdjacentHTML('beforeend', getGiornoSvg(giOwner, giorno[giOwner].requiem)+`<span class="piece-badge absolute top-0.5 right-0.5 bg-yellow-400 text-gray-950 font-mono font-extrabold text-[9px] px-1 rounded">${giorno[giOwner].requiem?'GER':'GE'}</span>`+specialStrip('giorno', giOwner)); }
    else if (dOwner) { div.insertAdjacentHTML('beforeend', getDiavoloSvg(dOwner)+`<span class="piece-badge absolute top-0.5 right-0.5 bg-rose-500 text-white font-mono font-extrabold text-[9px] px-1 rounded">KC</span>`+specialStrip('diavolo', dOwner)); }
    else if (doppOwner && kc[doppOwner].revealed) { div.insertAdjacentHTML('beforeend', getDoppioSvg(doppOwner)+`<span class="piece-badge absolute top-0.5 right-0.5 bg-rose-300 text-gray-950 font-mono font-extrabold text-[9px] px-1 rounded">DP</span>`); }
    else if (p) {
      div.insertAdjacentHTML('beforeend', getPieceSvg(p.color, p.type));
      // Show subtle secret Doppio badge ONLY to the owning side when not privacy-hidden
      if (doppOwner && !kc[doppOwner].privacyHidden && (!isTwoPlayer || game.turn()===doppOwner || kcActionMode==='pickIdentity')) {
        div.insertAdjacentHTML('beforeend', `<span class="piece-badge absolute top-0.5 right-0.5 bg-rose-600/90 text-white font-mono font-bold text-[8px] px-1 rounded">🎭</span>`);
      }
    }

    if (wardOwner && (!isTwoPlayer || game.turn()===wardOwner)) div.insertAdjacentHTML('beforeend', `<span class="piece-badge absolute bottom-0.5 left-0.5 text-[11px] leading-none" title="Life Reflection">🐸</span>`);
    const t = legalTargets.find(x => x.to===sq);
    if (t) div.insertAdjacentHTML('beforeend', `<div class="${t.captured?'cap-ring':'dot'} absolute"></div>`);
    div.onclick = () => handleSquareClick(sq);
    boardEl.appendChild(div);
  }));
}

function updateEvalBar() {
  const cp = evalBoard(game), pawns = cp/100;
  const mate = !hasKing(game,'b')||!hasKing(game,'w')||game.in_checkmate()||isSideCheckmated(game,'b')||isSideCheckmated(game,'w');
  let pct = 50, lbl = '0.0';
  if (mate) { const w = !hasKing(game,'b')||(game.in_checkmate()&&game.turn()==='b')||isSideCheckmated(game,'b'); pct = w?100:0; lbl = 'M0'; }
  else { lbl = Math.abs(pawns)>=10?Math.abs(pawns).toFixed(0):Math.abs(pawns).toFixed(1); pct = Math.max(5,Math.min(95,(1/(1+Math.exp(-0.004*cp)))*100)); }
  document.getElementById('eval-badge').textContent = `Eval: ${mate?(pct===100?'+M0':'-M0'):(pawns>0?'+':'')+pawns.toFixed(1)}`;
  document.getElementById('eval-white').style.height = `${pct}%`;
  const fl = orientation==='b'; document.getElementById('eval-bar').classList.toggle('flipped', fl);
  document.getElementById('eval-bottom').textContent = (!fl===(cp>=0)) ? lbl : '';
  document.getElementById('eval-top').textContent = (!fl!==(cp>=0)) ? lbl : '';
}

function updateHistory() {
  const el = document.getElementById('move-history'); if (!historyLog.length) return;
  let h = ''; for (let i=0;i<historyLog.length;i+=2) h += `<li class="mv-row"><span class="mv-no">${Math.floor(i/2)+1}.</span><span class="mv-w">${historyLog[i]||''}</span><span class="mv-b">${historyLog[i+1]||''}</span></li>`;
  el.innerHTML = h; el.scrollTop = el.scrollHeight;
}

// ===================================================================
// 9. VICTORY FX ENGINE
// One master clock drives the canvas, the win-card reveal, the flash and
// the camera shake, so the final explosion, the win screen and the
// screenshake all land on the very same frame (t === fx.B).
// ===================================================================
function clearVictoryAnimation() { Victory.clear(); }

const Victory = (() => {
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const lin = (a, b, v) => clamp((v - a) / (b - a));
  const sstep = (a, b, v) => { const t = lin(a, b, v); return t * t * (3 - 2 * t); };
  const eOut = t => 1 - Math.pow(1 - clamp(t), 3);
  const eIn = t => { t = clamp(t); return t * t * t; };
  const eInOut = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  const eBack = t => { t = clamp(t); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
  const rngFor = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const mk = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const win = (t, a, b, fi = .2, fo = .22) => sstep(a, a + fi, t) * (1 - sstep(b - fo, b, t));
  const el = id => document.getElementById(id);

  // ---------- drawing helpers ----------
  const sprites = new Map();
  function sprite(rgb, core = 1) {
    const key = rgb + '|' + core;
    let s = sprites.get(key); if (s) return s;
    s = document.createElement('canvas'); s.width = s.height = 128;
    const x = s.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, `rgba(255,255,255,${core})`);
    g.addColorStop(.16, `rgba(${rgb},.95)`);
    g.addColorStop(.5, `rgba(${rgb},.28)`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    sprites.set(key, s); return s;
  }
  function glow(c, x, y, r, rgb, a = 1, core = 1) {
    if (a <= .004 || r <= .5) return;
    c.globalAlpha = Math.min(1, a); c.drawImage(sprite(rgb, core), x - r, y - r, r * 2, r * 2); c.globalAlpha = 1;
  }
  function ring(c, x, y, r, w, rgb, a) {
    if (a <= .004 || r <= .5) return;
    c.globalAlpha = Math.min(1, a); c.lineWidth = Math.max(.5, w); c.strokeStyle = `rgb(${rgb})`;
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.globalAlpha = 1;
  }
  function seg(c, x0, y0, x1, y1, w, rgb, a) {
    if (a <= .004) return;
    c.globalAlpha = Math.min(1, a); c.lineWidth = w; c.strokeStyle = `rgb(${rgb})`;
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.globalAlpha = 1;
  }
  function vignette(c, S, a, rgb = '0,0,0') {
    if (a <= .004) return;
    const g = c.createRadialGradient(S.cx, S.cy, S.u * .22, S.cx, S.cy, Math.hypot(S.W, S.H) * .62);
    g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(1, `rgba(${rgb},${a})`);
    c.fillStyle = g; c.fillRect(-60, -60, S.W + 120, S.H + 120);
  }
  function wash(c, S, rgb, a) { if (a > .004) { c.globalAlpha = a; c.fillStyle = `rgb(${rgb})`; c.fillRect(-60, -60, S.W + 120, S.H + 120); c.globalAlpha = 1; } }
  function fan(c, x, y, inner, outer, count, rot, half, rgb, a) {
    if (a <= .004) return;
    c.globalAlpha = a; c.fillStyle = `rgb(${rgb})`; c.beginPath();
    for (let i = 0; i < count; i++) {
      const an = rot + i * TAU / count, ca = Math.cos(an - half), sa = Math.sin(an - half), cb = Math.cos(an + half), sb = Math.sin(an + half), cm = Math.cos(an), sm = Math.sin(an);
      c.moveTo(x + ca * inner, y + sa * inner); c.lineTo(x + cm * outer, y + sm * outer); c.lineTo(x + cb * inner, y + sb * inner);
    }
    c.fill(); c.globalAlpha = 1;
  }
  function slashPts(sl, head, tail, n = 40) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const s = lerp(tail, head, i / n), m = 1 - s;
      const x = m * m * sl.p0[0] + 2 * m * s * sl.c[0] + s * s * sl.p1[0], y = m * m * sl.p0[1] + 2 * m * s * sl.c[1] + s * s * sl.p1[1];
      const tx = 2 * m * (sl.c[0] - sl.p0[0]) + 2 * s * (sl.p1[0] - sl.c[0]), ty = 2 * m * (sl.c[1] - sl.p0[1]) + 2 * s * (sl.p1[1] - sl.c[1]);
      const l = Math.hypot(tx, ty) || 1;
      pts.push([x, y, -ty / l, tx / l, Math.pow(Math.sin(Math.PI * i / n), .7)]);
    }
    return pts;
  }
  function drawSlash(c, sl, head, tail, w, a, outer, core) {
    if (head - tail < .01 || a <= .004 || w <= .3) return;
    const pts = slashPts(sl, head, tail), n = pts.length - 1;
    for (const [m, al, col] of [[3.4, .10, outer], [1.8, .3, outer], [1, 1, core]]) {
      c.beginPath();
      pts.forEach(([x, y, nx, ny, k], i) => { const o = w * m * k * .5; i ? c.lineTo(x + nx * o, y + ny * o) : c.moveTo(x + nx * o, y + ny * o); });
      for (let i = n; i >= 0; i--) { const [x, y, nx, ny, k] = pts[i], o = w * m * k * .5; c.lineTo(x - nx * o, y - ny * o); }
      c.closePath(); c.globalAlpha = Math.min(1, al * a); c.fillStyle = `rgb(${col})`; c.fill();
    }
    c.globalAlpha = 1;
  }
  // beams / sparks shared by the three finales
  function sparkBurst(c, S, list, tb, life, reach, rgbs, gravity = 0) {
    for (const p of list) {
      const k = tb / life; if (k <= 0 || k >= 1) continue;
      const d = reach * p.sp * eOut(k), d0 = reach * p.sp * eOut(Math.max(0, k - .04));
      const gy = gravity * k * k * S.u;
      const x1 = S.cx + Math.cos(p.a) * d, y1 = S.cy + Math.sin(p.a) * d + gy, x0 = S.cx + Math.cos(p.a) * d0, y0 = S.cy + Math.sin(p.a) * d0 + gy;
      seg(c, x0, y0, x1, y1, p.sz * (1 - k * .6), rgbs[p.c % rgbs.length], Math.pow(1 - k, 1.3));
    }
  }
  function floaters(c, S, list, t, tb, rgb, dur, a0) {
    if (tb < 0 || tb > dur) return;
    const f = (1 - tb / dur) * a0;
    for (const e of list) {
      const x = e.x * S.W + Math.sin(t * .9 + e.ph) * S.u * .02, y = ((e.y - tb * e.sp * 1.6 + 1) % 1) * S.H;
      glow(c, x, y, e.s * 5, rgb, f * (.5 + .5 * Math.sin(t * 4 + e.ph)), 0);
    }
  }

  // =================================================================
  // GOJO SATORU — Infinity, Lapse: Blue + Reversal: Red -> Hollow Purple
  // =================================================================
  function makeGojo() {
    const B = 5.9, rnd = rngFor(1137);
    const motes = mk(120, () => ({ a: rnd() * TAU, off: rnd() * 5, P: 2.2 + rnd() * 1.6, s: .7 + rnd() * 1.4, far: .45 + rnd() * .55 }));
    const swirl = mk(80, () => ({ a: rnd() * TAU, off: rnd() * 3, P: 1 + rnd() * .9, far: .55 + rnd() * .6 }));
    const spray = mk(64, () => ({ a: rnd() * TAU, off: rnd() * 2, P: .55 + rnd() * .6, far: .5 + rnd() * .9 }));
    const gather = mk(84, () => ({ a: rnd() * TAU, off: rnd() * 2, P: .55 + rnd() * .5, far: .35 + rnd() * .7, bend: (rnd() - .5) * 1.7 }));
    const sparks = mk(130, () => ({ a: rnd() * TAU, sp: .35 + rnd() * 1.5, sz: 1 + rnd() * 3, c: Math.floor(rnd() * 3) }));
    const embers = mk(60, () => ({ x: rnd(), y: rnd(), sp: .03 + rnd() * .07, ph: rnd() * TAU, s: 1 + rnd() * 2.2 }));
    ['147,210,255', '255,110,100', '196,132,252', '56,189,248', '255,255,255'].forEach(k => sprite(k, 1));

    const place = (S, t, side) => {
      const dx = Math.min(S.W * .3, S.u * .34), k = sstep(3.2, 4.75, t), d = dx * (1 - k);
      const ang = (side < 0 ? Math.PI : 0) + TAU * 2.6 * eIn(lin(3.2, 4.75, t));
      return [S.cx + Math.cos(ang) * d, S.cy + Math.sin(ang) * d * .85 + Math.sin(t * 2 + side) * S.u * .004 * (1 - k)];
    };
    const orb = (c, x, y, R, rgb, deep, a) => {
      c.globalCompositeOperation = 'lighter';
      glow(c, x, y, R * 5.4, rgb, .5 * a, 0); glow(c, x, y, R * 2.7, rgb, .9 * a, .7);
      c.globalCompositeOperation = 'source-over';
      const g = c.createRadialGradient(x - R * .28, y - R * .28, R * .05, x, y, R);
      g.addColorStop(0, '#fff'); g.addColorStop(.35, `rgb(${rgb})`); g.addColorStop(1, `rgb(${deep})`);
      c.globalAlpha = Math.min(1, a); c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); c.globalAlpha = 1;
    };

    return {
      kind: 'gojo', B, T: B + 3.2, boomShake: 30, tag: '🟣 Hollow Purple',
      rumble: t => t < 4.75 ? 0 : .6 + 5.4 * sstep(4.75, B - .05, t),
      thumps: [[4.75, 9]],
      draw(c, S) {
        const { t, tb, u, cx, cy, W, H } = S;
        c.globalCompositeOperation = 'source-over';
        vignette(c, S, .6 * sstep(0, 1.2, t) * (1 - sstep(B, B + 1.8, t)), '2,0,16');
        c.lineCap = 'round';

        // ---- Infinity: motes approach the barrier and never arrive
        const infA = sstep(.1, .9, t) * (1 - sstep(4.5, 5.2, t)), Rb = u * .44, rMax = Math.hypot(W, H) * .52;
        if (infA > .01) {
          c.globalCompositeOperation = 'lighter';
          ring(c, cx, cy, Rb, 1.5, '165,243,252', .22 * infA);
          ring(c, cx, cy, Rb * 1.015, 6, '99,102,241', .07 * infA);
          c.setLineDash([u * .018, u * .03]); c.lineDashOffset = -t * 30;
          ring(c, cx, cy, Rb * .985, 1.2, '224,242,254', .3 * infA); c.setLineDash([]);
          const rr = (p, ph) => Rb + (Rb + (rMax - Rb) * p.far - Rb) * Math.exp(-4.4 * ph);
          for (const p of motes) {
            const ph = ((t + p.off) % p.P) / p.P, r1 = rr(p, ph), r0 = rr(p, Math.max(0, ph - .06)), al = Math.pow(Math.sin(Math.PI * ph), .6) * .6 * infA;
            seg(c, cx + Math.cos(p.a) * r0, cy + Math.sin(p.a) * r0, cx + Math.cos(p.a) * r1, cy + Math.sin(p.a) * r1, p.s, '186,230,253', al);
          }
        }

        // ---- Lapse: Blue / Reversal: Red
        const blueIn = eBack(lin(.7, 1.5, t)), redIn = eBack(lin(1.7, 2.5, t)), fade = 1 - sstep(4.6, 4.95, t), Ro = u * .05;
        if (fade > .01) {
          if (blueIn > .01) {
            const [bx, by] = place(S, t, -1), R = Ro * blueIn * (1 + .18 * sstep(1, 3, t)), Rv = Ro * 5.6;
            c.globalCompositeOperation = 'lighter';
            const pos = (p, ph) => { const rho = Rv * p.far * Math.pow(1 - ph, 1.5) + R * .45, an = p.a + ph * 3.2 + ph * ph * 7.5; return [bx + Math.cos(an) * rho, by + Math.sin(an) * rho]; };
            for (const p of swirl) {
              const ph = ((t + p.off) % p.P) / p.P, [x1, y1] = pos(p, ph), [x0, y0] = pos(p, Math.max(0, ph - .07));
              seg(c, x0, y0, x1, y1, 1 + (1 - ph) * 1.7, '147,210,255', Math.sin(Math.PI * ph) * .9 * blueIn * fade);
            }
            for (let i = 0; i < 3; i++) { const ph = (t * .8 + i / 3) % 1; ring(c, bx, by, Rv * (1 - ph) + R, 1.6, '96,165,250', Math.sin(Math.PI * ph) * .55 * blueIn * fade); }
            orb(c, bx, by, R, '96,165,250', '30,64,175', blueIn * fade);
          }
          if (redIn > .01) {
            const [rx, ry] = place(S, t, 1), R = Ro * redIn * (1 + .18 * sstep(2, 4, t));
            c.globalCompositeOperation = 'lighter';
            for (const p of spray) {
              const ph = ((t + p.off) % p.P) / p.P, k1 = R * (1.1 + 5.5 * p.far * eOut(ph)), k0 = R * (1.1 + 5.5 * p.far * eOut(Math.max(0, ph - .09)));
              seg(c, rx + Math.cos(p.a) * k0, ry + Math.sin(p.a) * k0, rx + Math.cos(p.a) * k1, ry + Math.sin(p.a) * k1, 1.2 + (1 - ph) * 1.8, '255,150,130', Math.pow(1 - ph, 1.4) * .9 * redIn * fade);
            }
            for (let i = 0; i < 3; i++) { const ph = (t * .9 + i / 3) % 1; ring(c, rx, ry, R * (1.2 + 5.2 * eOut(ph)), 2.4 * (1 - ph) + .6, '248,113,113', Math.pow(1 - ph, 1.6) * .6 * redIn * fade); }
            // crackling arcs, re-rolled ~18x per second
            const rr2 = rngFor(Math.floor(t * 18) + 99);
            for (let k = 0; k < 3; k++) {
              let an = rr2() * TAU, x = rx, y = ry; const L = R * (2.4 + rr2() * 1.6), n = 6;
              c.globalAlpha = .85 * redIn * fade; c.strokeStyle = 'rgb(254,226,226)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, y);
              for (let j = 1; j <= n; j++) { x = rx + Math.cos(an) * L * j / n + (rr2() - .5) * R * .5; y = ry + Math.sin(an) * L * j / n + (rr2() - .5) * R * .5; c.lineTo(x, y); }
              c.stroke(); c.globalAlpha = 1;
            }
            orb(c, rx, ry, R, '248,113,113', '153,27,27', redIn * fade);
          }
        }

        // ---- Hollow Technique: Purple
        const pIn = sstep(4.65, 5.0, t);
        if (pIn > .01 && tb < 0) {
          const collapse = 1 - .7 * eIn(lin(B - .14, B, t));
          const R = u * (.034 + .078 * eOut(lin(4.7, 5.65, t))) * collapse * (1 + .04 * Math.sin(t * 24));
          c.globalCompositeOperation = 'lighter';
          // energy streaming into the sphere
          for (const p of gather) {
            if (p.far * .5 > sstep(4.7, 5.5, t) + .35) continue;
            const ph = ((t + p.off) % p.P) / p.P, L = u * (.1 + p.far * .6);
            const f = q => { const rho = R + L * Math.pow(1 - q, 1.7), an = p.a + p.bend * q; return [cx + Math.cos(an) * rho, cy + Math.sin(an) * rho]; };
            const [x1, y1] = f(ph), [x0, y0] = f(Math.max(0, ph - .12));
            seg(c, x0, y0, x1, y1, 1.2 + ph * 1.8, '221,214,254', Math.sin(Math.PI * ph) * .85 * pIn);
          }
          ring(c, cx, cy, R * (2.4 + .3 * Math.sin(t * 9)), 1.5, '233,213,255', .5 * pIn);
          glow(c, cx, cy, R * 9, '147,51,234', .45 * pIn, 0);
          glow(c, cx, cy, R * 4.2, '196,132,252', .85 * pIn, .8);
          c.globalCompositeOperation = 'source-over';
          const g = c.createRadialGradient(cx, cy, R * .05, cx, cy, R);
          g.addColorStop(0, '#fff'); g.addColorStop(.3, 'rgb(233,213,255)'); g.addColorStop(.72, 'rgb(168,85,247)'); g.addColorStop(1, 'rgb(76,29,149)');
          c.globalAlpha = pIn; c.fillStyle = g; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fill();
          c.strokeStyle = 'rgba(15,0,35,.55)'; c.lineWidth = Math.max(1, R * .1);
          for (let k = 0; k < 2; k++) { c.beginPath(); c.arc(cx, cy, R * (.55 + .2 * k), t * 3 + k * 2, t * 3 + k * 2 + 2.2); c.stroke(); }
          c.globalAlpha = 1;
        }

        // ---- FINAL EXPLOSION (tb >= 0) — same frame as the win card
        if (tb >= 0) {
          c.globalCompositeOperation = 'lighter';
          glow(c, cx, cy, u * (.2 + 1.9 * eOut(tb / .55)), '196,132,252', 1 - lin(.1, 1.1, tb), 1);
          glow(c, cx, cy, u * (.1 + .9 * eOut(tb / .4)), '255,255,255', 1 - lin(0, .55, tb), 1);
          [['255,255,255', 0], ['196,132,252', .1], ['103,232,249', .22]].forEach(([col, d]) => {
            const k = lin(d, d + 1.5, tb); ring(c, cx, cy, u * (.04 + 1.9 * eOut(k)), u * .03 * (1 - k) + 1.5, col, Math.pow(1 - k, 1.3));
          });
          // the purple beam tears across the screen
          const th = u * .36 * eOut(lin(0, .16, tb)) * (1 - sstep(.3, 1.5, tb));
          if (th > 1) {
            c.save(); c.translate(cx, cy); c.rotate(-.17);
            const g = c.createLinearGradient(0, -th, 0, th);
            g.addColorStop(0, 'rgba(126,34,206,0)'); g.addColorStop(.3, 'rgba(168,85,247,.6)'); g.addColorStop(.46, 'rgba(255,255,255,.95)'); g.addColorStop(.5, '#fff'); g.addColorStop(.54, 'rgba(255,255,255,.95)'); g.addColorStop(.7, 'rgba(168,85,247,.6)'); g.addColorStop(1, 'rgba(126,34,206,0)');
            c.fillStyle = g; c.fillRect(-W - H, -th, (W + H) * 2, th * 2);
            c.restore();
          }
          sparkBurst(c, S, sparks, tb, 2.0, u * 1.35, ['233,213,255', '103,232,249', '255,255,255']);
          wash(c, S, '88,28,135', .32 * (1 - lin(0, 2.4, tb)));
          floaters(c, S, embers, t, tb, '216,180,254', 3, .9);
          S.flash(.95 * Math.pow(1 - lin(0, .24, tb), 1.4), '245,235,255');
        } else {
          S.flash(.4 * Math.pow(1 - lin(4.7, 4.95, t), 2) * (t >= 4.7 ? 1 : 0), '233,213,255');
          S.flash(.22 * Math.pow(lin(B - .12, B, t), 2), '255,255,255');
        }

        // ---- captions
        if (t < .85) S.cap('Infinity', win(t, .05, .85) * .9, 'cap-cyan');
        else if (t < 2.0) S.cap('Lapse: Blue', win(t, .85, 2.0), 'cap-blue');
        else if (t < 3.2) S.cap('Reversal: Red', win(t, 2.0, 3.15), 'cap-red');
        else if (t > 4.5 && tb < 0) S.cap('Hollow Technique: Purple', win(t, 4.55, B - .05), 'cap-purple');
      }
    };
  }

  // =================================================================
  // MAHORAGA — the Dharma Wheel turns 8 times (adapt), then the
  // Sword of Extermination cuts, and the wheel shatters
  // =================================================================
  function makeMaho() {
    const B = 5.7, rnd = rngFor(8080);
    const TK = [1.25, 2.0, 2.65, 3.2, 3.65, 4.02, 4.34, 4.62];
    const dust = mk(90, () => ({ x: rnd(), y: rnd(), sp: .02 + rnd() * .05, ph: rnd() * TAU, s: 1 + rnd() * 2 }));
    const sparks = mk(150, () => ({ a: rnd() * TAU, sp: .3 + rnd() * 1.6, sz: 1 + rnd() * 3, c: Math.floor(rnd() * 3) }));
    const pieces = mk(16, i => ({ a: (i % 8) * Math.PI / 4 + (i >= 8 ? Math.PI / 8 : 0), arc: i >= 8, sp: .35 + rnd() * .9, spin: (rnd() - .5) * 9 }));
    const embers = mk(60, () => ({ x: rnd(), y: rnd(), sp: .03 + rnd() * .07, ph: rnd() * TAU, s: 1 + rnd() * 2.2 }));
    ['245,158,11', '253,224,71', '255,243,199', '251,146,60'].forEach(k => sprite(k, 1));
    const rotAt = t => { let s = 0; for (const tk of TK) s += eBack(lin(tk, tk + .24, t)); return s * Math.PI / 4 + TAU * 1.5 * eIn(lin(5.25, B, t)); };
    const slashes = S => ([
      { p0: [S.cx - S.W * .6, S.cy - S.H * .58], c: [S.cx + S.H * .1, S.cy - S.H * .08], p1: [S.cx + S.W * .6, S.cy + S.H * .6] },
      { p0: [S.cx + S.W * .6, S.cy - S.H * .55], c: [S.cx - S.H * .1, S.cy + S.H * .05], p1: [S.cx - S.W * .6, S.cy + S.H * .62] }
    ]);
    const hot = h => `rgb(${Math.round(lerp(245, 255, h))},${Math.round(lerp(158, 240, h))},${Math.round(lerp(11, 190, h))})`;
    const wheelPath = (c, R) => {
      c.beginPath(); c.arc(0, 0, R, 0, TAU); c.moveTo(R * .86, 0); c.arc(0, 0, R * .86, 0, TAU); c.moveTo(R * .24, 0); c.arc(0, 0, R * .24, 0, TAU);
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4, ca = Math.cos(a), sa = Math.sin(a);
        c.moveTo(ca * R * .24, sa * R * .24); c.lineTo(ca * R * .86, sa * R * .86);
        c.moveTo(ca * R, sa * R); c.lineTo(ca * R * 1.13, sa * R * 1.13);
        c.moveTo(ca * R * 1.13 + R * .07, sa * R * 1.13); c.arc(ca * R * 1.13, sa * R * 1.13, R * .07, 0, TAU);
      }
      for (let i = 0; i < 32; i++) { const a = i * TAU / 32 + TAU / 64; c.moveTo(Math.cos(a) * R * .93 + R * .012, Math.sin(a) * R * .93); c.arc(Math.cos(a) * R * .93, Math.sin(a) * R * .93, R * .012, 0, TAU); }
    };
    const wheel = (c, x, y, R, rot, a, heat) => {
      if (a <= .004 || R < 2) return;
      c.save(); c.translate(x, y); c.rotate(rot); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; c.lineJoin = 'round';
      wheelPath(c, R);
      for (const [w, al] of [[R * .11, .09], [R * .05, .22 + .1 * heat], [R * .022, .95]]) { c.lineWidth = w; c.globalAlpha = Math.min(1, al * a); c.strokeStyle = hot(heat); c.stroke(); }
      c.globalAlpha = 1; c.restore();
    };

    return {
      kind: 'maho', B, T: B + 3.2, boomShake: 32, tag: '☸️ Adaptation Complete',
      rumble: t => t < 5.3 ? 0 : 1 + 6 * sstep(5.3, B - .05, t),
      thumps: [...TK.slice(3).map((tk, i) => [tk + .03, 2 + i * .8]), [5.05, 9], [5.25, 11]],
      draw(c, S) {
        const { t, tb, u, cx, cy, W, H } = S;
        const n = TK.filter(k => t >= k).length, heat = n / 8;
        const Rw = u * .19, wy = cy - u * .02 - u * .025 * sstep(4.7, 5.0, t);
        const wIn = eBack(lin(.3, 1.1, t)), wA = lin(.3, .8, t);
        const collapse = 1 - .55 * eIn(lin(5.35, B, t));
        c.globalCompositeOperation = 'source-over';
        vignette(c, S, .55 * sstep(0, 1, t) * (1 - sstep(B, B + 1.6, t)), '18,8,0');
        c.globalCompositeOperation = 'lighter';
        // dust + heat bloom
        for (const d of dust) glow(c, d.x * W, ((d.y - t * d.sp + 2) % 1) * H, d.s * 5, '253,224,71', .35 * sstep(0, 1, t) * (.5 + .5 * Math.sin(t * 3 + d.ph)), 0);
        glow(c, cx, wy, u * (.45 + .6 * heat), '245,158,11', (.12 + .3 * heat) * (tb < 0 ? 1 : 0), 0);
        fan(c, cx, wy, Rw * 1.3, Math.hypot(W, H), 24, t * .15, .018 + .012 * heat, '253,224,71', (.03 + .09 * heat) * (tb < 0 ? 1 : 0));

        if (tb < 0) {
          // ghost echo each time the wheel turns
          const rot = rotAt(t);
          TK.forEach((tk, i) => {
            const dt = t - tk; if (dt < 0 || dt > .6) return;
            const k = dt / .6;
            wheel(c, cx, wy, Rw * collapse * (1 + .5 * eOut(k)), rot, .4 * Math.pow(1 - k, 1.5), heat);
            ring(c, cx, wy, Rw * collapse * (1.1 + 1.3 * eOut(dt / .9)), 2.5 * (1 - k) + .8, '253,224,71', Math.pow(1 - clamp(dt / .9), 2) * .7);
            for (let j = 0; j < 12; j++) {
              const an = j * TAU / 12 + i, d0 = Rw * (1.08 + (.35 + ((j * 7) % 5) * .12) * eOut(dt / .7));
              glow(c, cx + Math.cos(an) * d0, wy + Math.sin(an) * d0, 5, '255,243,199', Math.pow(1 - clamp(dt / .7), 1.5) * .9, 1);
            }
          });
          glow(c, cx, wy, Rw * 1.2 * collapse, '245,158,11', (.25 + .5 * heat) * wA, .4);
          wheel(c, cx, wy, Rw * wIn * collapse, rot, wA, heat);
          glow(c, cx, wy, Rw * .5 * collapse + u * .04 * eIn(lin(5.35, B, t)), '255,243,199', (.35 + .6 * heat) * wA, 1);
          // adaptation pips (8 = 8 charges)
          for (let i = 0; i < 8; i++) {
            const an = -Math.PI / 2 + i * Math.PI / 4, px = cx + Math.cos(an) * Rw * 1.5 * collapse, py = wy + Math.sin(an) * Rw * 1.5 * collapse;
            if (n > i) { const pulse = 1 + .9 * Math.pow(1 - clamp((t - TK[i]) / .5), 2); glow(c, px, py, Rw * .1 * pulse, '253,224,71', wA, 1); }
            else ring(c, px, py, Rw * .035, 1.2, '180,120,40', .5 * wA);
          }
          // Sword of Extermination: two crossing cuts that stay lit
          const sl = slashes(S);
          [[4.95, 0], [5.15, 1]].forEach(([s0, i]) => {
            const head = eOut(lin(s0, s0 + .2, t)), w = u * (.035 + .02 * Math.pow(1 - clamp((t - s0 - .2) / .25), 2)) * (1 - .6 * sstep(s0 + .25, s0 + .7, t)) + 1.5;
            drawSlash(c, sl[i], head, 0, w, 1, '251,146,60', '255,251,235');
            if (t > s0 && t < s0 + .3) S.flash(.28 * (1 - lin(s0, s0 + .3, t)), '255,244,200');
          });
          if (t > 5.3) S.flash(.2 * Math.pow(lin(B - .12, B, t), 2), '255,244,200');
        } else {
          // ---- FINAL EXPLOSION: wheel shatters, the cuts flare into an X of light
          const sl = slashes(S), flare = (1 + 7 * eOut(tb / .18)) * (1 - sstep(.1, 1.1, tb));
          drawSlash(c, sl[0], 1, 0, u * .03 * flare + 1, 1 - lin(.2, 1.3, tb), '251,146,60', '255,251,235');
          drawSlash(c, sl[1], 1, 0, u * .03 * flare + 1, 1 - lin(.2, 1.3, tb), '251,146,60', '255,251,235');
          glow(c, cx, wy, u * (.2 + 1.9 * eOut(tb / .55)), '253,224,71', 1 - lin(.1, 1.1, tb), 1);
          glow(c, cx, wy, u * (.1 + .9 * eOut(tb / .4)), '255,255,255', 1 - lin(0, .5, tb), 1);
          [['255,251,235', 0], ['253,224,71', .1], ['251,146,60', .22]].forEach(([col, d]) => {
            const k = lin(d, d + 1.5, tb); ring(c, cx, wy, u * (.04 + 1.9 * eOut(k)), u * .03 * (1 - k) + 1.5, col, Math.pow(1 - k, 1.3));
          });
          fan(c, cx, wy, u * .08, Math.hypot(W, H), 28, tb * .5, .03 * (1 - sstep(0, 1.6, tb)) + .004, '255,244,200', .2 * (1 - lin(0, 1.8, tb)));
          // wheel pieces fly apart
          const R0 = Rw * .45;
          for (const p of pieces) {
            const k = tb / 1.9; if (k >= 1) continue;
            const d = R0 * .7 + u * p.sp * 1.1 * eOut(k), x = cx + Math.cos(p.a) * d, y = wy + Math.sin(p.a) * d, an = p.a + p.spin * tb;
            c.lineCap = 'round';
            if (p.arc) { c.save(); c.translate(x, y); c.rotate(an); c.globalAlpha = (1 - k) * .9; c.strokeStyle = 'rgb(253,224,71)'; c.lineWidth = R0 * .08; c.beginPath(); c.arc(0, 0, R0 * .5, 0, 1.1); c.stroke(); c.restore(); }
            else { const L = R0 * .55; seg(c, x - Math.cos(an) * L, y - Math.sin(an) * L, x + Math.cos(an) * L, y + Math.sin(an) * L, R0 * .09, '255,243,199', 1 - k); }
          }
          // lingering halo
          wheel(c, cx, wy, u * .3, t * .6, .3 * (1 - lin(0, 2.6, tb)), 1);
          sparkBurst(c, S, sparks, tb, 2.1, u * 1.35, ['255,243,199', '253,224,71', '251,146,60'], .18);
          wash(c, S, '120,53,15', .28 * (1 - lin(0, 2.4, tb)));
          floaters(c, S, embers, t, tb, '253,224,71', 3.1, .9);
          S.flash(.95 * Math.pow(1 - lin(0, .24, tb), 1.4), '255,247,220');
        }

        // ---- captions
        if (t < 1.2) S.cap('Divine General Mahoraga', win(t, .15, 1.2), 'cap-gold');
        else if (t < 4.85) S.cap(`Adaptation ${n}/8`, sstep(1.2, 1.4, t) * (1 - sstep(4.55, 4.85, t)), 'cap-gold');
        else if (tb < 0) S.cap('Sword of Extermination', win(t, 4.85, B - .02, .15, .18), 'cap-gold');
      }
    };
  }

  // =================================================================
  // DIAVOLO / DOPPIO — phone call, Epitaph, Time Erase, donut punch
  // =================================================================
  function makeDiavolo() {
    const B = 5.75, rnd = rngFor(5555);
    const motes = mk(90, () => ({ x: rnd(), y: rnd(), sp: .02 + rnd() * .05, s: 1 + rnd() * 2, w: rnd() < .35 }));
    const cracks = mk(18, i => { const a = i * TAU / 18 + (rnd() - .5) * .3, L = .35 + rnd() * .55; let x = 0, y = 0, an = a; const pts = [[0, 0]]; for (let j = 1; j <= 9; j++) { an += (rnd() - .5) * .7; x += Math.cos(an) * L / 9; y += Math.sin(an) * L / 9; pts.push([x, y]); } return pts; });
    const lines = mk(90, () => ({ a: rnd() * TAU, r0: .1 + rnd() * .3, len: .25 + rnd() * .6, w: .6 + rnd() * 2 }));
    const shards = mk(46, () => ({ a: rnd() * TAU, r: .02 + rnd() * .22, sp: .4 + rnd() * 1.7, sz: .02 + rnd() * .05, spin: (rnd() - .5) * 12, ph: rnd() * TAU, w: rnd() < .5 }));
    const sparks = mk(120, () => ({ a: rnd() * TAU, sp: .3 + rnd() * 1.5, sz: 1 + rnd() * 3, c: Math.floor(rnd() * 3) }));
    const embers = mk(60, () => ({ x: rnd(), y: rnd(), sp: .03 + rnd() * .07, ph: rnd() * TAU, s: 1 + rnd() * 2.2 }));
    const goPos = mk(18, i => ({ side: i % 2, row: Math.floor(i / 2), rot: (rnd() - .5) * .3 }));
    const ghosts = [[1, 6, 3, 4], [6, 6, 5, 3], [3, 7, 2, 5], [4, 6, 4, 3]];   // epitaph visions: fx, fy, tx, ty
    ['244,63,94', '254,226,226', '220,38,38', '255,255,255'].forEach(k => sprite(k, 1));
    const skipWin = [[3.1, 3.19], [3.5, 3.57], [3.95, 4.02], [4.7, 4.78], [B, B + .1]];

    return {
      kind: 'diavolo', B, T: B + 3.2, boomShake: 34, tag: '⏱️ Time Erased',
      rumble: t => t < 4.7 ? 0 : 1.5 + 6.5 * sstep(4.7, B - .05, t),
      thumps: [[3.1, 10], [3.5, 6], [3.95, 6], [4.7, 12]],
      draw(c, S) {
        const { t, tb, u, cx, cy, W, H } = S;
        const stopped = t >= 3.1 && tb < 0;
        S.stop = stopped; S.skipFlash = skipWin.some(([a, b]) => t >= a && t < b);
        c.globalCompositeOperation = 'source-over';
        vignette(c, S, .62 * sstep(0, 1, t) * (1 - sstep(B + .2, B + 2, t)), '28,0,8');
        wash(c, S, '120,0,26', .2 * sstep(3.1, 3.4, t) * (tb < 0 ? 1 : 0));

        // halftone screen-tone
        const sp = Math.max(20, u * .034), dotA = .15 * sstep(0, 1, t) * (1 - sstep(B, B + 1, t));
        if (dotA > .004) {
          c.globalAlpha = dotA; c.fillStyle = 'rgb(190,18,60)'; c.beginPath();
          for (let y = -sp; y < H + sp; y += sp) for (let x = -sp; x < W + sp; x += sp) {
            const row = Math.round(y / sp), ox = (row % 2) * sp * .5, d = Math.hypot(x + ox - cx, y - cy) / (Math.hypot(W, H) * .5), r = sp * .38 * (.15 + .85 * d) * (1 + .1 * Math.sin(t * 3 + row));
            c.moveTo(x + ox + r, y); c.arc(x + ox, y, r, 0, TAU);
          }
          c.fill(); c.globalAlpha = 1;
        }
        c.globalCompositeOperation = 'lighter';
        // time-frozen motes: they drift, then hang in the air once time is erased
        const tm = Math.min(t, 3.1);
        for (const m of motes) glow(c, m.x * W, ((m.y - tm * m.sp + 3) % 1) * H, m.s * 5, m.w ? '254,226,226' : '244,63,94', .5 * sstep(0, 1, t) * (tb < 0 ? 1 : 0) * (stopped ? .6 + .4 * Math.sin(t * 20 + m.x * 30) : 1), 0);

        // ---- 1. the phone: "Tururururu..."
        if (t < 1.9) {
          const a = sstep(0, .25, t) * (1 - sstep(1.45, 1.8, t)), rg = [.3, .85, 1.4];
          const ringing = rg.some(r => t > r && t < r + .4), vib = ringing ? (Math.sin(t * 90) > 0 ? 1 : -1) * u * .006 : 0;
          c.globalCompositeOperation = 'source-over'; c.globalAlpha = a;
          c.font = `${Math.round(u * .17)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillText('📞', cx + vib, cy + (ringing ? -vib * .6 : 0)); c.globalAlpha = 1;
          c.globalCompositeOperation = 'lighter';
          rg.forEach(r => { const p = lin(r, r + .55, t); if (p <= 0 || p >= 1) return; for (let i = 0; i < 3; i++) { const rr = u * (.14 + .06 * i + .22 * eOut(p)); c.globalAlpha = (1 - p) * .6 * a; c.strokeStyle = 'rgb(254,205,211)'; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, rr, -.9, .9); c.stroke(); c.beginPath(); c.arc(cx, cy, rr, Math.PI - .9, Math.PI + .9); c.stroke(); } });
          c.globalAlpha = 1;
        }
        // identity flip glitch
        const fl = sstep(1.55, 1.62, t) * (1 - sstep(1.85, 1.95, t));
        if (fl > .01) {
          const gr = rngFor(Math.floor(t * 30) + 7);
          for (let i = 0; i < 16; i++) { const y = gr() * H, h = 2 + gr() * u * .05, x = (gr() - .5) * W * .5; c.globalAlpha = fl * (.2 + gr() * .4); c.fillStyle = gr() < .5 ? 'rgb(244,63,94)' : 'rgb(255,255,255)'; c.fillRect(x, y, W * (.3 + gr() * .7), h); }
          c.globalAlpha = 1; S.flash(.35 * fl, '254,205,211');
        }

        // ---- 2. EPITAPH: a flickering vision of the next move
        const eA = sstep(1.95, 2.2, t) * (1 - sstep(2.95, 3.1, t));
        if (eA > .01) {
          const flick = Math.floor(t * 24) % 6 === 0 ? .4 : 1, Sz = u * .5, cell = Sz / 8;
          c.save(); c.translate(cx, cy); c.rotate(-.06 + .06 * eOut(lin(1.95, 2.4, t))); c.transform(1, 0, -.16, 1, 0, 0); c.scale(.75 + .25 * eOut(lin(1.95, 2.35, t)), .75 + .25 * eOut(lin(1.95, 2.35, t)));
          c.globalCompositeOperation = 'source-over'; c.globalAlpha = eA * .78 * flick; c.fillStyle = 'rgb(30,0,10)'; c.fillRect(-Sz / 2 - 8, -Sz / 2 - 8, Sz + 16, Sz + 16);
          for (let r = 0; r < 8; r++) for (let q = 0; q < 8; q++) { c.globalAlpha = eA * flick * ((r + q) % 2 ? .5 : .16); c.fillStyle = 'rgb(244,63,94)'; c.fillRect(-Sz / 2 + q * cell, -Sz / 2 + r * cell, cell, cell); }
          c.globalAlpha = eA * flick; c.strokeStyle = 'rgb(254,205,211)'; c.lineWidth = 2.5; c.strokeRect(-Sz / 2 - 8, -Sz / 2 - 8, Sz + 16, Sz + 16);
          const gi = clamp(Math.floor(lin(2.15, 2.75, t) * 4), 0, 3), g = ghosts[gi], locked = t > 2.7, X = (v) => -Sz / 2 + (v + .5) * cell;
          c.globalCompositeOperation = 'lighter';
          c.fillStyle = 'rgb(255,255,255)'; c.globalAlpha = eA * .5 * flick; c.fillRect(X(g[0]) - cell / 2, X(g[1]) - cell / 2, cell, cell);
          c.fillStyle = 'rgb(255,60,90)'; c.globalAlpha = eA * (locked ? .95 : .6) * flick; c.fillRect(X(g[2]) - cell / 2, X(g[3]) - cell / 2, cell, cell);
          c.lineCap = 'round'; c.strokeStyle = locked ? 'rgb(255,255,255)' : 'rgb(254,205,211)'; c.lineWidth = locked ? 7 : 4; c.globalAlpha = eA * flick;
          c.beginPath(); c.moveTo(X(g[0]), X(g[1])); c.lineTo(X(g[2]), X(g[3])); c.stroke();
          c.restore(); c.globalAlpha = 1;
          const sr = rngFor(Math.floor(t * 20) + 3);
          for (let i = 0; i < 22; i++) { const y = sr() * H; seg(c, 0, y, W, y, 1 + sr() * 1.5, '255,255,255', .07 * eA); }
        }

        // ---- 3. TIME ERASE: the world stops; King Crimson moves alone
        if (t >= 3.1 && tb < 0) {
          const cA = sstep(3.1, 3.35, t) * (1 - sstep(4.55, 4.75, t)), Rc = u * .19;
          if (cA > .01) {
            c.globalCompositeOperation = 'lighter';
            ring(c, cx, cy, Rc, 4, '254,226,226', .9 * cA); ring(c, cx, cy, Rc * 1.12, 1.5, '244,63,94', .7 * cA);
            for (let i = 0; i < 60; i++) { const a = i * TAU / 60 - Math.PI / 2, L = i % 5 ? .06 : .13; seg(c, cx + Math.cos(a) * Rc * (1 - L), cy + Math.sin(a) * Rc * (1 - L), cx + Math.cos(a) * Rc, cy + Math.sin(a) * Rc, i % 5 ? 1.2 : 3, '255,255,255', .8 * cA); }
            const m = eInOut(lin(3.15, 4.2, t)) * 10 + (t > 4.2 ? .08 * Math.exp(-(t - 4.2) * 14) * Math.sin((t - 4.2) * 60) : 0);
            for (let k = 5; k >= 0; k--) { const am = -Math.PI / 2 + TAU * (m - k * .04); seg(c, cx, cy, cx + Math.cos(am) * Rc * .88, cy + Math.sin(am) * Rc * .88, 4 - k * .5, '244,63,94', (k ? .09 : 1) * cA); }
            const ah = -Math.PI / 2 + TAU * m / 12; seg(c, cx, cy, cx + Math.cos(ah) * Rc * .55, cy + Math.sin(ah) * Rc * .55, 7, '254,226,226', cA);
            glow(c, cx, cy, Rc * .2, '255,255,255', cA, 1);
          }
          const rp = lin(3.1, 4.0, t); ring(c, cx, cy, u * (.05 + 1.2 * eOut(rp)), 4 * (1 - rp) + 1, '244,63,94', Math.pow(1 - rp, 1.5)); ring(c, cx, cy, u * (.03 + 1.0 * eOut(rp)), 2, '255,255,255', Math.pow(1 - rp, 1.8) * .8);
          // menacing glyphs drifting up the edges
          c.globalCompositeOperation = 'source-over'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${Math.round(u * .075)}px "Hiragino Sans","Yu Gothic","Noto Sans JP","Meiryo",sans-serif`;
          const gA = sstep(3.1, 3.6, t) * (1 - sstep(5.3, B, t)) * .62;
          goPos.forEach(g => {
            const yy = ((H * 1.12 - (t - 3.1) * H * .15 - g.row * H * .125) % (H * 1.12) + H * 1.12) % (H * 1.12) - H * .06, xx = g.side ? W * (.93 - (g.row % 2) * .05) : W * (.07 + (g.row % 2) * .05);
            c.save(); c.translate(xx, yy); c.rotate(g.rot + Math.sin(t * 2 + g.row) * .05); c.globalAlpha = gA; c.lineWidth = 3; c.strokeStyle = 'rgb(127,29,29)'; c.strokeText('ゴ', 0, 0); c.fillStyle = 'rgb(254,226,226)'; c.fillText('ゴ', 0, 0); c.restore();
          });
          c.globalAlpha = 1;
          // cinematic bars
          const bar = H * .09 * sstep(3.1, 3.4, t); c.fillStyle = '#000'; c.fillRect(-60, -60, W + 120, bar + 60); c.fillRect(-60, H - bar, W + 120, bar + 60);
        }

        // ---- 4. the punch: cracks, closing donut, speed lines
        if (t >= 4.7 && tb < 0) {
          c.globalCompositeOperation = 'lighter';
          const cp = eOut(lin(4.7, 5.45, t));
          for (const pts of cracks) {
            const m = cp * (pts.length - 1), full = Math.floor(m);
            c.beginPath(); c.moveTo(cx, cy);
            for (let j = 1; j <= full; j++) c.lineTo(cx + pts[j][0] * u, cy + pts[j][1] * u);
            if (full < pts.length - 1) { const f = m - full; c.lineTo(cx + lerp(pts[full][0], pts[full + 1][0], f) * u, cy + lerp(pts[full][1], pts[full + 1][1], f) * u); }
            c.globalAlpha = .35; c.strokeStyle = 'rgb(244,63,94)'; c.lineWidth = 7; c.stroke(); c.globalAlpha = .95; c.strokeStyle = 'rgb(255,255,255)'; c.lineWidth = 1.6; c.stroke();
          }
          c.globalAlpha = 1;
          const dR = u * (.7 - .56 * eIn(lin(4.7, 5.55, t))) * (1 + (t > 5.5 ? .04 * Math.sin((t - 5.5) * 34) : 0)), hole = u * .13 * sstep(5.1, 5.55, t);
          ring(c, cx, cy, dR, u * .05, '244,63,94', .85); ring(c, cx, cy, dR, u * .014, '255,255,255', 1);
          glow(c, cx, cy, dR * 1.5, '244,63,94', .25, 0);
          if (hole > 1) { c.globalCompositeOperation = 'source-over'; const g = c.createRadialGradient(cx, cy, 0, cx, cy, hole * 1.5); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.66, 'rgba(0,0,0,.95)'); g.addColorStop(1, 'rgba(244,63,94,.0)'); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, hole * 1.5, 0, TAU); c.fill(); c.globalCompositeOperation = 'lighter'; ring(c, cx, cy, hole, 2, '254,205,211', .8); }
          const lA = sstep(5.3, 5.6, t);
          if (lA > .01) for (const l of lines) { const r0 = u * (.2 + l.r0), r1 = r0 + u * l.len * .6 * lA; seg(c, cx + Math.cos(l.a) * r0, cy + Math.sin(l.a) * r0, cx + Math.cos(l.a) * r1, cy + Math.sin(l.a) * r1, l.w, '255,255,255', .3 * lA * (.5 + .5 * Math.sin(t * 40 + l.a * 9))); }
          S.flash(.25 * Math.pow(lin(B - .1, B, t), 2), '254,226,226');
        }

        // ---- FINAL EXPLOSION: time resumes — shards, speed lines, crimson shockwave
        if (tb >= 0) {
          c.globalCompositeOperation = 'lighter';
          glow(c, cx, cy, u * (.2 + 1.9 * eOut(tb / .55)), '244,63,94', 1 - lin(.1, 1.1, tb), 1);
          glow(c, cx, cy, u * (.1 + .9 * eOut(tb / .4)), '255,255,255', 1 - lin(0, .5, tb), 1);
          [['255,255,255', 0], ['244,63,94', .1], ['190,18,60', .22]].forEach(([col, d]) => { const k = lin(d, d + 1.5, tb); ring(c, cx, cy, u * (.04 + 1.9 * eOut(k)), u * .035 * (1 - k) + 1.5, col, Math.pow(1 - k, 1.3)); });
          const sA = 1 - lin(0, .75, tb);
          if (sA > 0) for (const l of lines) { const r0 = u * (.1 + l.r0 * .4) + tb * u * 3.2, r1 = r0 + u * l.len * 1.1; seg(c, cx + Math.cos(l.a) * r0, cy + Math.sin(l.a) * r0, cx + Math.cos(l.a) * r1, cy + Math.sin(l.a) * r1, l.w * 1.4, '255,255,255', .75 * sA); }
          c.globalCompositeOperation = 'source-over';
          for (const s of shards) {
            const k = tb / 1.9; if (k >= 1) continue;
            const d = u * (s.r + s.sp * .9 * eOut(k)), x = cx + Math.cos(s.a) * d, y = cy + Math.sin(s.a) * d, an = s.ph + s.spin * tb, L = u * s.sz;
            c.save(); c.translate(x, y); c.rotate(an); c.globalAlpha = (1 - k) * .9; c.fillStyle = s.w ? 'rgb(254,226,226)' : 'rgb(190,18,60)'; c.strokeStyle = 'rgb(255,255,255)'; c.lineWidth = 1.2;
            c.beginPath(); c.moveTo(-L, -L * .5); c.lineTo(L * 1.2, 0); c.lineTo(-L * .3, L * .9); c.closePath(); c.fill(); c.stroke(); c.restore();
          }
          c.globalAlpha = 1; c.globalCompositeOperation = 'lighter';
          sparkBurst(c, S, sparks, tb, 2.0, u * 1.3, ['254,226,226', '244,63,94', '255,255,255'], .12);
          wash(c, S, '127,29,29', .3 * (1 - lin(0, 2.2, tb)));
          floaters(c, S, embers, t, tb, '251,113,133', 3, .9);
          c.globalCompositeOperation = 'source-over';
          const bar = H * .09 * (1 - sstep(0, .25, tb)); if (bar > 1) { c.fillStyle = '#000'; c.fillRect(-60, -60, W + 120, bar + 60); c.fillRect(-60, H - bar, W + 120, bar + 60); }
          S.flash(.95 * Math.pow(1 - lin(0, .24, tb), 1.4), '255,235,238');
        }

        // ---- captions
        if (t < 1.5) S.cap('Tururururu…', win(t, .1, 1.5), 'cap-phone');
        else if (t < 2.2) S.cap('Diavolo', win(t, 1.65, 2.2, .1, .15), 'cap-crimson');
        else if (t < 3.1) S.cap('Epitaph', win(t, 2.25, 3.05), 'cap-crimson');
        else if (t < 4.7) S.cap('King Crimson', win(t, 3.2, 4.65, .12, .2), 'cap-crimson');
        else if (tb < 0) S.cap('Time Erase', win(t, 4.75, B - .02, .12, .15), 'cap-crimson');
      }
    };
  }

  // =================================================================
  // GIORNO GIOVANNA — Golden Experience gives life, the Arrow pierces,
  // Requiem awakens, MUDA MUDA MUDA, then everything Returns to Zero
  // =================================================================
  function makeGiorno() {
    const B = 5.8, rnd = rngFor(5050);
    const vines = mk(10, i => { let a = i * TAU / 10 + (rnd() - .5) * .3, x = 0, y = 0; const pts = [[0, 0]]; for (let j = 0; j < 14; j++) { a += (rnd() - .5) * .5 + .08 * (i % 2 ? 1 : -1); x += Math.cos(a) * .055; y += Math.sin(a) * .055; pts.push([x, y]); } return { pts, flowers: [4 + Math.floor(rnd() * 4), 9 + Math.floor(rnd() * 4)], hue: i % 2 }; });
    const bugs = mk(26, () => ({ r: .12 + rnd() * .35, sp: (rnd() < .5 ? -1 : 1) * (.6 + rnd() * .9), ph: rnd() * TAU, s: .016 + rnd() * .012 }));
    const fists = mk(70, i => ({ t: 3.3 + 1.55 * Math.pow(i / 70, .8), x: (rnd() - .5) * .75, y: (rnd() - .5) * .6, s: .05 + rnd() * .05, ang: (rnd() - .5) * .8 + (rnd() < .5 ? 0 : Math.PI) }));
    const sparks = mk(140, () => ({ a: rnd() * TAU, sp: .35 + rnd() * 1.5, sz: 1 + rnd() * 3, c: Math.floor(rnd() * 3) }));
    const petals = mk(70, () => ({ a: rnd() * TAU, sp: .3 + rnd() * 1.2, spin: (rnd() - .5) * 8, s: .012 + rnd() * .014, c: rnd() < .5, g: .5 + rnd() }));
    const burstBugs = mk(30, () => ({ a: rnd() * TAU, sp: .4 + rnd() * 1.1, spin: (rnd() - .5) * 5, s: .018 + rnd() * .014 }));
    const embers = mk(60, () => ({ x: rnd(), y: rnd(), sp: .03 + rnd() * .07, ph: rnd() * TAU, s: 1 + rnd() * 2.2 }));
    ['250,204,21', '254,240,138', '255,255,255', '134,239,172', '251,207,232'].forEach(k => sprite(k, 1));
    return {
      kind: 'giorno', B, T: B + 3.3, boomShake: 32, tag: '🐞 Return to Zero',
      rumble: t => t < 3.3 ? 0 : t < 4.9 ? 2.5 + 2 * sstep(3.3, 4.9, t) : 1 + 5 * sstep(5.3, B - .05, t),
      thumps: [[1.75, 10], [2.0, 6], [4.9, 6]],
      draw(c, S) {
        const { t, tb, u, cx, cy, W, H } = S;
        c.globalCompositeOperation = 'source-over';
        vignette(c, S, .6 * sstep(0, 1, t) * (1 - sstep(B, B + 1.8, t)), '20,12,0');
        c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
        if (tb < 0) {
          // 1. Golden Experience: life spreads from the centre
          const lifeA = sstep(0, .3, t) * (1 - sstep(2.9, 3.3, t));
          glow(c, cx, cy, u * (.25 + .25 * sstep(0, 1, t)), '250,204,21', .55 * lifeA, .4);
          if (lifeA > .01) vines.forEach(v => {
            const n = Math.max(1, Math.floor(eOut(lin(.1, 1.3, t)) * (v.pts.length - 1)));
            c.beginPath(); c.moveTo(cx, cy); for (let j = 1; j <= n; j++) c.lineTo(cx + v.pts[j][0] * u, cy + v.pts[j][1] * u);
            c.globalAlpha = .45 * lifeA; c.strokeStyle = 'rgb(34,197,94)'; c.lineWidth = 6; c.stroke(); c.globalAlpha = .9 * lifeA; c.strokeStyle = 'rgb(187,247,208)'; c.lineWidth = 1.8; c.stroke(); c.globalAlpha = 1;
            v.flowers.forEach(fi => { if (fi > n) return; const [fx, fy] = v.pts[fi]; glow(c, cx + fx * u, cy + fy * u, u * .035 * eBack(lin(.1 + fi * .08, .35 + fi * .08, t)), v.hue ? '251,207,232' : '254,240,138', lifeA, 1); });
          });
          // ladybugs circle; during Return to Zero they spin backwards
          const bugA = sstep(.2, .6, t) * (1 - sstep(4.85, 5.1, t));
          if (bugA > .01) bugs.forEach(b => { const rr = u * b.r * (1 - .55 * sstep(4.9, B, t)), clock = t < 4.9 ? t : 4.9 - (t - 4.9) * 4, an = b.ph + b.sp * clock; drawLadybug(c, cx + Math.cos(an) * rr, cy + Math.sin(an) * rr * .8, u * b.s, an + Math.PI / 2 * Math.sign(b.sp), bugA); });
          // 2. The Arrow
          if (t > 1.1 && t < 2.1) { const k = eIn(lin(1.2, 1.75, t)), sx = -u * .3, sy = cy - u * .12; drawStandArrow(c, lerp(sx, cx, k), lerp(sy, cy, k), u * .3, Math.atan2(cy - sy, cx - sx), sstep(1.1, 1.25, t) * (1 - sstep(1.9, 2.1, t))); }
          if (t > 1.75) { const k = lin(1.75, 2.6, t); ring(c, cx, cy, u * (.05 + 1.1 * eOut(k)), 5 * (1 - k) + 1, '254,240,138', 1 - k); S.flash(.55 * (1 - lin(1.75, 1.95, t)), '255,247,200'); }
          // 3. Gold Experience Requiem: halo crown and radiant rays
          const rq = sstep(1.95, 2.4, t) * (1 - sstep(4.85, 5.2, t));
          if (rq > .01) {
            fan(c, cx, cy, u * .1, Math.hypot(W, H), 30, t * .25, .02, '250,204,21', .12 * rq);
            const hr = u * .19 * eBack(lin(1.95, 2.45, t));
            c.save(); c.translate(cx, cy - u * .02); c.rotate(t * .6); c.setLineDash([u * .02, u * .012]); ring(c, 0, 0, hr, 3, '254,240,138', rq); c.setLineDash([]); ring(c, 0, 0, hr * 1.12, 1.2, '250,204,21', .7 * rq); c.restore();
            glow(c, cx, cy, u * .22, '250,204,21', .6 * rq, .8);
            drawStandArrow(c, cx, cy - u * .02 - hr * 1.05, u * .14, -Math.PI / 2, rq);
          }
          // 4. MUDA MUDA MUDA
          if (t > 3.25 && t < 5.0) {
            fists.forEach(f => { const dt = t - f.t; if (dt < 0 || dt > .2) return; const k = dt / .2, x = cx + f.x * u + Math.cos(f.ang) * u * .05 * k, y = cy + f.y * u + Math.sin(f.ang) * u * .05 * k; drawGoldFist(c, x, y, u * f.s, f.ang, 1 - k * k); glow(c, x + Math.cos(f.ang) * u * f.s * 1.2, y + Math.sin(f.ang) * u * f.s * 1.2, u * f.s * 1.2, '255,255,255', (1 - k) * .7, 1); });
            wash(c, S, '250,204,21', .06 * win(t, 3.3, 4.9));
          }
          // 5. Return to Zero: everything rewinds into one point
          if (t > 4.85) {
            const k = lin(4.9, B, t), zA = sstep(4.85, 5.05, t);
            for (let i = 0; i < 5; i++) { const p = 1 - ((t * 1.4 + i / 5) % 1); c.save(); c.translate(cx, cy); c.rotate(-t * 5 - i); c.setLineDash([u * .03, u * .02]); ring(c, 0, 0, u * (.05 + .9 * p) * (1 - .6 * k), 2, i % 2 ? '255,255,255' : '250,204,21', p * zA); c.setLineDash([]); c.restore(); }
            for (let i = 0; i < 60; i++) { const an = i * TAU / 60 - t * 4, R1 = u * .36 * (1 - .7 * eIn(k)); seg(c, cx + Math.cos(an) * R1 * .92, cy + Math.sin(an) * R1 * .92, cx + Math.cos(an) * R1, cy + Math.sin(an) * R1, i % 5 ? 1 : 2.5, '254,240,138', .7 * zA); }
            glow(c, cx, cy, u * (.05 + .1 * eIn(k)), '255,255,255', zA, 1);
            S.flash(.22 * Math.pow(lin(B - .12, B, t), 2), '255,247,200');
          }
        } else {
          // FINAL EXPLOSION — golden life bursts outward
          glow(c, cx, cy, u * (.2 + 1.9 * eOut(tb / .55)), '250,204,21', 1 - lin(.1, 1.1, tb), 1);
          glow(c, cx, cy, u * (.1 + .9 * eOut(tb / .4)), '255,255,255', 1 - lin(0, .5, tb), 1);
          [['255,255,255', 0], ['250,204,21', .1], ['134,239,172', .22]].forEach(([col, d]) => { const k = lin(d, d + 1.5, tb); ring(c, cx, cy, u * (.04 + 1.9 * eOut(k)), u * .03 * (1 - k) + 1.5, col, Math.pow(1 - k, 1.3)); });
          fan(c, cx, cy, u * .08, Math.hypot(W, H), 28, tb * .4, .028 * (1 - sstep(0, 1.6, tb)) + .004, '254,240,138', .22 * (1 - lin(0, 1.8, tb)));
          sparkBurst(c, S, sparks, tb, 2.0, u * 1.35, ['254,240,138', '250,204,21', '255,255,255'], .12);
          c.globalCompositeOperation = 'source-over';
          petals.forEach(p => { const k = tb / 2.6; if (k >= 1) return; const d = u * p.sp * eOut(k); c.save(); c.translate(cx + Math.cos(p.a) * d, cy + Math.sin(p.a) * d + u * .15 * p.g * tb * tb); c.rotate(p.spin * tb); c.globalAlpha = 1 - k; c.fillStyle = p.c ? 'rgb(251,207,232)' : 'rgb(254,240,138)'; c.beginPath(); c.ellipse(0, 0, u * p.s, u * p.s * .5, 0, 0, TAU); c.fill(); c.restore(); });
          burstBugs.forEach(b => { const k = tb / 2.4; if (k >= 1) return; const d = u * b.sp * eOut(k), an = b.a + b.spin * k * .3; drawLadybug(c, cx + Math.cos(an) * d, cy + Math.sin(an) * d, u * b.s, an, 1 - k); });
          c.globalAlpha = 1; c.globalCompositeOperation = 'lighter';
          wash(c, S, '161,98,7', .26 * (1 - lin(0, 2.4, tb)));
          floaters(c, S, embers, t, tb, '254,240,138', 3, .9);
          S.flash(.95 * Math.pow(1 - lin(0, .24, tb), 1.4), '255,250,225');
        }
        if (t < 1.15) S.cap('Golden Experience', win(t, .1, 1.15), 'cap-gold');
        else if (t < 2.0) S.cap('The Arrow', win(t, 1.2, 2.0, .12, .15), 'cap-gold');
        else if (t < 3.3) S.cap('Gold Experience Requiem', win(t, 2.05, 3.3), 'cap-gold');
        else if (t < 4.9) S.cap('Muda Muda Muda', win(t, 3.35, 4.88, .12, .15), 'cap-gold');
        else if (tb < 0) S.cap('Return to Zero', win(t, 4.95, B - .02, .15, .15), 'cap-gold');
      }
    };
  }

  // plain checkmate / resignation: the losing King cracks under check and shatters
  function makeGeneric(o = {}) {
    const B = 3.9, rnd = rngFor(o.winner === 'b' ? 49 : 42);
    const loser = o.winner === 'w' ? 'b' : o.winner === 'b' ? 'w' : 'b';
    const pal = o.winner === 'b' ? ['196,181,253', '167,139,250', '244,114,182', '255,255,255'] : ['255,255,255', '165,243,252', '196,181,253', '250,204,21'];
    const conv = mk(90, () => ({ a: rnd() * TAU, far: .35 + rnd() * .8, off: rnd() * .3, c: Math.floor(rnd() * 3) }));
    const sparks = mk(130, () => ({ a: rnd() * TAU, sp: .3 + rnd() * 1.5, sz: 1 + rnd() * 3, c: Math.floor(rnd() * 4) }));
    const confetti = mk(130, () => ({ a: -Math.PI / 2 + (rnd() - .5) * 3, sp: .45 + rnd() * 1.05, w: 4 + rnd() * 5, h: 7 + rnd() * 8, spin: (rnd() - .5) * 12, flip: 5 + rnd() * 11, ph: rnd() * TAU, c: Math.floor(rnd() * 4), g: .7 + rnd() * .7 }));
    const embers = mk(50, () => ({ x: rnd(), y: rnd(), sp: .03 + rnd() * .07, ph: rnd() * TAU, s: 1 + rnd() * 2.2 }));
    pal.forEach(k => sprite(k, 1)); sprite('239,68,68', 1);
    // the losing King, pre-rendered once
    const off = document.createElement('canvas'); off.width = off.height = 512;
    { const x = off.getContext('2d'), PD = [...PATHS.K.matchAll(/<path d="([^"]+)"( fill="none")?/g)];
      x.scale(512 / 45, 512 / 45); x.lineWidth = 1.6; x.lineCap = 'round'; x.lineJoin = 'round';
      x.fillStyle = loser === 'b' ? '#1e1b2e' : '#ffffff'; x.strokeStyle = loser === 'b' ? '#f8fafc' : '#1e1b2e';
      x.shadowColor = loser === 'b' ? 'rgba(167,139,250,.95)' : 'rgba(255,255,255,.7)'; x.shadowBlur = 18;
      PD.forEach(m => { const p = new Path2D(m[1]); if (!m[2]) x.fill(p); x.stroke(p); });
      x.shadowBlur = 0; PD.forEach(m => x.stroke(new Path2D(m[1]))); }
    // shard cells: polar grid with shared jittered vertices, so they tile the King exactly
    const KC = [.5, .56], RINGS = [0, .13, .27, .45, .74], SEC = 10;
    const V = RINGS.map((r, i) => mk(SEC, j => { if (!i) return KC; const a = (j + (rnd() - .5) * .5) * TAU / SEC + i * .37, rr = r * (1 + (rnd() - .5) * .25); return [KC[0] + Math.cos(a) * rr, KC[1] + Math.sin(a) * rr]; }));
    const shards = [], edges = [];
    for (let i = 0; i < RINGS.length - 1; i++) for (let j = 0; j < SEC; j++) {
      const j2 = (j + 1) % SEC, pts = i ? [V[i][j], V[i][j2], V[i + 1][j2], V[i + 1][j]] : [KC, V[1][j2], V[1][j]];
      const mx = pts.reduce((a, p) => a + p[0], 0) / pts.length, my = pts.reduce((a, p) => a + p[1], 0) / pts.length, dx = mx - KC[0], dy = my - KC[1], l = Math.hypot(dx, dy) || 1;
      shards.push({ pts, mx, my, ux: dx / l, uy: dy / l, sp: .3 + i * .22 + rnd() * .35, spin: (rnd() - .5) * (5 + i * 3) });
      if (i < 3) { edges.push([V[i][j], V[i + 1][j], i]); if (i) edges.push([V[i][j], V[i][j2], i]); }
    }
    const PULSE = [.42, 1.1, 1.5]; // King lands in check, then each attacker closes the net
    return {
      kind: 'generic', B, T: B + 3.4, boomShake: 22, tag: o.label || 'Checkmate',
      rumble: t => .8 * sstep(.9, 1.7, t) + 2.6 * sstep(2.6, B, t), thumps: PULSE.map((p, i) => [p, 3 + i * 1.4]).concat([[3.3, 7], [3.55, 8]]),
      draw(c, S) {
        const { t, tb, u, cx, cy, W, H } = S, K = u * .4;
        c.globalCompositeOperation = 'source-over';
        vignette(c, S, .7 * sstep(0, .35, t) * (1 - sstep(B, B + 2, t)), '3,2,12');
        if (tb < 0) {
          const tr = rngFor(Math.floor(t * 60)), amt = u * .007 * sstep(2.6, B, t), jx = (tr() - .5) * amt * 2, jy = (tr() - .5) * amt * 2;
          const drop = 1 - eOut(lin(0, .4, t)), squash = Math.exp(-Math.max(0, t - .4) * 14) * (t >= .4 ? .12 : 0);
          const kx = cx + jx, ky = cy + jy - u * .75 * drop, kin = 1;
          c.globalCompositeOperation = 'lighter';
          // energy streaks drawn in toward the King
          for (const p of conv) {
            const k = lin(2.55 + p.off * 1.2, B, t), r = K * .45 + u * p.far * (1 - eIn(k)), r0 = r + u * .09 * (1 - k);
            seg(c, cx + Math.cos(p.a) * r0, cy + Math.sin(p.a) * r0, cx + Math.cos(p.a) * r, cy + Math.sin(p.a) * r, 1.5, pal[p.c], Math.sin(Math.PI * k) * .85);
          }
          // check: red pulses, like the in-check square
          const pulse = PULSE.reduce((a, p) => a + Math.exp(-Math.max(0, t - p) * 6) * (t >= p ? 1 : 0), 0);
          glow(c, kx, ky + K * .05, K * (.75 + .1 * pulse), '239,68,68', (.18 + .4 * pulse) * sstep(.38, .5, t), .2);
          PULSE.forEach(p => { const k = lin(p, p + .6, t); if (k > 0 && k < 1) { ring(c, kx, ky, K * (.38 + .55 * eOut(k)), 3 * (1 - k) + 1, '248,113,113', (1 - k) * .85); ring(c, kx, ky, K * (.34 + .4 * eOut(k)), 1, '255,255,255', (1 - k) * .5); } });
          c.globalCompositeOperation = 'source-over';
          c.save(); c.translate(kx, ky + K * .35); c.scale(1 + squash, 1 - squash); c.globalAlpha = sstep(0, .1, t); c.drawImage(off, -K / 2, -K * .91, K, K); c.restore(); c.globalAlpha = 1;
          // fractures spreading outward from the heart of the King
          c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
          const X = p => kx + (p[0] - .5) * K, Y = p => ky + (p[1] - .56) * K;
          for (const [a, b, i] of edges) {
            const g = sstep(2.75 + i * .22, 2.9 + i * .22, t); if (g <= 0) continue;
            const bx = lerp(X(a), X(b), g), by = lerp(Y(a), Y(b), g);
            seg(c, X(a), Y(a), bx, by, 5, '196,181,253', .25 * g); seg(c, X(a), Y(a), bx, by, 1.4, '255,255,255', .95 * g);
          }
          glow(c, kx, ky, K * (.15 + .5 * eIn(lin(3.2, B, t))), '255,255,255', .95 * eIn(lin(3.15, B, t)), 1);
          S.flash(.25 * Math.pow(lin(B - .12, B, t), 2), '255,255,255');
        } else {
          const X0 = cx, Y0 = cy;
          c.globalCompositeOperation = 'lighter';
          glow(c, X0, Y0, u * (.15 + 1.5 * eOut(tb / .5)), pal[2], 1 - lin(.05, 1, tb), 1);
          glow(c, X0, Y0, u * (.08 + .7 * eOut(tb / .35)), '255,255,255', 1 - lin(0, .45, tb), 1);
          fan(c, X0, Y0, u * .06, Math.hypot(W, H), 22, tb * .35, .022 * (1 - sstep(0, 1.4, tb)) + .004, '255,255,255', .3 * (1 - lin(0, 1.5, tb)));
          [['255,255,255', 0], [pal[1], .09], [pal[2], .2]].forEach(([col, d]) => { const k = lin(d, d + 1.4, tb); ring(c, X0, Y0, u * (.04 + 1.6 * eOut(k)), u * .028 * (1 - k) + 1.2, col, Math.pow(1 - k, 1.3)); });
          // the King shatters
          c.globalCompositeOperation = 'source-over';
          for (const s of shards) {
            const k = eOut(tb / 1.6), px = X0 + (s.mx - .5) * K + s.ux * s.sp * u * k, py = Y0 + (s.my - .56) * K + s.uy * s.sp * u * k + u * .28 * tb * tb, a = 1 - lin(.5, 1.7, tb);
            if (a <= 0) continue;
            c.save(); c.translate(px, py); c.rotate(s.spin * tb); c.globalAlpha = a;
            c.beginPath(); s.pts.forEach((p, i) => { const x = (p[0] - s.mx) * K, y = (p[1] - s.my) * K; i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath();
            c.save(); c.clip(); c.drawImage(off, -s.mx * K, -s.my * K, K, K); c.restore();
            c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgb(255,255,255)'; c.lineWidth = 1.3; c.globalAlpha = a * (1 - lin(0, .5, tb)); c.stroke(); c.globalCompositeOperation = 'source-over';
            c.restore();
          }
          c.globalAlpha = 1; c.globalCompositeOperation = 'lighter';
          sparkBurst(c, S, sparks, tb, 1.8, u * 1.15, pal, .12);
          floaters(c, S, embers, t, tb, pal[2], 3, .7);
          // confetti in the winner's colours
          c.globalCompositeOperation = 'source-over';
          for (const p of confetti) {
            const k = 2.3, e = (1 - Math.exp(-k * tb)) / k, a = 1 - lin(2.3, 3.3, tb); if (a <= 0) break;
            const x = X0 + Math.cos(p.a) * p.sp * u * 1.5 * e + Math.sin(tb * 3 + p.ph) * u * .02 * tb, y = Y0 + Math.sin(p.a) * p.sp * u * 1.5 * e + u * .2 * p.g * tb * tb;
            c.save(); c.translate(x, y); c.rotate(p.spin * tb + p.ph); c.scale(1, Math.cos(tb * p.flip + p.ph)); c.globalAlpha = a; c.fillStyle = `rgb(${pal[p.c]})`; c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); c.restore();
          }
          c.globalAlpha = 1;
          S.flash(.85 * Math.pow(1 - lin(0, .22, tb), 1.4), '245,240,255');
        }
        if (tb < 0) {
          const L = o.label || 'Checkmate', first = L === 'Resignation' ? 'Surrounded' : L === 'King Captured' ? 'Exposed' : 'Check';
          if (t < 1.0) S.cap(first, win(t, .45, 1.0, .12, .15), 'cap-white');
          else if (t < 1.95) S.cap(L === 'Resignation' ? 'No way out' : 'No escape', win(t, 1.1, 1.95, .12, .15), 'cap-white');
          else if (t > 2.75) S.cap(L, win(t, 2.8, B - .02, .15, .12), 'cap-white');
        }
      }
    };
  }
  // =================================================================
  // CINEMATIC LAYER — camera, cut-in panels, impact frames, speed lines,
  // and per-character set pieces layered around each sequence's own draw().
  // =================================================================
  const portrait = svg => {
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" ').replace(/ class="[^"]*"/g, ''));
    return img;
  };
  const ready = img => img && img.complete && img.naturalWidth > 0;
  // does this browser actually render canvas filters? (Safari keeps the property but draws nothing different)
  const FILTER_OK = (() => { try { const cv = document.createElement('canvas'); cv.width = cv.height = 9; const x = cv.getContext('2d'); x.filter = 'blur(2px)'; x.fillStyle = '#fff'; x.fillRect(4, 4, 1, 1); return x.getImageData(1, 4, 1, 1).data[3] > 0; } catch (e) { return false; } })();
  // filtered character art is rendered once per size and reused (canvas filters are costly per frame)
  // Canvas filters are ignored by Safari / every iOS browser, so anything that must look right
  // everywhere (silhouettes, shadows) is made with compositing; CSS filters are only a bonus.
  function bakeArt(x2, img, spec, pad, s) {
    const W2 = s + pad * 2;
    if (spec.startsWith('rim:')) { // outline only: the silhouette grown outward by a fraction of the size
      const [, f, col] = /^rim:([\d.]+):(.+)$/.exec(spec), t = document.createElement('canvas'); t.width = t.height = W2;
      bakeArt(t.getContext('2d'), img, 'sil:' + col, pad, s); const o = Math.min(pad - 2, Math.max(1.5, s * +f));
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; x2.drawImage(t, Math.cos(a) * o, Math.sin(a) * o); }
      x2.globalCompositeOperation = 'destination-out'; x2.drawImage(t, 0, 0); x2.globalCompositeOperation = 'source-over'; return;
    }
    if (spec.startsWith('sil:')) { // solid silhouette in one colour
      x2.drawImage(img, pad, pad, s, s); x2.globalCompositeOperation = 'source-in'; x2.fillStyle = spec.slice(4); x2.fillRect(0, 0, W2, W2);
      x2.globalCompositeOperation = 'source-over';
      try { // hard edge: glows and see-through parts either join the shape or drop out
        const d = x2.getImageData(0, 0, W2, W2), a = d.data; for (let i = 3; i < a.length; i += 4) a[i] = a[i] > 90 ? 255 : 0; x2.putImageData(d, 0, 0);
      } catch (e) { const t = document.createElement('canvas'); t.width = t.height = W2; t.getContext('2d').drawImage(x2.canvas, 0, 0); for (let i = 0; i < 3; i++) x2.drawImage(t, 0, 0); }
      return;
    }
    const ds = /^drop-shadow\(\s*([-\d.]+)(?:px)?\s+([-\d.]+)(?:px)?\s+([\d.]+)(?:px)?\s+(.+)\)\s*$/.exec(spec);
    if (ds) { x2.shadowOffsetX = +ds[1]; x2.shadowOffsetY = +ds[2]; x2.shadowBlur = +ds[3] * 2; x2.shadowColor = ds[4]; x2.drawImage(img, pad, pad, s, s); return; }
    if (FILTER_OK) { x2.filter = spec || 'none'; x2.drawImage(img, pad, pad, s, s); return; }
    x2.drawImage(img, pad, pad, s, s);
    const br = /brightness\(([\d.]+)\)/.exec(spec); // approximate a darkening grade
    if (br && +br[1] < 1) { x2.globalCompositeOperation = 'source-atop'; x2.fillStyle = `rgba(14,4,10,${(1 - +br[1]).toFixed(2)})`; x2.fillRect(0, 0, W2, W2); x2.globalCompositeOperation = 'source-over'; }
  }
  function drawArt(c, img, filter, x, y, z, alpha = 1) {
    if (!ready(img) || alpha <= .005 || z < 2) return;
    const q = Math.min(2, Math.max(1, (window.devicePixelRatio || 1))), s = Math.round(z * q / 8) * 8 || 8, pad = 24;
    const cache = img._fx || (img._fx = {}), key = filter + '|' + s;
    let cv = cache[key];
    if (!cv) { cv = document.createElement('canvas'); cv.width = cv.height = s + pad * 2; bakeArt(cv.getContext('2d'), img, filter || '', pad, s); cache[key] = cv; }
    const k = z / s, a0 = c.globalAlpha; c.globalAlpha = a0 * alpha; c.drawImage(cv, x - pad * k, y - pad * k, cv.width * k, cv.height * k); c.globalAlpha = a0;
  }

  // manga focus lines converging on (x, y); re-rolled 24 times a second like hand-drawn frames
  function speedLines(c, S, x, y, inner, n, a, rgb, seed = 1) {
    if (a <= .01) return;
    const R = rngFor(seed * 977 + Math.floor(S.t * 24)), far = Math.hypot(S.W, S.H) * 1.2;
    c.save(); c.globalAlpha = Math.min(1, a); c.fillStyle = `rgb(${rgb})`; c.beginPath();
    for (let i = 0; i < n; i++) {
      const an = R() * TAU, w = .003 + R() * .011, r0 = inner * (1 + R() * 1.3);
      c.moveTo(x + Math.cos(an) * r0, y + Math.sin(an) * r0); c.lineTo(x + Math.cos(an - w) * far, y + Math.sin(an - w) * far); c.lineTo(x + Math.cos(an + w) * far, y + Math.sin(an + w) * far);
    }
    c.fill(); c.restore();
  }

  // anime impact frame: the whole screen goes two-tone with the character's silhouette
  function impactFrame(c, S, img, tone, seed) {
    const { W, H, cx, cy, u } = S, ink = '11,8,18', paper = '244,239,227';
    c.save(); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.filter = 'none';
    c.fillStyle = `rgb(${tone ? paper : ink})`; c.fillRect(-W, -H, W * 3, H * 3);
    speedLines(c, S, cx, cy, u * .16, 110, 1, tone ? ink : paper, seed);
    // the figure is always solid black; on the dark frame a paper rim cuts it out of the background
    const z = u * 1.05;
    if (!tone) { const o = u * .005; for (let i = 0; i < 8; i++) { const a = i * TAU / 8; drawArt(c, img, 'sil:rgb(250,246,236)', cx - z / 2 + Math.cos(a) * o, cy - z * .5 + Math.sin(a) * o, z); } }
    drawArt(c, img, 'sil:rgb(6,4,10)', cx - z / 2, cy - z * .5, z);
    c.restore();
  }
  const impactAt = (c, S, img, times, seed) => { times.forEach((t0, i) => { if (S.t >= t0 && S.t < t0 + .05) { impactFrame(c, S, img, i % 2, seed + i); S.impact = true; } }); };

  // manga cut-in: a slanted panel slashes across the screen with the character inside
  const toneCv = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 12; const x = cv.getContext('2d'); x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.arc(6, 6, 1.6, 0, TAU); x.fill(); return cv; })();
  function cutIn(c, S, img, t0, dur, o = {}) {
    const t = S.t - t0; if (t < 0 || t > dur) return;
    const { W, H, u } = S, dir = o.dir || 1, rgb = o.rgb || '250,204,21', deep = o.deep || '24,16,8';
    const inK = eOut(lin(0, .16, t)), outK = eIn(lin(dur - .14, dur, t));
    const bandH = Math.min(H * .36, u * .46), y0 = o.y ?? H * .42, sk = bandH * .32 * dir;
    const slide = (1 - inK) * -W * 1.15 * dir + outK * W * 1.15 * dir;
    c.save(); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.translate(slide, 0);
    const top = y0 - bandH / 2, bot = y0 + bandH / 2, path = new Path2D();
    path.moveTo(-80, top + sk); path.lineTo(W + 80, top - sk); path.lineTo(W + 80, bot - sk); path.lineTo(-80, bot + sk); path.closePath();
    c.save(); c.clip(path);
    const bg = c.createLinearGradient(0, top, 0, bot); bg.addColorStop(0, `rgb(${deep})`); bg.addColorStop(.5, `rgb(${rgb})`); bg.addColorStop(1, `rgb(${deep})`);
    c.fillStyle = bg; c.fillRect(-80, top - bandH, W + 160, bandH * 3);
    c.globalAlpha = .5; c.fillStyle = c.createPattern(toneCv, 'repeat'); c.fillRect(-80, top - bandH, W + 160, bandH * 3); c.globalAlpha = 1;
    // horizontal speed streaks rushing the opposite way
    const R = rngFor(7 + Math.floor(S.t * 30)); c.fillStyle = 'rgba(255,255,255,.75)';
    for (let i = 0; i < 26; i++) { const yy = top - bandH * .2 + R() * bandH * 1.4, len = W * (.15 + R() * .4), x0 = ((R() * W * 1.5 - t * W * 3.2 * dir) % (W * 1.6) + W * 1.6) % (W * 1.6) - W * .3; c.fillRect(x0, yy, len, 1 + R() * 2.5); }
    { const z = bandH * 1.9, ix = dir > 0 ? W * .62 - z * .5 + t * u * .04 : W * .38 - z * .5 - t * u * .04;
      drawArt(c, img, 'drop-shadow(6px 6px 0 rgba(11,8,18,.85))', ix, y0 - z * .3, z); }
    c.fillStyle = 'rgba(255,255,255,' + (.8 * (1 - lin(0, .07, t))) + ')'; c.fillRect(-80, top - bandH, W + 160, bandH * 3);
    c.restore();
    c.lineJoin = 'round'; c.strokeStyle = 'rgb(11,8,18)'; c.lineWidth = 9; c.stroke(path); c.strokeStyle = 'rgb(255,255,255)'; c.lineWidth = 2.5; c.stroke(path);
    c.restore();
  }

  // irregular debris shards
  const shardPath = (c, x, y, s, rot, seed) => { const R = rngFor(seed); c.save(); c.translate(x, y); c.rotate(rot); c.beginPath(); for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + R() * .6, r = s * (.55 + R() * .55); i ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.restore(); };

  const CINE = {
    gojo(fx, side) {
      const img = portrait(getGojoSvg(side)), B = fx.B, rnd = rngFor(311);
      const rocks = mk(18, i => ({ a: rnd() * TAU, off: rnd(), sp: .5 + rnd() * .6, s: .012 + rnd() * .02, seed: i * 13 + 1, spin: (rnd() - .5) * 6 }));
      const stars = mk(90, () => ({ x: rnd() * 2 - 1, y: (rnd() - .5) * .9, s: .5 + rnd() * 1.8 }));
      const orbX = S => Math.min(S.W * .3, S.u * .34);
      return {
        camera: t => { const tb = t - B; if (tb >= 0) { const k = eOut(lin(0, .3, tb)); return { z: lerp(1.2, .95, k) + .05 * sstep(.3, 1.8, tb), r: -.02 * (1 - k) }; }
          return { z: 1 + .012 * Math.sin(t * 1.3) + .12 * sstep(3.2, 4.75, t) + .08 * sstep(4.75, B, t), r: -.022 * sstep(4.6, B, t) }; },
        letterbox: t => sstep(.1, .7, t) * (1 - sstep(B, B + .35, t)),
        pre(c, S) {
          const { t, tb, u, cx, cy, W, H } = S; if (tb >= 0) return;
          // Infinity: space bends toward Gojo and never arrives
          const inf = sstep(0, .5, t) * (1 - sstep(1.6, 2.4, t));
          if (inf > .01) {
            c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgb(125,211,252)'; c.lineWidth = 1; c.globalAlpha = .22 * inf;
            const pull = .42 * sstep(0, 1.2, t), sig = u * .42, warp = (x, y) => { const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy) || 1, f = 1 - pull * Math.exp(-(r * r) / (sig * sig)); return [cx + dx * f, cy + dy * f]; };
            const step = u * .07;
            for (let gx = -Math.ceil(cx / step); gx <= Math.ceil(cx / step); gx++) { c.beginPath(); for (let yy = -40; yy <= H + 40; yy += 14) { const [x, y] = warp(cx + gx * step, yy); yy === -40 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); }
            for (let gy = -Math.ceil(cy / step); gy <= Math.ceil((H - cy) / step); gy++) { c.beginPath(); for (let xx = -40; xx <= W + 40; xx += 14) { const [x, y] = warp(xx, cy + gy * step); xx === -40 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); }
            c.restore();
          }
          // Lapse: Blue drags debris in; Reversal: Red throws it out
          const dx = orbX(S), bA = sstep(.8, 1.1, t) * (1 - sstep(3.2, 3.6, t)), rA = sstep(1.8, 2.1, t) * (1 - sstep(3.2, 3.6, t));
          c.save(); c.globalCompositeOperation = 'source-over';
          rocks.forEach((k, i) => {
            if (bA > .01) { const ph = (t * k.sp + k.off) % 1, d = u * (.42 * (1 - ph * ph)) + u * .03, an = k.a + ph * 5; shardPath(c, cx - dx + Math.cos(an) * d, cy + Math.sin(an) * d * .8, u * k.s * (1 - ph * .6), t * k.spin, k.seed); c.globalAlpha = bA * Math.sin(Math.PI * ph); c.fillStyle = 'rgb(30,27,46)'; c.fill(); c.strokeStyle = 'rgb(147,197,253)'; c.lineWidth = 1.2; c.stroke(); }
            if (rA > .01) { const ph = (t * k.sp * 1.3 + k.off) % 1, d = u * (.05 + .55 * eOut(ph)), an = k.a; shardPath(c, cx + dx + Math.cos(an) * d, cy + Math.sin(an) * d * .8, u * k.s, t * k.spin, k.seed + 5); c.globalAlpha = rA * (1 - ph); c.fillStyle = 'rgb(46,20,20)'; c.fill(); c.strokeStyle = 'rgb(252,165,165)'; c.lineWidth = 1.2; c.stroke(); }
          });
          c.restore(); c.globalAlpha = 1;
          // everything focuses on the collision
          speedLines(c, S, cx, cy, u * .2, 70, .22 * sstep(3.2, 3.8, t) * (1 - sstep(4.6, 4.75, t)), '224,242,254', 3);
          speedLines(c, S, cx, cy, u * .14, 90, .32 * sstep(4.75, 5.0, t), '216,180,254', 4);
        },
        post(c, S) {
          const { t, tb, u, cx, cy, W, H } = S;
          cutIn(c, S, img, 3.25, .78, { dir: -1, rgb: '56,189,248', deep: '23,16,52' });
          impactAt(c, S, img, [4.74, 4.79, 4.84], 21);
          // Hollow Purple carves a stripe of nothing through space
          if (tb > .12 && tb < 2.4) {
            const a = (1 - lin(.8, 2.4, tb)) * sstep(.12, .3, tb), th = u * .3 * (1 - .4 * lin(.3, 2.4, tb));
            c.save(); c.translate(cx, cy); c.rotate(-.17); c.globalCompositeOperation = 'source-over';
            const g = c.createLinearGradient(0, -th, 0, th); g.addColorStop(0, 'rgba(5,3,12,0)'); g.addColorStop(.25, `rgba(5,3,12,${.85 * a})`); g.addColorStop(.75, `rgba(5,3,12,${.85 * a})`); g.addColorStop(1, 'rgba(5,3,12,0)');
            c.fillStyle = g; c.fillRect(-W * 1.5, -th, W * 3, th * 2);
            c.globalCompositeOperation = 'lighter'; stars.forEach(s => glow(c, s.x * W, s.y * th * 1.6, s.s * 3, '216,180,254', a * .9, 1));
            c.strokeStyle = `rgba(233,213,255,${.8 * a})`; c.lineWidth = 2; c.beginPath(); c.moveTo(-W * 1.5, -th * .78); c.lineTo(W * 1.5, -th * .78); c.moveTo(-W * 1.5, th * .78); c.lineTo(W * 1.5, th * .78); c.stroke();
            c.restore();
          }
        }
      };
    },
    maho(fx, side) {
      const img = portrait(getMahoSvg(side, 8)), B = fx.B, TK = [1.25, 2.0, 2.65, 3.2, 3.65, 4.02, 4.34, 4.62], rnd = rngFor(808);
      const cracks = mk(14, i => { let a = -Math.PI / 2 + (i - 6.5) * .2 + (rnd() - .5) * .15, x = 0, y = 0; const pts = [[0, 0]]; for (let j = 0; j < 8; j++) { a += (rnd() - .5) * .6; x += Math.cos(a) * .06; y += Math.sin(a) * .06; pts.push([x, y]); } return pts; });
      return {
        camera: t => { const tb = t - B; if (tb >= 0) { const k = eOut(lin(0, .3, tb)); return { z: lerp(1.16, .96, k) + .04 * sstep(.3, 1.6, tb), r: 0 }; }
          const n = TK.filter(k => t >= k).length, kick = TK.reduce((a, k) => a + (t >= k ? Math.exp(-(t - k) * 9) : 0), 0);
          return { z: 1 + .012 * n + .02 * kick + .06 * sstep(4.7, B, t), r: .006 * Math.sin(t * 2) + .004 * kick, y: -S0.u * .02 * kick }; },
        letterbox: t => sstep(.1, .7, t) * (1 - sstep(B, B + .35, t)),
        pre(c, S) {
          S0 = S; const { t, tb, u, cx, cy, W, H } = S; if (tb >= 0) return;
          const n = TK.filter(k => t >= k).length, fade = 1 - sstep(B - .15, B, t);
          // the Divine General looms beneath his wheel: a black silhouette with a gold rim (the wheel is drawn over him)
          {
            const Rw = u * .19, Z = Rw * 45 / 5.1, wy = cy - u * .02, rise = u * .3 * (1 - eOut(lin(0, 1.6, t))), X0 = cx - Z / 2, Y0 = wy - Z * 7.2 / 45 + rise, ap = sstep(0, .8, t) * fade;
            c.save(); c.globalCompositeOperation = 'source-over';
            drawArt(c, img, 'sil:rgb(7,5,11)', X0, Y0, Z, .96 * ap);
            c.globalCompositeOperation = 'lighter'; drawArt(c, img, 'rim:.004:rgb(251,191,36)', X0, Y0, Z, (.55 + .2 * Math.sin(t * 3)) * ap);
            c.restore();
          }
          // light shafts falling from the wheel
          c.save(); c.globalCompositeOperation = 'lighter';
          for (let i = 0; i < 6; i++) { const an = Math.PI / 2 + (i - 2.5) * .22 + Math.sin(t * .7 + i) * .03, L = H * 1.1, w0 = u * .02, w1 = u * (.09 + .03 * Math.sin(t * 2 + i)); const g = c.createLinearGradient(cx, cy, cx + Math.cos(an) * L, cy + Math.sin(an) * L); g.addColorStop(0, `rgba(253,224,71,${(.1 + .035 * n) * fade})`); g.addColorStop(1, 'rgba(253,224,71,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(cx - w0, cy); c.lineTo(cx + Math.cos(an) * L - w1, cy + Math.sin(an) * L); c.lineTo(cx + Math.cos(an) * L + w1, cy + Math.sin(an) * L); c.lineTo(cx + w0, cy); c.fill(); }
          c.restore();
          // the ground gives way a little more with every adaptation
          c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
          cracks.forEach((pts, i) => { const k = clamp((n - i * .55) / 2.2); if (k <= 0) return; const m = Math.max(1, Math.floor(k * (pts.length - 1))); c.beginPath(); c.moveTo(cx + pts[0][0] * u * 1.4, H + 4); for (let j = 1; j <= m; j++) c.lineTo(cx + pts[j][0] * u * 1.4, H + 4 + pts[j][1] * u * 1.4); c.globalAlpha = .35 * fade; c.strokeStyle = 'rgb(245,158,11)'; c.lineWidth = 6; c.stroke(); c.globalAlpha = .9 * fade; c.strokeStyle = 'rgb(255,243,199)'; c.lineWidth = 1.5; c.stroke(); });
          TK.forEach(k => { const d = t - k; if (d < 0 || d > .7) return; const q = d / .7; glow(c, cx, H, u * (.2 + .6 * eOut(q)), '251,146,60', .5 * (1 - q), .2); });
          c.restore(); c.globalAlpha = 1;
          speedLines(c, S, cx, cy - u * .02, u * .24, 60, .2 * sstep(4.6, 4.85, t), '255,243,199', 6);
        },
        post(c, S) {
          cutIn(c, S, img, 4.12, .7, { dir: 1, rgb: '245,158,11', deep: '40,22,4' });
          impactAt(c, S, img, [4.96, 5.01, 5.16, 5.21], 33);
        }
      };
    },
    diavolo(fx, side) {
      const imgD = portrait(getDiavoloSvg(side)), B = fx.B, rnd = rngFor(4242);
      const frozen = mk(46, i => ({ x: rnd(), y: rnd(), s: .006 + rnd() * .018, rot: rnd() * TAU, seed: 900 + i, drop: rnd() < .45 }));
      return {
        camera: t => { const tb = t - B; if (tb >= 0) { const k = eOut(lin(0, .3, tb)); return { z: lerp(1.18, .95, k) + .05 * sstep(.3, 1.6, tb), r: .03 * (1 - k) }; }
          const ts = sstep(3.1, 3.3, t) * (1 - sstep(4.6, 4.75, t));
          return { z: 1 + .05 * sstep(1.95, 2.6, t) * (1 - sstep(2.95, 3.1, t)) + .1 * ts + .14 * sstep(4.7, B, t), r: -.04 * ts + .03 * sstep(5.3, B, t) }; },
        pre(c, S) {
          const { t, tb, u, cx, cy, W, H } = S; if (tb >= 0) return;
          // King Crimson towers behind Epitaph and the erased time
          const kcA = (sstep(1.95, 2.3, t) * (1 - sstep(2.95, 3.1, t)) * .32) + sstep(3.1, 3.4, t) * (1 - sstep(4.6, 4.8, t)) * .42;
          if (kcA > .01) { const Z = u * 1.6; drawArt(c, imgD, 'brightness(.55) saturate(1.6) contrast(1.2)', cx - Z / 2, cy - Z * .1, Z, kcA); }
          // the world hangs frozen: debris and droplets stopped mid-air
          const fz = sstep(3.1, 3.35, t) * (1 - sstep(4.65, 4.8, t));
          if (fz > .01) { c.save(); c.globalCompositeOperation = 'source-over'; frozen.forEach((f, i) => { const jit = Math.sin(t * 40 + i) * .6; const x = f.x * W + jit, y = f.y * H; c.globalAlpha = fz * .85;
            if (f.drop) { c.fillStyle = 'rgb(225,29,72)'; c.beginPath(); c.ellipse(x, y, u * f.s * .5, u * f.s * .8, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(x - u * f.s * .15, y - u * f.s * .3, u * f.s * .15, 0, TAU); c.fill(); }
            else { shardPath(c, x, y, u * f.s, f.rot, f.seed); c.fillStyle = 'rgb(28,10,16)'; c.fill(); c.strokeStyle = 'rgb(251,113,133)'; c.lineWidth = 1; c.stroke(); } }); c.restore(); c.globalAlpha = 1; }
          speedLines(c, S, cx, cy, u * .18, 80, .3 * sstep(5.2, 5.4, t), '254,205,211', 8);
        },
        post(c, S) {
          const { t, tb, u, cx, cy } = S;
          impactAt(c, S, imgD, [1.56, 1.61], 41);
          cutIn(c, S, imgD, 3.18, .78, { dir: -1, rgb: '225,29,72', deep: '40,4,14' });
          // King Crimson's fist comes straight at the camera
          if (t > 5.3 && tb < .12) { const k = eIn(lin(5.3, B, t)), s = u * (.08 + .5 * k); drawGoldFist(c, cx, cy, s, -Math.PI / 2 + .25, sstep(5.3, 5.4, t) * (1 - lin(0, .12, Math.max(0, tb))), FIST_CRIMSON); }
          impactAt(c, S, imgD, [5.52, 5.57], 47);
        }
      };
    },
    giorno(fx, side) {
      const imgGE = portrait(getGiornoSvg(side, false)), imgGER = portrait(getGiornoSvg(side, true)), B = fx.B, base = fx.draw, rnd = rngFor(5151);
      const bgFists = mk(40, i => ({ t: 3.3 + 1.55 * (i / 40), x: (rnd() - .5) * 1.1, y: (rnd() - .5) * .8, s: .025 + rnd() * .03, ang: (rnd() - .5) * 1 + (rnd() < .5 ? 0 : Math.PI) }));
      return {
        camera: t => { const tb = t - B; if (tb >= 0) { const k = eOut(lin(0, .3, tb)); return { z: lerp(1.15, .95, k) + .05 * sstep(.3, 1.6, tb), r: 0 }; }
          const rew = sstep(4.85, B, t);
          return { z: 1 + .05 * sstep(1.75, 2.3, t) + .08 * sstep(3.3, 4.85, t) - .1 * rew, r: .03 * sstep(3.3, 4.8, t) * (1 - rew) - .05 * Math.sin(Math.PI * rew) }; },
        letterbox: t => sstep(.1, .7, t) * (1 - sstep(B, B + .35, t)),
        pre(c, S) {
          const { t, tb, u, cx, cy } = S; if (tb >= 0) return;
          // Return to Zero: the whole sequence plays itself backwards
          if (t > 4.85) {
            const tr = 4.85 * (1 - eIn(lin(4.85, B - .04, t)) * .98);
            const S2 = Object.assign({}, S, { t: tr, tb: tr - B, cap() {}, flash() {} });
            // draw the rewound frame unfiltered offscreen, then grade it in one filtered blit (a filter on every draw call is far too slow)
            const oc = this._rw || (this._rw = document.createElement('canvas')); if (oc.width !== c.canvas.width || oc.height !== c.canvas.height) { oc.width = c.canvas.width; oc.height = c.canvas.height; }
            const o = oc.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, oc.width, oc.height); o.setTransform(c.getTransform());
            this.pre.call(this, o, S2); base(o, S2);
            c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
            if (FILTER_OK) { c.filter = 'grayscale(.75) contrast(1.15) brightness(.9)'; c.globalAlpha = .85; c.drawImage(oc, 0, 0); }
            else { c.globalAlpha = .85; c.drawImage(oc, 0, 0); c.globalAlpha = .75; c.globalCompositeOperation = 'saturation'; c.fillStyle = 'rgb(128,128,128)'; c.fillRect(0, 0, oc.width, oc.height);
              c.globalCompositeOperation = 'source-over'; c.globalAlpha = .1; c.fillStyle = '#000'; c.fillRect(0, 0, oc.width, oc.height); }
            c.restore();
            // rewind scan lines
            const R = rngFor(Math.floor(t * 30)); c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 14; i++) { const y = R() * S.H; c.fillStyle = `rgba(253,224,71,${.08 + R() * .12})`; c.fillRect(0, y, S.W, 1 + R() * 3); } c.restore();
            return;
          }
          // Requiem rises behind its halo
          const rq = sstep(1.95, 2.5, t) * (1 - sstep(4.6, 4.85, t));
          if (rq > .01) { const Z = u * 1.25, rise = u * .1 * (1 - eOut(lin(1.95, 3, t))); drawArt(c, imgGER, 'saturate(1.2)', cx - Z / 2, cy - Z * .3 + rise, Z, .55 * rq); }
          // MUDA in depth: a second, out-of-focus barrage behind the main one
          if (t > 3.25 && t < 5.0) { bgFists.forEach(f => { const d = t - f.t; if (d < 0 || d > .25) return; drawGoldFist(c, cx + f.x * u, cy + f.y * u, u * f.s, f.ang, .38 * (1 - d / .25)); }); }
          speedLines(c, S, cx, cy, u * .2, 80, .22 * sstep(3.3, 3.6, t) * (1 - sstep(4.75, 4.9, t)), '254,240,138', 12);
        },
        post(c, S) {
          if (S.t > 4.85 && S.tb < 0) return;
          impactAt(c, S, imgGE, [1.75, 1.8], 51);
          cutIn(c, S, imgGER, 2.32, .8, { dir: 1, rgb: '234,179,8', deep: '44,30,4' });
          impactAt(c, S, imgGER, [3.7, 4.1, 4.5], 57);
        }
      };
    },

    // Generic checkmate: the mating net, staged on a chessboard in perspective
    generic(fx, side) {
      const B = fx.B, loser = side === 'w' ? 'b' : 'w', W8 = side === 'w';
      const imgK = portrait(getPieceSvg(loser, 'k')), imgQ = portrait(getPieceSvg(side, 'q'));
      const rim = W8 ? '165,243,252' : '196,181,253', rim2 = W8 ? '250,204,21' : '244,114,182';
      // the mating pair flanks the King from the back ranks (kept near the centre so it frames on a phone too)
      const ATK = [
        { img: portrait(getPieceSvg(side, 'r')), x: -2, z: 6.5, t: 1.1 },
        { img: portrait(getPieceSvg(side, 'q')), x: 2, z: 6.5, t: 1.5 }
      ];
      const ZN = 1.5, ZK = 4;
      const stage = S => { const { u, cx, cy } = S, f = u * 1.2, yh = cy - u * .12, base = cy + .4 * u * .347, h = (base - yh) * ZK / f; return { f, yh, h, cx }; };
      const proj = (g, x, z, dy = 0) => [g.cx + x * g.f / z, g.yh + g.h * g.f / z + dy];
      const kick = t => ATK.reduce((a, p) => a + (t >= p.t ? Math.exp(-(t - p.t) * 10) : 0), 0) + (t >= .4 ? Math.exp(-(t - .4) * 10) : 0);
      return {
        camera: t => { const tb = t - B; if (tb >= 0) { const k = eOut(lin(0, .3, tb)); return { z: lerp(1.14, .96, k) + .04 * sstep(.3, 1.8, tb), r: 0 }; }
          return { z: 1 + .035 * sstep(0, 1, t) + .018 * kick(t) + .13 * eIn(lin(2.7, B, t)), r: .022 * sstep(2.7, 3.7, t) * Math.sin(t * 3.1), x: 0, y: -S0.u * .02 * sstep(2.7, B, t) }; },
        letterbox: t => sstep(.05, .6, t) * (1 - sstep(B, B + .35, t)),
        pre(c, S) {
          const { t, tb, u, W, H, cx, cy } = S, g = stage(S);
          const live = tb < 0 ? sstep(0, .5, t) : 1 - sstep(.8, 2.4, tb);
          c.save(); c.globalCompositeOperation = 'source-over';
          // backdrop
          c.globalAlpha = .6 * sstep(0, .4, t) * (1 - sstep(.2, 1.6, Math.max(0, tb))); c.fillStyle = 'rgb(9,7,16)'; c.fillRect(-W, -H, W * 3, H * 3); c.globalAlpha = 1;
          // the board, rows fading in from the horizon; after the shatter a ripple runs out through it
          if (live > .01) {
            const rip = (x, z) => { if (tb < 0) return 0; const d = Math.hypot(x, z - ZK), front = tb * 9; return d > front ? 0 : u * .045 * Math.sin(d * 2.1 - tb * 13) * Math.exp(-tb * 1.6) / (1 + d * .25); };
            const V = []; for (let j = 0; j <= 8; j++) { V.push([]); for (let i = 0; i <= 8; i++) { const x = i - 4.5, z = ZN + j; V[j].push(proj(g, x, z, rip(x, z))); } }
            for (let j = 7; j >= 0; j--) {
              const z = ZN + j + .5, rowIn = sstep(.05 * (8 - j), .05 * (8 - j) + .3, t), fog = (1 - lin(2, 9.5, z) * .75) * (.45 + .55 * sstep(1.6, 3.6, z));
              for (let i = 0; i < 8; i++) {
                const light = (i + j) % 2 === 0, dk = Math.hypot(i - 4, j + ZN + .5 - ZK), spot = Math.exp(-dk * dk * .18);
                const a = live * rowIn * fog * (light ? .13 + .3 * spot : .3 + .2 * spot);
                if (a <= .005) continue;
                c.fillStyle = light ? `rgba(239,231,214,${a})` : `rgba(91,74,139,${a})`;
                c.beginPath(); c.moveTo(...V[j][i]); c.lineTo(...V[j][i + 1]); c.lineTo(...V[j + 1][i + 1]); c.lineTo(...V[j + 1][i]); c.closePath(); c.fill();
              }
            }
            // grid lines catch the light
            c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(${rim},${.22 * live})`; c.lineWidth = 1; c.beginPath();
            for (let j = 0; j <= 8; j++) { c.moveTo(...V[j][0]); for (let i = 1; i <= 8; i++) c.lineTo(...V[j][i]); }
            for (let i = 0; i <= 8; i++) { c.moveTo(...V[0][i]); for (let j = 1; j <= 8; j++) c.lineTo(...V[j][i]); }
            c.stroke();
            // the King's square burns red while he is in check
            if (tb < 0) { const chk = sstep(.4, .55, t) * (.45 + .3 * Math.sin(t * 9) + .25 * kick(t));
              c.fillStyle = `rgba(239,68,68,${.35 * chk})`; c.beginPath(); const q = [[-.5, ZK - .5], [.5, ZK - .5], [.5, ZK + .5], [-.5, ZK + .5]].map(([x, z]) => proj(g, x, z)); c.moveTo(...q[0]); q.slice(1).forEach(p => c.lineTo(...p)); c.closePath(); c.fill(); }
            c.globalCompositeOperation = 'source-over';
          }
          if (tb < 0) {
            // spotlight from above onto the King
            const [bx, by] = proj(g, 0, ZK), sp = sstep(.1, .5, t) * (1 - sstep(3.5, B, t));
            if (sp > .01) { c.globalCompositeOperation = 'lighter'; const gr = c.createLinearGradient(0, -H * .1, 0, by); gr.addColorStop(0, `rgba(${rim},0)`); gr.addColorStop(1, `rgba(${rim},${.13 * sp})`);
              c.fillStyle = gr; c.beginPath(); c.moveTo(bx - u * .05, -H * .1); c.lineTo(bx + u * .05, -H * .1); c.lineTo(bx + u * .26, by); c.lineTo(bx - u * .26, by); c.closePath(); c.fill();
              c.save(); c.translate(bx, by); c.scale(1, .22); glow(c, 0, 0, u * .32, rim, .35 * sp, .3); c.restore(); c.globalCompositeOperation = 'source-over'; }
            // landing dust for the King
            const kd = lin(.4, .9, t); if (kd > 0 && kd < 1) { c.save(); c.translate(bx, by); c.scale(1, .24); ring(c, 0, 0, u * (.08 + .3 * eOut(kd)), 3 * (1 - kd) + 1, '239,231,214', .7 * (1 - kd)); c.restore(); }
          }
          // the mating net: attackers drop onto their squares and lock their lines onto the King
          const [kx0, ky0] = proj(g, 0, ZK), kc = [kx0, ky0 - u * .4 * .5];
          const out = tb < 0 ? 0 : eOut(lin(0, .9, tb)), fadeOut = tb < 0 ? 1 : 1 - lin(.05, .7, tb);
          ATK.slice().sort((a, b) => b.z - a.z).forEach((p, idx) => {
            const k = lin(p.t - .22, p.t, t); if (k <= 0 || fadeOut <= 0) return;
            const s = u * .4 * ZK / p.z, [px, py0] = proj(g, p.x * (1 + out * .6), p.z), py = py0 - u * .7 * (1 - eOut(k)) * (ZK / p.z) , land = t - p.t;
            // line of attack
            if (tb < 0 && land > .05) {
              const gk = eOut(lin(.05, .25, land)), ax = px, ay = py - s * .5, ex = lerp(ax, kc[0], gk), ey = lerp(ay, kc[1], gk);
              const pulseA = (.55 + .25 * Math.sin(t * 12 + idx)) * (1 - sstep(3.5, B, t));
              c.globalCompositeOperation = 'lighter'; seg(c, ax, ay, ex, ey, u * .028, rim, .22 * pulseA); seg(c, ax, ay, ex, ey, u * .009, rim, .6 * pulseA); seg(c, ax, ay, ex, ey, 2.2, '255,255,255', pulseA);
              for (let m = 0; m < 4; m++) { const q = ((t * 1.4 + m / 4 + idx * .13) % 1) * gk; glow(c, lerp(ax, kc[0], q), lerp(ay, kc[1], q), u * .018, rim2, .8 * pulseA, 1); }
              c.globalCompositeOperation = 'source-over';
            }
            // dust ring where it lands
            if (land > 0 && land < .5) { c.save(); c.translate(px, py0); c.scale(1, .24); ring(c, 0, 0, s * (.2 + .8 * eOut(land / .5)), 2.5 * (1 - land / .5) + .8, '239,231,214', .65 * (1 - land / .5)); c.restore(); }
            c.save(); c.globalAlpha = sstep(0, .3, k) * fadeOut;
            drawArt(c, p.img, `drop-shadow(0 0 ${Math.max(4, s * .04).toFixed(0)}px rgb(${rim}))`, px - s / 2, py - s * .907, s);
            c.restore();
          });
          // final charge: focus lines on the King
          if (tb < 0) speedLines(c, S, kc[0], kc[1] + u * .05, u * .22, 90, .3 * sstep(2.7, 3.0, t), '239,231,214', 31);
          c.restore();
        },
        post(c, S) {
          cutIn(c, S, imgQ, 1.95, .8, { dir: W8 ? 1 : -1, rgb: W8 ? '125,211,252' : '167,139,250', deep: W8 ? '10,22,44' : '28,14,50' });
          impactAt(c, S, imgK, [3.3, 3.55], 61);
        }
      };
    }
  };
  let S0 = { u: 1 }; // last frame's stage, for camera functions that scale with the screen
  function cine(kind, fx, opts) {
    const make = CINE[kind]; if (!make) return fx;
    const side = opts && opts.winner === 'b' ? 'b' : 'w', layer = make(fx, side), base = fx.draw;
    fx.camera = layer.camera; fx.letterbox = layer.letterbox; fx.cine = true;
    fx.draw = (c, S) => { S0 = S; layer.pre && layer.pre.call(layer, c, S); base(c, S); layer.post && layer.post(c, S); };
    return fx;
  }

  // ---------- engine ----------
  let run = null, uid = 0;
  const lastCls = {};
  function setCls(node, cls, on) { const k = node.id + cls; if (lastCls[k] !== on) { lastCls[k] = on; node.classList.toggle(cls, on); } }

  function fit(r) {
    const cv = el('victory-canvas'), W = window.innerWidth, H = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, W * H > 1.4e6 ? 1.25 : 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    r.W = W; r.H = H; r.dpr = dpr; r.amp = clamp(W / 900, .55, 1.25);
  }
  const onResize = () => { if (run) fit(run); };

  function shakeAmp(r, t) {
    if (r.reduced) return 0;
    const fx = r.fx, tb = t - fx.B; let a = fx.rumble(t);
    for (const [tk, am] of fx.thumps) { const d = t - tk; if (d >= 0 && d < .5) a += am * Math.exp(-d * 16); }
    if (tb >= 0 && tb < 2.4) a += fx.boomShake * Math.exp(-tb * 2.6);
    return a * r.amp;
  }

  function boom(r) {
    if (r.boomed) return; r.boomed = true;
    const m = el('modal'); m.classList.remove('victory-pending'); m.classList.add('victory-reveal');
    el('victory-hint').style.opacity = 0;
  }

  function render(r, t) {
    const fx = r.fx, c = r.ctx, S = r.S, W = r.W, H = r.H;
    S.t = t; S.tb = t - fx.B; S.W = W; S.H = H; S.u = Math.min(W, H); S.cx = W / 2; S.cy = H * .46;
    S.stop = false; S.skipFlash = false; S.impact = false; r.flashA = 0; r.capText = ''; r.capA = 0;
    const amp = shakeAmp(r, t);
    const ox = amp * (Math.sin(t * 71.3) + .6 * Math.sin(t * 113.1 + 2.1)) * .62, oy = amp * (Math.sin(t * 67.7 + 1.3) + .6 * Math.sin(t * 127.9 + 4.2)) * .62, rot = amp * Math.sin(t * 59.1 + .7) * .018;
    c.setTransform(r.dpr, 0, 0, r.dpr, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, W, H);
    c.save(); c.translate(ox, oy);
    const cam = fx.camera && !r.reduced ? fx.camera(t) : null;
    if (cam) { c.translate(S.cx + (cam.x || 0), S.cy + (cam.y || 0)); c.rotate(cam.r || 0); c.scale(cam.z || 1, cam.z || 1); c.translate(-S.cx, -S.cy); }
    fx.draw(c, S);
    c.restore();
    if (S.impact) r.flashA = 0;
    postFX(r, t);
    if (window.SFX) SFX.tick(r, t); // sound cues ride the same clock
    // the reveal happens in the same frame the explosion is drawn
    if (!r.boomed && t >= fx.B) boom(r);
    // camera shake for the page + win card
    const tr = amp > .01 ? `${ox.toFixed(2)}px ${oy.toFixed(2)}px` : '', rt = amp > .01 ? `${rot.toFixed(3)}deg` : '';
    for (const n of [r.app, r.card]) { n.style.translate = tr; n.style.rotate = rt; }
    setCls(r.app, 'fx-timestop', S.stop); setCls(r.app, 'fx-timeskip', S.skipFlash);
    if (r.flashA > .004) { r.flashEl.style.background = `rgb(${r.flashRGB})`; r.flashEl.style.opacity = Math.min(1, r.flashA); r.flashOn = true; }
    else if (r.flashOn) { r.flashEl.style.opacity = 0; r.flashOn = false; }
    if (r.capText !== r.capShown || r.capCls !== r.capClsShown) { r.capEl.textContent = r.capText; r.capEl.className = r.capCls || ''; r.capShown = r.capText; r.capClsShown = r.capCls; }
    r.capEl.style.opacity = r.capA > .004 ? (r.capA * .8).toFixed(3) : 0;
    r.hintEl.style.opacity = (!r.boomed && fx.B > 3 && t > .9 && t < fx.B - .5) ? 1 : 0;
  }

  // post-processing: bloom, chromatic split on the explosion, widescreen bars, film grain
  const grainCv = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 160; const x = cv.getContext('2d'), d = x.createImageData(160, 160); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() < .5 ? 0 : 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = Math.random() * 90; } x.putImageData(d, 0, 0); return cv; })();
  function offscreen(r, key, w, h) { let o = r[key]; if (!o) { const cv = document.createElement('canvas'); o = r[key] = { cv, x: cv.getContext('2d') }; } if (o.cv.width !== w || o.cv.height !== h) { o.cv.width = w; o.cv.height = h; } return o; }
  function postFX(r, t) {
    const fx = r.fx, c = r.ctx, cv = r.cv, tb = t - fx.B;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = 'none';
    const bl = offscreen(r, 'bloom', Math.max(1, Math.round(cv.width / 4)), Math.max(1, Math.round(cv.height / 4)));
    bl.x.globalCompositeOperation = 'copy';
    if (FILTER_OK) { bl.x.filter = 'blur(5px)'; bl.x.drawImage(cv, 0, 0, bl.cv.width, bl.cv.height); bl.x.filter = 'none'; }
    else { // blur by shrinking and growing again
      const sm = offscreen(r, 'bloom2', Math.max(1, Math.round(bl.cv.width / 4)), Math.max(1, Math.round(bl.cv.height / 4)));
      sm.x.globalCompositeOperation = 'copy'; sm.x.imageSmoothingEnabled = bl.x.imageSmoothingEnabled = true; bl.x.drawImage(cv, 0, 0, bl.cv.width, bl.cv.height); sm.x.drawImage(bl.cv, 0, 0, sm.cv.width, sm.cv.height); bl.x.drawImage(sm.cv, 0, 0, bl.cv.width, bl.cv.height);
    }
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = r.S.impact ? 0 : fx.cine ? .5 : .32; if (c.globalAlpha) c.drawImage(bl.cv, 0, 0, cv.width, cv.height);
    if (fx.cine && tb >= 0 && tb < .55) {
      const k = 1 - tb / .55, d = Math.round(11 * k * r.dpr), cp = offscreen(r, 'chroma', cv.width, cv.height);
      cp.x.globalCompositeOperation = 'copy'; cp.x.drawImage(cv, 0, 0);
      c.globalAlpha = .42 * k;
      if (FILTER_OK) {
        c.filter = 'sepia(1) saturate(9) hue-rotate(-45deg)'; c.drawImage(cp.cv, -d, 0);
        c.filter = 'sepia(1) saturate(9) hue-rotate(150deg)'; c.drawImage(cp.cv, d, 0);
        c.filter = 'none';
      } else { // tint two copies by multiplying, then keep their own alpha
        const tint = (key, col) => { const o = offscreen(r, key, cv.width, cv.height); o.x.globalCompositeOperation = 'copy'; o.x.drawImage(cp.cv, 0, 0); o.x.globalCompositeOperation = 'multiply'; o.x.fillStyle = col; o.x.fillRect(0, 0, cv.width, cv.height); o.x.globalCompositeOperation = 'destination-in'; o.x.drawImage(cp.cv, 0, 0); return o.cv; };
        c.drawImage(tint('chR', 'rgb(255,70,40)'), -d, 0); c.drawImage(tint('chB', 'rgb(40,190,255)'), d, 0);
      }
    }
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    const lb = fx.letterbox ? fx.letterbox(t) : 0;
    if (lb > .001) { const h = Math.round(r.H * .085 * lb * r.dpr); c.fillStyle = 'rgb(8,6,12)'; c.fillRect(0, 0, cv.width, h); c.fillRect(0, cv.height - h, cv.width, h); }
    if (fx.cine && tb < 2.4) { c.globalAlpha = .06 * (1 - lin(1.2, 2.4, tb)); c.fillStyle = c.createPattern(grainCv, 'repeat'); c.translate(Math.random() * 160, Math.random() * 160); c.fillRect(-160, -160, cv.width + 320, cv.height + 320); }
    c.restore();
  }

  function finish(r) {
    cancelAnimationFrame(r.raf);
    r.ctx.setTransform(1, 0, 0, 1, 0, 0); r.ctx.clearRect(0, 0, r.cv.width, r.cv.height); r.cv.style.display = 'none';
    for (const n of [r.app, r.card]) { n.style.translate = ''; n.style.rotate = ''; }
    r.app.classList.remove('fx-timestop', 'fx-timeskip'); delete lastCls['app-rootfx-timestop']; delete lastCls['app-rootfx-timeskip'];
    r.flashEl.style.opacity = 0; r.capEl.style.opacity = 0; r.hintEl.style.opacity = 0; r.done = true;
    window.removeEventListener('resize', onResize);
  }

  function frame(now) {
    const r = run; if (!r || r.done) return;
    r.raf = requestAnimationFrame(frame);
    if (r.t0 === null) r.t0 = now;
    const t = (now - r.t0) / 1000 + r.offset;
    try { render(r, t); } catch (e) { console.error('victory fx error', e); boom(r); finish(r); return; }
    if (t > r.fx.T) finish(r);
  }

  function play(kind, opts) {
    clear();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const makers = { gojo: makeGojo, maho: makeMaho, diavolo: makeDiavolo, giorno: makeGiorno }, k = makers[kind] ? kind : 'generic';
    const fx = cine(k, (makers[k] || makeGeneric)(opts), opts);
    const cv = el('victory-canvas'), m = el('modal');
    const r = run = { id: ++uid, fx, cv, ctx: cv.getContext('2d'), t0: null, offset: 0, boomed: false, done: false, reduced, raf: 0,
      app: el('app-root'), card: m.querySelector('.modal-card'), flashEl: el('victory-flash'), capEl: el('victory-caption'), hintEl: el('victory-hint'),
      S: {}, flashA: 0, flashRGB: '255,255,255', flashOn: false, capText: '', capCls: '', capA: 0, capShown: null, capClsShown: null };
    r.S.flash = (a, rgb) => { if (a > r.flashA) { r.flashA = a; r.flashRGB = rgb; } };
    r.S.cap = (text, a, cls) => { r.capText = text; r.capA = a; r.capCls = cls; };
    m.classList.add('victory-pending', 'fx-' + fx.kind);
    el('modal-tag').textContent = fx.tag;
    if (reduced) { setTimeout(() => { if (run === r) { boom(r); if (window.SFX) SFX.play('boom_' + fx.kind); } }, 120); return; }
    cv.style.display = 'block'; fit(r);
    window.addEventListener('resize', onResize);
    r.raf = requestAnimationFrame(frame);
    // failsafe: if animation frames are throttled (background tab) the card must still appear
    r.failsafe = setTimeout(() => { if (run === r && !r.boomed) boom(r); }, (fx.B + 1.5) * 1000);
  }

  function skip() {
    const r = run; if (!r || r.boomed || r.done || r.t0 === null) return;
    const t = (performance.now() - r.t0) / 1000 + r.offset, target = r.fx.B - .15;
    if (t < target) { r.offset += target - t; if (window.SFX) SFX.skip(r); }
  }

  function clear() {
    const r = run; run = null;
    if (r) { cancelAnimationFrame(r.raf); clearTimeout(r.failsafe); if (!r.done) finish(r); if (window.SFX) SFX.cut(r); }
    const m = el('modal'); if (!m) return;
    m.classList.remove('victory-pending', 'victory-reveal', 'fx-gojo', 'fx-maho', 'fx-diavolo', 'fx-giorno', 'fx-generic');
    const app = el('app-root'); app.style.translate = ''; app.style.rotate = ''; app.classList.remove('fx-timestop', 'fx-timeskip');
    const card = m.querySelector('.modal-card'); card.style.translate = ''; card.style.rotate = '';
    el('victory-canvas').style.display = 'none'; el('victory-flash').style.opacity = 0; el('victory-caption').style.opacity = 0; el('victory-hint').style.opacity = 0;
    for (const k in lastCls) delete lastCls[k];
  }

  document.addEventListener('pointerdown', e => { if (run && !run.boomed && el('modal').contains(e.target)) skip(); });
  document.addEventListener('keydown', e => { if (run && !run.boomed && (e.key === ' ' || e.key === 'Enter' || e.key === 'Escape')) { skip(); e.preventDefault(); } });

  return { play, clear, skip };
})();

function showModal(ic, ti, su) {
  const modal = document.getElementById('modal');
  document.getElementById('modal-icon').textContent = ic; document.getElementById('modal-title').textContent = ti; document.getElementById('modal-sub').textContent = su;
  Victory.clear();
  modal.classList.remove('hidden'); modal.classList.add('flex');
  if (ic === '🏆' || ic === '🏳️') Victory.play(gameEndingSpecial, { winner: /^White/.test(ti) ? 'w' : /^Black/.test(ti) ? 'b' : null, label: ic === '🏳️' ? 'Resignation' : /captured/.test(su) ? 'King Captured' : 'Checkmate' });
}

function checkGameOver() {
  const t = game.turn(), opp = oppOf(t);
  if (!hasKing(game,'b')) { isGameOver=true; showModal('🏆','White wins','The Black King was captured.'); return true; }
  if (!hasKing(game,'w')) { isGameOver=true; showModal('🏆','Black wins','The White King was captured.'); return true; }
  if (isSideCheckmated(game, t)) { isGameOver=true; showModal('🏆',`${cName(opp)} wins`,'Variant checkmate.'); return true; }
  if (!game.game_over()) return false;
  isGameOver = true;
  if (game.in_checkmate()) showModal('🏆',`${cName(opp)} wins`,'Checkmate.');
  else showModal('🤝','Draw','Game ended in a draw.');
  return true;
}

// ===================================================================
// 7b. BOARD ABILITY FX — canvas over the board, one rAF loop, squares
// resolved every frame so effects follow the board if it flips.
// ===================================================================
const BoardFX = (() => {
  const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lin = (a, b, v) => clamp((v - a) / (b - a)), lerp = (a, b, t) => a + (b - a) * t;
  const eOut = t => 1 - Math.pow(1 - clamp(t), 3), eIn = t => Math.pow(clamp(t), 3), eBack = t => { t = clamp(t); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
  const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  let cv = null, ctx = null, wrap = null, boardEl = null, fx = [], raf = 0, W = 0, dpr = 1, seedN = 1;
  const sprites = new Map();
  const sprite = rgb => { let s = sprites.get(rgb); if (s) return s; s = document.createElement('canvas'); s.width = s.height = 96; const x = s.getContext('2d'), g = x.createRadialGradient(48, 48, 0, 48, 48, 48); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.18, `rgba(${rgb},.95)`); g.addColorStop(.5, `rgba(${rgb},.3)`); g.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = g; x.fillRect(0, 0, 96, 96); sprites.set(rgb, s); return s; };
  const add = () => { ctx.globalCompositeOperation = 'lighter'; }, norm = () => { ctx.globalCompositeOperation = 'source-over'; };
  const glow = (x, y, r, rgb, a) => { if (a > .004 && r > .5) { ctx.globalAlpha = Math.min(1, a); ctx.drawImage(sprite(rgb), x - r, y - r, r * 2, r * 2); ctx.globalAlpha = 1; } };
  const ring = (x, y, r, w, rgb, a) => { if (a > .004 && r > .5) { ctx.globalAlpha = Math.min(1, a); ctx.lineWidth = Math.max(.5, w); ctx.strokeStyle = `rgb(${rgb})`; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; } };
  const line = (x0, y0, x1, y1, w, rgb, a) => { if (a > .004) { ctx.globalAlpha = Math.min(1, a); ctx.lineWidth = Math.max(.4, w); ctx.strokeStyle = `rgb(${rgb})`; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.globalAlpha = 1; } };
  const wash = (rgb, a) => { if (a > .004) { ctx.globalAlpha = a; ctx.fillStyle = `rgb(${rgb})`; ctx.fillRect(0, 0, W, W); ctx.globalAlpha = 1; } };
  const arcs = (x, y, r, w, rgb, a) => { if (a > .004) { ctx.globalAlpha = Math.min(1, a); ctx.lineWidth = w; ctx.strokeStyle = `rgb(${rgb})`; ctx.beginPath(); ctx.arc(x, y, r, -.75, .75); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, r, Math.PI - .75, Math.PI + .75); ctx.stroke(); ctx.globalAlpha = 1; } };
  const text = () => {}; // on-board text labels removed
  const makeSparks = (n, seed) => { const R = rng(seed); return Array.from({ length: n }, () => ({ a: R() * TAU, sp: .35 + R() * .9, sz: 1 + R() * 2.2, c: Math.floor(R() * 3) })); };
  const sparks = (x, y, list, t, life, reach, cols) => { if (t < 0 || t > life) return; const k = t / life; for (const p of list) { const d = reach * p.sp * eOut(k), d0 = reach * p.sp * eOut(Math.max(0, k - .07)); line(x + Math.cos(p.a) * d0, y + Math.sin(p.a) * d0, x + Math.cos(p.a) * d, y + Math.sin(p.a) * d, p.sz * (1 - k * .5), cols[p.c % cols.length], Math.pow(1 - k, 1.2)); } };
  const SQ = s => { const { r, c } = toRC(s), cell = W / 8, vr = orientation === 'w' ? r : 7 - r, vc = orientation === 'w' ? c : 7 - c; return [(vc + .5) * cell, (vr + .5) * cell]; };
  // Mahoraga's eight-handled Dharma Wheel: double rim, spokes, handles. `used` handles glow; `flash` marks the newest.
  const wheel = (x, y, R, rot, a, rgb = '253,224,71', used = 0, flash = -1, fl = 0) => {
    if (a <= .01 || R < 1) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.moveTo(R * .3, 0); ctx.arc(0, 0, R * .3, 0, TAU);
    for (let i = 0; i < 8; i++) { const an = -Math.PI / 2 + i * Math.PI / 4, ca = Math.cos(an), sa = Math.sin(an); ctx.moveTo(ca * R * .3, sa * R * .3); ctx.lineTo(ca * R * 1.3, sa * R * 1.3); }
    for (const [w, al] of [[R * .3, .12], [R * .14, .3], [R * .06, 1]]) { ctx.lineWidth = w; ctx.globalAlpha = al * a; ctx.strokeStyle = `rgb(${rgb})`; ctx.stroke(); }
    ctx.setLineDash([R * .12, R * .09]); ctx.lineWidth = R * .03; ctx.globalAlpha = .7 * a; ctx.beginPath(); ctx.arc(0, 0, R * .82, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    for (let i = 0; i < 8; i++) {
      const an = -Math.PI / 2 + i * Math.PI / 4, hx = Math.cos(an) * R * 1.42, hy = Math.sin(an) * R * 1.42, lit = i < used;
      if (lit) glow(hx, hy, R * (.38 + (i === flash ? .5 * fl : 0)), '255,243,199', a * (i === flash ? .7 + .3 * fl : .55));
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(an + Math.PI / 2); ctx.globalAlpha = a;
      ctx.fillStyle = lit ? 'rgb(255,255,255)' : `rgb(${rgb})`; ctx.fillRect(-R * .16, -R * .11, R * .32, R * .22); ctx.restore();
    }
    ctx.restore(); ctx.globalAlpha = 1;
  };


  const EFX = {
    // Gojo: Blue + Red converge on Gojo, then a Hollow Purple beam erases the ray
    purple({ from, line: ray, hits }) {
      const sp = makeSparks(36, seedN++);
      return { dur: 1.75, shake: t => t > .38 ? 8 * Math.exp(-(t - .38) * 5) : 0, draw(t) {
        const C = W / 8, [fx0, fy0] = SQ(from), last = SQ(ray[ray.length - 1]);
        let dx = last[0] - fx0, dy = last[1] - fy0; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L; const Lt = L + C * .6;
        add(); ctx.lineCap = 'round';
        if (t < .45) {
          const k = eIn(lin(0, .38, t)), d = C * 1.15 * (1 - k), an = k * TAU * 1.2, a = lin(0, .08, t);
          const bx = fx0 + Math.cos(Math.PI + an) * d, by = fy0 + Math.sin(Math.PI + an) * d, rx = fx0 + Math.cos(an) * d, ry = fy0 + Math.sin(an) * d;
          glow(bx, by, C * .55, '96,165,250', a); glow(bx, by, C * .2, '219,234,254', a); glow(rx, ry, C * .55, '248,113,113', a); glow(rx, ry, C * .2, '254,226,226', a);
        }
        const core = lin(.3, .4, t) * (1 - lin(.9, 1.4, t));
        glow(fx0, fy0, C * (.7 + .15 * Math.sin(t * 40)), '168,85,247', core); glow(fx0, fy0, C * .3, '255,255,255', core);
        const head = eOut(lin(.38, .62, t)), th = C * .32 * lin(.38, .45, t) * (1 - lin(.8, 1.4, t));
        if (th > .5) {
          const hx = fx0 + dx * Lt * head, hy = fy0 + dy * Lt * head;
          for (const [w, rgb, a] of [[th * 2.6, '126,34,206', .25], [th * 1.6, '168,85,247', .55], [th * .9, '233,213,255', .9], [th * .35, '255,255,255', 1]]) line(fx0, fy0, hx, hy, w, rgb, a);
          glow(hx, hy, C * .75, '196,132,252', .9 * (1 - lin(.6, .75, t)));
        }
        hits.forEach(h => {
          const [x, y] = SQ(h), d = clamp(Math.hypot(x - fx0, y - fy0) / Lt), tt = t - (.38 + .24 * (1 - Math.cbrt(1 - d)));
          if (tt < 0) return; const k = lin(0, .6, tt);
          ring(x, y, C * (.2 + .9 * eOut(k)), 3 * (1 - k) + 1, '233,213,255', 1 - k); glow(x, y, C * .9, '196,132,252', 1 - lin(0, .5, tt));
          sparks(x, y, sp, tt, .7, C * 1.4, ['233,213,255', '168,85,247', '255,255,255']);
        });
        wash('126,34,206', .2 * lin(.38, .45, t) * (1 - lin(.6, 1.3, t)));
      } };
    },
    // Gojo: Unlimited Void floods the board, then condenses onto the 3x3 domain
    void({ center }) {
      const R = rng(seedN++), stars = Array.from({ length: 130 }, () => ({ a: R() * TAU, r: Math.sqrt(R()), s: .5 + R() * 1.6, ph: R() * TAU }));
      return { dur: 2.2, shake: t => t < .5 ? 4 * lin(0, .1, t) * (1 - lin(.1, .5, t)) : 0, draw(t) {
        const C = W / 8, [x, y] = SQ(center), Rmax = W * 1.45, grow = eOut(lin(0, .5, t)), shrink = eIn(lin(1.05, 1.6, t));
        const rad = lerp(lerp(C * .2, Rmax, grow), C * 1.55, shrink), a = 1 - lin(1.75, 2.2, t);
        if (a <= 0) return;
        ctx.save(); ctx.beginPath(); ctx.arc(x, y, rad, 0, TAU); ctx.clip();
        const g = ctx.createRadialGradient(x, y, 0, x, y, rad); g.addColorStop(0, `rgba(49,46,129,${.92 * a})`); g.addColorStop(.6, `rgba(8,10,30,${.9 * a})`); g.addColorStop(1, `rgba(2,3,12,${.95 * a})`);
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, W); add();
        for (const s of stars) { const sr = s.r * W * .9, an = s.a + t * .35 * (1.2 - s.r); glow(x + Math.cos(an) * sr, y + Math.sin(an) * sr, s.s * 3.2, '191,219,254', (.45 + .55 * Math.sin(t * 5 + s.ph)) * .9 * a); }
        for (let k = 0; k < 4; k++) { ctx.save(); ctx.translate(x, y); ctx.rotate(t * (.6 + k * .25) + k); ctx.scale(1, .42); ctx.globalAlpha = .35 * a; ctx.strokeStyle = k % 2 ? 'rgb(129,140,248)' : 'rgb(125,211,252)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(0, 0, C * (.7 + k * .55), 0, TAU * .7); ctx.stroke(); ctx.restore(); }
        glow(x, y, C * .5, '224,242,254', .7 * a);
        ctx.restore(); add();
        ring(x, y, rad, 3, '125,211,252', .9 * a); ring(x, y, rad + 4, 9, '99,102,241', .25 * a);
        wash('224,242,254', .5 * (1 - lin(0, .25, t)));
      } };
    },
    // Mahoraga: the Dharma Wheel appears over him and clicks a turn
    adapt({ sq, piece }) {
      const sp = makeSparks(26, seedN++);
      return { dur: 1.5, shake: t => t > .12 ? 3.5 * Math.exp(-(t - .12) * 8) : 0, draw(t) {
        const C = W / 8, [x, y] = SQ(sq), wy = y - C * .85 < C * .5 ? y + C * .85 : y - C * .85, R = C * .34 * eBack(lin(0, .18, t)), a = 1 - lin(1.15, 1.5, t), rot = Math.PI / 4 * eBack(lin(.14, .44, t));
        const owner = ['w','b'].find(c => maho[c]?.sq === sq), used = owner ? 8 - maho[owner].charges : 0, fl = Math.exp(-Math.max(0, t - .42) * 5) * (t > .42 ? 1 : 0);
        add(); glow(x, wy, R * 2.6, '245,158,11', .6 * a); wheel(x, wy, R, rot, a, '253,224,71', used, used - 1, fl); glow(x, wy, R * .5, '255,243,199', a);
        for (let i = 0; i < 8; i++) { const an = -Math.PI / 2 + i * Math.PI / 4, q = lin(.14, .7, t), r0 = C * .42, r1 = r0 + C * .45 * eOut(q); line(x + Math.cos(an) * r0, y + Math.sin(an) * r0, x + Math.cos(an) * r1, y + Math.sin(an) * r1, 2.2, '253,224,71', (1 - q) * .8); }
        const k = lin(.12, .8, t); ring(x, y, C * (.3 + .9 * eOut(k)), 3 * (1 - k) + .5, '253,224,71', (1 - k) * a);
        glow(x, y, C * .85, '245,158,11', .5 * (1 - lin(.1, .7, t)));
        sparks(x, wy, sp, t - .14, .7, C * 1.1, ['255,243,199', '253,224,71', '251,146,60']);
        text(`ADAPTED · ${TNAMES[piece] || piece}`, x, y + C * .1 - C * .45 * eOut(lin(.15, 1.2, t)), C * .2, '#fde68a', a * lin(.12, .25, t));
      } };
    },
    // Mahoraga capture: Sword of Extermination slash
    slash({ sq }) {
      const sp = makeSparks(24, seedN++);
      return { dur: .8, shake: t => 4 * Math.exp(-t * 9), draw(t) {
        const C = W / 8, [x, y] = SQ(sq), head = eOut(lin(0, .14, t)), w = C * .16 * (1 - lin(.15, .65, t)), a = 1 - lin(.5, .8, t);
        add(); ctx.lineCap = 'round';
        const x0 = x - C * .9, y0 = y - C * .7, x1 = x + C * .9, y1 = y + C * .7, hx = lerp(x0, x1, head), hy = lerp(y0, y1, head);
        for (const [m, rgb, al] of [[3, '251,146,60', .3], [1.6, '253,224,71', .6], [.6, '255,251,235', 1]]) line(x0, y0, hx, hy, w * m + .5, rgb, al * a);
        glow(x, y, C * .9, '253,224,71', .7 * (1 - lin(0, .4, t))); sparks(x, y, sp, t - .05, .6, C * 1.2, ['255,243,199', '253,224,71', '251,146,60']);
      } };
    },
    // Doppio <-> Diavolo
    kcSwitch({ sq, toDiavolo }) {
      const sp = makeSparks(30, seedN++);
      return { dur: 1.3, shake: t => toDiavolo && t < .45 ? 5 * (1 - lin(0, .45, t)) : 0, draw(t) {
        const C = W / 8, [x, y] = SQ(sq), a = 1 - lin(.9, 1.3, t); add();
        if (toDiavolo) {
          glow(x, y, C * 1.6 * eOut(lin(0, .3, t)), '244,63,94', .8 * a);
          const k = lin(0, .6, t); ring(x, y, C * (.2 + 1.5 * eOut(k)), 4 * (1 - k) + 1, '254,205,211', 1 - k);
          sparks(x, y, sp, t, .8, C * 1.5, ['244,63,94', '254,226,226', '255,255,255']);
          { const q = eOut(lin(0, .55, t)), R0 = C * (.4 + 1.3 * q), la = (1 - lin(.25, .9, t)) * .75, st = C * .22;
            ctx.save(); ctx.beginPath(); ctx.arc(x, y, R0, 0, TAU); ctx.clip(); ctx.translate(x, y); ctx.rotate(Math.PI / 4);
            ctx.globalAlpha = la; ctx.strokeStyle = 'rgb(253,164,175)'; ctx.lineWidth = 1.2; ctx.beginPath();
            for (let v = -R0 * 1.5; v <= R0 * 1.5; v += st) { ctx.moveTo(v, -R0 * 1.5); ctx.lineTo(v, R0 * 1.5); ctx.moveTo(-R0 * 1.5, v); ctx.lineTo(R0 * 1.5, v); }
            ctx.stroke(); ctx.restore(); ctx.globalAlpha = 1; ring(x, y, R0, 2, '244,63,94', la); }
          if (t < .45) { const g = rng(Math.floor(t * 30) + 3); for (let i = 0; i < 8; i++) { ctx.globalAlpha = .55 * (1 - t / .45); ctx.fillStyle = g() < .5 ? 'rgb(244,63,94)' : 'rgb(255,255,255)'; ctx.fillRect(x - C * 2 + g() * C, y + (g() - .5) * C * 2.4, C * (1.5 + g() * 2.5), 2 + g() * C * .12); } ctx.globalAlpha = 1; }
          text('KING CRIMSON', x, y - C * .78, C * .2, '#fecdd3', lin(.05, .15, t) * a);
        } else {
          glow(x, y, C * .9, '251,113,133', .45 * a);
          for (let i = 0; i < 3; i++) { const p = lin(i * .15, i * .15 + .75, t); if (p > 0 && p < 1) arcs(x, y, C * (.35 + .8 * eOut(p)), 2.5, '254,205,211', (1 - p) * .9); }
          text('TURURURURU…', x, y - C * .78, C * .18, '#fecdd3', lin(.05, .15, t) * a);
        }
      } };
    },
    // Doppio pawn swap: a phone call links the two squares
    swap({ from, to }) {
      return { dur: 1.3, draw(t) {
        const C = W / 8, [ax, ay] = SQ(from), [bx, by] = SQ(to), k = eOut(lin(0, .4, t)), a = 1 - lin(.9, 1.3, t), ex = lerp(ax, bx, k), ey = lerp(ay, by, k);
        add(); ctx.lineCap = 'round'; line(ax, ay, ex, ey, 7, '16,185,129', .3 * a);
        ctx.setLineDash([5, 6]); ctx.lineDashOffset = -t * 70; line(ax, ay, ex, ey, 2, '209,250,229', .9 * a); ctx.setLineDash([]);
        for (let j = 0; j < 3; j++) { const p = (t * 1.5 + j / 3) % 1; glow(lerp(ax, bx, p * k), lerp(ay, by, p * k), C * .22, '110,231,183', a); }
        [[ax, ay, 0], [bx, by, .25]].forEach(([x, y, d]) => { glow(x, y, C * .8, '16,185,129', .45 * a * lin(d, d + .1, t)); for (let i = 0; i < 2; i++) { const p = lin(d + i * .2, d + i * .2 + .7, t); if (p > 0 && p < 1) arcs(x, y, C * (.35 + .6 * eOut(p)), 2.2, '209,250,229', (1 - p)); } });
      } };
    },
    // Epitaph: an eye opens, then the fated move flickers into place and locks
    epitaph({ from, to }) {
      return { dur: 1.9, draw(t) {
        const C = W / 8, cx = W / 2, cy = W * .28, eA = lin(0, .15, t) * (1 - lin(.7, 1.0, t)), open = eOut(lin(.05, .35, t));
        if (eA > .01) {
          norm(); ctx.save(); ctx.globalAlpha = eA * .9; ctx.translate(cx, cy);
          const ew = C * 1.5, eh = C * .75 * open;
          ctx.beginPath(); ctx.moveTo(-ew, 0); ctx.quadraticCurveTo(0, -eh * 2, ew, 0); ctx.quadraticCurveTo(0, eh * 2, -ew, 0); ctx.closePath();
          ctx.fillStyle = 'rgba(40,0,12,.9)'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgb(251,113,133)'; ctx.stroke(); ctx.clip();
          ctx.fillStyle = 'rgb(225,29,72)'; ctx.beginPath(); ctx.arc(0, 0, C * .5, 0, TAU); ctx.fill(); ctx.fillStyle = '#1a0006'; ctx.beginPath(); ctx.ellipse(0, 0, C * .12, C * .34, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-C * .16, -C * .16, C * .07, 0, TAU); ctx.fill();
          ctx.restore(); add(); glow(cx, cy, C * 2, '244,63,94', .35 * eA);
        }
        if (!from || !to) return;
        const [ax, ay] = SQ(from), [bx, by] = SQ(to), k = eOut(lin(.55, .95, t)), a = (1 - lin(1.45, 1.9, t)) * (Math.floor(t * 22) % 5 ? 1 : .35);
        if (k <= 0) return; add(); ctx.lineCap = 'round';
        const ex = lerp(ax, bx, k), ey = lerp(ay, by, k), ang = Math.atan2(by - ay, bx - ax);
        line(ax, ay, ex, ey, 10, '244,63,94', .3 * a); line(ax, ay, ex, ey, 3.5, '254,205,211', a);
        if (k > .97) { const hs = C * .28; line(ex, ey, ex - Math.cos(ang - .5) * hs, ey - Math.sin(ang - .5) * hs, 3.5, '254,205,211', a); line(ex, ey, ex - Math.cos(ang + .5) * hs, ey - Math.sin(ang + .5) * hs, 3.5, '254,205,211', a); }
        glow(ax, ay, C * .6, '244,63,94', .5 * a);
        const lk = eBack(lin(.9, 1.1, t)); if (lk > 0) { const s = C * .5 * (1.6 - .6 * lk), L = C * .16; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy]) => { line(bx + sx * s, by + sy * s, bx + sx * s - sx * L, by + sy * s, 3, '255,255,255', a); line(bx + sx * s, by + sy * s, bx + sx * s, by + sy * s - sy * L, 3, '255,255,255', a); }); glow(bx, by, C * .8, '244,63,94', .6 * a); }
        text('FATE LOCKED', bx, by - C * .75, C * .17, '#fecdd3', lin(.95, 1.05, t) * a);
      } };
    },
    // King Crimson: time is erased across the whole board
    timeErase() {
      const R = rng(seedN++), cracks = Array.from({ length: 14 }, (_, i) => { let an = i * TAU / 14 + (R() - .5) * .3, x = 0, y = 0; const pts = [[0, 0]]; for (let j = 0; j < 7; j++) { an += (R() - .5) * .7; x += Math.cos(an) * .1; y += Math.sin(an) * .1; pts.push([x, y]); } return pts; });
      const setF = f => { if (boardEl.style.filter !== f) boardEl.style.filter = f; };
      return { dur: 1.9, shake: t => t < 1.1 ? 1.2 * lin(.1, .3, t) : 7 * (1 - lin(1.1, 1.6, t)),
        end() { boardEl.style.filter = ''; },
        draw(t) {
          setF(t < .1 ? 'invert(1) hue-rotate(180deg) contrast(1.2)' : t < 1.15 ? 'grayscale(1) contrast(1.3) brightness(.8)' : (t < 1.22 ? 'invert(1) hue-rotate(180deg)' : ''));
          const cx = W / 2, cy = W / 2, Rc = W * .3 * eBack(lin(0, .25, t)), a = 1 - lin(1.15, 1.45, t);
          norm(); wash('60,0,12', .4 * lin(0, .1, t) * (1 - lin(1.2, 1.8, t)));
          add();
          if (a > .01) {
            ring(cx, cy, Rc, 4, '254,226,226', .9 * a); ring(cx, cy, Rc * 1.08, 1.5, '244,63,94', .7 * a);
            for (let i = 0; i < 60; i++) { const an = i * TAU / 60, L = i % 5 ? .06 : .14; line(cx + Math.cos(an) * Rc * (1 - L), cy + Math.sin(an) * Rc * (1 - L), cx + Math.cos(an) * Rc, cy + Math.sin(an) * Rc, i % 5 ? 1 : 2.5, '255,255,255', .8 * a); }
            const m = eIn(lin(.1, 1.1, t)) * 7;
            for (let k = 6; k >= 0; k--) { const am = -Math.PI / 2 + TAU * (m - k * .035); line(cx, cy, cx + Math.cos(am) * Rc * .86, cy + Math.sin(am) * Rc * .86, 4 - k * .45, '244,63,94', (k ? .1 : 1) * a); }
            const ah = -Math.PI / 2 + TAU * m / 12; line(cx, cy, cx + Math.cos(ah) * Rc * .52, cy + Math.sin(ah) * Rc * .52, 6, '254,226,226', a); glow(cx, cy, Rc * .18, '255,255,255', a);
            text('TIME ERASED', cx, cy + Rc + W * .06, W * .045, '#fecdd3', lin(.15, .3, t) * a);
          }
          const cp = eOut(lin(1.1, 1.45, t)), ca = 1 - lin(1.4, 1.9, t);
          if (cp > 0 && ca > 0) for (const pts of cracks) { ctx.beginPath(); ctx.moveTo(cx, cy); const n = Math.max(1, Math.floor(cp * (pts.length - 1))); for (let j = 1; j <= n; j++) ctx.lineTo(cx + pts[j][0] * W, cy + pts[j][1] * W); ctx.globalAlpha = ca * .35; ctx.strokeStyle = 'rgb(244,63,94)'; ctx.lineWidth = 7; ctx.stroke(); ctx.globalAlpha = ca; ctx.strokeStyle = 'rgb(255,255,255)'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.globalAlpha = 1; }
          if (t > 1.1) { const k = lin(1.1, 1.7, t); ring(cx, cy, W * (.05 + .7 * eOut(k)), 5 * (1 - k) + 1, '244,63,94', 1 - k); }
        } };
    },
    // Diavolo teleports into the Blind Spot
    blindSpot({ from, to }) {
      const sp = makeSparks(28, seedN++);
      return { dur: 1.05, shake: t => t > .22 ? 4 * Math.exp(-(t - .22) * 8) : 0, draw(t) {
        const C = W / 8, [ax, ay] = SQ(from), [bx, by] = SQ(to); add(); ctx.lineCap = 'round';
        for (let i = 0; i < 4; i++) { const g = 1 - lin(i * .06, .45 + i * .06, t); glow(lerp(ax, bx, i * .12), lerp(ay, by, i * .12), C * .5, '244,63,94', .5 * g); }
        const k = eOut(lin(.05, .22, t)), sa = 1 - lin(.25, .6, t);
        line(ax, ay, lerp(ax, bx, k), lerp(ay, by, k), C * .22, '244,63,94', .4 * sa); line(ax, ay, lerp(ax, bx, k), lerp(ay, by, k), C * .06, '255,255,255', .9 * sa);
        const tt = t - .22; if (tt > 0) { const q = lin(0, .7, tt); ring(bx, by, C * (.2 + 1.1 * eOut(q)), 4 * (1 - q) + 1, '254,205,211', 1 - q); glow(bx, by, C, '244,63,94', .8 * (1 - lin(0, .5, tt))); sparks(bx, by, sp, tt, .7, C * 1.3, ['244,63,94', '254,226,226', '255,255,255']); }
        text('BLIND SPOT', bx, by - C * .75, C * .17, '#fecdd3', lin(.2, .3, t) * (1 - lin(.8, 1.05, t)));
      } };
    },
    // Diavolo capture: the donut punch
    donut({ sq }) {
      return { dur: 1.1, shake: t => t > .28 ? 6 * Math.exp(-(t - .28) * 7) : 0, draw(t) {
        const C = W / 8, [x, y] = SQ(sq), dr = C * (1.6 - 1.15 * eIn(lin(0, .28, t))), a = 1 - lin(.75, 1.1, t);
        add(); ring(x, y, dr, C * .16, '244,63,94', .8 * a); ring(x, y, dr, C * .05, '255,255,255', a);
        if (t > .28) {
          const k = lin(.28, .9, t); norm(); const hr = C * .36 * eOut(lin(.28, .38, t)), g = ctx.createRadialGradient(x, y, 0, x, y, hr * 1.4);
          g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(.7, `rgba(0,0,0,${.9 * a})`); g.addColorStop(1, 'rgba(244,63,94,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, hr * 1.4, 0, TAU); ctx.fill();
          add(); for (let i = 0; i < 16; i++) { const an = i * TAU / 16 + .2, r0 = C * (.5 + .5 * eOut(k)), r1 = r0 + C * .5 * (1 - k); line(x + Math.cos(an) * r0, y + Math.sin(an) * r0, x + Math.cos(an) * r1, y + Math.sin(an) * r1, 2, '255,255,255', (1 - k) * .9); }
          ring(x, y, C * (.4 + 1.2 * eOut(k)), 3 * (1 - k) + .5, '251,113,133', 1 - k);
        }
      } };
    },
    // Doppio ambush: "No one shall know my identity!"
    ambush({ sq }) {
      const sp = makeSparks(34, seedN++);
      return { dur: 1.5, shake: t => 6 * Math.exp(-t * 5), draw(t) {
        const C = W / 8, [x, y] = SQ(sq), a = 1 - lin(1.1, 1.5, t); add();
        [0, .12].forEach(d => { const k = lin(d, d + .8, t); ring(x, y, C * (.3 + 2 * eOut(k)), 5 * (1 - k) + 1, d ? '255,255,255' : '244,63,94', 1 - k); });
        for (let i = 0; i < 12; i++) { const an = i * TAU / 12, k = eOut(lin(0, .3, t)), r1 = C * (.4 + 1.1 * k); line(x + Math.cos(an) * C * .35, y + Math.sin(an) * C * .35, x + Math.cos(an) * r1, y + Math.sin(an) * r1, 3 * (1 - lin(.2, .7, t)), '254,205,211', 1 - lin(.2, .7, t)); }
        glow(x, y, C * 1.4, '244,63,94', .8 * (1 - lin(0, .6, t))); sparks(x, y, sp, t, .9, C * 1.7, ['244,63,94', '254,226,226', '255,255,255']);
        [-1, 1].forEach((s, i) => text('ゴ', x + s * C * .9, y - C * (.3 + .5 * eOut(lin(.1, 1.3, t))) - i * C * .15, C * .4, '#fecdd3', lin(.08, .2, t) * a));
        text('AMBUSH!', x, y + C * .8, C * .2, '#fecdd3', lin(.05, .15, t) * a);
      } };
    },
    // Giorno: Golden Experience gives life — a vine grows to the square and blooms
    life({ from, to }) {
      const sp = makeSparks(26, seedN++), R = rng(seedN++), leaves = Array.from({ length: 7 }, (_, i) => ({ k: (i + 1) / 8, s: R() < .5 ? -1 : 1, rot: R() * 6 }));
      return { dur: 1.6, draw(t) {
        const C = W / 8, [ax, ay] = SQ(from), [bx, by] = SQ(to), mx = (ax + bx) / 2 + (by - ay) * .35, my = (ay + by) / 2 - (bx - ax) * .35;
        const k = eOut(lin(0, .45, t)), a = 1 - lin(1.15, 1.6, t), P = q => { const m = 1 - q; return [m * m * ax + 2 * m * q * mx + q * q * bx, m * m * ay + 2 * m * q * my + q * q * by]; };
        norm(); ctx.lineCap = 'round'; ctx.globalAlpha = a; ctx.beginPath(); for (let i = 0; i <= 24; i++) { const [x, y] = P(k * i / 24); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.strokeStyle = 'rgb(22,101,52)'; ctx.lineWidth = C * .09; ctx.stroke(); ctx.strokeStyle = 'rgb(74,222,128)'; ctx.lineWidth = C * .035; ctx.stroke(); ctx.globalAlpha = 1;
        leaves.forEach(l => { if (l.k > k) return; const [x, y] = P(l.k), s = C * .16 * eBack(lin(l.k * .45, l.k * .45 + .2, t)); ctx.save(); ctx.translate(x, y); ctx.rotate(l.rot); ctx.globalAlpha = a; ctx.fillStyle = 'rgb(34,197,94)'; ctx.beginPath(); ctx.ellipse(s * .6 * l.s, 0, s * .7, s * .32, 0, 0, TAU); ctx.fill(); ctx.restore(); });
        add(); glow(ax, ay, C * .8, '250,204,21', .6 * (1 - lin(0, .5, t)));
        const bl = eBack(lin(.4, .75, t));
        if (bl > 0) {
          glow(bx, by, C * 1.3, '250,204,21', .7 * a); glow(bx, by, C * .8, '134,239,172', .5 * a);
          norm(); ctx.save(); ctx.translate(bx, by); ctx.rotate(t * .8); ctx.globalAlpha = a;
          for (let i = 0; i < 6; i++) { ctx.rotate(TAU / 6); ctx.fillStyle = i % 2 ? 'rgb(251,207,232)' : 'rgb(254,240,138)'; ctx.beginPath(); ctx.ellipse(C * .22 * bl, 0, C * .2 * bl, C * .1 * bl, 0, 0, TAU); ctx.fill(); }
          ctx.fillStyle = 'rgb(250,204,21)'; ctx.beginPath(); ctx.arc(0, 0, C * .09 * bl, 0, TAU); ctx.fill(); ctx.restore(); add();
          sparks(bx, by, sp, t - .45, .9, C * 1.2, ['254,240,138', '134,239,172', '255,255,255']);
          for (let i = 0; i < 5; i++) { const an = i * TAU / 5 + t * 1.6, d = C * (.3 + .75 * eOut(lin(.45, 1.4, t))); drawLadybug(ctx, bx + Math.cos(an) * d, by + Math.sin(an) * d * .8, C * .09, an + Math.PI / 2, a * lin(.45, .55, t)); }
          add();
        }
      } };
    },
    // Giorno: Life Reflection — a living frog guards the piece
    ward({ sq }) {
      return { dur: 1.4, draw(t) {
        const C = W / 8, [x, y] = SQ(sq), a = 1 - lin(1.0, 1.4, t), hop = Math.abs(Math.sin(t * 7)) * C * .25 * (1 - lin(.6, 1.2, t));
        add(); for (let i = 0; i < 3; i++) { const p = lin(i * .18, i * .18 + .8, t); ring(x, y, C * (.25 + .7 * eOut(p)), 2.5 * (1 - p) + .5, '134,239,172', (1 - p) * .9); }
        glow(x, y, C * .9, '74,222,128', .5 * a);
        drawFrog(ctx, x, y - C * .15 - hop, C * .3 * eBack(lin(0, .2, t)), a);
      } };
    },
    // Giorno: the damage bounces back onto the attacker
    reflect({ sq }) {
      const sp = makeSparks(30, seedN++);
      return { dur: 1.1, shake: t => 6 * Math.exp(-t * 7), draw(t) {
        const C = W / 8, [x, y] = SQ(sq), a = 1 - lin(.7, 1.1, t); add();
        ring(x, y, C * (1.6 - 1.3 * eIn(lin(0, .35, t))), 4, '134,239,172', 1 - lin(.3, .4, t));
        if (t > .32) { const q = lin(.32, 1, t); ring(x, y, C * (.2 + 1.4 * eOut(q)), 4 * (1 - q) + 1, '250,204,21', 1 - q); glow(x, y, C * 1.2, '250,204,21', .8 * (1 - lin(.32, .8, t))); sparks(x, y, sp, t - .32, .7, C * 1.4, ['254,240,138', '134,239,172', '255,255,255']); }
        drawFrog(ctx, x, y - C * .55, C * .22, a * lin(0, .1, t));
      } };
    },
    // Giorno: the Stand Arrow pierces Golden Experience — Requiem awakens
    requiem({ sq }) {
      const sp = makeSparks(40, seedN++), R = rng(seedN++), bugs = Array.from({ length: 10 }, () => ({ a: R() * TAU, sp: .5 + R() * .8, spin: (R() - .5) * 4 }));
      return { dur: 2.4, shake: t => t > .35 && t < 1.3 ? 7 * Math.exp(-(t - .35) * 4) : 0, draw(t) {
        const C = W / 8, [x, y] = SQ(sq), a = 1 - lin(1.9, 2.4, t);
        if (t < .5) { const k = eIn(lin(0, .35, t)), sx = x < W / 2 ? W + C : -C, sy = -C * 1.2, ang = Math.atan2(y - sy, x - sx); drawStandArrow(ctx, lerp(sx, x, k), lerp(sy, y, k), C * 1.4, ang, 1 - lin(.38, .5, t)); }
        add();
        if (t > .35) {
          const q = lin(.35, 2.2, t);
          wash('254,240,138', .45 * (1 - lin(.35, .6, t)));
          const w = C * .9 * eOut(lin(.35, .55, t)) * (1 - .6 * lin(.8, 2.2, t)), yy = clamp(y / W, .02, .98), g = ctx.createLinearGradient(0, 0, 0, W);
          g.addColorStop(0, 'rgba(250,204,21,0)'); g.addColorStop(clamp(yy - .25), `rgba(250,204,21,${.55 * a})`); g.addColorStop(yy, `rgba(255,255,255,${.9 * a})`); g.addColorStop(clamp(yy + .25), `rgba(250,204,21,${.55 * a})`); g.addColorStop(1, 'rgba(250,204,21,0)');
          ctx.fillStyle = g; ctx.fillRect(x - w / 2, 0, w, W);
          for (let i = 0; i < 3; i++) { const p = lin(.35 + i * .2, 1.3 + i * .2, t); ring(x, y, C * (.3 + 2 * eOut(p)), 4 * (1 - p) + .5, '254,240,138', 1 - p); }
          const hr = C * .5 * eBack(lin(.5, .9, t)), hy = y - C * .62 < C * .4 ? y + C * .62 : y - C * .62;
          ctx.save(); ctx.translate(x, hy); ctx.rotate(t * 1.5); ctx.setLineDash([C * .08, C * .05]); ring(0, 0, hr, 3, '250,204,21', a); ctx.setLineDash([]); ctx.restore();
          glow(x, y, C * 1.6, '250,204,21', .7 * a);
          sparks(x, y, sp, t - .35, 1.1, C * 2, ['254,240,138', '250,204,21', '255,255,255']);
          bugs.forEach(bg => { const d = C * (.3 + bg.sp * 1.6 * eOut(q)), an = bg.a + q * bg.spin; drawLadybug(ctx, x + Math.cos(an) * d, y + Math.sin(an) * d, C * .1, an + Math.PI / 2, a * lin(.4, .5, t)); });
        }
      } };
    },
    // Giorno Requiem: MUDA MUDA MUDA barrage, then the finishing punch
    muda({ from, to }) {
      const R = rng(seedN++), hits = Array.from({ length: 16 }, (_, i) => ({ t: .8 * Math.pow(i / 16, .75), ox: (R() - .5) * .9, oy: (R() - .5) * .9, s: .3 + R() * .2 })), sp = makeSparks(36, seedN++);
      return { dur: 1.5, shake: t => t < .85 ? 3 + 2 * Math.sin(t * 60) : 9 * Math.exp(-(t - .85) * 6), draw(t) {
        const C = W / 8, [ax, ay] = SQ(from), [bx, by] = SQ(to), ang = Math.atan2(by - ay, bx - ax), a = 1 - lin(1.15, 1.5, t);
        add(); glow(ax, ay, C, '250,204,21', .5 * a);
        hits.forEach(h => {
          const dt = t - h.t; if (dt < 0 || dt > .22) return; const k = dt / .22, x = bx + h.ox * C - Math.cos(ang) * C * .5 * (1 - k), y = by + h.oy * C - Math.sin(ang) * C * .5 * (1 - k);
          drawGoldFist(ctx, x, y, C * h.s, ang, 1 - k); add(); glow(x + Math.cos(ang) * C * .3, y + Math.sin(ang) * C * .3, C * .35, '255,255,255', (1 - k) * .8);
        });
        if (t > .85) {
          const q = lin(.85, 1.4, t);
          drawGoldFist(ctx, bx - Math.cos(ang) * C * .4, by - Math.sin(ang) * C * .4, C * .55 * eBack(lin(.85, .95, t)), ang, 1 - lin(1.0, 1.3, t)); add();
          ring(bx, by, C * (.2 + 1.6 * eOut(q)), 5 * (1 - q) + 1, '250,204,21', 1 - q); glow(bx, by, C * 1.3, '255,255,255', .9 * (1 - lin(.85, 1.1, t)));
          sparks(bx, by, sp, t - .85, .6, C * 1.6, ['254,240,138', '250,204,21', '255,255,255']);
        }
      } };
    },
    // Giorno Requiem: Return to Zero — the attack rewinds back to where it started
    rtz({ from, to }) {
      return { dur: 1.5, draw(t) {
        const C = W / 8, [ax, ay] = SQ(from), [bx, by] = SQ(to), a = 1 - lin(1.15, 1.5, t); add();
        for (let i = 0; i < 6; i++) { const k = eOut(lin(.1 + i * .04, .7 + i * .04, t)); glow(lerp(bx, ax, k), lerp(by, ay, k), C * .45, '250,204,21', .55 * (1 - i / 6) * a); }
        for (let i = 0; i < 4; i++) { const p = lin(i * .1, .8 + i * .1, t); ctx.save(); ctx.translate(bx, by); ctx.rotate(-t * 6 - i); ctx.setLineDash([C * .1, C * .07]); ring(0, 0, C * (1.6 - 1.4 * eOut(p)), 2.5, i % 2 ? '255,255,255' : '250,204,21', (1 - p) * a); ctx.setLineDash([]); ctx.restore(); }
        glow(bx, by, C * .9, '250,204,21', .6 * a);
        const z = eBack(lin(.6, .85, t)); if (z > 0) { ctx.save(); ctx.translate(ax, ay); ctx.scale(.75, 1); ring(0, 0, C * .32 * z, C * .08, '254,240,138', a); ctx.restore(); glow(ax, ay, C * .8, '250,204,21', .6 * a * lin(.6, .7, t)); }
      } };
    },
    // Doppio promotes: Boss Ascension
    ascend({ sq }) {
      return { dur: 1.7, shake: t => t < .5 ? 3 * lin(0, .1, t) : 0, draw(t) {
        const C = W / 8, [x, y] = SQ(sq), a = 1 - lin(1.2, 1.7, t), w = C * .8 * eOut(lin(0, .25, t)) * (1 - .5 * lin(.6, 1.7, t));
        add(); const yy = clamp(y / W, .02, .98), g = ctx.createLinearGradient(0, 0, 0, W); g.addColorStop(0, 'rgba(244,63,94,0)'); g.addColorStop(clamp(yy - .2), `rgba(244,63,94,${.6 * a})`); g.addColorStop(yy, `rgba(255,255,255,${.95 * a})`); g.addColorStop(clamp(yy + .2), `rgba(244,63,94,${.6 * a})`); g.addColorStop(1, 'rgba(244,63,94,0)');
        ctx.fillStyle = g; ctx.fillRect(x - w / 2, 0, w, W); ctx.fillStyle = `rgba(255,255,255,${.6 * a})`; ctx.fillRect(x - w * .1, 0, w * .2, W);
        for (let i = 0; i < 3; i++) { const k = lin(i * .2, i * .2 + .9, t); ring(x, y, C * (.3 + 1.3 * eOut(k)), 3 * (1 - k) + .5, '254,205,211', 1 - k); }
        glow(x, y, C * 1.4, '244,63,94', .7 * a);
        text('BOSS ASCENSION', x, y + C * .8, C * .19, '#fecdd3', lin(.1, .25, t) * a);
      } };
    }
  };

  function init() {
    if (cv) return true;
    cv = document.getElementById('board-fx'); if (!cv) return false;
    ctx = cv.getContext('2d'); wrap = cv.parentElement; boardEl = document.getElementById('board'); return true;
  }
  function fit() { const w = cv.clientWidth; dpr = Math.min(2, window.devicePixelRatio || 1); W = w; const px = Math.round(w * dpr); if (cv.width !== px) { cv.width = px; cv.height = px; } }
  function frame(now) {
    raf = 0; if (!fx.length) return; fit();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, W);
    let sh = 0;
    fx = fx.filter(e => {
      const t = Math.max(0, (now - e.t0) / 1000);
      if (t > e.dur) { e.end && e.end(); return false; }
      ctx.save(); ctx.lineCap = 'round';
      try { e.draw(t); } catch (err) { console.error('board fx', err); ctx.restore(); e.end && e.end(); return false; }
      ctx.restore(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      sh += e.shake ? e.shake(t) : 0; return true;
    });
    const s = Math.min(14, sh) * (W / 480);
    wrap.style.translate = s > .05 ? `${(Math.sin(now * .071) * s * .7).toFixed(1)}px ${(Math.cos(now * .083) * s * .7).toFixed(1)}px` : '';
    if (fx.length) raf = requestAnimationFrame(frame); else { ctx.clearRect(0, 0, W, W); wrap.style.translate = ''; }
  }
  function play(type, o = {}) {
    if (window.SFX) SFX.fx(type, o);
    if (!EFX[type] || !init() || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    try { const e = EFX[type](o); e.t0 = performance.now(); fx.push(e); } catch (err) { console.error('board fx', err); return; }
    if (!raf) raf = requestAnimationFrame(frame);
  }
  function clear() {
    fx.forEach(e => e.end && e.end()); fx = [];
    if (raf) cancelAnimationFrame(raf); raf = 0;
    if (ctx) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); }
    if (wrap) wrap.style.translate = ''; if (boardEl) boardEl.style.filter = '';
  }
  return { play, clear };
})();

// 8. ROSTER & BUTTON BINDINGS
function renderRoster() {
  const list = document.getElementById('bot-list'); list.innerHTML = '';
  BOTS.forEach(bot => {
    const btn = document.createElement('button');
    const active = bot.id === currentBot.id;
    btn.className = `fighter${active ? ' is-active' : ''}`;
    btn.setAttribute('aria-pressed', String(active)); btn.title = bot.desc;
    btn.innerHTML = `<span class="fighter-avatar" aria-hidden="true">${bot.avatar}</span><span class="fighter-body"><span class="fighter-top"><span class="fighter-name">${bot.name}</span><span class="fighter-tag">${bot.tag}</span></span><span class="fighter-desc">${bot.desc}</span></span>`;
    btn.onclick = () => { currentBot = bot; renderRoster(); resetGame(); };
    list.appendChild(btn);
  });
}

document.getElementById('btn-mode').onclick = () => { isTwoPlayer = !isTwoPlayer; resetGame(); };
document.getElementById('btn-autoflip').onclick = () => { autoFlip = !autoFlip; if (autoFlip && !isGameOver) orientation = game.turn(); updateAllUI(); };
document.getElementById('btn-maho').onclick = () => { const s = isTwoPlayer?game.turn():playerColor; cfg[s].maho = !cfg[s].maho; resetGame(); };
document.getElementById('btn-gojo').onclick = () => { const s = isTwoPlayer?game.turn():playerColor; cfg[s].gojo = !cfg[s].gojo; resetGame(); };
document.getElementById('btn-kc').onclick = () => { const s = isTwoPlayer?game.turn():playerColor; cfg[s].kc = !cfg[s].kc; resetGame(); };
document.getElementById('btn-gi').onclick = () => { const s = isTwoPlayer?game.turn():playerColor; cfg[s].gi = !cfg[s].gi; resetGame(); };
document.getElementById('btn-gi-life').onclick = () => giToggleMode('life');
document.getElementById('btn-gi-ward').onclick = () => giToggleMode('ward');
document.getElementById('btn-gi-muda').onclick = () => giToggleMode('muda');
document.getElementById('btn-gi-arrow').onclick = giAwaken;

['w','b'].forEach(c => {
  document.getElementById(`pvp-${c}-maho`).onclick = () => { cfg[c].maho = !cfg[c].maho; resetGame(); };
  document.getElementById(`pvp-${c}-gojo`).onclick = () => { cfg[c].gojo = !cfg[c].gojo; resetGame(); };
  document.getElementById(`pvp-${c}-kc`).onclick = () => { cfg[c].kc = !cfg[c].kc; resetGame(); };
  document.getElementById(`pvp-${c}-gi`).onclick = () => { cfg[c].gi = !cfg[c].gi; resetGame(); };
});

document.getElementById('btn-kc-switch').onclick = switchKcForm;
document.getElementById('btn-kc-swap').onclick = () => { kcActionMode = kcActionMode==='swapPawn'?null:'swapPawn'; updateAllUI(); };
document.getElementById('btn-kc-epitaph').onclick = triggerEpitaph;
document.getElementById('btn-kc-erase').onclick = triggerTimeErase;
document.getElementById('btn-kc-privacy').onclick = () => { const s = isTwoPlayer?game.turn():playerColor; if (kc[s]) kc[s].privacyHidden = !kc[s].privacyHidden; updateAllUI(); };

document.getElementById('btn-hp').onclick = () => { const s = isTwoPlayer?game.turn():playerColor; if (gojo[s]?.active) { gojo[s].aimingPurple = !gojo[s].aimingPurple; selectedSq=null; legalTargets=[]; updateAllUI(); } };
document.getElementById('btn-uv').onclick = activateVoid;
document.getElementById('btn-resign').onclick = () => { if (isTwoPlayer && !isGameOver) { isGameOver=true; gameEndingSpecial=null; showModal('🏳️',`${cName(oppOf(game.turn()))} wins`,`${cName(game.turn())} resigned.`); } };
document.getElementById('pvp-start-btn').onclick = resetGame;
document.getElementById('btn-reset').onclick = resetGame;
document.getElementById('modal-rematch').onclick = resetGame;
document.getElementById('modal-close').onclick = () => { clearVictoryAnimation(); document.getElementById('modal').classList.add('hidden'); document.getElementById('modal').classList.remove('flex'); };
document.getElementById('btn-flip').onclick = () => { orientation = orientation==='w'?'b':'w'; updateEvalBar(); renderBoard(); };
document.getElementById('btn-side').onclick = () => { const old=playerColor; playerColor=oppOf(playerColor); cfg[playerColor]={...cfg[old]}; resetGame(); };

// Passive sections remember whether they're open
document.querySelectorAll('details.sp-more').forEach(d => {
  try { if (localStorage.getItem('iwc-passives-' + d.dataset.key) === '1') d.open = true; } catch (e) {}
  d.addEventListener('toggle', () => { try { localStorage.setItem('iwc-passives-' + d.dataset.key, d.open ? '1' : '0'); } catch (e) {} });
});

// Sound toggle + unlock audio on the first interaction (browser autoplay rules)
const soundBtn = document.getElementById('btn-sound');
const syncSoundBtn = () => { const on = window.SFX && !SFX.muted(); soundBtn.textContent = on ? '🔊 Sound on' : '🔇 Sound off'; soundBtn.classList.toggle('is-on', !!on); soundBtn.setAttribute('aria-pressed', String(!!on)); };
soundBtn.onclick = () => { if (!window.SFX) return; SFX.setMuted(!SFX.muted()); syncSoundBtn(); if (!SFX.muted()) SFX.play('move'); };
['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, () => window.SFX && SFX.unlock(), { once: true, capture: true }));
syncSoundBtn();

renderRoster(); resetGame();
