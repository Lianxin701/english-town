/*
 * 可互動的小鎮地圖：點地面走過去、點建築物進去、點居民聽英文招呼。
 * 三種畫風：kid 卡通小鎮、teen 街頭塗鴉、adult 溫馨村莊（全部原創）。
 */
window.ET = window.ET || {};

ET.town = (() => {
  const A = ET.art, P = ET.people;
  const W = 400, H = 260;
  let timers = [];
  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
  function stop() { timers.forEach(t => { if (t && t.cancel) t.cancel(); else { clearTimeout(t); clearInterval(t); } }); timers = []; }
  const isNight = () => { const h = new Date().getHours(); return h >= 18 || h < 6; };
  const inner = P.inner;
  const fruitG = (id, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${inner(A.fruit(id))}</g>`;

  /* 居民的英文招呼（也列在錄音清單裡） */
  const greetings = [
    ['Hello!', '你好！'], ['Nice to see you!', '很高興見到你！'], ['How are you?', '你好嗎？'],
    ['Have a nice day!', '祝你有美好的一天！'], ['I love fruit!', '我愛水果！'], ['See you later!', '待會見！']
  ];
  const timeGreeting = () => isNight() ? ['Good evening!', '晚安！'] : ['Good morning!', '早安！'];

  /* 攤位布置（三種畫風共用位置，以商店門口為基準） */
  function decorAt(p, sx, sy, theme) {
    const d = new Set(p.decor || []);
    let s = '';
    if (d.has('flowers')) s += [sx - 62, sx + 46].map((x, i) => `<g transform="translate(${x} ${sy - 18})"><rect x="0" y="10" width="16" height="13" rx="3" fill="${theme === 'teen' ? '#3b4a6b' : '#c96f4a'}"/><circle cx="8" cy="6" r="6" fill="${['#e0709e', '#9a6fd6'][i]}"/><circle cx="8" cy="6" r="2.4" fill="#f7d14a"/></g>`).join('');
    if (d.has('umbrella')) s += `<g transform="translate(${sx + 70} ${sy - 70})"><path d="M0 18 L0 68" stroke="#7a5230" stroke-width="3"/><path d="M-24 18 C-22 -2 22 -2 24 18Z" fill="${theme === 'teen' ? '#2ec4b6' : '#5bb08a'}"/></g>`;
    if (d.has('lights')) s += `<g>${[0, 1, 2, 3, 4, 5, 6].map(i => `<circle cx="${sx - 54 + i * 18}" cy="${sy - 92 + (i % 2) * 4}" r="3.5" fill="${['#f7d14a', '#e86b5f', '#5bb08a', '#4f9bd9'][i % 4]}" class="bulb"/>`).join('')}<path d="M${sx - 58} ${sy - 94} Q${sx} ${sy - 80} ${sx + 58} ${sy - 94}" stroke="#7a6a5a" stroke-width="1" fill="none"/></g>`;
    if (d.has('sign')) s += `<g transform="translate(${sx - 34} ${sy - 120})"><rect width="68" height="18" rx="6" fill="#fffaf0" stroke="#c98f58" stroke-width="2.5"/><text x="34" y="13" text-anchor="middle" font-size="11" font-weight="800" fill="#e86b5f" font-family="Arial Rounded MT Bold, Arial, sans-serif">FRUITS</text></g>`;
    return s;
  }

  /* ---------------- 小孩：卡通小鎮 ---------------- */
  function sceneKid(p) {
    const house = (x, c, roof, label) => `<g transform="translate(${x} 110)"><rect x="0" y="30" width="72" height="60" rx="4" fill="${c}"/><path d="M-6 32 L36 0 L78 32Z" fill="${roof}"/><rect x="27" y="58" width="18" height="32" rx="3" fill="#8a5a3c"/><rect x="8" y="42" width="14" height="12" rx="2" fill="#fff8d6" class="win"/><rect x="50" y="42" width="14" height="12" rx="2" fill="#fff8d6" class="win"/><rect x="10" y="10" width="52" height="15" rx="7" fill="#fff"/><text x="36" y="22" text-anchor="middle" font-size="10" font-weight="800" fill="#5a4636" font-family="Arial Rounded MT Bold, Arial, sans-serif">${label}</text></g>`;
    const svg = `
      <defs><linearGradient id="skyK" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe6f5"/><stop offset="1" stop-color="#fdf3dc"/></linearGradient>
      <pattern id="awnK" width="20" height="18" patternUnits="userSpaceOnUse"><rect width="10" height="18" fill="#e86b5f"/><rect x="10" width="10" height="18" fill="#fff6ea"/></pattern></defs>
      <rect width="${W}" height="${H}" fill="url(#skyK)"/>
      <circle cx="350" cy="36" r="18" fill="#ffd86b" class="sun"/>
      <g fill="#fff" opacity=".9" class="cloud"><ellipse cx="70" cy="36" rx="24" ry="9"/><ellipse cx="88" cy="30" rx="16" ry="9"/><ellipse cx="250" cy="26" rx="20" ry="7"/></g>
      <path d="M0 160 C90 132 170 152 230 142 C300 130 345 150 400 140 L400 260 L0 260Z" fill="#a8d98a"/>
      <path d="M0 190 C120 178 290 184 400 180 L400 260 L0 260Z" fill="#8cc874"/>
      <path d="M170 260 C182 228 218 228 230 260Z" fill="#e9d6b3"/>
      ${house(22, '#f6c98a', '#e86b5f', 'ABC 123')}
      <g transform="translate(140 96)">
        <rect x="6" y="40" width="108" height="64" rx="4" fill="#f3e2c4"/>
        <rect x="0" y="18" width="120" height="24" fill="url(#awnK)"/>
        <rect x="6" y="2" width="4" height="40" fill="#b5834f"/><rect x="110" y="2" width="4" height="40" fill="#b5834f"/>
        ${P.faceAt(p.avatar, 42, 20, 36)}
        <rect x="0" y="66" width="120" height="14" rx="3" fill="#c98f58"/>
        ${['apple', 'banana', 'orange', 'grape', 'watermelon'].map((f, i) => fruitG(f, 14 + i * 19, 52, .17)).join('')}
      </g>
      <g transform="translate(276 132)"><rect x="18" y="30" width="5" height="44" fill="#8a5a3c"/><rect x="0" y="0" width="42" height="34" rx="4" fill="#c98f58"/><rect x="4" y="4" width="34" height="26" rx="2" fill="#fff8e6"/><rect x="8" y="9" width="12" height="9" fill="#f7d14a"/><rect x="22" y="12" width="12" height="12" fill="#a9cdf0"/></g>
      <g transform="translate(330 168)"><rect x="0" y="16" width="60" height="22" rx="4" fill="#9b6a43"/>${[6, 18, 30, 42, 54].map((x, i) => `<circle cx="${x}" cy="14" r="6" fill="${['#e0709e', '#f7d14a', '#9a6fd6', '#e86b5f', '#4f9bd9'][i]}"/><rect x="${x - 1}" y="18" width="2" height="8" fill="#5a9a4a"/>`).join('')}</g>
      ${decorAt(p, 200, 196, 'kid')}`;
    return {
      svg,
      spots: [
        { id: 'book', box: [16, 108, 84, 94], door: [58, 212], zh: '圖書館', en: 'Library' },
        { id: 'shop', box: [138, 92, 124, 112], door: [200, 214], zh: '水果攤', en: 'Fruit stand' },
        { id: 'board', box: [272, 128, 52, 80], door: [298, 218], zh: '布告欄', en: 'Notice board' },
        { id: 'garden', box: [326, 160, 68, 50], door: [360, 222], zh: '花園', en: 'Garden' }
      ],
      walk: [30, 205, 380, 250],
      windows: [[30, 152, 14, 12], [72, 152, 14, 12]]
    };
  }

  /* ---------------- 青少年：街頭塗鴉 ---------------- */
  function sceneTeen(p) {
    const tag = (x, y, c1, c2, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 10 C10 -10 30 -6 34 6 C40 -8 62 -6 60 12 C70 6 82 14 74 26 C58 34 40 26 32 30 C20 38 -4 30 0 10Z" fill="${c1}"/><path d="M8 14 C16 4 26 8 30 14 M38 10 C46 4 54 8 56 16" stroke="${c2}" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
    const bricks = Array.from({ length: 9 }, (_, r) => Array.from({ length: 14 }, (_, c) => `<rect x="${c * 30 - (r % 2) * 15}" y="${58 + r * 14}" width="28" height="12" rx="1.5" fill="${(r + c) % 3 ? '#8f4a3a' : '#9c5444'}"/>`).join('')).join('');
    const svg = `
      <defs><linearGradient id="skyT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb4a2"/><stop offset="1" stop-color="#ffd8a8"/></linearGradient></defs>
      <rect width="${W}" height="${H}" fill="url(#skyT)"/>
      <g fill="#3b4a6b" opacity=".55"><rect x="10" y="10" width="40" height="60"/><rect x="58" y="22" width="30" height="48"/><rect x="300" y="4" width="46" height="66"/><rect x="352" y="18" width="40" height="52"/></g>
      <rect x="0" y="56" width="${W}" height="130" fill="#7a3d30"/>${bricks}
      ${tag(20, 70, '#2ec4b6', '#0d1b2a', -6)}${tag(250, 64, '#ffd166', '#e86b5f', 4)}${tag(330, 120, '#9a6fd6', '#fff', -8)}
      <g transform="translate(150 76)"><circle cx="0" cy="0" r="14" fill="#5aa9ff"/><circle cx="0" cy="0" r="7" fill="#ffd166"/><path d="M18 -6 l22 -8 M18 6 l22 8" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>
      <rect x="0" y="186" width="${W}" height="74" fill="#4a4f5e"/>
      <rect x="0" y="186" width="${W}" height="8" fill="#6b7080"/>
      ${[30, 110, 190, 270, 350].map(x => `<rect x="${x}" y="226" width="40" height="4" fill="#d8dce6" opacity=".6"/>`).join('')}
      <g transform="translate(18 120)"><rect x="0" y="0" width="74" height="70" rx="6" fill="#2b3a67"/><rect x="0" y="0" width="74" height="16" rx="6" fill="#2ec4b6"/><text x="37" y="12" text-anchor="middle" font-size="10" font-weight="800" fill="#0d1b2a" font-family="Arial, sans-serif">BOOKS</text>${[8, 26, 44, 62].map((x, i) => `<rect x="${x - 4}" y="24" width="10" height="30" rx="1" fill="${['#e86b5f', '#ffd166', '#7bd389', '#5aa9ff'][i]}"/>`).join('')}<rect x="6" y="56" width="62" height="6" fill="#1b2747"/></g>
      <g transform="translate(130 112)">
        <rect x="0" y="16" width="140" height="66" rx="12" fill="#ffd166"/><rect x="0" y="16" width="140" height="12" rx="6" fill="#e86b5f"/>
        <rect x="16" y="34" width="84" height="32" rx="4" fill="#2b3a67"/>
        ${P.faceAt(p.avatar, 40, 28, 34)}
        <rect x="12" y="64" width="92" height="8" rx="2" fill="#c98f58"/>
        ${['apple', 'banana', 'orange', 'grape'].map((f, i) => fruitG(f, 18 + i * 20, 54, .16)).join('')}
        <rect x="108" y="34" width="24" height="18" rx="3" fill="#bfe6f5" class="win"/>
        <circle cx="30" cy="86" r="10" fill="#2b2b35"/><circle cx="30" cy="86" r="4" fill="#9fb0d6"/><circle cx="112" cy="86" r="10" fill="#2b2b35"/><circle cx="112" cy="86" r="4" fill="#9fb0d6"/>
        <text x="122" y="70" font-size="9" font-weight="800" fill="#2b3a67" font-family="Arial, sans-serif" text-anchor="end">FRUIT TRUCK</text>
      </g>
      <g transform="translate(292 116)"><rect x="0" y="0" width="50" height="62" fill="#e8e1d1"/><rect x="4" y="4" width="20" height="26" fill="#5aa9ff"/><rect x="26" y="4" width="20" height="16" fill="#e86b5f"/><rect x="26" y="22" width="20" height="18" fill="#ffd166"/><rect x="4" y="32" width="20" height="26" fill="#7bd389"/><rect x="26" y="42" width="20" height="16" fill="#9a6fd6"/></g>
      <g transform="translate(350 190)"><path d="M0 22 Q20 -4 44 0 L44 22Z" fill="#9fb0d6"/>${[['#e86b5f', 6], ['#2ec4b6', 18], ['#ffd166', 30]].map(([c, x]) => `<rect x="${x - 4}" y="10" width="9" height="12" rx="2" fill="${c}"/>`).join('')}</g>
      <g transform="translate(108 140)"><rect x="0" y="0" width="4" height="50" fill="#2b2b35"/><rect x="-6" y="-6" width="16" height="8" rx="3" fill="#2b2b35"/><circle cx="2" cy="4" r="5" fill="#ffe9a8" class="win"/></g>
      ${decorAt(p, 200, 200, 'teen')}`;
    return {
      svg,
      spots: [
        { id: 'book', box: [14, 116, 84, 80], door: [55, 214], zh: '書報攤', en: 'Book kiosk' },
        { id: 'shop', box: [126, 110, 150, 100], door: [200, 222], zh: '水果餐車', en: 'Fruit truck' },
        { id: 'board', box: [288, 112, 58, 70], door: [316, 216], zh: '海報牆', en: 'Poster wall' },
        { id: 'garden', box: [346, 180, 52, 40], door: [372, 228], zh: '噴漆工具', en: 'Paint corner' }
      ],
      walk: [20, 204, 385, 252],
      windows: [[238, 146, 24, 18]]
    };
  }

  /* ---------------- 成人：溫馨村莊（原創生活遊戲風） ---------------- */
  function sceneAdult(p) {
    const tree = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})" class="sway"><rect x="-4" y="0" width="8" height="22" rx="3" fill="#8a6a4a"/><circle cx="0" cy="-10" r="20" fill="${c}"/><circle cx="-12" cy="-2" r="13" fill="${c}"/><circle cx="12" cy="-2" r="13" fill="${c}"/><circle cx="-6" cy="-16" r="6" fill="#fff" opacity=".18"/></g>`;
    const cottage = (x, y, wall, roof, label) => `<g transform="translate(${x} ${y})"><rect x="0" y="26" width="76" height="54" rx="6" fill="${wall}"/><path d="M-8 30 Q38 -10 84 30Z" fill="${roof}"/><rect x="30" y="50" width="16" height="30" rx="8" fill="#7a5a44"/><circle cx="16" cy="48" r="8" fill="#fff8e1" class="win"/><circle cx="60" cy="48" r="8" fill="#fff8e1" class="win"/><rect x="18" y="30" width="40" height="12" rx="6" fill="#fffdf6"/><text x="38" y="39" text-anchor="middle" font-size="8.5" font-weight="700" fill="#4a5a50" font-family="Georgia, serif">${label}</text></g>`;
    const flowers = Array.from({ length: 26 }, (_, i) => { const x = (i * 53) % 390 + 5, y = 200 + ((i * 37) % 52); return `<circle cx="${x}" cy="${y}" r="2.2" fill="${['#f7c6d0', '#fff3b0', '#cdb4db', '#ffffff'][i % 4]}"/>`; }).join('');
    const svg = `
      <defs><linearGradient id="skyA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe8e1"/><stop offset="1" stop-color="#f4f1ea"/></linearGradient></defs>
      <rect width="${W}" height="${H}" fill="url(#skyA)"/>
      <g fill="#fff" opacity=".85" class="cloud"><ellipse cx="90" cy="34" rx="26" ry="8"/><ellipse cx="300" cy="24" rx="22" ry="7"/></g>
      <path d="M0 130 C70 112 140 124 200 116 C270 106 330 122 400 112 L400 260 L0 260Z" fill="#b9d8a7"/>
      <path d="M0 176 C100 166 300 170 400 164 L400 260 L0 260Z" fill="#a3cc8f"/>
      <path d="M-10 250 C40 228 70 238 110 222 C140 210 150 196 190 190 L200 198 C160 206 150 222 118 236 C80 252 40 248 -10 262Z" fill="#9fd3e6"/>
      <path d="M150 200 h40 l-4 10 h-32z" fill="#b08a62"/>
      ${tree(16, 128, .9, '#7fb77e')}${tree(122, 120, .7, '#94c58c')}${tree(386, 124, .9, '#7fb77e')}${tree(256, 118, .6, '#a5cf93')}
      ${cottage(30, 104, '#f2e6d0', '#8fb3c9', 'LIBRARY')}
      <g transform="translate(150 96)">
        <rect x="0" y="30" width="104" height="62" rx="8" fill="#fbefe0"/>
        <path d="M-8 34 Q52 -12 112 34Z" fill="#d98f7a"/>
        <path d="M4 50 h96" stroke="#e8cdb6" stroke-width="2"/>
        ${[0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${i * 15 + 2} 40 h13 v8 a6.5 6.5 0 0 1 -13 0z" fill="${i % 2 ? '#fff' : '#9cc5a1'}"/>`).join('')}
        ${P.faceAt(p.avatar, 36, 38, 32)}
        <rect x="6" y="72" width="92" height="12" rx="4" fill="#c49a6c"/>
        ${['apple', 'orange', 'pear', 'peach', 'grape'].map((f, i) => fruitG(f, 12 + i * 18, 62, .15)).join('')}
      </g>
      <g transform="translate(286 132)"><rect x="8" y="30" width="5" height="42" fill="#8a6a4a"/><rect x="33" y="30" width="5" height="42" fill="#8a6a4a"/><rect x="0" y="0" width="46" height="36" rx="5" fill="#c49a6c"/><rect x="5" y="5" width="36" height="26" rx="3" fill="#fffdf6"/><path d="M10 12 h20 M10 18 h26 M10 24 h16" stroke="#9aa59f" stroke-width="2"/></g>
      <g transform="translate(330 176)"><rect x="0" y="12" width="62" height="24" rx="4" fill="#a7825e"/>${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${i * 11 + 2}" y="0" width="3" height="16" fill="#e8d9bf"/>`).join('')}<path d="M0 6 h62" stroke="#e8d9bf" stroke-width="2"/>${[8, 22, 36, 50].map((x, i) => `<circle cx="${x}" cy="12" r="5" fill="${['#f4a6a6', '#f7d488', '#c3b1e1', '#9cc5a1'][i]}"/>`).join('')}</g>
      ${flowers}
      ${decorAt(p, 202, 196, 'adult')}`;
    return {
      svg,
      spots: [
        { id: 'book', box: [22, 96, 92, 92], door: [68, 206], zh: '圖書館', en: 'Library' },
        { id: 'shop', box: [140, 90, 124, 106], door: [202, 210], zh: '水果店', en: 'Fruit shop' },
        { id: 'board', box: [282, 126, 56, 80], door: [309, 214], zh: '布告欄', en: 'Notice board' },
        { id: 'garden', box: [326, 168, 70, 48], door: [360, 224], zh: '花園', en: 'Garden' }
      ],
      walk: [20, 200, 385, 250],
      windows: [[38, 144, 16, 16], [82, 144, 16, 16]]
    };
  }

  const scenes = { kid: sceneKid, teen: sceneTeen, adult: sceneAdult };

  /* ---------------- 掛到畫面上 ---------------- */
  function mount(root, p, { onAction, L, speak, speakZh }) {
    stop();
    const theme = scenes[p.ageGroup] ? p.ageGroup : 'kid';
    const sc = scenes[theme](p);
    const night = isNight();
    const pct = (x, y) => `left:${x / W * 100}%;top:${y / H * 100}%`;
    root.innerHTML = `
      <div class="world theme-${theme} ${night ? 'night' : ''}" role="application" aria-label="小鎮地圖：點建築物進去，點居民聽英文招呼">
        <svg class="world-bg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${sc.svg}
          <rect class="night-veil" width="${W}" height="${H}" fill="#1a2340"/>
          ${sc.windows.map(([x, y, w, h]) => `<rect class="glow" x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#ffe08a"/>`).join('')}
        </svg>
        ${sc.spots.map(s => `<button class="spot" data-spot="${s.id}" style="left:${s.box[0] / W * 100}%;top:${s.box[1] / H * 100}%;width:${s.box[2] / W * 100}%;height:${s.box[3] / H * 100}%" aria-label="${s.zh} ${s.en}"><span class="spot-label">${L(s.zh, s.en)}</span></button>`).join('')}
        <div class="npcs"></div>
        <div class="actor me"><div class="bodywrap">${P.walker(p.avatar)}</div></div>
      </div>`;
    const world = root.querySelector('.world');
    let busy = false;

    /* ---- 平順移動：每一畫面計算位置，起步加速、到點減速，腳步起伏跟著實際移動距離 ---- */
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const movers = new Set();
    let raf = 0, last = 0;
    function place(m) {
      m.el.style.left = (m.x / W * 100) + '%';
      m.el.style.top = (m.y / H * 100) + '%';
      m.el.style.zIndex = m.el.classList.contains('me') ? 400 : Math.round(m.y);
    }
    function tick(t) {
      const dt = Math.min(0.05, (t - (last || t)) / 1000);
      last = t;
      movers.forEach(m => {
        const dx = m.tx - m.x, dy = m.ty - m.y, d = Math.hypot(dx, dy);
        if (d < 0.4) {
          m.x = m.tx; m.y = m.ty; m.v = 0; place(m);
          m.body.style.translate = '0 0'; m.body.style.rotate = '0deg';
          m.el.classList.remove('walking');
          movers.delete(m);
          const r = m.done; m.done = null; if (r) r();
          return;
        }
        // 加速（約 0.2 秒到全速）與到點前減速
        const target = m.speed * Math.min(1, 0.25 + d / 14);
        m.v += (target - m.v) * Math.min(1, dt * 9);
        const step = Math.min(d, m.v * dt);
        m.x += dx / d * step; m.y += dy / d * step;
        m.phase += step * 0.16;
        const amp = Math.min(1, m.v / m.speed);
        m.body.style.translate = `0 ${(-Math.abs(Math.sin(m.phase)) * 2.6 * amp).toFixed(2)}px`;
        m.body.style.rotate = `${(Math.sin(m.phase) * 1.6 * amp).toFixed(2)}deg`;
        m.el.style.setProperty('--leg', `${(Math.sin(m.phase) * 20 * amp).toFixed(1)}deg`);
        if (Math.abs(dx) > 1.5) face(m, dx < 0);
        place(m);
      });
      raf = movers.size ? requestAnimationFrame(tick) : 0;
      if (!raf) last = 0;
    }
    /* 3D 轉身：繞身體中線旋轉，轉到一半換成另一面，不會變成一條線 */
    function face(m, left) {
      const isLeft = m.el.classList.contains('flip');
      if (isLeft === left || m.turning) return;
      m.turning = true;
      const cls = left ? 'turn-l' : 'turn-r';
      m.el.classList.add(cls);
      m.el.classList.toggle('flip', left);
      later(() => { m.el.classList.remove(cls); m.turning = false; }, reduce ? 0 : 420);
    }
    function mover(el, x, y, speed) {
      const body = el.querySelector('.bodywrap');
      const m = { el, body, x, y, tx: x, ty: y, v: 0, speed, phase: 0, done: null };
      place(m);
      return m;
    }
    function moveTo(m, x, y) {
      m.tx = x; m.ty = y;
      if (reduce) { m.x = x; m.y = y; place(m); return Promise.resolve(); }
      m.el.classList.add('walking');
      if (m.done) { const r = m.done; m.done = null; r(); }
      return new Promise(res => {
        m.done = res;
        movers.add(m);
        if (!raf) raf = requestAnimationFrame(tick);
      });
    }
    timers.push({ cancel: () => cancelAnimationFrame(raf) });

    const me = mover(world.querySelector('.me'), 200, 236, 105);
    const [wx0, wy0, wx1, wy1] = sc.walk;
    const clampW = (x, y) => [Math.max(wx0, Math.min(wx1, x)), Math.max(wy0, Math.min(wy1, y))];

    world.addEventListener('click', async e => {
      if (busy) return;
      const spot = e.target.closest('.spot');
      const npc = e.target.closest('.npc');
      if (npc) { greet(npc); return; }
      if (spot) {
        const s = sc.spots.find(x => x.id === spot.dataset.spot);
        busy = true;
        ET.speech.sfx.tap();
        await moveTo(me, s.door[0], s.door[1]);
        busy = false;
        onAction(s.id);
        return;
      }
      const r = world.getBoundingClientRect();
      const [x, y] = clampW((e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H);
      moveTo(me, x, y);
    });

    /* 居民：在路上散步，點一下會打招呼 */
    const npcLayer = world.querySelector('.npcs');
    const npcs = [0, 1, 2].map(i => {
      const av = theme === 'kid' ? { kind: Object.keys(A.animalKinds)[(i * 2 + 1) % 6], hat: [null, 'bow', 'cap'][i] } : theme === 'adult' ? P.randomAdult() : P.randomPerson();
      const el = document.createElement('button');
      el.className = 'actor npc';
      el.setAttribute('aria-label', '居民 Neighbor');
      el.innerHTML = '<div class="bodywrap">' + P.walker(av) + '</div><span class="say-bubble"></span>';
      npcLayer.appendChild(el);
      const m = mover(el, wx0 + 40 + i * 110, wy0 + 10 + (i % 2) * 22, 30 + Math.random() * 10);
      el._m = m;
      el.style.animationDelay = (-i * 0.9) + 's';
      const wander = () => {
        if (!el.isConnected) return;
        if (!el.classList.contains('talking')) {
          const [x, y] = clampW(m.x + (Math.random() * 120 - 60), m.y + (Math.random() * 30 - 15));
          moveTo(m, x, y);
        }
        later(wander, 3500 + Math.random() * 3500);
      };
      later(wander, 1200 + i * 900);
      return el;
    });

    function greet(el) {
      const g = Math.random() < 0.35 ? timeGreeting() : greetings[Math.floor(Math.random() * greetings.length)];
      const m = el._m;
      if (m) { m.tx = m.x; m.ty = m.y; face(m, me.x < m.x); }
      const b = el.querySelector('.say-bubble');
      b.innerHTML = `${g[0]}<small>${g[1]}</small>`;
      el.classList.add('talking');
      speak(g[0], { rate: 0.9 });
      later(() => el.classList.remove('talking'), 2600);
    }
    return { npcs };
  }

  return { mount, stop, greetings, timeGreeting };
})();
