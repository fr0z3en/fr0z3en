'use strict';
// Генератор SVG для профиля: node scripts/build.js
// Всё рисуется локально и лежит в репозитории, поэтому не зависит от сторонних сервисов.
const fs = require('node:fs');
const path = require('node:path');
const si = require('simple-icons');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'assets');
fs.mkdirSync(OUT, { recursive: true });
const stats = JSON.parse(fs.readFileSync(path.join(__dirname, 'stats.json'), 'utf8'));

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const b64 = (f) => fs.readFileSync(path.join(__dirname, 'fonts', f)).toString('base64');
const FONT_CSS = `
@font-face{font-family:M;src:url(data:font/woff2;base64,${b64('manrope-latin.woff2')}) format('woff2');font-weight:200 800;unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2074,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:M;src:url(data:font/woff2;base64,${b64('manrope-cyrillic.woff2')}) format('woff2');font-weight:200 800;unicode-range:U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116}
text{font-family:M,'Segoe UI',Ubuntu,Arial,sans-serif}`;

const svg = (w, h, body, defs = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img">
<defs><style>${FONT_CSS}</style>${defs}</defs>
${body}
</svg>
`;
const rnd = (i, k) => Math.abs(Math.sin((i + 1) * k) * 43758.5453) % 1; // детерминированный «случайный»

// ширина текста: кириллица и заглавные шире
const textW = (s, size, weight = 600) => [...s].reduce((w, c) => w + size * (/[А-Яа-яЁё]/.test(c) ? 0.62 : /[A-Z0-9#]/.test(c) ? 0.66 : /[ilI.,:;|]/.test(c) ? 0.3 : 0.56), 0) * (weight >= 700 ? 1.04 : 1);

const GRAD = '<stop offset="0" stop-color="#5b8def"/><stop offset=".5" stop-color="#94a3b8"/><stop offset="1" stop-color="#cbd5e1"/>';
const panelDefs = `
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1c2230"/><stop offset=".55" stop-color="#10141c"/><stop offset="1" stop-color="#0a0c12"/></linearGradient>
<linearGradient id="edge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".28"/><stop offset="1" stop-color="#ffffff" stop-opacity=".06"/></linearGradient>
<linearGradient id="acc" x1="0" y1="0" x2="1" y2="0">${GRAD}</linearGradient>`;

// ---------- шапка ----------
function header() {
  const W = 1000, H = 300;
  const stars = Array.from({ length: 70 }, (_, i) => {
    const x = (rnd(i, 12.98) * W).toFixed(0), y = (rnd(i, 78.23) * H).toFixed(0), r = (0.6 + rnd(i, 9.1) * 1.5).toFixed(1);
    const d = (3 + rnd(i, 4.4) * 5).toFixed(1), b = (rnd(i, 7.7) * 4).toFixed(1);
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".25"><animate attributeName="opacity" values=".1;.95;.1" dur="${d}s" begin="-${b}s" repeatCount="indefinite"/></circle>`;
  }).join('');
  const glyphs = ['{ }', '</>', '#', ';', '=>', '[ ]', '0x1F', '&&'].map((g, i) => {
    const x = 60 + i * 120 + rnd(i, 3.1) * 40, y = 60 + rnd(i, 5.3) * 200, d = 9 + rnd(i, 2.2) * 8;
    return `<text x="${x.toFixed(0)}" y="${y.toFixed(0)}" font-size="${(18 + rnd(i, 6.6) * 14).toFixed(0)}" font-weight="700" fill="#cbd5e1" opacity=".1">${esc(g)}<animateTransform attributeName="transform" type="translate" values="0 0;0 -16;0 0" dur="${d.toFixed(1)}s" repeatCount="indefinite"/></text>`;
  }).join('');
  const lines = ['JavaScript · TypeScript · Python · C#', 'Веб · десктоп · бэкенд · боты', 'Сам хостю, сам бэкаплю, сам чиню'];
  const N = lines.length, D = N * 4; // 4 секунды на фразу
  const sub = lines.map((t, i) => {
    const a = i / N, b = (i + 0.08) / N, c = (i + 0.88) / N, d = (i + 1) / N;
    const kt = i === 0 ? `0;${(0.08 / N).toFixed(3)};${(0.88 / N).toFixed(3)};${(1 / N).toFixed(3)};1` : `0;${a.toFixed(3)};${b.toFixed(3)};${c.toFixed(3)};${d.toFixed(3)};1`;
    const vals = i === 0 ? '1;1;1;0;0' : '0;0;1;1;0;0';
    return `<text x="500" y="256" text-anchor="middle" font-size="25" font-weight="600" fill="#e8edf5" opacity="${i === 0 ? 1 : 0}"><animate attributeName="opacity" values="${vals}" keyTimes="${kt}" dur="${D}s" repeatCount="indefinite"/>${esc(t)}</text>`;
  }).join('');
  const body = `
<rect width="${W}" height="${H}" rx="30" fill="url(#bg)"/>
<g clip-path="url(#clip)">
  <circle cx="170" cy="60" r="190" fill="url(#g1)"><animateTransform attributeName="transform" type="translate" values="0 0;60 30;0 0" dur="14s" repeatCount="indefinite"/></circle>
  <circle cx="860" cy="270" r="210" fill="url(#g2)"><animateTransform attributeName="transform" type="translate" values="0 0;-70 -25;0 0" dur="17s" repeatCount="indefinite"/></circle>
  <circle cx="560" cy="-30" r="170" fill="url(#g3)"><animateTransform attributeName="transform" type="translate" values="0 0;-40 30;0 0" dur="12s" repeatCount="indefinite"/></circle>
  ${stars}${glyphs}
</g>
<text x="500" y="166" text-anchor="middle" font-size="86" font-weight="800" fill="url(#name)" filter="url(#glow)" letter-spacing="-1">fr0z3en</text>
<rect x="378" y="184" width="244" height="30" rx="15" fill="#ffffff" fill-opacity=".08" stroke="#ffffff" stroke-opacity=".22"/>
<text x="500" y="204" text-anchor="middle" font-size="13" font-weight="800" fill="#e8edf5" letter-spacing="3.5">MIDDLE DEVELOPER</text>
${sub}
<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="29.5" fill="none" stroke="url(#edge)" stroke-width="1.5"/>
<rect x="150" y="274" width="700" height="3" rx="1.5" fill="url(#acc)" opacity=".85"><animate attributeName="opacity" values=".35;.95;.35" dur="5s" repeatCount="indefinite"/></rect>`;
  const defs = `${panelDefs}
<clipPath id="clip"><rect width="${W}" height="${H}" rx="30"/></clipPath>
<radialGradient id="g1"><stop offset="0" stop-color="#4b6cb7" stop-opacity=".5"/><stop offset="1" stop-color="#4b6cb7" stop-opacity="0"/></radialGradient>
<radialGradient id="g2"><stop offset="0" stop-color="#64748b" stop-opacity=".42"/><stop offset="1" stop-color="#64748b" stop-opacity="0"/></radialGradient>
<radialGradient id="g3"><stop offset="0" stop-color="#cbd5e1" stop-opacity=".34"/><stop offset="1" stop-color="#cbd5e1" stop-opacity="0"/></radialGradient>
<linearGradient id="name" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#e2e8f0"/><stop offset="1" stop-color="#cbd5e1"/></linearGradient>
<filter id="glow" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="7" result="b"/><feColorMatrix in="b" values="0.7 0 0 0 0.3  0 0.5 0 0 0.2  0 0 1 0 0.6  0 0 0 0.55 0"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
  fs.writeFileSync(path.join(OUT, 'header-v3.svg'), svg(W, H, body, defs));
}

// ---------- стек ----------
const icon = (key) => { const i = si[`si${key}`]; return i ? { path: i.path, color: `#${i.hex}` } : null; };
const lighten = (hex) => { // тёмные логотипы делаем светлыми, чтобы были видны на тёмной панели
  const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  if (lum < 40) return '#e5e7eb';
  if (lum >= 105) return hex;
  const k = 0.5, mix = (c) => Math.round(c + (255 - c) * k).toString(16).padStart(2, '0');
  return `#${mix(r)}${mix(g)}${mix(b)}`;
};
const mark = (text, bg, fg = '#fff') => ({ mark: text, bg, fg });
// группы: [заголовок, где применено, ряд, колонка, ширина в колонках, [[подпись, иконка], ...]]
const GROUPS = [
  ['Языки', 'Основные инструменты в разработке', 0, 0, 2, [['JavaScript', mark('JS', '#F7DF1E', '#111')], ['TypeScript', mark('TS', '#3178C6')], ['Python', icon('Python')], ['C#', mark('C#', '#9B4F96')], ['C++', icon('Cplusplus')]]],
  ['Данные', 'Хранение данных, кэш, бэкапы', 0, 2, 1, [['PostgreSQL', icon('Postgresql')], ['MySQL', icon('Mysql')], ['SQLite', icon('Sqlite')], ['Redis', icon('Redis')]]],
  ['Frontend', 'Интерфейсы, SPA и сборка', 1, 0, 2, [['React', icon('React')], ['Next.js', icon('Nextdotjs')], ['Vue', icon('Vuedotjs')], ['Svelte', icon('Svelte')], ['Sass', icon('Sass')], ['webpack', icon('Webpack')], ['HTML5', icon('Html5')], ['CSS3', mark('CSS', '#1572B6')]]],
  ['Backend', 'API, боты, игровые серверы', 1, 2, 1, [['Node.js', icon('Nodedotjs')], ['Express', icon('Express')], ['.NET', icon('Dotnet')]]],
  ['Инфраструктура', 'VPS, контейнеры, деплой, бэкапы, CI', 2, 0, 2, [['Linux', icon('Linux')], ['Ubuntu', icon('Ubuntu')], ['Docker', icon('Docker')], ['nginx', icon('Nginx')], ['Caddy', icon('Caddy')], ['Actions', icon('Githubactions')], ['Git', icon('Git')], ['Bash', icon('Gnubash')], ['PowerShell', mark('PS', '#2671BE')]]],
  ['Инструменты', 'Редакторы и IDE', 2, 2, 1, [['VS Code', mark('< >', '#007ACC')], ['Visual Studio', mark('VS', '#7E57C2')], ['Rider', icon('Rider')]]],
];
function stack() {
  const W = 1000, GAP = 16, COL = (W - 2 * GAP) / 3, CH = 168;
  let out = '';
  GROUPS.forEach(([title, desc, row, col, span, items]) => {
    const w = COL * span + GAP * (span - 1), x0 = col * (COL + GAP), y0 = row * (CH + GAP);
    out += `<g transform="translate(${x0} ${y0})"><rect width="${w}" height="${CH}" rx="22" fill="url(#bg)"/><rect x=".75" y=".75" width="${w - 1.5}" height="${CH - 1.5}" rx="21.250" fill="none" stroke="url(#edge)" stroke-width="1.500"/>
<rect x="24" y="26" width="22" height="3" rx="1.500" fill="url(#acc)"/>
<text x="24" y="52" font-size="14" font-weight="800" fill="#fff" letter-spacing="1.200">${esc(title.toUpperCase())}</text>
<text x="24" y="72" font-size="12.500" font-weight="600" fill="#8b95a7">${esc(desc)}</text>`;
    const itemW = Math.min(78, (w - 40) / items.length);
    items.forEach(([name, ic], i) => {
      const cx = 24 + itemW * i + itemW / 2, top = 94;
      if (ic?.path) out += `<g transform="translate(${cx - 16} ${top}) scale(1.333)" fill="${lighten(ic.color)}"><path d="${ic.path}"/></g>`;
      else if (ic?.mark) out += `<rect x="${cx - 16}" y="${top}" width="32" height="32" rx="8" fill="${ic.bg}"/><text x="${cx}" y="${top + 21.500}" text-anchor="middle" font-size="${ic.mark.length > 2 ? 11 : 14}" font-weight="800" fill="${ic.fg}">${esc(ic.mark)}</text>`;
      out += `<text x="${cx}" y="${top + 52}" text-anchor="middle" font-size="${itemW < 60 ? 11 : 12}" font-weight="700" fill="#e8edf5">${esc(name)}</text>`;
    });
    out += '</g>';
  });
  const H = 3 * CH + 2 * GAP;
  fs.writeFileSync(path.join(OUT, 'stack-v3.svg'), svg(W, H, out, panelDefs));
}

// ---------- статистика ----------
function statsCard() {
  const W = 1000, H = 150, c = stats.contributionsCollection;
  const years = Math.floor((Date.now() - new Date(stats.createdAt)) / (365.25 * 864e5));
  const plural = (n) => (n % 10 === 1 && n % 100 !== 11 ? 'год' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'года' : 'лет');
  const tiles = [
    [stats.repositories.totalCount, 'репозиториев', '#5b8def'],
    [8, 'публичных релизов', '#94a3b8'],
    [3, 'сервиса в production', '#cbd5e1'],
    [`${years} ${plural(years)}`, 'на GitHub', '#7dd3fc'],
  ];
  const tw = (W - 80 - 3 * 16) / 4;
  const out = tiles.map(([v, label, col], i) => {
    const x = 40 + i * (tw + 16);
    return `<g><rect x="${x}" y="30" width="${tw}" height="90" rx="20" fill="#ffffff" fill-opacity=".055" stroke="#ffffff" stroke-opacity=".13"/>
<rect x="${x + 22}" y="52" width="26" height="4" rx="2" fill="${col}"><animate attributeName="width" values="14;38;14" dur="${(4 + i).toFixed(0)}s" repeatCount="indefinite"/></rect>
<text x="${x + 22}" y="93" font-size="38" font-weight="800" fill="#fff">${esc(v)}</text>
<text x="${x + 22}" y="112" font-size="13" font-weight="700" fill="#8b95a7" letter-spacing=".4">${esc(label)}</text></g>`;
  }).join('');
  const body = `<rect width="${W}" height="${H}" rx="26" fill="url(#bg)"/>
<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="25.500" fill="none" stroke="url(#edge)" stroke-width="1.500"/>${out}`;
  fs.writeFileSync(path.join(OUT, 'stats-v3.svg'), svg(W, H, body, panelDefs));
}


// ---------- опыт ----------
function wrap(text, size, maxW, weight = 600) {
  const lines = []; let cur = '';
  for (const w of text.split(' ')) { if (cur && textW(cur + ' ' + w, size, weight) > maxW) { lines.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; }
  if (cur) lines.push(cur);
  return lines;
}
function experience() {
  const W = 1000, H = 440, LW = 604, RX = 620, RW = W - RX;
  const shipped = [
    ['Lumen', 'Десктоп · Windows и Linux · open source', '4 релиза (v1.0 → v1.1.2), установщик, документация на русском и английском, политика безопасности.', '#5b8def'],
    ['Atelier', 'Десктоп · GTA V · RAGE:MP', '3 релиза (v1.0 → v1.2) с заметками к версиям. Каждая сборка проверяется: архив читается обратно, файлы сверяются с исходными.', '#94a3b8'],
    ['Discord-боты', 'Экономика · модерация · ивенты', 'Три сервиса работают круглосуточно на своём VPS: автоперезапуск, ежедневные бэкапы баз, панель управления по HTTPS.', '#cbd5e1'],
  ];
  const practice = [
    'Автотесты в каждом из трёх сервисов, все проходят',
    'Бэкапы: ежедневно, с выгрузкой в отдельное приватное хранилище',
    'Секреты вне репозитория, пароли через scrypt, защита от перебора, строгий CSP',
    'Сервисы под systemd, отдельный пользователь, минимальные права',
    'Версионирование релизов, заметки к версиям, документация',
  ];
  let out = '';
  // левая панель
  out += `<rect width="${LW}" height="${H}" rx="24" fill="url(#bg)"/><rect x=".75" y=".75" width="${LW - 1.5}" height="${H - 1.5}" rx="23.250" fill="none" stroke="url(#edge)" stroke-width="1.500"/>
<rect x="32" y="30" width="22" height="3" rx="1.500" fill="url(#acc)"/><text x="32" y="58" font-size="15" font-weight="800" fill="#fff" letter-spacing="1.400">ДОВЕДЕНО ДО РЕЛИЗА И PRODUCTION</text>`;
  shipped.forEach(([name, tag, desc, col], i) => {
    const y = 84 + i * 112, lines = wrap(desc, 13.500, LW - 96);
    out += `<rect x="32" y="${y + 4}" width="4" height="86" rx="2" fill="${col}"/>
<text x="52" y="${y + 22}" font-size="20" font-weight="800" fill="#fff">${esc(name)}</text>
<text x="${52 + textW(name, 20, 800) + 12}" y="${y + 21}" font-size="12.500" font-weight="700" fill="${col}">${esc(tag)}</text>
${lines.map((l, k) => `<text x="52" y="${y + 46 + k * 19}" font-size="13.500" font-weight="600" fill="#a8b1c2">${esc(l)}</text>`).join('')}`;
  });
  // правая панель
  out += `<g transform="translate(${RX} 0)"><rect width="${RW}" height="${H}" rx="24" fill="url(#bg)"/><rect x=".75" y=".75" width="${RW - 1.5}" height="${H - 1.5}" rx="23.250" fill="none" stroke="url(#edge)" stroke-width="1.500"/>
<rect x="28" y="30" width="22" height="3" rx="1.500" fill="url(#acc)"/><text x="28" y="58" font-size="15" font-weight="800" fill="#fff" letter-spacing="1.400">ИНЖЕНЕРНАЯ ПРАКТИКА</text>`;
  let y = 88;
  practice.forEach((t) => {
    const lines = wrap(t, 13.500, RW - 92);
    out += `<circle cx="42" cy="${y + 6}" r="10" fill="#5b8def" fill-opacity=".18" stroke="#5b8def" stroke-opacity=".6"/><path d="M37.500 ${y + 6.500}l3.200 3.200 5.800-6.500" fill="none" stroke="#e8edf5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
${lines.map((l, k) => `<text x="64" y="${y + 11 + k * 19}" font-size="13.500" font-weight="600" fill="#e8edf5">${esc(l)}</text>`).join('')}`;
    y += Math.max(1, lines.length) * 19 + 28;
  });
  out += '</g>';
  fs.writeFileSync(path.join(OUT, 'experience-v1.svg'), svg(W, H, out, panelDefs));
}

// ---------- карточки проектов ----------
function project(file, { title, kicker, text, tags, accent, glyph }) {
  const W = 320, H = 284;
  const words = text.split(' '); const lines = []; let cur = '';
  for (const w of words) { if (textW(`${cur} ${w}`, 13.500, 600) > W - 56) { lines.push(cur); cur = w; } else cur = cur ? `${cur} ${w}` : w; }
  lines.push(cur);
  let tx = 28;
  const chips = tags.map((t) => { const w = Math.ceil(textW(t, 12, 700) + 22); const g = `<rect x="${tx}" y="236" width="${w}" height="26" rx="13" fill="${accent}" fill-opacity=".16" stroke="${accent}" stroke-opacity=".45"/><text x="${tx + w / 2}" y="253.500" text-anchor="middle" font-size="12" font-weight="700" fill="#f3f0fb">${esc(t)}</text>`; tx += w + 8; return g; }).join('');
  const body = `<rect width="${W}" height="${H}" rx="24" fill="url(#bg)"/>
<g clip-path="url(#cardclip)"><circle cx="${W - 20}" cy="20" r="110" fill="${accent}" fill-opacity=".16"><animate attributeName="r" values="100;130;100" dur="7s" repeatCount="indefinite"/></circle></g>
<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="23.500" fill="none" stroke="url(#edge)" stroke-width="1.500"/>
<rect x="28" y="28" width="46" height="46" rx="14" fill="${accent}" fill-opacity=".2" stroke="${accent}" stroke-opacity=".55"/>
<g transform="translate(40 40) scale(1)" fill="#fff">${glyph}</g>
<text x="28" y="104" font-size="12" font-weight="800" fill="${accent}" letter-spacing="1.800">${esc(kicker.toUpperCase())}</text>
<text x="28" y="134" font-size="25" font-weight="800" fill="#fff">${esc(title)}</text>
${lines.map((l, i) => `<text x="28" y="${160 + i * 19}" font-size="13.500" font-weight="600" fill="#a8b1c2">${esc(l)}</text>`).join('')}
${chips}`;
  fs.writeFileSync(path.join(OUT, file), svg(W, H, body, `${panelDefs}<clipPath id="cardclip"><rect width="${W}" height="${H}" rx="24"/></clipPath>`));
}
const g = {
  lumen: '<path d="M12 2l2.4 5.600L20 9l-4.200 3.800L17 19l-5-3-5 3 1.200-6.200L4 9l5.600-1.400z" fill="#fff"/>',
  atelier: '<path d="M4 20l5-5m0 0l8-8 3 3-8 8H9zM14 5l3 3" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  mic: '<path d="M12 14a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1A7 7 0 0 0 19 11z" fill="#fff"/>',
  box: '<path d="M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10" stroke="#fff" stroke-width="2" fill="none" stroke-linejoin="round" stroke-linecap="round"/>',
  lock: '<path d="M6 11V8a6 6 0 0112 0v3M5 11h14v9H5z" stroke="#fff" stroke-width="2" fill="none" stroke-linejoin="round"/><circle cx="12" cy="15.500" r="1.600" fill="#fff"/>',
};
function projects() {
  project('project-resona.svg', { title: 'Resona', kicker: 'Windows · open source', text: 'Голосовой чейнджер на ИИ. Любые голоса RVC (.pth, .onnx, .zip), без Python. Для Discord и OBS.', tags: ['Electron', 'RVC', 'alpha'], accent: '#a78bfa', glyph: g.mic });
  project('project-rpf7.svg', { title: 'rpf7-ts', kicker: 'TypeScript · open source', text: 'Чтение и запись нешифрованных RPF7-архивов (dlc.rpf для GTA V и RAGE:MP). Без зависимостей, атомарная запись, тесты и CI.', tags: ['TypeScript', 'RAGE:MP', 'MIT'], accent: '#7dd3fc', glyph: g.box });
  project('project-lumen-steel.svg', { title: 'Lumen', kicker: 'Windows · Linux', text: 'Discord и YouTube без VPN. Одна кнопка, 24 стратегии, диагностика и трей. Интерфейс на русском и английском.', tags: ['zapret', 'desktop', 'RU / EN'], accent: '#5b8def', glyph: g.lumen });
  project('project-atelier-steel.svg', { title: 'Atelier', kicker: 'GTA V · RAGE:MP', text: 'Менеджер DLC-паков: 3D-просмотр одежды и автомобилей, каталог, сборка паков для серверов.', tags: ['3D', 'GTA V', 'desktop'], accent: '#94a3b8', glyph: g.atelier });
  project('project-private-steel.svg', { title: 'Закрытые проекты', kicker: 'Бэкенд · игры · боты', text: 'Серверная часть, веб-интерфейсы, игровые сервера, Discord-боты и инструменты автоматизации.', tags: ['C#', 'Svelte', 'Node.js'], accent: '#cbd5e1', glyph: g.lock });
}

// ---------- подвал ----------
function footer() {
  const W = 1000, H = 110;
  const wave = (a, b) => `M0 ${a} C 200 ${b}, 350 ${a + 40}, 520 ${a + 10} S 820 ${b - 10}, 1000 ${a + 20} L1000 ${H} L0 ${H} Z`;
  const body = `<path d="${wave(50, 20)}" fill="url(#f1)"><animate attributeName="d" dur="9s" repeatCount="indefinite" values="${wave(50, 20)};${wave(40, 62)};${wave(50, 20)}"/></path>
<path d="${wave(68, 40)}" fill="url(#f2)"><animate attributeName="d" dur="12s" repeatCount="indefinite" values="${wave(68, 40)};${wave(58, 80)};${wave(68, 40)}"/></path>
<text x="500" y="96" text-anchor="middle" font-size="13" font-weight="700" fill="#ffffff" fill-opacity=".7" letter-spacing="2">FR0Z3EN</text>`;
  const defs = `<linearGradient id="f1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#334155" stop-opacity=".7"/><stop offset="1" stop-color="#64748b" stop-opacity=".6"/></linearGradient>
<linearGradient id="f2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#cbd5e1" stop-opacity=".45"/><stop offset="1" stop-color="#4b6cb7" stop-opacity=".55"/></linearGradient>`;
  fs.writeFileSync(path.join(OUT, 'footer-steel.svg'), svg(W, H, body, defs));
}

header(); stack(); experience(); statsCard(); projects(); footer();
for (const f of fs.readdirSync(OUT)) console.log(f.padEnd(22), Math.round(fs.statSync(path.join(OUT, f)).size / 1024) + ' КБ');
