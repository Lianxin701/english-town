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

  /* 人物頭像（胸像） */
  function person(av = {}, opts = {}) {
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
    return randomPerson();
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
    return A.svg(`
      <ellipse cx="50" cy="136" rx="20" ry="4" fill="#000" opacity=".15"/>
      <g class="leg-l"><rect x="38" y="108" width="10" height="24" rx="5" fill="${pants}"/></g>
      <g class="leg-r"><rect x="52" y="108" width="10" height="24" rx="5" fill="${pants}"/></g>
      <rect x="30" y="80" width="40" height="34" rx="14" fill="${shirt}"/>
      <g transform="translate(5 -2) scale(.9)">${inner(face(av, { happy: true }))}</g>`, '0 0 100 140', 'walker-svg');
  }

  return { person, presets, randomPerson, randomCustomer, face, walker, inner };
})();
