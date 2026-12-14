/* 畫面與流程 */
window.ET = window.ET || {};

(() => {
  const G = ET.game, S = ET.store, SP = ET.speech, A = ET.art;
  const $app = document.getElementById('app');
  const $modal = document.getElementById('modal-root');

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* 依程度切換介面語言：初級中文為主，Lv4 起英文為主 */
  function L(zh, en) {
    const p = S.current();
    return G.uiStage(p)
      ? `<span class="l-main">${en}</span><span class="l-sub">${zh}</span>`
      : `<span class="l-main">${zh}</span><span class="l-sub">${en}</span>`;
  }
  /* 依玩家年齡切換畫面風格：小孩＝繪本風、青少年＝遊戲風、成人＝簡潔風 */
  function applyTheme() {
    const p = S.current();
    const age = p ? p.ageGroup : 'none';
    document.body.dataset.age = age;
    const meta = document.querySelector('meta[name=theme-color]');
    if (meta) meta.content = { teen: '#16213e', adult: '#f4f1ea' }[age] || '#f6c98a';
  }
  function render(html) { SP.stop(); ET.listen && ET.listen.stop(); ET.town.stop(); applyTheme(); $app.innerHTML = html; window.scrollTo(0, 0); }
  function bind(root, handlers) {
    root.onclick = e => {
      const el = e.target.closest('[data-act]');
      if (!el || el.disabled || !root.contains(el)) return;
      const fn = handlers[el.dataset.act];
      if (fn) fn(el.dataset.arg, el, e);
    };
  }
  function modal(html, actions) {
    return new Promise(resolve => {
      $modal.innerHTML = `<div class="modal-bg"><div class="modal" role="dialog" aria-modal="true">${html}
        <div class="modal-actions">${actions.map(a => `<button class="btn ${a.cls || ''}" data-act="m" data-arg="${a.id}">${a.label}</button>`).join('')}</div></div></div>`;
      bind($modal, { m: id => { $modal.innerHTML = ''; resolve(id); } });
    });
  }
  function toast(msg) {
    const t = document.createElement('div');
    t.className = 'toast'; t.innerHTML = msg;
    document.body.appendChild(t);
    setTimeout(() => t.classList.add('out'), 1800);
    setTimeout(() => t.remove(), 2300);
  }
  const avatarSVG = (p, happy) => ET.people.face(p.avatar, { happy });
  /* 依畫風切換的圖示（線條＋填色，由 CSS 依年齡上色） */
  const ICONS = {
    shop: '<path class="f" d="M4 10 L6 4 H26 L28 10Z"/><path d="M4 10 L6 4 H26 L28 10 M6 10 V27 H26 V10 M12 27 V18 H20 V27"/>',
    book: '<path class="f" d="M5 6 C10 4 14 5 16 8 V27 C14 24 10 23 5 25Z"/><path d="M5 6 C10 4 14 5 16 8 C18 5 22 4 27 6 V25 C22 23 18 24 16 27 C14 24 10 23 5 25Z M16 8 V27"/>',
    target: '<circle class="f" cx="16" cy="16" r="11"/><circle cx="16" cy="16" r="11"/><circle cx="16" cy="16" r="6"/><circle cx="16" cy="16" r="1.5"/>',
    paint: '<path class="f" d="M6 18 C6 9 26 9 26 18 C26 22 22 21 20 23 C18 26 12 27 9 24 C7 22 6 20 6 18Z"/><path d="M6 18 C6 9 26 9 26 18 C26 22 22 21 20 23 C18 26 12 27 9 24 C7 22 6 20 6 18Z"/><circle cx="11" cy="15" r="1.6"/><circle cx="16" cy="13" r="1.6"/><circle cx="21" cy="15" r="1.6"/>',
    people: '<circle class="f" cx="12" cy="11" r="5"/><circle cx="12" cy="11" r="5"/><path d="M3 27 C3 20 21 20 21 27"/><circle cx="22" cy="12" r="4"/><path d="M20 19 C26 19 29 22 29 26"/>'
  };
  /* 成人版專屬圖示：細線條、生產力 App 風格 */
  const ICONS_ADULT = {
    shop: '<path d="M5 13 V27 H27 V13"/><path d="M3 8 L6 4 H26 L29 8 V10 C29 12 26.5 13 25 13 C23.5 13 22 12 21.5 10.5 C21 12 19 13 17.5 13 C16 13 14.5 12 14 10.5 C13.5 12 12 13 10.5 13 C9 13 7.5 12 7 10.5 C6.5 12 5 13 4 13 C3.5 13 3 12 3 10Z"/><path d="M13 27 V20 H19 V27"/>',
    book: '<rect x="7" y="4" width="18" height="24" rx="2"/><path d="M11 4 V28"/><path d="M19 4 V12 L21 10.5 L23 12 V4"/><path d="M14 17 H21 M14 21 H19"/>',
    target: '<rect x="4" y="6" width="24" height="22" rx="3"/><path d="M4 12 H28 M10 3 V8 M22 3 V8"/><rect x="9" y="16" width="5" height="4" rx="1"/>',
    paint: '<path d="M9 19 H23 L21 28 H11Z"/><path d="M16 19 C16 13 16 11 16 9"/><path d="M16 13 C12 13 9 10 9 6 C13 6 16 9 16 13Z"/><path d="M16 11 C19.5 11 22.5 8.5 23 5 C19.5 5 16.5 7.5 16 11Z"/>',
    people: '<circle cx="13" cy="11" r="5"/><path d="M4 27 C4 20.5 22 20.5 22 27"/><path d="M24 7 A6 6 0 0 1 28 12 L26 10.5 M28 12 L29.5 9.8"/><path d="M27 18 A6 6 0 0 1 23 22 L24.5 23.5 M23 22 L25.2 20.7"/>',
    speaker: '<path d="M5 12 H10 L16 7 V25 L10 20 H5Z"/><path d="M20 12 C22 14 22 18 20 20 M23.5 9 C27.5 13 27.5 19 23.5 23"/>',
    slow: '<path d="M5 22 A11 11 0 0 1 27 22"/><path d="M16 22 L11 15"/><circle cx="16" cy="22" r="1.6"/>',
    eye: '<path d="M3 16 C7 9 25 9 29 16 C25 23 7 23 3 16Z"/><circle cx="16" cy="16" r="4"/>',
    gift: '<rect x="5" y="12" width="22" height="16" rx="2"/><path d="M3 8 H29 V12 H3Z M16 8 V28"/><path d="M16 8 C13 3 8 4 10 8 M16 8 C19 3 24 4 22 8"/>',
    star: '<path d="M16 4 L19.5 11.5 L27.5 12.5 L21.5 18 L23 26 L16 22 L9 26 L10.5 18 L4.5 12.5 L12.5 11.5Z"/>',
    flame: '<path d="M16 28 C10 28 7 24 7 19.5 C7 14 12 12 12 6 C16 8 18 11 17.5 14.5 C19 13 20 11.5 20 10 C23.5 13 25 16 25 19.5 C25 24 22 28 16 28Z"/>',
    tap: '<path d="M13 17 V7 A2 2 0 0 1 17 7 V15 L22 16 A3 3 0 0 1 24.5 19.5 L23 27 H13.5 L9 21 A2 2 0 0 1 12 18.5Z"/>'
  };
  const isAdult = () => { const p = S.current(); return !!(p && p.ageGroup === 'adult'); };
  const icon = n => `<svg class="ico" viewBox="0 0 32 32" aria-hidden="true">${(isAdult() && ICONS_ADULT[n]) || ICONS[n] || ''}</svg>`;
  /* 成人版把表情符號換成線條圖示；其他年齡保留表情符號 */
  const em = (n, emoji) => isAdult() ? icon(n) : emoji;

  /* ================= 選玩家 ================= */
  function screenProfiles() {
    S.setCurrent(null);
    const list = S.profiles();
    const cards = list.map(p => `
      <button class="pcard" data-act="choose" data-arg="${p.id}">
        <div class="av">${avatarSVG(p, true)}</div>
        <div class="pname">${esc(p.name)}</div>
        <div class="pmeta">Lv ${p.level} · ⭐ ${ET.srs.learnedCount(p)} · 🔥 ${G.streakDays(p)}</div>
      </button>`).join('');
    let board = '';
    const showBoard = list.length >= 2 || (ET.cloud && ET.cloud.linked());
    if (showBoard) {
      board = `<section class="panel board"><h3>排行榜 <small>本週學會的單字</small></h3>
        <div class="tabs board-tabs">
          <button class="tab on" data-act="btab" data-arg="family">家庭</button>
          <button class="tab" data-act="btab" data-arg="friends">好友</button>
          <button class="tab" data-act="btab" data-arg="public">公開</button>
        </div><ol id="boardlist"></ol><p class="muted" id="boardnote"></p></section>`;
    }
    render(`
      <header class="hero">
        <div class="hero-art">${ET.people.face({ kind: 'fox' })}${A.fruit('apple')}${A.letter('A')}</div>
        <h1>英文小鎮<span>English Town</span></h1>
        <p>經營你的小店，跟居民用英文聊天，一邊玩一邊學英文！</p>
      </header>
      <section class="panel">
        <h2>誰在玩？<small>Who's playing?</small></h2>
        <div class="pgrid">${cards}
          <button class="pcard add" data-act="add"><div class="plus">＋</div><div class="pname">新增玩家</div><div class="pmeta">New player</div></button>
        </div>
      </section>
      ${board}
      <footer class="foot"><button class="btn ghost" data-act="settings">⚙️ 設定與存檔 Settings</button></footer>`);
    const familyRows = () => list.map(p => ({ name: p.name, av: avatarSVG(p, true), w: ET.srs.learnedThisWeek(p), d: G.streakDays(p) }));
    const drawBoard = rows => {
      const el = document.getElementById('boardlist'); if (!el) return;
      el.innerHTML = rows.length ? rows.sort((a, b) => b.w - a.w || b.d - a.d).slice(0, 20).map((r, i) => `<li><span class="rank">${['🥇', '🥈', '🥉'][i] || i + 1}</span><span class="mini-av">${r.av || ''}</span><b>${esc(r.name)}</b><span>本週 ${r.w} 字</span><span>🔥 ${r.d} 天</span></li>`).join('') : '<li class="muted">還沒有資料</li>';
    };
    const showTab = async tab => {
      $app.querySelectorAll('.board-tabs .tab').forEach(b => b.classList.toggle('on', b.dataset.arg === tab));
      const note = document.getElementById('boardnote'); if (!note) return;
      note.textContent = '';
      if (tab === 'family') { drawBoard(familyRows()); return; }
      if (!ET.cloud.available()) { drawBoard([]); note.textContent = '好友和公開排行榜要在正式網站上使用。'; return; }
      if (tab === 'friends' && !ET.cloud.linked()) { drawBoard([]); note.textContent = '先到「設定與存檔」建立雲端存檔，就能和好友互相比較。'; return; }
      note.textContent = '讀取中…';
      try {
        const out = await ET.cloud.board(tab);
        const icon = a => a === 'kid' ? '🧒' : a === 'teen' ? '🧑' : '🧑‍💼';
        drawBoard(out.rows.map(r => ({ name: r.name, av: `<span class="age-ic">${icon(r.age)}</span>`, w: r.words, d: r.streak })));
        note.textContent = tab === 'public' ? '公開排行榜只顯示有選擇參加的玩家暱稱。' : '';
      } catch (e) { drawBoard([]); note.textContent = e.message; }
    };
    if (showBoard) drawBoard(familyRows());
    bind($app, {
      btab: tab => showTab(tab),
      choose: id => {
        S.setCurrent(id);
        const p = S.current();
        if (p.avatar.type === 'person') { p.avatar = p.ageGroup === 'adult' ? ET.people.toAdult(p.avatar) : { type: 'pic', set: 'teen', i: ET.people.toAdult(p.avatar).i }; S.save(); }
        else if (p.ageGroup === 'adult' && p.avatar.type === 'pic' && p.avatar.set !== 'adult') { p.avatar = ET.people.toAdult(p.avatar); S.save(); }
        SP.sfx.tap(); screenTown();
      },
      add: screenNewProfile,
      settings: screenSettings
    });
  }

  /* ================= 新增玩家 ================= */
  function screenNewProfile() {
    const kinds = ET.people.animals.length ? ET.people.animals.map(a => a.kind) : Object.keys(A.animalKinds);
    const kindZh = k => (ET.people.animals.find(a => a.kind === k) || A.animalKinds[k] || {}).zh || k;
    const presetsFor = () => chosen.age === 'adult' ? ET.people.presetsAdult : ET.people.presets;
    const chosen = { age: null, avatar: { kind: kinds[0], hat: null }, idx: 0 };
    const charGrid = () => {
      if (chosen.age === 'teen' || chosen.age === 'adult') {
        return presetsFor().map((pr, i) => `<button class="avpick ${chosen.idx === i ? 'on' : ''}" data-act="pick" data-arg="${i}" aria-label="${esc(ET.people.picName(pr))}">${ET.people.face(pr)}<span>${esc(ET.people.picName(pr))}</span></button>`).join('');
      }
      return kinds.map((k, i) => { const a = ET.people.animals.find(x => x.kind === k); return `<button class="avpick ${chosen.idx === i ? 'on' : ''}" data-act="pick" data-arg="${i}" aria-label="${kindZh(k)}">${ET.people.face({ kind: k })}<span>${kindZh(k)}${a && a.name ? `<small> ${esc(a.name)}</small>` : ''}</span></button>`; }).join('');
    };
    render(`
      <header class="bar"><button class="btn ghost sm" data-act="back">← 返回</button><h2>新增玩家 <small>New player</small></h2></header>
      <section class="panel form">
        <label class="lbl">1. 你的名字 <small>Your name</small></label>
        <input id="name" class="input" maxlength="12" placeholder="例如：小明 / Amy" autocomplete="off">
        <label class="lbl">2. 年齡 <small>Age</small></label>
        <div class="agegrid">
          <button class="agepick" data-act="age" data-arg="kid">🧒<b>小孩</b><span>3–10 歲・繪本小鎮</span></button>
          <button class="agepick" data-act="age" data-arg="teen">🧑<b>青少年</b><span>11–18 歲・街頭風</span></button>
          <button class="agepick" data-act="age" data-arg="adult">🧑‍💼<b>成人</b><span>19 歲以上・村莊生活</span></button>
        </div>
        <label class="lbl">3. 選一個角色 <small>Pick a character</small></label>
        <div class="avgrid" id="chars">${charGrid()}</div>
        <p class="err" id="err"></p>
        <button class="btn big primary" data-act="create">建立玩家 ✓</button>
      </section>`);
    bind($app, {
      back: screenProfiles,
      pick: (i, el) => {
        chosen.idx = +i;
        chosen.avatar = (chosen.age === 'teen' || chosen.age === 'adult') ? Object.assign({}, presetsFor()[+i]) : { kind: kinds[+i], hat: null };
        $app.querySelectorAll('.avpick').forEach(b => b.classList.toggle('on', b === el)); SP.sfx.tap();
      },
      age: (a, el) => {
        chosen.age = a;
        const isPerson = a === 'teen' || a === 'adult';
        chosen.idx = Math.min(chosen.idx, (isPerson ? presetsFor() : kinds).length - 1);
        chosen.avatar = isPerson ? Object.assign({}, presetsFor()[chosen.idx]) : { kind: kinds[chosen.idx], hat: null };
        document.body.dataset.age = a;
        $app.querySelectorAll('.agepick').forEach(b => b.classList.toggle('on', b === el));
        document.getElementById('chars').innerHTML = charGrid();
        SP.sfx.tap();
      },
      create: () => {
        const name = document.getElementById('name').value.trim();
        const err = document.getElementById('err');
        if (!name) { err.textContent = '請輸入名字'; return; }
        if (!chosen.age) { err.textContent = '請選擇年齡'; return; }
        const p = S.createProfile({ name, avatar: chosen.avatar, ageGroup: chosen.age });
        S.setCurrent(p.id);
        screenPlacementIntro();
      }
    });
  }

  /* ================= 程度測驗 ================= */
  function screenPlacementIntro() {
    const p = S.current();
    render(`
      <section class="panel center">
        <div class="big-av">${avatarSVG(p, true)}</div>
        <h2>歡迎，${esc(p.name)}！今天是你的開幕日 🎉</h2>
        <p class="lead">先招待幾位客人（最多 4 位，大約 1 分鐘），<br>我們會依你的表現，把題目調整到剛剛好的難度。</p>
        <p class="muted">Opening day! Serve a few customers so we can find the right level for you.</p>
        <div class="row">
          <button class="btn big primary" data-act="start">開門營業 ▶</button>
          <button class="btn big ghost" data-act="skip">跳過，從最簡單開始</button>
        </div>
      </section>`);
    if (p.ageGroup === 'kid') SP.speakZh('歡迎來到英文小鎮！今天是開幕日，我們來招待幾位客人吧！');
    bind($app, {
      start: runPlacement,
      skip: () => { p.placementDone = true; S.save(); screenTown(); }
    });
  }

  async function runPlacement() {
    const p = S.current();
    const state = { step: G.placementStart(p), best: -1, asked: 0, miss: 0 };
    const results = [], used = [];
    let step = state.step;
    while (step !== null) {
      const q = G.placementQuestion(p, step, used);
      used.push(q.item.id);
      const r = await ask(q, { mode: 'test', i: state.asked, total: 4 });
      if (r.quit) { p.placementDone = true; S.save(); screenTown(); return; }
      results.push({ item: q.item, correct: r.correct });
      step = G.placementNext(state, r.correct);
    }
    const res = G.applyPlacement(p, state, results);
    S.save();
    const stars = '⭐'.repeat(Math.max(1, Math.min(4, res.best + 1)));
    render(`
      <section class="panel center">
        <div class="big-av">${avatarSVG(p, true)}</div>
        <h2>開幕日順利結束！<small>Great opening day!</small></h2>
        <p class="lead">你的起點：${stars} ${res.levelName}</p>
        <p>${res.best >= 3 ? '你的英文基礎不錯，客人會點比較難的東西喔！' : res.best >= 1 ? '你已經會一些英文了，我們從剛好的難度開始。' : '我們從最基礎開始，一步一步來！'}${p.numbersUnlocked ? '<br>你認得數字，數字屋提早開張了！' : ''}</p>
        <p class="muted">之後遊戲會一直依你的表現自動調整難度。</p>
        <button class="btn big primary" data-act="go">走進小鎮 🏡</button>
      </section>`);
    SP.speak('Great job! Welcome to English Town!', { rate: 0.9 });
    bind($app, { go: screenTown });
  }

  /* ================= 小鎮主畫面 ================= */
  function screenTown() {
    const p = S.current();
    if (!p) { screenProfiles(); return; }
    const need = G.xpNeed(p.level);
    const focusUnit = p.focus !== 'all' && G.unitById[p.focus];
    const nextReward = G.levelRewards[p.level + 1];
    render(`
      <header class="status">
        <button class="who" data-act="switch" title="換玩家">${avatarSVG(p, true)}<span>${esc(p.name)}</span></button>
        <div class="lv"><b>Lv ${p.level}</b><div class="xpbar"><i style="width:${Math.min(100, p.xp / need * 100)}%"></i></div><small>${p.xp}/${need} XP</small></div>
        <div class="coins">🪙 <b>${p.coins}</b></div>
      </header>
      <div class="town-layout"><div class="tl-left">
      <section class="scene town-host" id="world"></section>
      <p class="world-tip">${em('tap', '👆')} ${L('點地面走路、點建築物進去、點居民聽英文招呼', 'Tap to walk, tap buildings to enter, tap neighbors to say hi')}</p>
      </div><div class="tl-right">
      <button class="btn huge primary" data-act="open">${icon('shop')} ${L('開店做生意', 'Open the shop')}</button>
      <div class="menu">
        <button class="mbtn" data-act="book">${icon('book')} ${L('單字圖鑑', 'Word book')}</button>
        <button class="mbtn" data-act="focus">${icon('target')} ${L('本週主題', 'Weekly theme')}<em>${focusUnit ? focusUnit.zh : '全部'}</em></button>
        <button class="mbtn" data-act="decor">${icon('paint')} ${L('布置攤位', 'Decorate')}</button>
        <button class="mbtn" data-act="switch">${icon('people')} ${L('換玩家', 'Switch player')}</button>
      </div>
      <button class="btn big multi-btn" data-act="multi">🎮 ${L('多人遊戲', 'Play together')}<small>${L('同一台裝置 2–4 人', '2–4 players, one device')}</small></button>
      </div></div>
      ${nextReward ? `<p class="next-reward">${em('gift', '🎁')} Lv ${p.level + 1}：${nextReward.zh}</p>` : ''}
      <p class="stats">${em('star', '⭐')} 已學會 ${ET.srs.learnedCount(p)} 個單字 · ${em('flame', '🔥')} 連續 ${G.streakDays(p)} 天</p>`);
    const go = { shop: runShift, book: () => screenBook(G.unlockedUnits(p)[0]), board: screenFocus, garden: screenDecor };
    ET.town.mount(document.getElementById('world'), p, { onAction: id => go[id] && go[id](), L, speak: SP.speak });
    bind($app, {
      open: runShift,
      multi: () => ET.multi.setup(),
      book: () => screenBook(G.unlockedUnits(p)[0]),
      focus: screenFocus,
      decor: screenDecor,
      switch: screenProfiles
    });
  }

  /* ================= 出題（開店與測驗共用） ================= */
  function optionHTML(q, it, i) {
    if (q.kind === 'word') return `<button class="opt word" data-act="pick" data-arg="${i}">${esc(it.en)}</button>`;
    if (q.kind === 'count') return `<button class="opt pic" data-act="add" data-arg="${i}">${A.item(it)}<span class="plus-badge">＋</span></button>`;
    return `<button class="opt pic" data-act="pick" data-arg="${i}" aria-label="option ${i + 1}">${A.item(it)}</button>`;
  }

  function ask(q, ctx) {
    return new Promise(resolve => {
      const p = S.current();
      const test = ctx.mode === 'test';
      const kid = p.ageGroup === 'kid';
      const customer = ET.people.randomCustomer(p.ageGroup, p);
      ET.current = q;
      let attempts = 0, done = false, basket = [], timer = null, result = null;
      const rate = test ? 0.85 : G.speechRate(p);
      const say = (slow) => SP.speak(q.say, { rate: slow ? 0.6 : rate });
      const showText = q.kind === 'word' || q.kind === 'speak';

      const header = test
        ? `<div class="qtop"><span>🎉 開幕日 ${'●'.repeat(ctx.i + 1)}${'○'.repeat(Math.max(0, ctx.total - ctx.i - 1))}</span><button class="btn ghost sm" data-act="quit">跳過</button></div>`
        : `<div class="qtop"><span>${L('客人', 'Customer')} ${ctx.i + 1} / ${ctx.total}</span><span class="coins">🪙 <b id="sc">${ctx.sh.coins}</b></span><button class="btn ghost sm" data-act="quit">${L('打烊', 'Close')}</button></div>`;
      const instr = q.kind === 'speak' ? '用英文說出這是什麼！按下麥克風再開口' : q.kind === 'word' ? (kid ? '選出正確的英文' : '選出正確的英文單字')
        : q.kind === 'count' ? '聽客人要什麼、要幾個，點水果放進籃子，再交給客人'
          : '仔細聽，客人想要什麼？';

      render(`
        ${header}
        <section class="counter-stage">
          <div class="customer" id="cust">${ET.people.face(customer)}</div>
          <div class="bubble">
            ${q.kind === 'word' || q.kind === 'speak' ? `<div class="bubble-item">${A.item(q.item)}</div>` : ''}
            <p class="say ${showText ? '' : 'hidden'}" id="say">${esc(q.say)}</p>
            <p class="say-zh hidden" id="sayzh">${esc(q.zh)}</p>
            <div class="bubble-btns">
              <button class="btn sm" data-act="replay">${em('speaker', '🔊')} ${L('再聽一次', 'Again')}</button>
              ${!test ? `<button class="btn sm ghost" data-act="slow">${em('slow', '🐢')} ${L('慢速', 'Slow')}</button>` : ''}
              ${!showText && !test ? `<button class="btn sm ghost" data-act="reveal">${em('eye', '👀')} ${L('看英文', 'Show text')}</button>` : ''}
              ${!test ? `<button class="btn sm ghost" data-act="zh">中</button>` : ''}
            </div>
          </div>
        </section>
        <p class="instr">${instr}</p>
        ${q.kind === 'count' ? `<div class="basket"><div class="basket-items" id="bk"><span class="muted">🧺 籃子是空的</span></div><div class="row"><button class="btn sm ghost" data-act="clear">清空</button><button class="btn primary" data-act="give">交給客人 ✓</button></div></div>` : ''}
        ${q.kind === 'speak' ? `<div class="speakbox">
          <button class="btn huge primary mic" data-act="mic" id="micbtn">🎤 ${L('按我說英文', 'Tap and speak')}</button>
          <p class="heard" id="heard"></p>
          <div class="row"><button class="btn sm ghost" data-act="demo">🔊 ${L('聽示範', 'Hear it')}</button><button class="btn sm ghost" data-act="skipspeak">${L('現在不方便說話', 'Skip')}</button></div>
        </div>` : `<div class="opts n${q.options.length} ${q.kind}" id="opts">${q.options.map((it, i) => optionHTML(q, it, i)).join('')}</div>`}
        <div class="feedback" id="fb"></div>`);

      const fb = document.getElementById('fb');
      const reveal = () => document.getElementById('say').classList.remove('hidden');
      const finish = (res) => { if (timer) clearTimeout(timer); resolve(res); };

      function success() {
        done = true;
        reveal();
        SP.sfx.good();
        document.getElementById('cust').innerHTML = ET.people.face(customer, { happy: true });
        const firstTry = attempts === 1;
        const res = { correct: true, firstTry };
        result = res;
        if (test) { fb.innerHTML = `<div class="fb good">✅ Thank you!</div>`; SP.speak('Thank you!', { rate: 0.95 }); timer = setTimeout(() => finish(res), 1100); return; }
        const coins = firstTry ? 5 : 2;
        ctx.sh.coins += coins;
        document.getElementById('sc').textContent = ctx.sh.coins;
        const praise = G.rand(['Thank you!', 'Great job!', 'Perfect!', 'Awesome!', 'Thanks a lot!']);
        fb.innerHTML = `<div class="fb good">✅ ${praise} <span class="coin-pop">+${coins} 🪙</span></div><button class="btn primary" data-act="next">${L('下一位', 'Next')} ▶</button>`;
        SP.speak(praise, { rate: 0.95 });
        timer = setTimeout(() => finish(res), 2200);
      }
      function fail(el) {
        SP.sfx.soft();
        if (el) { el.classList.add('wrong'); el.disabled = true; }
        if (test) {
          done = true; reveal();
          $app.querySelectorAll('.opt').forEach((b, i) => { if (q.options[i].id === q.item.id) b.classList.add('right'); b.disabled = true; });
          fb.innerHTML = `<div class="fb learn">🙂 沒關係！答案是 <b>${esc(q.item.en)}</b></div>`;
          timer = setTimeout(() => finish({ correct: false, firstTry: false }), 1600); return;
        }
        if (attempts >= 2) {
          done = true;
          result = { correct: false, firstTry: false };
          reveal();
          $app.querySelectorAll('.opt').forEach((b, i) => { if (q.options[i].id === q.item.id) b.classList.add('right'); b.disabled = true; });
          const ans = q.kind === 'count' ? `${q.n} × ${q.item.en}` : q.item.en;
          fb.innerHTML = `<div class="fb learn">💡 ${L('答案是', 'The answer is')} <b>${esc(ans)}</b>（${esc(q.item.zh)}）</div><button class="btn primary" data-act="next">${L('下一位', 'Next')} ▶</button>`;
          SP.speak(q.kind === 'word' ? q.item.en : q.say, { rate: 0.75 });
          return;
        }
        reveal();
        fb.innerHTML = `<div class="fb soft">🙂 ${L('再試一次！英文句子在上面，也可以按慢速再聽', 'Try again! Listen once more.')}</div>`;
        SP.speak('Try again!', { rate: 0.9 }).then(() => say(true));
      }
      function renderBasket() {
        const bk = document.getElementById('bk');
        bk.innerHTML = basket.length ? basket.map(it => `<span class="bk-item">${A.item(it)}</span>`).join('') + `<b class="bk-count">${basket.length}</b>` : '<span class="muted">🧺 籃子是空的</span>';
      }

      bind($app, {
        replay: () => say(false),
        slow: () => say(true),
        reveal,
        zh: () => document.getElementById('sayzh').classList.remove('hidden'),
        quit: () => finish({ quit: true }),
        next: () => { if (result) finish(result); },
        pick: (i, el) => {
          if (done) return;
          attempts++;
          if (q.options[+i].id === q.item.id) { el.classList.add('right'); success(); } else fail(el);
        },
        add: i => {
          if (done || basket.length >= 12) return;
          SP.sfx.tap();
          basket.push(q.options[+i]);
          SP.speak(q.options[+i].en, { rate: 1 });
          renderBasket();
        },
        clear: () => { basket = []; renderBasket(); },
        demo: () => SP.speak(q.item.en, { rate: 0.8 }),
        skipspeak: () => { if (done) return; done = true; finish({ correct: false, firstTry: false, skipped: true }); },
        mic: async (a, el) => {
          if (done || el.disabled) return;
          const heard = document.getElementById('heard');
          el.disabled = true; el.classList.add('listening'); el.innerHTML = '🎙️ ' + L('請說…', 'Listening…');
          heard.textContent = '';
          let alts = [];
          try { alts = await ET.listen.recognize({ lang: 'en-US' }); }
          catch (err) {
            el.disabled = false; el.classList.remove('listening'); el.innerHTML = '🎤 ' + L('按我說英文', 'Tap and speak');
            heard.innerHTML = /not-allowed|service-not-allowed/.test(err.message) ? '🔒 需要允許使用麥克風。可以按「現在不方便說話」略過，或到設定關閉口說練習。' : '😅 這台裝置現在沒辦法聽，先按「現在不方便說話」略過吧。';
            return;
          }
          el.classList.remove('listening'); el.innerHTML = '🎤 ' + L('再說一次', 'Try again');
          heard.innerHTML = alts.length ? `👂 ${L('我聽到', 'I heard')}：<b>${esc(alts[0])}</b>` : '👂 沒聽到聲音，靠近一點再說一次';
          attempts++;
          if (G.matchSpeech(q.item, alts)) { el.classList.add('right'); success(); return; }
          el.disabled = false;
          if (alts.length || attempts >= 2) fail(null);
          else attempts--;
        },
        give: () => {
          if (done || !basket.length) return;
          attempts++;
          const ok = basket.length === q.n && basket.every(it => it.id === q.item.id);
          if (ok) success(); else { basket = []; renderBasket(); fail(null); }
        }
      });
      setTimeout(() => { if (!done) say(false); }, 300);
    });
  }

  /* ---- 新單字介紹卡 ---- */
  function introCard(item, i, total) {
    return new Promise(resolve => {
      const p = S.current();
      render(`
        <div class="qtop"><span>${L('客人', 'Customer')} ${i + 1} / ${total}</span></div>
        <section class="panel intro">
          <div class="tag">✨ ${L('新單字', 'New word')}</div>
          <div class="intro-art">${A.item(item)}</div>
          <div class="intro-en">${esc(item.en)}</div>
          <div class="intro-zh">${esc(item.zh)}</div>
          <p class="intro-ex">${esc(item.ex)}<br><small>${esc(item.exZh)}</small></p>
          <div class="row">
            <button class="btn" data-act="hear">${em('speaker', '🔊')} ${L('聽發音', 'Listen')}</button>
            <button class="btn primary big" data-act="ok">${L('我記住了！', 'Got it!')}</button>
          </div>
        </section>`);
      const rate = G.speechRate(p);
      const play = async () => {
        await SP.speak(item.type === 'letter' ? `${item.en}. ${item.en}.` : item.en, { rate });
        if (G.uiStage(p) === 0 && p.ageGroup === 'kid') await SP.speakZh(item.zh, { queue: true });
        await SP.speak(item.ex, { rate, queue: true });
      };
      bind($app, { hear: play, ok: () => resolve() });
      setTimeout(play, 300);
    });
  }

  /* ================= 開店 ================= */
  async function runShift() {
    const p = S.current();
    const total = 6;
    const sh = { coins: 0, xp: 0, right: 0, served: 0, newWords: [], recent: [], newBudget: p.ageGroup === 'kid' ? 2 : 3 };
    for (let i = 0; i < total; i++) {
      const { item, isNew } = G.nextWord(p, sh);
      if (isNew) { sh.newBudget--; sh.newWords.push(item); await introCard(item, i, total); }
      const q = G.build(p, item, { isNew });
      const r = await ask(q, { mode: 'shift', i, total, sh });
      if (r.quit) break;
      sh.served++;
      if (!r.skipped) { ET.srs.mark(p, item.id, r.firstTry); G.adapt(p, r.firstTry); }
      if (r.correct) sh.xp += r.firstTry ? 10 : 4;
      if (r.firstTry) sh.right++;
      sh.recent.push(item.id); if (sh.recent.length > 2) sh.recent.shift();
      S.save();
    }
    if (sh.served === 0) { screenTown(); return; }
    const perfect = sh.served === total && sh.right === total;
    if (perfect) { sh.coins += 10; sh.xp += 10; }
    p.coins += sh.coins;
    const ups = G.addXp(p, sh.xp);
    if (ups.includes(5)) { if (p.avatar.type === 'person' || p.avatar.type === 'pic') { /* 人物頭像不加帽子 */ } else if (!p.avatar.hat) p.avatar.hat = 'tophat'; }
    G.markToday(p);
    p.shifts = (p.shifts || 0) + 1;
    S.save();
    screenSummary(sh, ups, perfect);
  }

  function screenSummary(sh, ups, perfect) {
    const p = S.current();
    const upHTML = ups.map(l => `<div class="levelup">🎉 <b>Level ${l}!</b> ${G.levelRewards[l] ? esc(G.levelRewards[l].zh) : ''}</div>`).join('');
    render(`
      <section class="panel center summary">
        <div class="big-av">${avatarSVG(p, true)}</div>
        <h2>${L('打烊囉！', 'Shop closed!')}</h2>
        ${upHTML}
        <div class="sum-grid">
          <div><b>${sh.right}/${sh.served}</b><span>一次就答對</span></div>
          <div><b>+${sh.coins}</b><span>🪙 金幣</span></div>
          <div><b>+${sh.xp}</b><span>經驗值 XP</span></div>
        </div>
        ${perfect ? '<p class="perfect">🌟 全部答對！額外獎勵 +10 🪙 +10 XP</p>' : ''}
        ${sh.newWords.length ? `<h3>今天的新單字</h3><div class="newwords">${sh.newWords.map(it => `<button class="nw" data-act="say" data-arg="${it.id}">${A.item(it)}<b>${esc(it.en)}</b><small>${esc(it.zh)}</small></button>`).join('')}</div>` : ''}
        <div class="row">
          <button class="btn big primary" data-act="again">${L('再開一次店', 'Open again')}</button>
          <button class="btn big ghost" data-act="town">${L('回小鎮', 'Back to town')}</button>
        </div>
      </section>`);
    if (ups.length) { SP.sfx.level(); SP.speak('Level up! Great work!'); }
    else SP.speak(perfect ? 'Perfect! Amazing work!' : 'Good job today!');
    bind($app, {
      again: runShift,
      town: screenTown,
      say: id => SP.speak(G.itemById[id].en, { rate: 0.85 })
    });
  }

  /* ================= 單字圖鑑 ================= */
  function screenBook(unitId) {
    const p = S.current();
    const unl = G.unlockedUnits(p);
    const tabs = G.units.map(u => `<button class="tab ${u.id === unitId ? 'on' : ''} ${unl.includes(u.id) ? '' : 'locked'}" data-act="tab" data-arg="${u.id}">${unl.includes(u.id) ? '' : '🔒 '}${u.zh}</button>`).join('')
      + window.ET_FUTURE_UNITS.map(u => `<button class="tab locked" disabled>🔒 ${u.zh}</button>`).join('');
    const u = G.unitById[unitId];
    const open = unl.includes(unitId);
    const cells = u.items.map(it => {
      const r = ET.srs.rec(p, it.id);
      const stars = r ? Math.max(0, r.box - 1) : 0;
      const cls = !r ? 'unseen' : r.box >= ET.srs.LEARNED_BOX ? 'learned' : 'learning';
      return `<button class="wcell ${cls}" data-act="say" data-arg="${it.id}" ${open ? '' : 'disabled'}>
        <div class="wart">${A.item(it)}</div><b>${esc(it.en)}</b><small>${r ? esc(it.zh) : '？'}</small>
        <span class="stars">${'★'.repeat(stars)}${'☆'.repeat(5 - stars)}</span></button>`;
    }).join('');
    const learned = u.items.filter(it => ET.srs.isLearned(p, it.id)).length;
    render(`
      <header class="bar"><button class="btn ghost sm" data-act="back">← ${L('小鎮', 'Town')}</button><h2>${em('book', '📖')} ${L('單字圖鑑', 'Word book')}</h2></header>
      <div class="tabs">${tabs}</div>
      <p class="muted center">${open ? `${u.zh} ${u.en}：學會 ${learned} / ${u.items.length}（點單字聽發音，★ 越多越熟）` : `🔒 升到 Lv ${G.unitLevels[u.id] || 2} 就會開放`}</p>
      <div class="wgrid">${cells}</div>`);
    bind($app, {
      back: screenTown,
      tab: id => screenBook(id),
      say: id => { const it = G.itemById[id]; SP.speak(it.type === 'letter' ? it.en : it.en, { rate: 0.85 }); }
    });
  }

  /* ================= 本週主題 ================= */
  function screenFocus() {
    const p = S.current();
    const unl = G.unlockedUnits(p);
    const opt = (id, icon, zh, en, locked) => `<button class="fpick ${p.focus === id ? 'on' : ''}" data-act="set" data-arg="${id}" ${locked ? 'disabled' : ''}><span class="ficon">${icon}</span><b>${zh}</b><small>${en}${locked ? ' · 🔒' : ''}</small></button>`;
    render(`
      <header class="bar"><button class="btn ghost sm" data-act="back">← ${L('小鎮', 'Town')}</button><h2>${em('target', '🎯')} ${L('本週主題', 'Weekly theme')}</h2></header>
      <p class="muted center">選一個主題，客人會比較常點這類東西。</p>
      <div class="fgrid">
        ${opt('all', '🌈', '全部混合', 'Everything', false)}
        ${G.units.map(u => opt(u.id, u.icon, u.zh, u.en, !unl.includes(u.id))).join('')}
        ${window.ET_FUTURE_UNITS.map(u => opt(u.id, u.icon, u.zh, u.en, true)).join('')}
      </div>`);
    bind($app, {
      back: screenTown,
      set: id => { p.focus = id; S.save(); SP.sfx.tap(); toast('主題已設定 ✓'); screenTown(); }
    });
  }

  /* ================= 布置攤位 ================= */
  function screenDecor() {
    const p = S.current();
    render(`
      <header class="bar"><button class="btn ghost sm" data-act="back">← ${L('小鎮', 'Town')}</button><h2>${em('paint', '🎨')} ${L('布置攤位', 'Decorate')}</h2><span class="coins">🪙 <b>${p.coins}</b></span></header>
      <section class="scene town-host" id="world"></section>
      <div class="dgrid">${G.decorItems.map(d => {
        const owned = p.decor.includes(d.id);
        return `<button class="dcell ${owned ? 'owned' : ''}" data-act="buy" data-arg="${d.id}" ${owned ? 'disabled' : ''}>
          <span class="dicon">${d.icon}</span><b>${d.zh}</b><small>${d.en}</small>
          <span class="price">${owned ? '✓ 已擁有' : `🪙 ${d.price}`}</span></button>`;
      }).join('')}</div>`);
    bind($app, {
      back: screenTown,
      buy: id => {
        const d = G.decorItems.find(x => x.id === id);
        if (p.coins < d.price) { SP.sfx.soft(); toast(`還差 ${d.price - p.coins} 🪙，再開店賺一點吧！`); return; }
        p.coins -= d.price; p.decor.push(id); S.save();
        SP.sfx.coin(); toast(`買到${d.zh}了！`);
        screenDecor();
      }
    });
    ET.town.mount(document.getElementById('world'), p, { onAction: () => {}, L, speak: SP.speak });
  }

  function voiceOptions(kind) {
    const st = S.settings();
    const saved = kind === 'zh' ? st.voiceZh : st.voiceEn;
    const list = SP.listVoices(kind);
    if (!list.length) return '<option value="">（這台裝置沒有可用的語音）</option>';
    const auto = SP.chosenVoice(kind);
    const opts = list.map(v => `<option value="${esc(v.voiceURI)}" ${saved === v.voiceURI ? 'selected' : ''}>${esc(v.name)}（${esc(v.lang)}）</option>`).join('');
    return `<option value="" ${saved ? '' : 'selected'}>自動選擇：${auto ? esc(auto.name) : '—'}</option>${opts}`;
  }

  /* 推薦的 5 種聲音：點一下就選用並試聽 */
  function voiceCards(kind) {
    const list = SP.listVoices(kind).slice(0, 5);
    if (!list.length) return '';
    const cur = SP.chosenVoice(kind);
    const short = n => n.replace(/^Microsoft\s+/i, '').replace(/\s+Online\s*\(Natural\)/i, '').replace(/\s+-\s+.*$/, '');
    return `<div class="vcards">${list.map((v, i) => `<button class="vcard ${cur && cur.voiceURI === v.voiceURI ? 'on' : ''}" data-act="pickvoice" data-arg="${kind}|${esc(v.voiceURI)}">
      <b>${i + 1}. ${esc(short(v.name))}</b><small>${esc(v.lang)}${/natural|online|google|premium|enhanced/i.test(v.name) ? ' · 自然語音' : ''}</small><span>▶ 試聽並選用</span></button>`).join('')}</div>`;
  }

  /* ---- 雲端存檔區塊 ---- */
  function cloudPanel() {
    const C = ET.cloud;
    if (!C.available()) return `<section class="panel"><h3>☁️ 雲端存檔</h3><p class="muted">雲端存檔要在正式網站使用：english-town-6v7.pages.dev</p></section>`;
    const info = C.info();
    const list = S.profiles();
    if (!info) return `<section class="panel"><h3>☁️ 雲端存檔 <small>免費・不需要 Email</small></h3>
      <p class="muted">建立後會拿到一組「同步碼」。在別的手機、平板或電腦輸入同步碼和密碼，就能接著玩；每次玩完會自動上傳。</p>
      <div class="cloud-form">
        <input id="cpin" class="input" inputmode="numeric" maxlength="4" placeholder="設定 4 位數密碼" autocomplete="off">
        <button class="btn primary" data-act="ccreate">建立雲端存檔</button>
      </div>
      <p class="muted" style="margin-top:12px">已經有同步碼了嗎？</p>
      <div class="cloud-form">
        <input id="lcode" class="input" placeholder="同步碼，例如 ET-7K3P-Q9MX" autocomplete="off">
        <input id="lpin" class="input" inputmode="numeric" maxlength="4" placeholder="4 位數密碼" autocomplete="off">
        <button class="btn" data-act="clogin">用同步碼登入</button>
      </div>
      <p class="err" id="cerr"></p></section>`;
    const when = info.lastSync ? new Date(info.lastSync).toLocaleString('zh-TW', { hour12: false }) : '—';
    return `<section class="panel"><h3>☁️ 雲端存檔 <small>已連線</small></h3>
      <p>同步碼：<b class="code">${esc(info.code)}</b>　<button class="btn sm ghost" data-act="ccopy">複製</button></p>
      <p class="muted">請把同步碼和密碼記下來（例如拍照），換裝置時要用。上次同步：${when}${C.error() ? `<br>⚠️ ${esc(C.error())}` : ''}</p>
      <div class="row" style="justify-content:flex-start"><button class="btn" data-act="csync">🔄 立即同步</button><button class="btn ghost" data-act="clogout">這台裝置登出</button></div>
      <h3 style="margin-top:16px">👥 好友</h3>
      <p>我的好友碼：<b class="code">${esc(info.friendId)}</b> <small class="muted">（分享給朋友，不能用來登入）</small></p>
      <div class="cloud-form"><input id="fcode" class="input" placeholder="輸入朋友的好友碼（8 碼）" autocomplete="off"><button class="btn" data-act="faddr">加好友</button></div>
      ${(info.friends || []).length ? `<p class="muted">已加入：${info.friends.map(f => `<span class="chip">${esc(f)} <button class="chip-x" data-act="fdel" data-arg="${f}" aria-label="移除">✕</button></span>`).join(' ')}</p>` : ''}
      <h3 style="margin-top:16px">🏆 公開排行榜</h3>
      <p class="muted">勾選的玩家會用暱稱出現在公開排行榜（只顯示暱稱、年齡組、本週單字數和連續天數）。</p>
      ${list.map(p => `<label class="pub-row"><input type="checkbox" data-pub="${p.id}" ${p.publicBoard ? 'checked' : ''}> ${avatarSVG(p, true)} <b>${esc(p.name)}</b></label>`).join('')}
      <p class="err" id="cerr"></p></section>`;
  }

  /* ================= 設定與存檔 ================= */
  function screenSettings() {
    const st = S.settings();
    const list = S.profiles();
    render(`
      <header class="bar"><button class="btn ghost sm" data-act="back">← 返回</button><h2>⚙️ 設定與存檔</h2></header>
      <section class="panel">
        <h3>聲音</h3>
        <button class="btn" data-act="mute">${st.muted ? '🔇 目前：靜音（按一下開啟）' : '🔊 目前：有聲音（按一下靜音）'}</button>
      </section>
      <section class="panel">
        <h3>🎤 口說練習</h3>
        ${ET.listen.supported
          ? `<p class="muted">開店時偶爾會請你用英文說出東西的名稱。第一次使用時瀏覽器會詢問是否允許麥克風。語音辨識由瀏覽器提供（例如 Chrome 會送到 Google、Safari 會送到 Apple 處理），遊戲本身不會錄音或儲存聲音。</p>
             <button class="btn" data-act="speaking">${st.speaking === false ? '⭕ 目前：關閉（按一下開啟）' : '✅ 目前：開啟（按一下關閉）'}</button>`
          : '<p class="muted">這個瀏覽器不支援語音辨識，所以不會出現口說題目。建議用 Chrome、Edge 或 Safari。</p>'}
      </section>
      <section class="panel">
        <h3>語速</h3>
        <div class="row" style="justify-content:flex-start;margin-top:4px">
          ${[[0.65, '🐢 很慢'], [0.8, '🐌 慢'], [0.9, '🙂 適中（預設）'], [1, '🐇 正常']].map(([v, t]) => `<button class="btn sm ${(st.speed || 0.9) === v ? 'primary' : 'ghost'}" data-act="speed" data-arg="${v}">${t}</button>`).join('')}
        </div>
      </section>
      <section class="panel">
        <h3>聲音角色 <small>錄音室品質，每台裝置都一樣</small></h3>
        <p class="muted">按「▶ 試聽」只會播放聲音，不會改變設定；確定喜歡再按「選用」。</p>
        <div class="vcards">${(ET.voicePacks || []).map(pk => {
          const ready = SP.audioReady(pk);
          const on = ready && (st.voicePack || ET.defaultVoicePack || ET.voicePacks[0].id) === pk.id && st.voicePack !== 'device';
          return `<div class="vcard pack ${on ? 'on' : ''} ${ready ? '' : 'off'}">
            <b>${esc(pk.name)}</b><small>${esc(pk.desc)}</small>
            ${ready ? `<div class="vbtns"><button class="btn sm" data-act="packplay" data-arg="${pk.id}">▶ 試聽</button>
            ${on ? '<span class="inuse">✓ 使用中</span>' : `<button class="btn sm primary" data-act="pack" data-arg="${pk.id}">選用</button>`}</div>` : '<span>尚未錄音</span>'}</div>`;
        }).join('')}
          <div class="vcard pack ${st.voicePack === 'device' || !(ET.voicePacks || []).some(pk => SP.audioReady(pk)) ? 'on' : ''}"><b>裝置內建語音</b><small>用這台裝置的聲音</small>
            <div class="vbtns"><button class="btn sm" data-act="packplay" data-arg="device">▶ 試聽</button>
            ${st.voicePack === 'device' ? '<span class="inuse">✓ 使用中</span>' : '<button class="btn sm primary" data-act="pack" data-arg="device">選用</button>'}</div></div>
        </div>
      </section>
      <section class="panel">
        <h3>裝置內建語音 <small>選「裝置內建語音」或沒有錄音時使用</small></h3>
        <p class="muted">聲音由這台裝置和瀏覽器提供。<b>用 Microsoft Edge 開啟最好聽</b>：中文有台灣的 HsiaoChen、HsiaoYu、YunJhe，英文有 Aria、Jenny、Ana（小孩聲）等自然語音。</p>
        <label class="lbl">中文語音（台灣國語優先）</label>
        ${voiceCards('zh')}
        <div class="vrow"><select id="vzh" class="input">${voiceOptions('zh')}</select><button class="btn sm" data-act="testzh">🔊 試聽</button></div>
        ${SP.hasTaiwanVoice() ? '' : `<p class="warn">⚠️ 這台裝置沒有台灣國語語音，目前用的是其他中文語音。可以這樣加裝：<br>
          ・Mac／iPhone／iPad：設定 → 輔助使用 → 朗讀內容 → 聲音 → 中文（台灣）→ 下載「美佳」（選「增強」版更清楚）<br>
          ・Windows：設定 → 時間與語言 → 語音 → 新增語音 → 中文（台灣）<br>
          ・Android：設定 → 文字轉語音 → Google 語音服務 → 安裝語音資料 → 中文（台灣）<br>
          ・用 Edge 瀏覽器開啟，會有微軟的台灣自然語音（HsiaoChen、HsiaoYu）<br>
          裝好後重新整理這個頁面。</p>`}
        <label class="lbl">英文語音</label>
        ${voiceCards('en')}
        <div class="vrow"><select id="ven" class="input">${voiceOptions('en')}</select><button class="btn sm" data-act="testen">🔊 試聽</button></div>
      </section>
      <section class="panel">
        <h3>📱 加到手機或平板主畫面</h3>
        <p class="muted">加到主畫面後，點圖示就會全螢幕開啟，像 App 一樣。</p>
        <ul class="howto">
          <li><b>iPhone／iPad（Safari）：</b>點下方或上方的「分享」按鈕 → 「加入主畫面」</li>
          <li><b>Android（Chrome）：</b>點右上角「⋮」→「安裝應用程式」或「加到主畫面」</li>
        </ul>
      </section>
      ${cloudPanel()}
      <section class="panel">
        <h3>存檔</h3>
        <p class="muted">進度存在這台裝置的瀏覽器裡。換裝置時，先在舊裝置「匯出」，再到新裝置「匯入」。清除瀏覽器資料會讓進度消失，建議偶爾匯出備份。</p>
        <div class="row">
          <button class="btn" data-act="export">⬇️ 匯出全部進度</button>
          <label class="btn ghost file-btn">⬆️ 匯入進度<input type="file" id="imp" accept="application/json,.json" hidden></label>
        </div>
      </section>
      ${list.length ? `<section class="panel"><h3>刪除玩家</h3>${list.map(p => `<div class="del-row"><span class="mini-av">${avatarSVG(p, true)}</span><b>${esc(p.name)}</b><button class="btn sm danger" data-act="del" data-arg="${p.id}">刪除</button></div>`).join('')}</section>` : ''}
      <p class="muted center">英文小鎮 English Town · 第 1 版</p>`);
    $app.querySelectorAll('[data-pub]').forEach(cb => cb.onchange = () => {
      const p = S.get(cb.dataset.pub); if (!p) return;
      p.publicBoard = cb.checked; p.updatedAt = Date.now(); S.save(true);
      ET.cloud.sync().then(() => toast(cb.checked ? '已加入公開排行榜' : '已退出公開排行榜'));
    });
    ['zh', 'en'].forEach(kind => {
      const sel = document.getElementById('v' + kind);
      sel.onchange = () => {
        if (kind === 'zh') st.voiceZh = sel.value || null; else st.voiceEn = sel.value || null;
        S.save();
        if (kind === 'zh') SP.speakZh('這是新的中文語音。'); else SP.speak('This is the new English voice.', { rate: 0.9 });
      };
    });
    document.getElementById('imp').onchange = e => {
      const f = e.target.files[0]; if (!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        try { const r = S.importJSON(rd.result); toast(`匯入完成：新增 ${r.added} 位、更新 ${r.updated} 位`); screenSettings(); }
        catch (err) { toast('這個檔案無法匯入'); }
      };
      rd.readAsText(f);
    };
    bind($app, {
      back: screenProfiles,
      mute: () => { st.muted = !st.muted; S.save(); screenSettings(); },
      packplay: (id, el) => {
        // 只試聽，不改設定
        const pk = (ET.voicePacks || []).find(x => x.id === id);
        const opt = id === 'device' ? { device: true } : { pack: pk };
        $app.querySelectorAll('[data-act=packplay]').forEach(b => b.classList.remove('playing'));
        el.classList.add('playing');
        SP.speakZh('你好，歡迎來到英文小鎮！', opt).then(() => SP.speak('Hello! I want an apple, please.', Object.assign({ rate: 0.9 }, opt))).then(() => el.classList.remove('playing'));
      },
      pack: id => {
        st.voicePack = id; S.save(); screenSettings();
        toast('已選用 ✓');
      },
      pickvoice: arg => {
        const i = arg.indexOf('|'); const kind = arg.slice(0, i); const uri = arg.slice(i + 1);
        if (kind === 'zh') st.voiceZh = uri; else st.voiceEn = uri;
        S.save(); screenSettings();
        if (kind === 'zh') SP.speakZh('你好，歡迎來到英文小鎮！'); else SP.speak('Hello! I want an apple, please.', { rate: 0.9 });
      },
      ccreate: async () => {
        const pin = document.getElementById('cpin').value.trim(), err = document.getElementById('cerr');
        if (!/^\d{4}$/.test(pin)) { err.textContent = '密碼要是 4 位數字'; return; }
        err.textContent = '建立中…';
        try {
          const out = await ET.cloud.create(pin);
          await modal(`<h3>☁️ 雲端存檔建立好了！</h3><p>你的同步碼：</p><p class="bigcode">${esc(out.code)}</p><p>密碼：你剛剛設定的 4 位數字</p><p class="muted">請拍照或寫下來，在別的裝置輸入就能接著玩。</p>`, [{ id: 'ok', label: '我記下來了', cls: 'primary' }]);
          screenSettings();
        } catch (e) { err.textContent = e.message; }
      },
      clogin: async () => {
        const code = document.getElementById('lcode').value.trim(), pin = document.getElementById('lpin').value.trim(), err = document.getElementById('cerr');
        if (!code || !/^\d{4}$/.test(pin)) { err.textContent = '請輸入同步碼和 4 位數密碼'; return; }
        err.textContent = '連線中…';
        try { await ET.cloud.login(code, pin); toast('登入成功，進度已同步 ✓'); screenSettings(); }
        catch (e) { err.textContent = e.message; }
      },
      csync: async () => { toast('同步中…'); await ET.cloud.sync(); screenSettings(); toast(ET.cloud.error() ? '同步失敗：' + ET.cloud.error() : '同步完成 ✓'); },
      ccopy: () => { try { navigator.clipboard.writeText(ET.cloud.info().code); toast('已複製同步碼'); } catch (e) { toast('請手動記下同步碼'); } },
      clogout: async () => {
        const ans = await modal('<h3>這台裝置要登出雲端存檔嗎？</h3><p>雲端上的進度不會刪除，之後輸入同步碼和密碼可以再登入。這台裝置上的玩家也會保留。</p>', [{ id: 'no', label: '取消', cls: 'ghost' }, { id: 'yes', label: '登出', cls: 'danger' }]);
        if (ans === 'yes') { ET.cloud.logout(); screenSettings(); }
      },
      faddr: () => {
        const err = document.getElementById('cerr');
        try { ET.cloud.addFriend(document.getElementById('fcode').value); toast('已加入好友 ✓'); screenSettings(); } catch (e) { err.textContent = e.message; }
      },
      fdel: id => { ET.cloud.removeFriend(id); screenSettings(); },
      speaking: () => { st.speaking = st.speaking === false; S.save(); screenSettings(); },
      speed: v => { st.speed = +v; S.save(); screenSettings(); SP.speak('Hello! I want an apple, please.', { rate: 0.9 }); },
      testzh: () => SP.speakZh('歡迎來到英文小鎮！我們一起來學英文吧。'),
      testen: () => SP.speak('Hello! I want an apple, please.', { rate: 0.9 }),
      export: () => {
        const blob = new Blob([S.exportJSON()], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `english-town-backup-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      },
      del: async id => {
        const p = S.get(id);
        const ans = await modal(`<h3>確定要刪除「${esc(p.name)}」嗎？</h3><p>這位玩家的所有進度都會消失，無法復原。</p>`,
          [{ id: 'no', label: '取消', cls: 'ghost' }, { id: 'yes', label: '刪除', cls: 'danger' }]);
        if (ans === 'yes') { S.remove(id); toast('已刪除'); screenSettings(); }
      }
    });
  }

  /* 有些瀏覽器的語音清單會晚一點才載入，載入後更新設定頁 */
  try {
    window.speechSynthesis && window.speechSynthesis.addEventListener('voiceschanged', () => {
      SP.reload();
      if (document.getElementById('vzh')) screenSettings();
    });
  } catch (e) { /* ignore */ }

  /* 給其他模組（多人遊戲、雲端）使用的共用工具 */
  ET.ui = { render, bind, L, esc, toast, modal, icon, em, avatarSVG, screenTown: () => screenTown(), screenProfiles: () => screenProfiles(), screenSettings: () => screenSettings() };

  /* ---- 啟動 ---- */
  S.load();
  screenProfiles();
  // 有連線雲端存檔：開啟時先同步一次，有新進度就重新顯示
  if (ET.cloud && ET.cloud.linked()) ET.cloud.sync().then(changed => { if (changed && !S.current()) screenProfiles(); });
  ET.debug = { screenTown, runShift, screenBook };
})();
