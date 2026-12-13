/* 原創 SVG 插圖：水果、字母、數字、動物角色、小鎮場景 */
window.ET = window.ET || {};

ET.art = (() => {
  const svg = (inner, vb = '0 0 100 100', cls = '') =>
    `<svg class="${cls}" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
  const leaf = (x, y, r = 0, c = '#6bb36b') =>
    `<path d="M${x} ${y} q12 -14 24 -6 q-10 14 -24 6z" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`;
  const shine = (x, y, rx = 6, ry = 10) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity=".35"/>`;
  const stem = (d) => `<path d="${d}" stroke="#7a5230" stroke-width="5" fill="none" stroke-linecap="round"/>`;

  const fruits = {
    apple: `<path d="M50 30 C30 18 12 30 14 52 C16 76 34 90 50 84 C66 90 84 76 86 52 C88 30 70 18 50 30Z" fill="#e2504c"/>${stem('M50 30 q2 -12 8 -18')}${leaf(54, 20, -10)}${shine(32, 46)}`,
    banana: `<path d="M18 26 C18 70 60 90 90 62 C92 57 87 54 83 57 C58 74 34 60 30 26 Z" fill="#f6d04d" stroke="#d9a92b" stroke-width="3" stroke-linejoin="round"/><path d="M17 27 l-3 -10 l13 3z" fill="#7a5230"/><path d="M34 40 C40 60 56 70 74 68" stroke="#fff" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round"/>`,
    orange: `<circle cx="50" cy="56" r="34" fill="#f59a3a"/><g fill="#d97c1f"><circle cx="40" cy="46" r="2"/><circle cx="58" cy="64" r="2"/><circle cx="64" cy="46" r="2"/><circle cx="44" cy="70" r="2"/><circle cx="70" cy="60" r="2"/></g>${leaf(48, 24, -25)}${shine(36, 46)}`,
    grape: `${stem('M50 22 q0 -8 6 -12')}${leaf(54, 16, -15)}<g fill="#8b5cc7">${[[38, 32], [52, 30], [66, 34], [32, 46], [46, 46], [60, 46], [72, 48], [40, 60], [54, 60], [66, 62], [46, 74], [58, 76], [52, 88]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9"/>`).join('')}</g><g fill="#fff" opacity=".3">${[[36, 30], [50, 44], [38, 58], [56, 74]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join('')}</g>`,
    strawberry: `<path d="M18 38 C18 26 82 26 82 38 C82 64 62 88 50 90 C38 88 18 64 18 38Z" fill="#e8434f"/><g fill="#ffe08a">${[[34, 44], [50, 42], [66, 44], [40, 58], [58, 58], [50, 72], [30, 56], [70, 56]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2" ry="3"/>`).join('')}</g><path d="M28 32 L36 18 L44 28 L50 14 L56 28 L64 18 L72 32 Z" fill="#5aa65a"/>`,
    watermelon: `<g transform="translate(0 6)"><path d="M8 38 A42 42 0 0 0 92 38 Z" fill="#4f9a4f"/><path d="M14 38 A36 36 0 0 0 86 38 Z" fill="#a8d98a"/><path d="M18 38 A32 32 0 0 0 82 38 Z" fill="#ef5b5b"/><g fill="#3a2a2a">${[[36, 50], [50, 56], [64, 50], [44, 64], [57, 64]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.4" ry="4"/>`).join('')}</g></g>`,
    pear: `<path d="M50 22 C40 22 38 36 36 44 C22 54 20 84 50 88 C80 84 78 54 64 44 C62 36 60 22 50 22Z" fill="#b5d44c"/>${stem('M50 22 q-2 -8 4 -14')}${leaf(53, 16, -5)}${shine(38, 62, 6, 12)}`,
    peach: `<circle cx="50" cy="56" r="34" fill="#f8a98b"/><path d="M50 56 C40 56 38 34 50 24" stroke="#e07f66" stroke-width="3" fill="none"/><circle cx="64" cy="62" r="16" fill="#f47c7c" opacity=".35"/>${leaf(50, 24, -30)}${shine(34, 48)}`,
    lemon: `<path d="M8 55 C10 50 14 48 18 46 C30 24 70 24 82 46 C86 48 90 50 92 55 C90 60 86 62 82 64 C70 86 30 86 18 64 C14 62 10 60 8 55Z" fill="#f7e04a"/>${shine(36, 46, 10, 5)}`,
    cherry: `<path d="M34 66 C38 44 48 30 58 18 M66 62 C64 44 62 30 58 18" stroke="#5a8a3a" stroke-width="4" fill="none" stroke-linecap="round"/>${leaf(58, 18, -20)}<circle cx="32" cy="72" r="15" fill="#d6303f"/><circle cx="68" cy="68" r="15" fill="#d6303f"/>${shine(26, 66, 4, 6)}${shine(62, 62, 4, 6)}`,
    pineapple: `<g fill="#5aa65a"><path d="M50 36 L40 6 L50 20 L56 2 L58 22 L70 10 L60 36Z"/><path d="M50 36 L28 16 L46 26Z"/></g><ellipse cx="50" cy="64" rx="26" ry="30" fill="#f2c037"/><g stroke="#c9902a" stroke-width="2.5" fill="none"><path d="M30 46 L66 90 M40 38 L74 78 M26 62 L52 94 M70 46 L34 90 M60 38 L26 78 M74 62 L48 94"/></g>`,
    mango: `<path d="M34 22 C64 8 94 40 82 72 C74 94 32 94 22 70 C14 50 22 30 34 22Z" fill="#f7b538"/><path d="M60 22 C78 30 88 46 84 64 C76 40 66 32 60 22Z" fill="#ef6a4a" opacity=".55"/>${leaf(32, 22, -40)}${shine(36, 56, 6, 12)}`
  };

  const tileColors = ['#e86b5f', '#f2a541', '#5bb08a', '#4f9bd9', '#9a6fd6', '#e0709e'];

  function letter(L) {
    const c = tileColors[(L.charCodeAt(0) - 65) % tileColors.length];
    return svg(`<rect x="6" y="6" width="88" height="88" rx="20" fill="${c}"/><rect x="6" y="6" width="88" height="88" rx="20" fill="none" stroke="#fff" stroke-width="3" opacity=".5"/><text x="44" y="70" font-size="54" font-weight="800" text-anchor="middle" fill="#fff" font-family="Arial Rounded MT Bold, Arial, sans-serif">${L}</text><text x="76" y="78" font-size="26" font-weight="700" text-anchor="middle" fill="#fff" opacity=".85" font-family="Arial Rounded MT Bold, Arial, sans-serif">${L.toLowerCase()}</text>`);
  }

  function number(n) {
    const c = tileColors[n % tileColors.length];
    let dots = '';
    if (n <= 10) {
      const perRow = 5, size = 7, gap = 15;
      for (let i = 0; i < n; i++) {
        const r = Math.floor(i / perRow), col = i % perRow;
        const rowCount = Math.min(perRow, n - r * perRow);
        const x = 50 - ((rowCount - 1) * gap) / 2 + col * gap;
        dots += `<circle cx="${x}" cy="${72 + r * 14}" r="${size / 1.4}" fill="${c}"/>`;
      }
    }
    const y = n <= 10 ? 56 : 66;
    return svg(`<rect x="6" y="6" width="88" height="88" rx="20" fill="#fffaf0" stroke="${c}" stroke-width="6"/><text x="50" y="${y}" font-size="${n <= 10 ? 46 : 50}" font-weight="800" text-anchor="middle" fill="${c}" font-family="Arial Rounded MT Bold, Arial, sans-serif">${n}</text>${dots}`);
  }

  function fruit(id) {
    return svg(fruits[id] || fruits.apple);
  }

  function colorSwatch(hex) {
    const light = /^#f[a-f]f[a-f]f[a-f]$/i.test(hex) || hex.toLowerCase() === '#fafafa';
    return svg(`<path d="M50 10 C66 10 72 22 82 26 C94 31 92 48 88 58 C84 70 90 82 78 88 C66 94 58 86 48 88 C36 90 24 92 16 82 C8 72 14 62 12 50 C10 38 14 26 26 20 C34 16 40 10 50 10Z" fill="${hex}" stroke="${light ? '#c9c2b6' : 'rgba(0,0,0,.12)'}" stroke-width="${light ? 3 : 2}"/>
      <ellipse cx="38" cy="34" rx="10" ry="6" fill="#fff" opacity=".35" transform="rotate(-25 38 34)"/>`);
  }
  function item(it) {
    if (!it) return '';
    if (it.type === 'color') return colorSwatch(it.hex);
    if (it.type === 'pic') return svg(`<image href="${it.src}" x="2" y="2" width="96" height="96"/>`);
    if (it.type === 'letter') return letter(it.en);
    if (it.type === 'number') return number(it.value);
    return fruit(it.id);
  }

  /* 動物角色 */
  const animalKinds = {
    cat: { zh: '貓咪', color: '#f2b46b' },
    bear: { zh: '小熊', color: '#b07d52' },
    rabbit: { zh: '兔子', color: '#f3e6dc' },
    dog: { zh: '小狗', color: '#d9a066' },
    fox: { zh: '狐狸', color: '#ef8a3c' },
    panda: { zh: '熊貓', color: '#ffffff' }
  };

  function animal(kind = 'cat', color, opts = {}) {
    const k = animalKinds[kind] ? kind : 'cat';
    const c = color || animalKinds[k].color;
    const dark = '#3b2e2a';
    let ears = '';
    if (k === 'cat') ears = `<path d="M22 40 L26 10 L46 28Z" fill="${c}"/><path d="M78 40 L74 10 L54 28Z" fill="${c}"/><path d="M28 32 L30 18 L40 28Z" fill="#f7a8a8"/><path d="M72 32 L70 18 L60 28Z" fill="#f7a8a8"/>`;
    if (k === 'bear') ears = `<circle cx="26" cy="26" r="13" fill="${c}"/><circle cx="74" cy="26" r="13" fill="${c}"/><circle cx="26" cy="26" r="6" fill="#e7b89a"/><circle cx="74" cy="26" r="6" fill="#e7b89a"/>`;
    if (k === 'rabbit') ears = `<ellipse cx="36" cy="16" rx="9" ry="22" fill="${c}"/><ellipse cx="64" cy="16" rx="9" ry="22" fill="${c}"/><ellipse cx="36" cy="18" rx="4" ry="15" fill="#f7b8c4"/><ellipse cx="64" cy="18" rx="4" ry="15" fill="#f7b8c4"/>`;
    if (k === 'dog') ears = `<ellipse cx="20" cy="46" rx="11" ry="22" fill="#8a5a3c" transform="rotate(18 20 46)"/><ellipse cx="80" cy="46" rx="11" ry="22" fill="#8a5a3c" transform="rotate(-18 80 46)"/>`;
    if (k === 'fox') ears = `<path d="M20 44 L22 8 L46 30Z" fill="${c}"/><path d="M80 44 L78 8 L54 30Z" fill="${c}"/><path d="M26 34 L26 18 L38 30Z" fill="${dark}"/><path d="M74 34 L74 18 L62 30Z" fill="${dark}"/>`;
    if (k === 'panda') ears = `<circle cx="26" cy="26" r="13" fill="${dark}"/><circle cx="74" cy="26" r="13" fill="${dark}"/>`;
    let face = `<circle cx="50" cy="56" r="34" fill="${c}" stroke="${k === 'panda' || k === 'rabbit' ? '#e4d6cc' : 'none'}" stroke-width="2"/>`;
    if (k === 'fox') face += `<path d="M18 60 C30 64 40 74 50 86 C60 74 70 64 82 60 C78 82 64 90 50 90 C36 90 22 82 18 60Z" fill="#fff"/>`;
    if (k === 'panda') face += `<ellipse cx="36" cy="52" rx="9" ry="11" fill="${dark}" transform="rotate(-20 36 52)"/><ellipse cx="64" cy="52" rx="9" ry="11" fill="${dark}" transform="rotate(20 64 52)"/>`;
    if (k === 'dog' || k === 'bear') face += `<ellipse cx="50" cy="70" rx="15" ry="11" fill="#f3dcc4"/>`;
    const eyeC = k === 'panda' ? '#fff' : dark;
    const happy = opts.happy;
    const eyes = happy
      ? `<path d="M30 52 q6 -8 12 0 M58 52 q6 -8 12 0" stroke="${eyeC}" stroke-width="4" fill="none" stroke-linecap="round"/>`
      : `<circle cx="37" cy="52" r="5" fill="${eyeC}"/><circle cx="63" cy="52" r="5" fill="${eyeC}"/><circle cx="38.5" cy="50.5" r="1.6" fill="${k === 'panda' ? dark : '#fff'}"/><circle cx="64.5" cy="50.5" r="1.6" fill="${k === 'panda' ? dark : '#fff'}"/>`;
    const nose = `<ellipse cx="50" cy="64" rx="5" ry="3.6" fill="${dark}"/>`;
    const mouth = happy
      ? `<path d="M40 70 q10 12 20 0" fill="#e86b6b" stroke="${dark}" stroke-width="2.5"/>`
      : `<path d="M43 70 q7 6 14 0" stroke="${dark}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
    const blush = `<ellipse cx="26" cy="66" rx="6" ry="3.5" fill="#f48a8a" opacity=".55"/><ellipse cx="74" cy="66" rx="6" ry="3.5" fill="#f48a8a" opacity=".55"/>`;
    const hat = opts.hat ? hats[opts.hat] || '' : '';
    return svg(`${ears}${face}${eyes}${nose}${mouth}${blush}${hat}`);
  }

  const hats = {
    cap: `<path d="M26 30 C30 10 70 10 74 30Z" fill="#4f9bd9"/><path d="M70 28 L90 30 L72 34Z" fill="#3a7fb8"/>`,
    bow: `<path d="M50 24 L36 14 L36 34Z M50 24 L64 14 L64 34Z" fill="#e0709e"/><circle cx="50" cy="24" r="5" fill="#c95585"/>`,
    flower: `<g transform="translate(70 26)"><circle r="5" cx="0" cy="-7" fill="#f7d14a"/><circle r="5" cx="7" cy="0" fill="#f7d14a"/><circle r="5" cx="0" cy="7" fill="#f7d14a"/><circle r="5" cx="-7" cy="0" fill="#f7d14a"/><circle r="4" fill="#e86b5f"/></g>`,
    tophat: `<rect x="34" y="2" width="32" height="24" rx="3" fill="#4a3a5a"/><rect x="26" y="24" width="48" height="6" rx="3" fill="#4a3a5a"/><rect x="34" y="18" width="32" height="4" fill="#e86b5f"/>`
  };

  function randomCustomer() {
    const kinds = Object.keys(animalKinds);
    const kind = kinds[Math.floor(Math.random() * kinds.length)];
    const hatKeys = [null, null, ...Object.keys(hats)];
    const hat = hatKeys[Math.floor(Math.random() * hatKeys.length)];
    return { kind, hat };
  }

  /* 小鎮場景：會隨解鎖與布置改變 */
  function town(p, opts = {}) {
    const decor = new Set(p.decor || []);
    const numbersOpen = opts.numbersOpen;
    const stallFruits = ['apple', 'banana', 'orange', 'grape', 'watermelon'];
    const counterFruits = stallFruits.map((f, i) =>
      `<g transform="translate(${158 + i * 18} 128) scale(.17)">${fruits[f]}</g>`).join('');
    const house = (x, color, roof, label, locked) => `
      <g transform="translate(${x} 92)">
        <rect x="0" y="30" width="70" height="56" rx="4" fill="${locked ? '#d8d2c8' : color}"/>
        <path d="M-6 32 L35 0 L76 32Z" fill="${locked ? '#b9b1a5' : roof}"/>
        <rect x="26" y="56" width="18" height="30" rx="3" fill="${locked ? '#a89f92' : '#8a5a3c'}"/>
        <rect x="8" y="42" width="14" height="12" rx="2" fill="#fff8d6"/><rect x="48" y="42" width="14" height="12" rx="2" fill="#fff8d6"/>
        <rect x="8" y="10" width="54" height="16" rx="8" fill="#fff" opacity=".9" transform="translate(0 2)"/>
        <text x="35" y="23" text-anchor="middle" font-size="11" font-weight="800" fill="#5a4636" font-family="Arial Rounded MT Bold, Arial, sans-serif">${label}</text>
        ${locked ? `<g><rect x="-4" y="70" width="78" height="6" fill="#f2c037"/><rect x="-4" y="70" width="78" height="6" fill="url(#hazard)"/><text x="35" y="102" text-anchor="middle" font-size="10" fill="#7a6a5a">🔒</text></g>` : ''}
      </g>`;
    const inner = `
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe6f5"/><stop offset="1" stop-color="#fdf3dc"/></linearGradient>
        <pattern id="hazard" width="12" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#3b2e2a"/></pattern>
        <pattern id="awning" width="24" height="20" patternUnits="userSpaceOnUse"><rect width="12" height="20" fill="#e86b5f"/><rect x="12" width="12" height="20" fill="#fff6ea"/></pattern>
      </defs>
      <rect width="400" height="220" fill="url(#sky)"/>
      <circle cx="350" cy="40" r="20" fill="#ffd86b"/>
      <g fill="#fff" opacity=".9"><ellipse cx="70" cy="40" rx="26" ry="10"/><ellipse cx="90" cy="34" rx="18" ry="10"/><ellipse cx="250" cy="28" rx="22" ry="8"/></g>
      <path d="M0 160 C80 130 160 150 220 140 C290 128 340 146 400 136 L400 220 L0 220Z" fill="#a8d98a"/>
      <path d="M0 178 C100 166 300 172 400 168 L400 220 L0 220Z" fill="#8cc874"/>
      <path d="M150 220 C170 196 230 196 250 220Z" fill="#e9d6b3"/>
      ${house(18, '#f6c98a', '#e86b5f', 'ABC', false)}
      ${house(312, '#a9cdf0', '#4f9bd9', '123', !numbersOpen)}
      <g transform="translate(140 74)">
        ${decor.has('umbrella') ? `<g transform="translate(-22 -8)"><path d="M0 40 L0 100" stroke="#7a5230" stroke-width="3"/><path d="M-26 40 C-24 18 24 18 26 40Z" fill="#5bb08a"/><path d="M-26 40 C-14 34 -6 34 0 40 C6 34 14 34 26 40" fill="#4a9a78"/></g>` : ''}
        <rect x="6" y="40" width="108" height="62" rx="4" fill="#f3e2c4"/>
        <rect x="0" y="18" width="120" height="24" fill="url(#awning)"/>
        <path d="M0 42 q10 10 20 0 q10 10 20 0 q10 10 20 0 q10 10 20 0 q10 10 20 0 q10 10 20 0" fill="#e86b5f"/>
        <rect x="6" y="2" width="4" height="40" fill="#b5834f"/><rect x="110" y="2" width="4" height="40" fill="#b5834f"/>
        <g transform="translate(40 20) scale(.4)">${animal(p.avatar.kind, null, { happy: true, hat: p.avatar.hat }).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>
        <rect x="0" y="66" width="120" height="14" rx="3" fill="#c98f58"/>
        ${decor.has('sign') ? `<g><rect x="26" y="-16" width="68" height="20" rx="6" fill="#fffaf0" stroke="#c98f58" stroke-width="3"/><text x="60" y="-1" text-anchor="middle" font-size="12" font-weight="800" fill="#e86b5f" font-family="Arial Rounded MT Bold, Arial, sans-serif">FRUITS</text></g>` : ''}
        ${decor.has('lights') ? `<g>${[8, 24, 40, 56, 72, 88, 104].map((x, i) => `<circle cx="${x + 4}" cy="${10 + (i % 2) * 4}" r="4" fill="${['#f7d14a', '#e86b5f', '#5bb08a', '#4f9bd9'][i % 4]}"/>`).join('')}<path d="M4 8 Q60 22 116 8" stroke="#7a6a5a" stroke-width="1.2" fill="none"/></g>` : ''}
      </g>
      ${counterFruits}
      ${decor.has('flowers') ? `<g transform="translate(124 160)"><rect x="0" y="10" width="16" height="14" rx="3" fill="#c96f4a"/><circle cx="8" cy="6" r="6" fill="#e0709e"/><circle cx="8" cy="6" r="2.5" fill="#f7d14a"/></g><g transform="translate(262 160)"><rect x="0" y="10" width="16" height="14" rx="3" fill="#c96f4a"/><circle cx="8" cy="6" r="6" fill="#9a6fd6"/><circle cx="8" cy="6" r="2.5" fill="#f7d14a"/></g>` : ''}
    `;
    return svg(inner, '0 0 400 220', 'town-svg');
  }

  return { svg, fruit, letter, number, item, animal, animalKinds, hats, randomCustomer, town };
})();
