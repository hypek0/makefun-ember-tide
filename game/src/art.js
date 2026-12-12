// Original SVG silhouettes for the keeper and the tower's tenants.
// Each shape is drawn from primitives in a 200x170 box; hue tints the body.
const eyes = (x, y, gap = 26, r = 5) =>
  `<circle cx="${x - gap / 2}" cy="${y}" r="${r}" fill="#10161d"/><circle cx="${x + gap / 2}" cy="${y}" r="${r}" fill="#10161d"/>
   <circle cx="${x - gap / 2 + 2}" cy="${y - 2}" r="${r / 2.5}" fill="#ffe9a8"/><circle cx="${x + gap / 2 + 2}" cy="${y - 2}" r="${r / 2.5}" fill="#ffe9a8"/>`;
const glow = (x, y, r, colour = '#ffd94d') =>
  `<circle cx="${x}" cy="${y}" r="${r * 2.1}" fill="${colour}" opacity="0.18"/><circle cx="${x}" cy="${y}" r="${r}" fill="${colour}"/>`;

const SHAPES = {
  gull: (h) => `<ellipse cx="100" cy="95" rx="58" ry="40" fill="${h}"/>
    <path d="M55 85 Q100 45 150 80 Q105 95 60 105 Z" fill="#b9cdd6"/>
    <circle cx="148" cy="62" r="24" fill="${h}"/><path d="M168 62 L196 70 L168 78 Z" fill="#f2a03c"/>
    ${eyes(150, 58, 18, 4)}<path d="M85 132 L82 156 M112 132 L116 156" stroke="#f2a03c" stroke-width="5" stroke-linecap="round"/>`,
  crab: (h) => `<path d="M40 130 L18 152 M55 138 L40 160 M160 130 L182 152 M145 138 L160 160" stroke="${h}" stroke-width="9" stroke-linecap="round"/>
    <ellipse cx="100" cy="100" rx="62" ry="44" fill="${h}"/>
    <circle cx="30" cy="72" r="24" fill="${h}"/><circle cx="170" cy="72" r="24" fill="${h}"/>
    <path d="M30 55 L48 40 M170 55 L152 40" stroke="#8f3b1e" stroke-width="7" stroke-linecap="round"/>
    <rect x="86" y="34" width="28" height="34" rx="5" fill="#3a2c1c"/>${glow(100, 51, 9)}
    <path d="M84 78 L80 60 M116 78 L120 60" stroke="${h}" stroke-width="6"/>${eyes(100, 56, 36, 6)}`,
  eel: (h) => `<path d="M15 130 Q60 60 105 105 Q145 145 175 70" fill="none" stroke="${h}" stroke-width="30" stroke-linecap="round"/>
    <path d="M15 130 Q60 60 105 105 Q145 145 175 70" fill="none" stroke="#2e7d52" stroke-width="10" stroke-linecap="round" stroke-dasharray="4 18"/>
    <circle cx="178" cy="64" r="21" fill="${h}"/>${eyes(180, 60, 18, 4)}
    <path d="M192 74 L204 82 L190 84 Z" fill="#e8f5e9"/>`,
  jelly: (h) => `<path d="M45 95 Q45 30 100 30 Q155 30 155 95 Q128 82 100 95 Q72 82 45 95 Z" fill="${h}" opacity="0.92"/>
    <path d="M62 95 Q55 125 66 152 M88 98 Q82 130 92 158 M114 98 Q120 130 110 158 M138 95 Q146 125 136 152" fill="none" stroke="${h}" stroke-width="8" stroke-linecap="round" opacity="0.75"/>
    ${glow(100, 62, 12, '#ffd1ec')}${eyes(100, 66, 34, 5)}`,
  sailor: (h) => `<path d="M62 162 L70 78 Q100 58 130 78 L138 162 Q118 148 100 162 Q82 148 62 162 Z" fill="${h}" opacity="0.9"/>
    <circle cx="100" cy="62" r="27" fill="#d8e6ee"/>
    <path d="M68 52 Q100 30 132 52 L136 40 Q100 18 64 40 Z" fill="#33506b"/>
    ${eyes(100, 62, 24, 5)}<path d="M88 80 Q100 74 112 80" stroke="#33506b" stroke-width="4" fill="none"/>`,
  angler: (h) => `<ellipse cx="95" cy="102" rx="68" ry="46" fill="${h}"/>
    <path d="M28 102 L4 76 L10 102 L4 128 Z" fill="#33506b"/>
    <path d="M120 62 Q140 22 172 34" fill="none" stroke="${h}" stroke-width="7" stroke-linecap="round"/>${glow(176, 36, 10)}
    ${eyes(128, 92, 24, 6)}
    <path d="M118 122 L128 108 L138 122 L148 108 L156 120" fill="#eef6fa"/>`,
  brute: (h) => `<path d="M42 162 L48 70 Q100 38 152 70 L158 162 Z" fill="${h}"/>
    <circle cx="66" cy="92" r="13" fill="#d8dcc8"/><circle cx="132" cy="80" r="10" fill="#d8dcc8"/>
    <circle cx="118" cy="128" r="15" fill="#c4ccb2"/><circle cx="70" cy="136" r="9" fill="#d8dcc8"/>
    <circle cx="66" cy="92" r="5" fill="#5a6b52"/><circle cx="118" cy="128" r="6" fill="#5a6b52"/>
    ${eyes(100, 66, 30, 6)}<path d="M40 108 L16 138 M160 108 L184 138" stroke="${h}" stroke-width="16" stroke-linecap="round"/>`,
  octopus: (h) => `<path d="M52 108 Q52 38 100 38 Q148 38 148 108 Q124 94 100 108 Q76 94 52 108 Z" fill="${h}"/>
    <path d="M58 106 Q44 132 58 156 M84 112 Q76 140 88 160 M116 112 Q124 140 112 160 M142 106 Q156 132 142 156" fill="none" stroke="${h}" stroke-width="13" stroke-linecap="round"/>
    ${eyes(100, 78, 38, 7)}<circle cx="72" cy="96" r="7" fill="#e8b7dd" opacity="0.8"/><circle cx="128" cy="96" r="7" fill="#e8b7dd" opacity="0.8"/>`,
  statue: (h) => `<rect x="58" y="140" width="84" height="22" fill="#8a7f68"/>
    <path d="M70 140 L78 74 Q100 58 122 74 L130 140 Z" fill="${h}"/>
    <circle cx="100" cy="52" r="24" fill="${h}"/>
    <path d="M76 44 Q100 22 124 44 L128 34 Q100 12 72 34 Z" fill="#a89a7c"/>
    ${eyes(100, 52, 22, 4)}
    <path d="M89 60 Q87 92 90 116 M111 60 Q113 92 110 116" stroke="#3fd2c0" stroke-width="4" fill="none" opacity="0.85"/>`,
  moth: (h) => `<ellipse cx="52" cy="72" rx="46" ry="26" fill="${h}" opacity="0.9" transform="rotate(-24 52 72)"/>
    <ellipse cx="148" cy="72" rx="46" ry="26" fill="${h}" opacity="0.9" transform="rotate(24 148 72)"/>
    <ellipse cx="60" cy="118" rx="34" ry="18" fill="#d98a2e" opacity="0.85" transform="rotate(20 60 118)"/>
    <ellipse cx="140" cy="118" rx="34" ry="18" fill="#d98a2e" opacity="0.85" transform="rotate(-20 140 118)"/>
    <ellipse cx="100" cy="98" rx="17" ry="42" fill="#6b4a1f"/>
    <path d="M92 60 Q76 36 58 34 M108 60 Q124 36 142 34" stroke="#6b4a1f" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${eyes(100, 74, 18, 5)}${glow(100, 112, 8, '#ffb04a')}`,
  warden: (h) => `<path d="M64 162 L72 82 Q100 66 128 82 L136 162 Z" fill="#4a5a6b"/>
    <path d="M72 82 L128 82 L124 112 L76 112 Z" fill="${h}"/>
    <circle cx="100" cy="56" r="26" fill="#d8c9a8"/>
    <path d="M70 50 L74 24 L100 34 L126 24 L130 50 Q100 38 70 50 Z" fill="${h}"/>
    ${eyes(100, 58, 24, 5)}
    <circle cx="152" cy="104" r="13" fill="none" stroke="${h}" stroke-width="7"/>
    <path d="M152 117 L152 148 M152 134 L166 134 M152 148 L164 148" stroke="${h}" stroke-width="7"/>`,
  choir: (h) => [58, 100, 142].map((x, i) => `
    <path d="M${x - 26} 162 L${x - 20} ${86 + (i === 1 ? -14 : 0)} Q${x} ${70 + (i === 1 ? -14 : 0)} ${x + 20} ${86 + (i === 1 ? -14 : 0)} L${x + 26} 162 Q${x} 148 ${x - 26} 162 Z" fill="${h}" opacity="${i === 1 ? 0.95 : 0.75}"/>
    <circle cx="${x}" cy="${66 + (i === 1 ? -14 : 0)}" r="21" fill="#e6f2f8"/>
    ${eyes(x, 64 + (i === 1 ? -14 : 0), 18, 4)}
    <ellipse cx="${x}" cy="${78 + (i === 1 ? -14 : 0)}" rx="6" ry="9" fill="#33506b"/>`).join(''),
  leviathan: (h) => `<path d="M8 146 Q55 96 100 132 Q145 166 168 104" fill="none" stroke="${h}" stroke-width="34" stroke-linecap="round"/>
    <path d="M30 150 Q70 44 128 66" fill="none" stroke="${h}" stroke-width="26" stroke-linecap="round" opacity="0.85"/>
    <circle cx="140" cy="62" r="27" fill="${h}"/>
    <path d="M118 44 L104 20 L130 34 M146 38 L148 12 L162 34" fill="#2e5a48"/>
    ${eyes(142, 58, 24, 6)}<path d="M128 82 L138 68 L148 82 L158 68 L164 80" fill="#eef6fa"/>`,
  keeper: (h) => `<path d="M58 166 L68 76 Q100 56 132 76 L142 166 Q120 150 100 166 Q80 150 58 166 Z" fill="#2c3e50"/>
    <path d="M68 76 Q100 92 132 76 L128 104 Q100 116 72 104 Z" fill="#3d5871"/>
    <circle cx="100" cy="58" r="27" fill="#cfe0ea"/>
    <path d="M66 50 Q100 26 134 50 L140 36 Q100 10 60 36 Z" fill="#1d2c3a"/>
    <path d="M82 78 Q88 104 100 112 Q112 104 118 78 Q100 88 82 78 Z" fill="#9fc3d8" opacity="0.9"/>
    ${eyes(100, 56, 24, 5)}
    <path d="M132 96 L162 84" stroke="#2c3e50" stroke-width="13" stroke-linecap="round"/>
    <rect x="152" y="82" width="30" height="40" rx="6" fill="#3a2c1c"/>${glow(167, 102, 11, h)}`,
};

export function enemySvg(shape, hue) {
  const draw = SHAPES[shape] || SHAPES.gull;
  return `<svg viewBox="0 0 200 170" class="enemy-art" aria-hidden="true">${draw(hue)}</svg>`;
}

export function keeperSvg(big = false) {
  return `<svg viewBox="0 0 200 170" class="keeper-art${big ? ' big' : ''}" aria-hidden="true">
    <path d="M66 166 L74 84 Q100 68 126 84 L134 166 Q116 152 100 166 Q84 152 66 166 Z" fill="#8a4a2b"/>
    <path d="M74 84 Q100 98 126 84 L122 110 Q100 120 78 110 Z" fill="#c97b3f"/>
    <circle cx="100" cy="64" r="25" fill="#f0c8a0"/>
    <path d="M70 56 Q100 34 130 56 L136 42 Q100 18 64 42 Z" fill="#5a3a22"/>
    ${eyes(100, 62, 22, 5)}
    <path d="M90 78 Q100 84 110 78" stroke="#5a3a22" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M126 102 L154 92" stroke="#8a4a2b" stroke-width="13" stroke-linecap="round"/>
    <rect x="144" y="88" width="32" height="44" rx="6" fill="#3a2c1c"/>${glow(160, 110, 12)}
  </svg>`;
}

export const PLAN_ICON = {
  Kindling: '🔥', Chain: '🔔', Brine: '🌊', Ash: '🌋', Staple: '⚓', Starter: '🕯',
};
export function cardArt(inst, def) {
  return `<div class="card-art plan-${def.plan.toLowerCase()}"><span>${PLAN_ICON[def.plan]}</span></div>`;
}
