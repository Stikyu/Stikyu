// Genera los SVG del perfil (estilo arcade) en ./assets.
// Uso: node scripts/build-svgs.mjs
// Todo el texto se dibuja con una fuente pixel 5x7 propia, así el SVG no depende
// de fuentes externas (GitHub muestra los SVG del README como <img>, sin cargar fuentes).

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'assets');
mkdirSync(out, { recursive: true });

// Paleta: fondo verde casi negro, superficie, hueso y verde fósforo apagado.
const C = {
  bg: '#161c1a',
  surface: '#1f2725',
  ink: '#e3e2da',
  accent: '#9fc7b8',
  deep: '#4f7266', // sombra del acento
  line: '#2c3835',
  outline: '#0b0f0e',
};

// ---------- Fuente pixel 5x7 ----------
// Cada glifo: 7 filas de 5 columnas. `top` permite filas por encima (la tilde de la Ñ).
const G = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  C: ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  G: ['.###.', '#...#', '#....', '#.###', '#...#', '#...#', '.####'],
  H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  I: ['.###.', '..#..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  J: ['..###', '...#.', '...#.', '...#.', '...#.', '#..#.', '.##..'],
  K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  N: ['#...#', '#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  Q: ['.###.', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  V: ['#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..'],
  W: ['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '#.#.#', '.#.#.'],
  X: ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
  Z: ['#####', '....#', '...#.', '..#..', '.#...', '#....', '#####'],
  0: ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'],
  1: ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  2: ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'],
  3: ['####.', '....#', '....#', '.###.', '....#', '....#', '####.'],
  4: ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'],
  5: ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
  6: ['.###.', '#....', '#....', '####.', '#...#', '#...#', '.###.'],
  7: ['#####', '....#', '...#.', '..#..', '.#...', '.#...', '.#...'],
  8: ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'],
  9: ['.###.', '#...#', '#...#', '.####', '....#', '....#', '.###.'],
  '.': ['.....', '.....', '.....', '.....', '.....', '.....', '..#..'],
  ':': ['.....', '..#..', '.....', '.....', '.....', '..#..', '.....'],
  '-': ['.....', '.....', '.....', '.###.', '.....', '.....', '.....'],
  '·': ['.....', '.....', '.....', '..#..', '.....', '.....', '.....'],
  '?': ['.###.', '#...#', '....#', '...#.', '..#..', '.....', '..#..'],
  '!': ['..#..', '..#..', '..#..', '..#..', '..#..', '.....', '..#..'],
  '/': ['....#', '....#', '...#.', '..#..', '.#...', '#....', '#....'],
  '>': ['.#...', '..#..', '...#.', '....#', '...#.', '..#..', '.#...'],
  '#': ['.#.#.', '#####', '.#.#.', '.#.#.', '.#.#.', '#####', '.#.#.'],
  _: ['.....', '.....', '.....', '.....', '.....', '.....', '#####'],
};
// Ñ: la N con una tilde de dos filas por encima.
G['Ñ'] = { top: ['.##.#', '#.##.'], rows: G.N };

const ADV = 6; // 5 de glifo + 1 de espacio
const SPACE = 4;

function textWidth(str, s) {
  let w = 0;
  for (const ch of str) w += (ch === ' ' ? SPACE : ADV) * s;
  return w - s; // sin el espacio final
}

// Devuelve el `d` de un path con un cuadrado por pixel encendido.
function textPath(str, x, y, s) {
  let d = '';
  let cx = x;
  for (const ch of str) {
    if (ch === ' ') { cx += SPACE * s; continue; }
    const g = G[ch];
    if (!g) throw new Error(`Glifo faltante: "${ch}"`);
    const rows = Array.isArray(g) ? g : g.rows;
    const top = Array.isArray(g) ? [] : g.top;
    const all = [...top.map((r, i) => [r, i - top.length - 1]), ...rows.map((r, i) => [r, i])];
    for (const [row, ry] of all) {
      for (let rx = 0; rx < 5; rx++) {
        if (row[rx] === '#') d += `M${cx + rx * s} ${y + ry * s}h${s}v${s}h-${s}z`;
      }
    }
    cx += ADV * s;
  }
  return d;
}

const text = (str, x, y, s, fill, extra = '') =>
  `<path ${extra} fill="${fill}" d="${textPath(str, x, y, s)}"/>`;
const centered = (str, cx, y, s, fill, extra) => text(str, Math.round(cx - textWidth(str, s) / 2), y, s, fill, extra);

// ---------- Sprites ----------
// Mascota original: un monitor CRT con auriculares (programación + rock).
// k contorno, b hueso, g acento, d verde profundo, s superficie, . vacío
const MASCOT_A = [
  '...gggggg...',
  '..g......g..',
  '.kkkkkkkkkk.',
  'gkbbbbbbbbkg',
  'gkbddddddbkg',
  'gkbdgddgdbkg',
  'gkbddddddbkg',
  'gkbddggddbkg',
  '.kbbbbbbbbk.',
  '.kkkkbbkkkk.',
  '...kbbbbk...',
  '..kkkkkkkk..',
];
// Segundo cuadro: parpadea y sonríe más.
const MASCOT_B = MASCOT_A.map((r, i) =>
  i === 5 ? 'gkbddddddbkg' : i === 7 ? 'gkbdggggdbkg' : r,
);
const PAL = { k: C.outline, b: C.ink, g: C.accent, d: C.deep, s: C.surface };

function sprite(rows, x, y, s) {
  const byColor = {};
  rows.forEach((row, ry) => {
    if (row.length !== rows[0].length) throw new Error(`Fila ${ry} con largo distinto`);
    [...row].forEach((ch, rx) => {
      if (ch === '.') return;
      byColor[ch] = (byColor[ch] || '') + `M${x + rx * s} ${y + ry * s}h${s}v${s}h-${s}z`;
    });
  });
  return Object.entries(byColor).map(([c, d]) => `<path fill="${PAL[c]}" d="${d}"/>`).join('');
}

// Moneda que gira: cuatro cuadros de distinto ancho.
const COIN = [
  ['..kkkk..', '.kggggk.', 'kggbbggk', 'kgbggdgk', 'kgbggdgk', 'kggddggk', '.kggggk.', '..kkkk..'],
  ['...kk...', '..kggk..', '.kgbggk.', '.kgbgdk.', '.kgbgdk.', '.kggdgk.', '..kggk..', '...kk...'],
  ['...kk...', '...kk...', '...kgk..', '...kgk..', '...kgk..', '...kgk..', '...kk...', '...kk...'],
  ['...kk...', '..kggk..', '.kgbggk.', '.kgbgdk.', '.kgbgdk.', '.kggdgk.', '..kggk..', '...kk...'],
];
function coin(x, y, s) {
  return COIN.map((f, i) => `<g class="coin f${i}">${sprite(f, x, y, s)}</g>`).join('');
}

// ---------- CSS compartido ----------
const baseCss = `
  .blink{animation:blink 1.1s steps(1,end) infinite}
  @keyframes blink{50%{opacity:0}}
  .coin{opacity:0;animation:coin .8s steps(1,end) infinite}
  .coin.f0{opacity:1}
  .coin.f1{animation-delay:-.6s}.coin.f2{animation-delay:-.4s}.coin.f3{animation-delay:-.2s}
  @keyframes coin{0%{opacity:1}25%{opacity:0}100%{opacity:0}}
  .coin.f0{animation-name:coin}
  @media (prefers-reduced-motion:reduce){*{animation:none!important}}
`;

function svg(w, h, title, body, css = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" shape-rendering="crispEdges" role="img" aria-label="${title}">
<title>${title}</title>
<style>${baseCss}${css}</style>
<defs><pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="2" fill="#000" opacity=".22"/></pattern></defs>
${body}
</svg>
`;
}

// Marco de "pantalla" arcade.
function frame(w, h) {
  return `<rect width="${w}" height="${h}" fill="${C.surface}"/>
<rect x="6" y="6" width="${w - 12}" height="${h - 12}" fill="${C.bg}"/>
<rect x="10" y="10" width="${w - 20}" height="${h - 20}" fill="none" stroke="${C.line}" stroke-width="2"/>`;
}

// ---------- header.svg ----------
{
  const W = 900, H = 320, s = 11;
  const title = 'STIKYU';
  const tx = Math.round(W / 2 - textWidth(title, s) / 2);
  const ty = 72;
  const floorY = 292;
  const mScale = 5, mx = 768, my = floorY - 12 * mScale;
  const css = `
    .mb{opacity:0;animation:mb 1.6s steps(1,end) infinite}
    .ma{animation:ma 1.6s steps(1,end) infinite}
    @keyframes ma{0%{opacity:1}85%{opacity:0}100%{opacity:0}}
    @keyframes mb{0%{opacity:0}85%{opacity:1}100%{opacity:1}}
    .bob{animation:bob 1.6s steps(1,end) infinite}
    @keyframes bob{50%{transform:translateY(-5px)}}
    .floor{animation:floor 1.2s linear infinite}
    @keyframes floor{to{stroke-dashoffset:-24}}
  `;
  const body = `${frame(W, H)}
${text('1UP', 40, 30, 2, C.accent, 'class="blink"')}
${centered('ING. EN SISTEMAS', W / 2, 30, 2, C.ink)}
${text('CREDIT 0', W - 40 - textWidth('CREDIT 0', 2), 30, 2, C.ink)}
${text(title, tx + s, ty + s, s, C.deep)}
${text(title, tx, ty, s, C.ink)}
${centered('ESTEBAN OÑA', W / 2, 176, 4, C.accent)}
${centered('BUSCO MI PRIMER TRABAJO · LOOKING FOR MY FIRST JOB', W / 2, 218, 2, C.ink)}
${coin(W / 2 - textWidth('INSERT COIN', 3) / 2 - 40, 247, 3)}
${centered('INSERT COIN', W / 2, 248, 3, C.accent, 'class="blink"')}
<line class="floor" x1="20" y1="${floorY + 3}" x2="${W - 20}" y2="${floorY + 3}" stroke="${C.line}" stroke-width="6" stroke-dasharray="12 12"/>
<g class="bob"><g class="ma">${sprite(MASCOT_A, mx, my, mScale)}</g><g class="mb">${sprite(MASCOT_B, mx, my, mScale)}</g></g>
<rect width="${W}" height="${H}" fill="url(#scan)"/>`;
  writeFileSync(
    join(out, 'header.svg'),
    svg(W, H, 'Stikyu: Esteban Oña, estudiante de Ingeniería en Sistemas que busca su primer trabajo. Insert coin.', body, css),
  );
}

// ---------- stage-N.svg (divisores de sección) ----------
const stages = [
  ['stage-1', 'STAGE 1', 'PLAYER'],
  ['stage-2', 'STAGE 2', 'LEVEL SELECT'],
  ['stage-3', 'STAGE 3', 'INVENTORY'],
];
for (const [file, a, b] of stages) {
  const W = 900, H = 60, s = 3, y = 20;
  const ax = 30;
  const bx = ax + textWidth(a, s) + 24;
  const end = bx + textWidth(b, s) + 24;
  let dots = '';
  for (let x = end; x < W - 70; x += 18) dots += `M${x} ${y + 9}h6v6h-6z`;
  const body = `${frame(W, H)}
${text(a, ax, y, s, C.accent)}
${text(b, bx, y, s, C.ink)}
<path fill="${C.deep}" d="${dots}"/>
${coin(W - 54, y - 1, 3)}
<rect width="${W}" height="${H}" fill="url(#scan)"/>`;
  writeFileSync(join(out, `${file}.svg`), svg(W, H, `${a}: ${b}`, body));
}

// ---------- continue.svg (cierre con cuenta regresiva) ----------
{
  const W = 900, H = 140, s = 6;
  const word = 'CONTINUE?';
  const wW = textWidth(word, s);
  const dS = 9;
  const gap = 40;
  const total = wW + gap + 5 * dS;
  const x0 = Math.round(W / 2 - total / 2);
  const y = 38;
  const dx = x0 + wW + gap;
  const dy = y + (7 * s - 7 * dS) / 2;
  let digits = '';
  for (let n = 9; n >= 0; n--) {
    const i = 9 - n;
    digits += `<g class="d" style="animation-delay:${i}s"${n === 9 ? ' data-first="1"' : ''}>${text(String(n), dx, Math.round(dy), dS, C.accent)}</g>`;
  }
  const css = `
    .d{opacity:0;animation:d 10s steps(1,end) infinite}
    .d[data-first]{opacity:1}
    @keyframes d{0%{opacity:1}10%{opacity:0}100%{opacity:0}}
  `;
  const body = `${frame(W, H)}
${text(word, x0, y, s, C.ink)}
${digits}
${centered('PRESS START', W / 2, 100, 2, C.accent, 'class="blink"')}
<rect width="${W}" height="${H}" fill="url(#scan)"/>`;
  writeFileSync(join(out, 'continue.svg'), svg(W, H, 'Continue? Cuenta regresiva de 9 a 0.', body, css));
}

// ---------- level-N.svg (un proyecto fijado por nivel) ----------
// Pantalla izquierda con una animación del tema; a la derecha el nivel, el nombre y el stack.
const SX = 24, SY = 24, SW = 232, SH = 142; // pantalla de la ilustración
const LW = 900, LH = 190;

// Cuadros alternados: cada uno visible 1/n del ciclo.
function frames(list, period) {
  const n = list.length;
  const css = `@keyframes fr${n}{0%{opacity:1}${(100 / n).toFixed(3)}%{opacity:0}100%{opacity:0}}`;
  const groups = list
    .map((g, i) => `<g style="opacity:${i === 0 ? 1 : 0};animation:fr${n} ${period}s steps(1,end) infinite;animation-delay:${(-period + (i * period) / n).toFixed(2)}s">${g}</g>`)
    .join('');
  return { css, groups };
}

const art = {
  // Barras que se ordenan (burbuja), pasada por pasada.
  sort() {
    const passes = [
      [5, 2, 7, 3, 8, 1, 6, 4],
      [2, 5, 3, 7, 1, 6, 4, 8],
      [2, 3, 5, 1, 6, 4, 7, 8],
      [2, 3, 1, 5, 4, 6, 7, 8],
      [2, 1, 3, 4, 5, 6, 7, 8],
      [1, 2, 3, 4, 5, 6, 7, 8],
    ];
    const bw = 18, gap = 8, unit = 13;
    const x0 = SX + (SW - (8 * bw + 7 * gap)) / 2;
    const base = SY + SH - 16;
    const list = passes.map((p, k) => {
      const sorted = k === passes.length - 1 ? 8 : k; // las últimas k ya quedaron en su lugar
      return p
        .map((h, i) => {
          const fill = i >= 8 - sorted ? C.accent : C.deep;
          return `<rect x="${x0 + i * (bw + gap)}" y="${base - h * unit}" width="${bw}" height="${h * unit}" fill="${fill}"/>`;
        })
        .join('');
    });
    return frames(list, 4.2);
  },
  // Circuito con la corriente circulando.
  circuit() {
    const x1 = SX + 44, x2 = SX + SW - 44, y1 = SY + 26, y2 = SY + SH - 26;
    const loop = `M${x1} ${y1}H${x2}V${y2}H${x1}Z`;
    const my = (y1 + y2) / 2, mx = (x1 + x2) / 2;
    let zig = `M${mx - 36} ${y1}`;
    for (let i = 0; i < 6; i++) zig += `L${mx - 30 + i * 12} ${y1 + (i % 2 ? 10 : -10)}`;
    zig += `L${mx + 36} ${y1}`;
    const css = `.cur{animation:cur 1.4s linear infinite}@keyframes cur{to{stroke-dashoffset:-32}}`;
    const groups = `
<path d="${loop}" fill="none" stroke="${C.deep}" stroke-width="6"/>
<path class="cur" d="${loop}" fill="none" stroke="${C.accent}" stroke-width="6" stroke-dasharray="8 24"/>
<rect x="${mx - 38}" y="${y1 - 14}" width="76" height="28" fill="${C.bg}"/>
<path d="${zig}" fill="none" stroke="${C.ink}" stroke-width="4" shape-rendering="geometricPrecision"/>
<rect x="${x1 - 18}" y="${my - 12}" width="36" height="24" fill="${C.bg}"/>
<rect x="${x1 - 18}" y="${my - 8}" width="36" height="5" fill="${C.ink}"/>
<rect x="${x1 - 10}" y="${my + 4}" width="20" height="5" fill="${C.ink}"/>
<rect x="${x2 - 14}" y="${my - 14}" width="28" height="28" fill="${C.bg}" stroke="${C.ink}" stroke-width="4"/>
<rect x="${x2 - 6}" y="${my - 6}" width="12" height="12" fill="${C.accent}"/>`;
    return { css, groups };
  },
  // Trofeo con estrellas que titilan en orden.
  trophy() {
    const T = [
      '..gggggggg..',
      'g.gbgggggg.g',
      'g.gbgggggg.g',
      '.ggbgggggdg.',
      '...gbggggd..',
      '....gggd....',
      '.....gd.....',
      '.....gd.....',
      '...gggggd...',
      '..dddddddd..',
    ];
    const s = 9;
    const tx = SX + (SW - 12 * s) / 2, ty = SY + 18;
    const star = (x, y) => `<path fill="${C.ink}" d="M${x} ${y - 6}h4v4h4v4h-4v4h-4v-4h-4v-4h4z"/>`;
    const pts = [[SX + 30, SY + 30], [SX + SW - 34, SY + 46], [SX + 40, SY + SH - 34], [SX + SW - 44, SY + SH - 26]];
    const list = pts.map(([x, y]) => star(x, y));
    const f = frames(list, 2.4);
    return { css: f.css, groups: sprite(T, tx, ty, s) + f.groups + centered('2026', SX + SW / 2, ty + 10 * s + 10, 2, C.accent) };
  },
  // Terminal que escribe comandos.
  terminal() {
    const x = SX + 20, y = SY + 16, w = SW - 40, h = SH - 32;
    const lines = ['> ORDENAR', '> TAREAS', '> CORREO'];
    const list = [];
    for (let k = 1; k <= lines.length; k++) {
      let g = '';
      for (let i = 0; i < k; i++) g += text(lines[i], x + 14, y + 30 + i * 22, 2, i === k - 1 ? C.accent : C.ink);
      const cx = x + 14 + textWidth(lines[k - 1], 2) + 8;
      g += `<rect class="blink" x="${cx}" y="${y + 30 + (k - 1) * 22}" width="10" height="14" fill="${C.accent}"/>`;
      list.push(g);
    }
    const f = frames(list, 3.6);
    const win = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${C.outline}" stroke="${C.line}" stroke-width="2"/>
<rect x="${x}" y="${y}" width="${w}" height="16" fill="${C.line}"/>
<rect x="${x + 8}" y="${y + 5}" width="6" height="6" fill="${C.accent}"/><rect x="${x + 20}" y="${y + 5}" width="6" height="6" fill="${C.deep}"/><rect x="${x + 32}" y="${y + 5}" width="6" height="6" fill="${C.deep}"/>`;
    return { css: f.css, groups: win + f.groups };
  },
  // Cajas de stock: entra y sale la de arriba.
  boxes() {
    const B = ['gggggggg', 'gddggddg', 'gddggddg', 'gggggggg', 'gddddddg', 'gddddddg', 'gddddddg', 'gggggggg'];
    const s = 5, bs = 8 * s, gap = 6;
    const base = SY + SH - 14 - bs;
    const cx = SX + SW / 2;
    let stack = '';
    for (let i = -1; i <= 1; i++) stack += sprite(B, cx - bs / 2 + i * (bs + gap), base, s);
    for (let i = -0.5; i <= 0.5; i++) stack += sprite(B, cx - bs / 2 + i * (bs + gap), base - bs - gap, s);
    const top = sprite(B, cx - bs / 2, base - 2 * (bs + gap), s);
    const f = frames([top, ''], 2.6);
    return { css: f.css, groups: stack + f.groups };
  },
  // Birrete del centro de estudiantes.
  cap() {
    const CAP = [
      '.....gg.....',
      '...gggggg...',
      '.gggggggggg.',
      'gggggggggggg',
      '.gggggggggdg',
      '..bbbbbbb.d.',
      '..bbbbbbb.d.',
      '...bbbbb..dd',
    ];
    const s = 9;
    const x = SX + (SW - 12 * s) / 2, y = SY + 22;
    const css = `.capb{animation:bob 1.6s steps(1,end) infinite}@keyframes bob{50%{transform:translateY(-6px)}}`;
    return { css, groups: `<g class="capb">${sprite(CAP, x, y, s)}</g>${centered('CETU', SX + SW / 2, y + 8 * s + 18, 2, C.accent)}` };
  },
};

const levels = [
  { file: 'level-1', name: 'VISUALIZADOR-ALGORITMOS', art: 'sort', demo: true, stack: ['TYPESCRIPT', 'REACT', 'VITE', 'VITEST'] },
  { file: 'level-2', name: 'SIMULADOR-CIRCUITOS', art: 'circuit', demo: true, stack: ['TYPESCRIPT', 'REACT', 'VITE', 'VITEST'] },
  { file: 'level-3', name: 'STEAM-WRAPPED-2026', art: 'trophy', demo: true, stack: ['TYPESCRIPT', 'REACT', 'POSTGRESQL', 'VERCEL'] },
  { file: 'level-4', name: 'ASISTENTE-IA', art: 'terminal', demo: false, stack: ['PYTHON', 'CLAUDE API'] },
  { file: 'level-5', name: 'SISTEMA-GESTION-STOCK', art: 'boxes', demo: false, stack: ['C#', '.NET', 'WINFORMS', 'EF CORE', 'SQL SERVER'] },
  { file: 'level-6', name: 'UTN_CETU_PAGEWEB', art: 'cap', demo: true, stack: ['HTML', 'CSS', 'JAVASCRIPT'] },
];

levels.forEach((lv, idx) => {
  const a = art[lv.art]();
  const rx = SX + SW + 30;
  const label = `LEVEL ${idx + 1}`;
  let chips = '';
  let cx = rx;
  for (const t of lv.stack) {
    const w = textWidth(t, 2) + 20;
    chips += `<rect x="${cx}" y="128" width="${w}" height="30" fill="${C.surface}" stroke="${C.line}" stroke-width="2"/>${text(t, cx + 10, 136, 2, C.ink)}`;
    cx += w + 10;
  }
  if (cx - 10 > LW - 24) throw new Error(`${lv.file}: el stack no entra (${cx})`);
  if (rx + textWidth(lv.name, 4) > LW - 24) throw new Error(`${lv.file}: el nombre no entra`);
  const body = `${frame(LW, LH)}
<rect x="${SX}" y="${SY}" width="${SW}" height="${SH}" fill="${C.bg}" stroke="${C.line}" stroke-width="2"/>
${a.groups}
${text(label, rx, 34, 3, C.accent)}
${lv.demo ? text('> DEMO', LW - 30 - textWidth('> DEMO', 2), 37, 2, C.accent, 'class="blink"') : ''}
${text(lv.name, rx + 3, 76 + 3, 4, C.deep)}
${text(lv.name, rx, 76, 4, C.ink)}
${chips}
<rect width="${LW}" height="${LH}" fill="url(#scan)"/>`;
  const title = `${label}: ${lv.name.toLowerCase()}. ${lv.stack.join(', ')}`;
  writeFileSync(join(out, `${lv.file}.svg`), svg(LW, LH, title, body, a.css));
});

console.log('SVG generados en', out);
