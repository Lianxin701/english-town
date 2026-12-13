/* 原創人物插圖（青少年、成人用）＋共用的頭像與走路角色 */
window.ET = window.ET || {};

ET.people = (() => {
  const A = ET.art;
  const skins = ['#f6d5b8', '#eec19b', '#d9a274', '#b57a4f', '#8a5636'];
  const hairColors = ['#2b1d16', '#5a3a24', '#a0652c', '#d9b25f', '#7a2e2e', '#3b3b4f'];
  const shirts = ['#4f9bd9', '#2ec4b6', '#e86b5f', '#f2a541', '#9a6fd6', '#5bb08a', '#3b4a6b', '#e0709e'];
  const hairStyles = ['short', 'long', 'bun', 'curly', 'spiky', 'bob', 'buzz'];
  const rand = a => a[Math.floor(Math.random() * a.length)];

  /* 頭髮：先畫一整片髮量（在臉後面），再用「瀏海線」裁出蓋在額頭上的部分 */
  let hairUid = 0;
  function buildHair(spec, c) {
    const id = 'hc' + (++hairUid) + Math.random().toString(36).slice(2, 6);
    const cran = spec.cran || '';
    const back = `${spec.back ? `<g fill="${c}">${spec.back}</g>` : ''}<g fill="${c}">${cran}${spec.extraBack || ''}</g>`;
    const front = (spec.bang && cran ? `<defs><clipPath id="${id}"><path d="${spec.bang}"/></clipPath></defs><g fill="${c}" clip-path="url(#${id})">${cran}${spec.extraBack || ''}</g>` : '')
      + (spec.top ? `<g fill="${c}">${spec.top}</g>` : '')
      + (spec.line ? `<path d="${spec.line}" stroke="rgba(0,0,0,.22)" stroke-width="1.4" fill="none" stroke-linecap="round"/>` : '')
      + (cran && !spec.noShine ? `<path d="${spec.shine || 'M38 19 C44 15.5 56 15.5 62 19'}" stroke="#fff" stroke-opacity=".22" stroke-width="3" fill="none" stroke-linecap="round"/>` : '');
    return { back, front };
  }
  const E = (cx, cy, rx, ry) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`;
  /* 青少年：臉 cx50 cy48 rx24 ry26 */
  const teenHair = {
    short: { cran: E(50, 37, 27, 23), bang: 'M0 0 H100 V46 L76 46 C72 35 62 29 50 30 C40 31 32 35 26 44 L24 46 L0 46Z', line: 'M58 18 C55 22 54 26 55 30' },
    long: { back: '<path d="M23 40 C17 64 19 86 30 93 C40 97 60 97 70 93 C81 86 83 64 77 40Z"/>', cran: E(50, 39, 28, 25), bang: 'M0 0 H100 V60 L76 60 C74 44 66 32 52 24 L50 27 L48 24 C34 32 26 44 24 60 L0 60Z', line: 'M50 15 L50 26' },
    bun: { top: '<circle cx="50" cy="11" r="10"/>', cran: E(50, 37, 26.5, 23), bang: 'M0 0 H100 V44 L75 44 C71 32 61 26 49 26 C40 26 32 31 27 40 L25 44 L0 44Z', line: 'M44 18 C47 22 48 25 49 27', shine: 'M42 6 C46 3 53 3 57 6' },
    curly: { cran: E(50, 37, 28, 24), extraBack: [[24, 40], [27, 27], [36, 17], [48, 13], [60, 14], [70, 21], [76, 32], [77, 44]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9"/>`).join(''), bang: 'M0 0 H100 V48 L77 48 Q74 38 68 38 Q65 29 58 32 Q52 25 46 31 Q39 28 35 36 Q28 36 25 46 L0 48Z', noShine: true },
    spiky: { cran: E(50, 36, 26.5, 22.5), top: '<path d="M27 30 L27 12 L36 22 L40 5 L48 19 L55 4 L60 19 L69 8 L70 23 L78 16 L75 32Z"/>', bang: 'M0 0 H100 V42 L75 42 L70 33 L64 39 L58 31 L52 38 L46 31 L40 38 L34 32 L28 40 L0 42Z', noShine: true },
    bob: { back: '<path d="M22 40 C19 58 21 70 30 74 C40 77 60 77 70 74 C79 70 81 58 78 40Z"/>', cran: E(50, 39, 28.5, 25), bang: 'M0 0 H100 V44 C84 42 70 38 50 38 C30 38 16 42 0 44Z' },
    buzz: { cran: E(50, 38, 25.5, 21.5), bang: 'M0 0 H100 V36 C82 32 66 28 50 28 C34 28 18 32 0 36Z', noShine: true }
  };
  function hair(style, c) {
    const spec = teenHair[style] || teenHair.short;
    return buildHair(spec, style === 'buzz' ? c + 'd0' : c);
  }

  function accessory(acc) {
    if (acc === 'glasses') return `<g fill="none" stroke="#2b2b35" stroke-width="2.5"><circle cx="40" cy="48" r="7"/><circle cx="60" cy="48" r="7"/><path d="M47 48 h6"/></g>`;
    if (acc === 'headphones') return `<path d="M24 50 C22 18 78 18 76 50" fill="none" stroke="#2b2b35" stroke-width="5"/><rect x="18" y="44" width="10" height="16" rx="4" fill="#e86b5f"/><rect x="72" y="44" width="10" height="16" rx="4" fill="#e86b5f"/>`;
    if (acc === 'cap') return `<path d="M26 36 C28 14 72 14 74 36Z" fill="#2ec4b6"/><path d="M70 34 L92 38 L72 40Z" fill="#1e9488"/>`;
    if (acc === 'beanie') return `<path d="M25 38 C26 12 74 12 75 38Z" fill="#e86b5f"/><rect x="23" y="33" width="54" height="8" rx="4" fill="#c9544a"/><circle cx="50" cy="12" r="5" fill="#fff"/>`;
    return '';
  }


  /* ---------- 成人版人物：比較成熟的插畫風 ---------- */
  const adultSkins = ['#f3d3b8', '#e6b994', '#cf9a6e', '#a8754d', '#7d4f33'];
  const adultHairColors = ['#2a211c', '#4b3426', '#7a5636', '#b8a48a', '#9a9a9a', '#5a2f2a'];
  const adultTops = ['#3b4a5c', '#6b7b6a', '#8a6f5a', '#2f5d62', '#7a4e5c', '#4a5a78', '#b5a58a', '#5c6b73'];
  const adultHairStyles = ['side', 'ponytail', 'shortA', 'longA', 'bunA', 'wavy', 'bald'];

  /* 成人：臉 cx50 cy47 rx21 ry25 */
  const adultHairSpec = {
    side: { cran: E(50, 36, 23.5, 21), bang: 'M0 0 H100 V44 L72 44 C69 33 60 27 48 28 C39 29 33 34 29 42 L28 44 L0 44Z', line: 'M42 17 C40 21 40 25 42 29', shine: 'M46 17 C52 15 58 16 63 19' },
    shortA: { cran: E(50, 36, 23, 20.5), bang: 'M0 0 H100 V40 L72 40 C67 33 59 31 50 31 C41 31 33 33 28 40 L0 40Z', shine: 'M40 18 C46 15 54 15 60 18' },
    longA: { back: '<path d="M27 40 C22 64 24 86 33 92 C42 96 58 96 67 92 C76 86 78 64 73 40Z"/>', cran: E(50, 38, 25, 23), bang: 'M0 0 H100 V58 L72 58 C71 44 64 32 51 25 L50 27 L49 25 C36 32 29 44 28 58 L0 58Z', line: 'M50 15 L50 25' },
    bunA: { top: '<circle cx="50" cy="13" r="8"/>', cran: E(50, 36, 23.5, 21), bang: 'M0 0 H100 V40 L72 40 C68 31 60 27 51 27 C43 27 35 30 30 37 L28 40 L0 40Z', line: 'M44 18 C46 21 47 24 48 27', shine: 'M44 9 C47 6.5 53 6.5 56 9' },
    ponytail: { back: '<path d="M68 30 C88 34 90 62 79 82 C77 68 75 52 66 40Z"/>', cran: E(50, 36, 23.5, 21), bang: 'M0 0 H100 V44 L72 44 C69 33 60 28 49 28 C40 29 33 33 29 40 L28 44 L0 44Z', line: 'M42 17 C40 21 40 25 42 29' },
    wavy: { back: '<path d="M27 38 C20 50 26 60 21 70 C24 79 33 79 37 74 L63 74 C67 79 76 79 79 70 C74 60 80 50 73 38Z"/>', cran: E(50, 38, 26, 23), bang: 'M0 0 H100 V56 L73 56 C72 44 66 34 54 27 C52 26 51 25 50 25 C49 25 48 26 46 27 C34 34 28 44 27 56 L0 56Z', line: 'M50 15 L50 25' },
    bald: { back: '<path d="M28.5 50 C27.5 42 29 38 31 36 L33 50Z M71.5 50 C72.5 42 71 38 69 36 L67 50Z"/>' }
  };
  function adultHair(style, c) { return buildHair(adultHairSpec[style] || adultHairSpec.side, c); }
  function adultAcc(acc, hairColor) {
    if (acc === 'glasses') return `<g fill="none" stroke="#3a3a42" stroke-width="1.8"><rect x="35" y="44" width="12" height="8" rx="2"/><rect x="53" y="44" width="12" height="8" rx="2"/><path d="M47 47 h6"/></g>`;
    if (acc === 'beard') return `<path d="M33 54 C34 70 44 76 50 76 C56 76 66 70 67 54 C62 62 56 62 50 62 C44 62 38 62 33 54Z" fill="${hairColor}" opacity=".9"/>`;
    if (acc === 'earrings') return `<circle cx="30" cy="58" r="2.2" fill="#e9c46a"/><circle cx="70" cy="58" r="2.2" fill="#e9c46a"/>`;
    if (acc === 'scarf') return `<path d="M36 74 C44 80 56 80 64 74 L66 82 C56 88 44 88 34 82Z" fill="#c96f4a"/>`;
    return '';
  }
  function personAdult(av = {}, opts = {}) {
    const skin = av.skin || adultSkins[1];
    const hc = av.hairColor || adultHairColors[0];
    const top = av.shirt || adultTops[0];
    const h = adultHair(av.hair || 'side', hc);
    const happy = opts.happy;
    const mouth = happy
      ? `<path d="M44 63 q6 5 12 0" stroke="#7a3f36" stroke-width="2" fill="none" stroke-linecap="round"/>`
      : `<path d="M45 64 h10" stroke="#7a3f36" stroke-width="1.8" stroke-linecap="round"/>`;
    return A.svg(`
      ${h.back}
      <path d="M16 100 C18 82 32 76 50 76 C68 76 82 82 84 100Z" fill="${top}"/>
      <path d="M42 76 L50 92 L58 76Z" fill="#f4f1ea"/>
      <path d="M40 77 L50 92 L44 100 L34 80Z M60 77 L50 92 L56 100 L66 80Z" fill="${top}" opacity=".75"/>
      <path d="M44 66 h12 v11 c-4 3 -8 3 -12 0z" fill="${skin}"/>
      <ellipse cx="50" cy="47" rx="21" ry="25" fill="${skin}"/>
      <ellipse cx="29.5" cy="49" rx="3.2" ry="5" fill="${skin}"/><ellipse cx="70.5" cy="49" rx="3.2" ry="5" fill="${skin}"/>
      ${h.front}
      <path d="M36 41 q5 -2.5 10 0 M54 41 q5 -2.5 10 0" stroke="${hc === '#b8a48a' || hc === '#9a9a9a' ? '#6b6b6b' : '#3a2c24'}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <ellipse cx="41" cy="48" rx="2.2" ry="2.6" fill="#2b2b35"/><ellipse cx="59" cy="48" rx="2.2" ry="2.6" fill="#2b2b35"/>
      <path d="M50 49 q-2 6 1 8" stroke="#b07a5a" stroke-width="1.5" fill="none" stroke-linecap="round"/>
      ${adultAcc(av.acc, hc)}${av.acc === 'beard' ? '' : mouth}`);
  }
  /* 人物頭像（胸像） */
  function person(av = {}, opts = {}) {
    if (av.style === 'adult') return personAdult(av, opts);
    const skin = av.skin || skins[1];
    const hc = av.hairColor || hairColors[0];
    const h = hair(av.hair || 'short', hc);
    const happy = opts.happy;
    const eyes = happy
      ? `<path d="M36 50 q4 -5 8 0 M56 50 q4 -5 8 0" stroke="#2b2b35" stroke-width="3" fill="none" stroke-linecap="round"/>`
      : `<circle cx="40" cy="49" r="3.4" fill="#2b2b35"/><circle cx="60" cy="49" r="3.4" fill="#2b2b35"/><circle cx="41" cy="48" r="1.1" fill="#fff"/><circle cx="61" cy="48" r="1.1" fill="#fff"/>`;
    const mouth = happy
      ? `<path d="M42 60 q8 8 16 0" fill="#d9605a" stroke="#2b2b35" stroke-width="2"/>`
      : `<path d="M44 61 q6 4 12 0" stroke="#2b2b35" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    return A.svg(`
      ${h.back}
      <path d="M18 100 C20 80 34 74 50 74 C66 74 80 80 82 100Z" fill="${av.shirt || shirts[0]}"/>
      <path d="M43 68 h14 v10 c-4 4 -10 4 -14 0z" fill="${skin}"/>
      <ellipse cx="50" cy="48" rx="24" ry="26" fill="${skin}"/>
      <ellipse cx="26" cy="50" rx="4" ry="6" fill="${skin}"/><ellipse cx="74" cy="50" rx="4" ry="6" fill="${skin}"/>
      ${h.front}${eyes}${mouth}
      <ellipse cx="33" cy="58" rx="5" ry="3" fill="#f08a8a" opacity=".35"/><ellipse cx="67" cy="58" rx="5" ry="3" fill="#f08a8a" opacity=".35"/>
      ${accessory(av.acc)}`);
  }

  /* ---------- 小孩版動物：3D 動物圖（assets/animals/） ---------- */
  const ANIMALS = window.ET_ANIMALS || [];
  /* 舊版動物對應到新角色 */
  const oldKinds = { dog: 'otter', koala: 'bear', tiger: 'lion', hamster: 'rabbit' };
  const animalInfo = kind => ANIMALS.find(a => a.kind === kind) || ANIMALS.find(a => a.kind === oldKinds[kind]) || ANIMALS[0];
  const animalImg = kind => { const a = animalInfo(kind); return a ? `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><image href="${a.src}" width="100" height="100"/></svg>` : ''; };

  /* ---------- 頭像素材：去背的人物插圖（assets/avatars/） ---------- */
  const PICS = window.ET_AVATARS || { teen: [], adult: [] };
  const hashStr = str => { let h = 0; for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0; return Math.abs(h); };
  function legacyToPic(av) {
    const set = av.style === 'adult' ? 'adult' : 'teen';
    return { type: 'pic', set, i: hashStr(JSON.stringify(av)) % Math.max(1, PICS[set].length) };
  }
  function picInfo(av) { const list = PICS[av.set] || PICS.teen; return list[(av.i || 0) % list.length] || { src: '', name: '' }; }
  function pic(av) { return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><image href="${picInfo(av).src}" width="100" height="100" preserveAspectRatio="xMidYMax meet"/></svg>`; }
  const picName = av => av && av.type === 'pic' ? picInfo(av).name : '';
  const presets = PICS.teen.map((_, i) => ({ type: 'pic', set: 'teen', i }));
  const presetsAdult = PICS.adult.map((_, i) => ({ type: 'pic', set: 'adult', i }));
  function randomPerson() { return { type: 'pic', set: 'teen', i: Math.floor(Math.random() * PICS.teen.length) }; }
  function randomAdult() { return { type: 'pic', set: 'adult', i: Math.floor(Math.random() * PICS.adult.length) }; }
  function toAdult(av) {
    if (!av) return av;
    if (av.type === 'pic') return av.set === 'adult' ? av : { type: 'pic', set: 'adult', i: av.i % PICS.adult.length };
    if (av.type === 'person') return { type: 'pic', set: 'adult', i: legacyToPic(av).i % PICS.adult.length };
    return av;
  }

  const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  /* 玩家以外的角色（不重複）：街上的居民、店裡的客人都用這些 */
  function othersFor(p, n) {
    const age = p ? p.ageGroup : 'teen';
    const av = p ? p.avatar : null;
    if (age === 'kid') {
      const kinds = (ANIMALS.length ? ANIMALS.map(a => a.kind) : Object.keys(A.animalKinds)).filter(k => !av || k !== av.kind);
      return shuffle(kinds).slice(0, n).map(k => ({ kind: k }));
    }
    const set = age === 'adult' ? 'adult' : 'teen';
    const mine = av && av.type === 'pic' && av.set === set ? av.i : (av && av.type === 'person' ? legacyToPic(av).i : -1);
    const idx = PICS[set].map((_, i) => i).filter(i => i !== mine);
    return shuffle(idx).slice(0, n).map(i => ({ type: 'pic', set, i }));
  }
  /* 依年齡產生客人：小孩看動物，青少年和成人看人物；不會出現玩家自己 */
  function randomCustomer(ageGroup, p) {
    if (p) return othersFor(p, 1)[0];
    if (ageGroup === 'kid') { const c = A.randomCustomer(); return { kind: c.kind, hat: c.hat }; }
    return ageGroup === 'adult' ? randomAdult() : randomPerson();
  }

  /* 任何頭像（動物、現成頭像、舊版人物） */
  function face(av, opts = {}) {
    if (av && av.type === 'pic') return pic(av);
    if (av && av.type === 'person') return pic(legacyToPic(av));
    if (ANIMALS.length) return animalImg((av && av.kind) || 'cat');
    return A.animal((av && av.kind) || 'cat', null, { happy: opts.happy, hat: av && av.hat });
  }
  /* 把頭像放進另一張 SVG 的指定位置（x, y, 大小） */
  function faceAt(av, x, y, size, opts = { happy: true }) {
    return face(av, opts).replace(/^<svg([^>]*)>/, (m, attrs) => `<svg${attrs.replace(/\s(width|height|x|y|class)="[^"]*"/g, '')} x="${x}" y="${y}" width="${size}" height="${size}">`);
  }

  const inner = s => s.replace(/^<svg[^>]*>|<\/svg>$/g, '');

  /* 在小鎮裡走路的全身小角色 */
  function walker(av) {
    const isPic = av && (av.type === 'pic' || av.type === 'person');
    const tops = ['#4f9bd9', '#2ec4b6', '#e86b5f', '#f2a541', '#9a6fd6', '#5bb08a', '#3b4a6b', '#e0709e', '#6b7b6a', '#8a6f5a'];
    const shirt = isPic ? (av.set === 'adult' || av.style === 'adult' ? ['#3b4a5c', '#6b7b6a', '#8a6f5a', '#2f5d62', '#4a5a78'][(av.i || 0) % 5] : tops[(av.i || 0) % tops.length])
      : ((ANIMALS.length && av && animalInfo(av.kind) && animalInfo(av.kind).color) || '#4f9bd9');
    const pants = isPic ? '#3d4148' : '#6b5040';
    const info = isPic ? picInfo(av.type === 'pic' ? av : legacyToPic(av)) : (ANIMALS.length && av ? animalInfo(av.kind) : null);
    if (info && info.body) {
      /* 全身人物圖：高度 136，置中 */
      const h = 136, w = Math.round(h * info.bw / info.bh);
      return A.svg(`<ellipse cx="50" cy="136" rx="${Math.round(w * 0.42)}" ry="4" fill="#000" opacity=".15"/>
        <image href="${info.body}" x="${50 - w / 2}" y="2" width="${w}" height="${h}"/>`, '0 0 100 140', 'walker-svg body-sprite');
    }
    const head = isPic ? faceAt(av, 16, 0, 68) : (ANIMALS.length ? faceAt(av, 8, 0, 84) : `<g transform="translate(5 -2) scale(.9)">${inner(face(av, { happy: true }))}</g>`);
    return A.svg(`
      <ellipse cx="50" cy="136" rx="20" ry="4" fill="#000" opacity=".15"/>
      <g class="leg-l"><rect x="38" y="106" width="10" height="27" rx="5" fill="${pants}"/></g>
      <g class="leg-r"><rect x="52" y="106" width="10" height="27" rx="5" fill="${pants}"/></g>
      <rect x="30" y="${isPic ? 64 : 80}" width="40" height="${isPic ? 48 : 34}" rx="14" fill="${shirt}"/>
      ${head}`, '0 0 100 140', 'walker-svg');
  }

  return { animals: ANIMALS, animalInfo, othersFor, picName, person, presets, presetsAdult, randomPerson, randomAdult, randomCustomer, toAdult, face, faceAt, walker, inner };
})();
