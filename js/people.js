/* 原創人物插圖（青少年、成人用）＋共用的頭像與走路角色 */
window.ET = window.ET || {};

ET.people = (() => {
  const A = ET.art;
  const skins = ['#f6d5b8', '#eec19b', '#d9a274', '#b57a4f', '#8a5636'];
  const hairColors = ['#2b1d16', '#5a3a24', '#a0652c', '#d9b25f', '#7a2e2e', '#3b3b4f'];
  const shirts = ['#4f9bd9', '#2ec4b6', '#e86b5f', '#f2a541', '#9a6fd6', '#5bb08a', '#3b4a6b', '#e0709e'];
  const hairStyles = ['short', 'long', 'bun', 'curly', 'spiky', 'bob', 'buzz'];
  const rand = a => a[Math.floor(Math.random() * a.length)];

  /* 頭髮：back 畫在臉後面，front 畫在臉前面 */
  function hair(style, c) {
    const back = {
      long: `<path d="M24 40 C22 62 24 78 30 84 L70 84 C76 78 78 62 76 40Z" fill="${c}"/>`,
      bob: `<path d="M24 40 C22 56 24 64 28 68 L72 68 C76 64 78 56 76 40Z" fill="${c}"/>`
    }[style] || '';
    const front = {
      short: `<path d="M25 46 C22 18 78 18 75 46 C72 32 62 27 50 28 C40 28 30 32 25 46Z" fill="${c}"/>`,
      long: `<path d="M25 48 C22 16 78 16 75 48 C70 30 58 26 46 30 C38 33 30 38 25 48Z" fill="${c}"/>`,
      bun: `<circle cx="50" cy="14" r="10" fill="${c}"/><path d="M25 44 C24 18 76 18 75 44 C70 30 60 27 50 27 C40 27 30 30 25 44Z" fill="${c}"/>`,
      curly: `<g fill="${c}">${[[30, 30], [40, 22], [52, 19], [63, 23], [71, 32], [25, 42], [75, 42]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10"/>`).join('')}</g>`,
      spiky: `<path d="M24 44 L28 22 L36 30 L40 14 L48 26 L54 12 L60 26 L68 16 L70 30 L77 24 L76 44 C70 32 60 28 50 28 C40 28 30 32 24 44Z" fill="${c}"/>`,
      bob: `<path d="M25 50 C22 16 78 16 75 50 C74 36 66 30 58 34 C50 28 36 30 25 50Z" fill="${c}"/>`,
      buzz: `<path d="M27 40 C28 20 72 20 73 40 C68 30 32 30 27 40Z" fill="${c}" opacity=".9"/>`
    }[style] || '';
    return { back, front };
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

  function adultHair(style, c) {
    const back = {
      longA: `<path d="M28 40 C26 64 28 80 34 86 L66 86 C72 80 74 64 72 40Z" fill="${c}"/>`,
      ponytail: `<path d="M66 30 C82 34 84 56 76 70 C74 58 72 46 66 40Z" fill="${c}"/>`,
      wavy: `<path d="M28 42 C24 58 30 66 26 76 L74 76 C70 66 76 58 72 42Z" fill="${c}"/>`
    }[style] || '';
    const front = {
      side: `<path d="M29 44 C27 22 50 16 64 22 C72 26 73 34 72 44 C68 34 58 30 46 32 C40 33 33 37 29 44Z" fill="${c}"/><path d="M46 32 C44 28 46 24 50 22" stroke="${c}" stroke-width="2" fill="none"/>`,
      ponytail: `<path d="M29 44 C27 20 73 20 71 44 C66 32 58 28 50 28 C42 28 34 32 29 44Z" fill="${c}"/>`,
      shortA: `<path d="M29 42 C29 22 71 22 71 42 C67 33 60 30 50 30 C40 30 33 33 29 42Z" fill="${c}"/>`,
      longA: `<path d="M29 46 C26 18 74 18 71 46 C68 34 60 28 52 30 C44 31 36 36 29 46Z" fill="${c}"/>`,
      bunA: `<ellipse cx="50" cy="17" rx="9" ry="7" fill="${c}"/><path d="M29 43 C28 21 72 21 71 43 C67 31 58 28 50 28 C42 28 33 31 29 43Z" fill="${c}"/>`,
      wavy: `<path d="M29 46 C24 20 76 20 71 46 C69 38 64 34 60 36 C56 30 46 30 42 35 C38 33 32 38 29 46Z" fill="${c}"/>`,
      bald: `<path d="M30 40 C32 28 68 28 70 40 C66 34 34 34 30 40Z" fill="${c}" opacity=".35"/>`
    }[style] || '';
    return { back, front };
  }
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
  const presetsAdult = [
    { type: 'person', style: 'adult', skin: adultSkins[0], hair: 'side', hairColor: adultHairColors[1], shirt: adultTops[0], acc: null },
    { type: 'person', style: 'adult', skin: adultSkins[1], hair: 'longA', hairColor: adultHairColors[0], shirt: adultTops[4], acc: 'earrings' },
    { type: 'person', style: 'adult', skin: adultSkins[2], hair: 'shortA', hairColor: adultHairColors[0], shirt: adultTops[3], acc: 'glasses' },
    { type: 'person', style: 'adult', skin: adultSkins[0], hair: 'bunA', hairColor: adultHairColors[2], shirt: adultTops[6], acc: 'glasses' },
    { type: 'person', style: 'adult', skin: adultSkins[3], hair: 'bald', hairColor: adultHairColors[0], shirt: adultTops[1], acc: 'beard' },
    { type: 'person', style: 'adult', skin: adultSkins[1], hair: 'ponytail', hairColor: adultHairColors[5], shirt: adultTops[5], acc: 'scarf' },
    { type: 'person', style: 'adult', skin: adultSkins[4], hair: 'wavy', hairColor: adultHairColors[0], shirt: adultTops[2], acc: 'earrings' },
    { type: 'person', style: 'adult', skin: adultSkins[1], hair: 'shortA', hairColor: adultHairColors[4], shirt: adultTops[7], acc: 'glasses' }
  ];
  function randomAdult() {
    const hairStyle = rand(adultHairStyles);
    return { type: 'person', style: 'adult', skin: rand(adultSkins), hair: hairStyle, hairColor: rand(adultHairColors), shirt: rand(adultTops), acc: rand([null, null, 'glasses', 'earrings', 'scarf', hairStyle === 'bald' || hairStyle === 'shortA' ? 'beard' : null]) };
  }
  /* 舊的成人玩家（用青少年畫風建立）改成成人畫風 */
  const hairMap = { short: 'shortA', long: 'longA', bun: 'bunA', curly: 'wavy', spiky: 'side', bob: 'longA', buzz: 'bald' };
  function toAdult(av) {
    if (!av || av.type !== 'person' || av.style === 'adult') return av;
    return { type: 'person', style: 'adult', skin: av.skin, hair: hairMap[av.hair] || 'side', hairColor: av.hairColor, shirt: rand(adultTops), acc: ['glasses'].includes(av.acc) ? av.acc : null };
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

  /* 建立玩家時可選的人物 */
  const presets = [
    { type: 'person', skin: skins[0], hair: 'short', hairColor: hairColors[0], shirt: shirts[0], acc: null },
    { type: 'person', skin: skins[1], hair: 'long', hairColor: hairColors[1], shirt: shirts[2], acc: null },
    { type: 'person', skin: skins[2], hair: 'curly', hairColor: hairColors[0], shirt: shirts[5], acc: 'headphones' },
    { type: 'person', skin: skins[0], hair: 'bun', hairColor: hairColors[3], shirt: shirts[4], acc: 'glasses' },
    { type: 'person', skin: skins[3], hair: 'spiky', hairColor: hairColors[0], shirt: shirts[1], acc: 'cap' },
    { type: 'person', skin: skins[1], hair: 'bob', hairColor: hairColors[4], shirt: shirts[7], acc: null },
    { type: 'person', skin: skins[4], hair: 'buzz', hairColor: hairColors[0], shirt: shirts[6], acc: 'glasses' },
    { type: 'person', skin: skins[2], hair: 'long', hairColor: hairColors[0], shirt: shirts[3], acc: 'beanie' }
  ];

  function randomPerson() {
    return { type: 'person', skin: rand(skins), hair: rand(hairStyles), hairColor: rand(hairColors), shirt: rand(shirts), acc: rand([null, null, 'glasses', 'headphones', 'cap', 'beanie']) };
  }

  /* 依年齡產生客人：小孩看動物，青少年和成人看人物 */
  function randomCustomer(ageGroup) {
    if (ageGroup === 'kid') { const c = A.randomCustomer(); return { kind: c.kind, hat: c.hat }; }
    return ageGroup === 'adult' ? randomAdult() : randomPerson();
  }

  /* 任何頭像（動物或人物） */
  function face(av, opts = {}) {
    if (av && av.type === 'person') return person(av, opts);
    return A.animal((av && av.kind) || 'cat', null, { happy: opts.happy, hat: av && av.hat });
  }

  const inner = s => s.replace(/^<svg[^>]*>|<\/svg>$/g, '');

  /* 在小鎮裡走路的全身小角色 */
  function walker(av) {
    const isPerson = av && av.type === 'person';
    const shirt = isPerson ? (av.shirt || shirts[0]) : ({ cat: '#f2a541', bear: '#5bb08a', rabbit: '#e0709e', dog: '#4f9bd9', fox: '#9a6fd6', panda: '#e86b5f' }[av && av.kind] || '#4f9bd9');
    const pants = isPerson ? '#3b4a6b' : '#6b5040';
    if (isPerson && av.style === 'adult') {
      return A.svg(`
      <ellipse cx="50" cy="136" rx="18" ry="3.5" fill="#000" opacity=".15"/>
      <g class="leg-l"><rect x="40" y="104" width="8" height="30" rx="3" fill="#3d4148"/><rect x="38" y="131" width="11" height="5" rx="2" fill="#2a2a2e"/></g>
      <g class="leg-r"><rect x="52" y="104" width="8" height="30" rx="3" fill="#3d4148"/><rect x="51" y="131" width="11" height="5" rx="2" fill="#2a2a2e"/></g>
      <rect x="33" y="72" width="34" height="38" rx="8" fill="${av.shirt || adultTops[0]}"/>
      <path d="M44 72 L50 84 L56 72Z" fill="#f4f1ea"/>
      <g transform="translate(14 -4) scale(.72)">${inner(person(av, { happy: true }))}</g>`, '0 0 100 140', 'walker-svg');
    }
    return A.svg(`
      <ellipse cx="50" cy="136" rx="20" ry="4" fill="#000" opacity=".15"/>
      <g class="leg-l"><rect x="38" y="108" width="10" height="24" rx="5" fill="${pants}"/></g>
      <g class="leg-r"><rect x="52" y="108" width="10" height="24" rx="5" fill="${pants}"/></g>
      <rect x="30" y="80" width="40" height="34" rx="14" fill="${shirt}"/>
      <g transform="translate(5 -2) scale(.9)">${inner(face(av, { happy: true }))}</g>`, '0 0 100 140', 'walker-svg');
  }

  return { person, presets, presetsAdult, randomPerson, randomAdult, randomCustomer, toAdult, face, walker, inner };
})();
