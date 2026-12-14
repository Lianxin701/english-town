/*
 * 同一台裝置多人遊戲：2–4 人分割畫面
 *  搶答：大家同一題，先答對的人得分；答錯暫停 2 秒
 *  合作：每個人依自己的程度答自己的題目，全隊一起答對 12 題過關
 */
window.ET = window.ET || {};

ET.multi = (() => {
  const G = ET.game, S = ET.store, SP = ET.speech, A = ET.art, P = ET.people;
  const $app = document.getElementById('app');
  const ui = () => ET.ui;
  const ROUNDS = 10, COOP_GOAL = 12, LOCK_MS = 2000;
  const COLORS = ['#e86b5f', '#4f9bd9', '#5bb08a', '#f2a541'];
  const ageZh = { kid: '小孩', teen: '青少年', adult: '成人' };

  let setupState = null;
  let game = null;

  /* ---------------- 設定畫面 ---------------- */
  function setup() {
    const cur = S.current();
    if (!setupState) setupState = { picked: cur ? [cur.id] : [], guests: [], mode: 'race', facing: true };
    renderSetup();
  }

  function players() {
    const st = setupState;
    const fromProfiles = st.picked.map(id => S.get(id)).filter(Boolean).map(p => ({
      id: p.id, name: p.name, avatar: p.avatar, ageGroup: p.ageGroup, skill: p.skill || 2, level: p.level || 1, profile: p
    }));
    return fromProfiles.concat(st.guests);
  }

  function renderSetup() {
    const { L, esc, render, bind } = ui();
    const st = setupState;
    const list = S.profiles();
    const ps = players();
    const narrow = window.innerWidth < 600;
    const maxN = narrow ? 2 : 4;
    render(`
      <header class="bar"><button class="btn ghost sm" data-act="back">← ${L('小鎮', 'Town')}</button><h2>🎮 ${L('多人遊戲', 'Play together')}</h2></header>
      <section class="panel">
        <h3>1. 誰要一起玩？<small>選 2–${maxN} 位</small></h3>
        <div class="pgrid mp-pick">
          ${list.map(p => `<button class="pcard ${st.picked.includes(p.id) ? 'on' : ''}" data-act="toggle" data-arg="${p.id}">
            <div class="av">${P.face(p.avatar, { happy: true })}</div><div class="pname">${esc(p.name)}</div><div class="pmeta">${ageZh[p.ageGroup] || ''}</div></button>`).join('')}
          ${st.guests.map((g, i) => `<div class="pcard on guest"><div class="av">${P.face(g.avatar, { happy: true })}</div><div class="pname">${esc(g.name)}</div>
            <div class="row" style="margin-top:4px"><button class="btn sm ghost" data-act="gage" data-arg="${i}">${ageZh[g.ageGroup]}</button><button class="btn sm danger" data-act="gdel" data-arg="${i}">✕</button></div></div>`).join('')}
          ${ps.length < maxN ? `<button class="pcard add" data-act="guest"><div class="plus">＋</div><div class="pname">加入訪客</div><div class="pmeta">不會存進度</div></button>` : ''}
        </div>
        ${narrow ? '<p class="muted">手機畫面比較小，最多 2 人；用平板或電腦可以 3–4 人一起玩。</p>' : ''}
      </section>
      <section class="panel">
        <h3>2. 玩法</h3>
        <div class="fgrid">
          <button class="fpick ${st.mode === 'race' ? 'on' : ''}" data-act="mode" data-arg="race"><span class="ficon">⚡</span><b>搶答</b><small>同一題，先答對的人得分（共 ${ROUNDS} 題）</small></button>
          <button class="fpick ${st.mode === 'coop' ? 'on' : ''}" data-act="mode" data-arg="coop"><span class="ficon">🤝</span><b>合作</b><small>各自答適合自己程度的題目，全隊答對 ${COOP_GOAL} 題過關</small></button>
        </div>
        <label class="mp-facing"><input type="checkbox" id="facing" ${st.facing ? 'checked' : ''}> 面對面模式（平板平放桌上時，對面那一半畫面會轉過來）</label>
      </section>
      <p class="err" id="err"></p>
      <button class="btn huge primary" data-act="start">▶ ${L('開始', 'Start')}</button>`);
    bind($app, {
      back: () => ui().screenTown(),
      toggle: id => {
        const i = st.picked.indexOf(id);
        if (i >= 0) st.picked.splice(i, 1); else if (players().length < maxN) st.picked.push(id);
        renderSetup();
      },
      guest: () => {
        const n = st.guests.length + 1;
        const age = (S.current() && S.current().ageGroup) || 'kid';
        st.guests.push(makeGuest(`訪客 ${n}`, age));
        renderSetup();
      },
      gage: i => {
        const g = st.guests[+i];
        const order = ['kid', 'teen', 'adult'];
        const age = order[(order.indexOf(g.ageGroup) + 1) % 3];
        st.guests[+i] = makeGuest(g.name, age);
        renderSetup();
      },
      gdel: i => { st.guests.splice(+i, 1); renderSetup(); },
      mode: m => { st.mode = m; renderSetup(); },
      start: () => {
        st.facing = document.getElementById('facing').checked;
        const ps2 = players();
        if (ps2.length < 2) { document.getElementById('err').textContent = '請至少選 2 位玩家（可以加入訪客）'; return; }
        start(ps2.slice(0, maxN), st.mode, st.facing);
      }
    });
  }

  function makeGuest(name, ageGroup) {
    const used = players().map(p => JSON.stringify(p.avatar));
    let av;
    for (let k = 0; k < 10; k++) { av = P.randomCustomer(ageGroup); if (!used.includes(JSON.stringify(av))) break; }
    return { id: 'guest-' + Math.random().toString(36).slice(2, 7), name, avatar: av, ageGroup, skill: ageGroup === 'kid' ? 1 : 2, level: 1, profile: null };
  }

  /* ---------------- 出題 ---------------- */
  function poolFor(players) {
    // 搶答：用所有人都學過的單元（取等級最低的人）
    const lowest = players.reduce((a, b) => ((a.level || 1) <= (b.level || 1) ? a : b));
    const units = G.unlockedUnits({ level: lowest.level || 1, numbersUnlocked: lowest.profile && lowest.profile.numbersUnlocked });
    return G.allItems.filter(it => units.includes(it.unit) && it.type !== 'letter');
  }
  const optCount = pl => pl.ageGroup === 'kid' ? Math.min(3, 1 + (pl.skill || 1)) : Math.min(5, 2 + (pl.skill || 2));
  function optionsFor(item, n) {
    const same = G.shuffle(G.unitById[item.unit].items.filter(i => i.id !== item.id)).slice(0, n - 1);
    return G.shuffle([item, ...same]);
  }
  function soloQuestion(pl) {
    const units = G.unlockedUnits({ level: pl.level || 1, numbersUnlocked: pl.profile && pl.profile.numbersUnlocked });
    const pool = G.allItems.filter(it => units.includes(it.unit) && it.type !== 'letter');
    const item = G.rand(pool);
    // 小孩：看英文字＋可以按喇叭聽，選圖片；青少年、成人：看圖選英文
    const kind = pl.ageGroup === 'kid' ? 'pic' : 'word';
    return { item, kind, options: optionsFor(item, optCount(pl)) };
  }

  /* ---------------- 遊戲畫面 ---------------- */
  function start(ps, mode, facing) {
    SP.stop();
    game = {
      mode, facing,
      players: ps.map((p, i) => ({ ...p, color: COLORS[i], score: 0, wrong: 0, fastest: 0, lockedUntil: 0, q: null })),
      round: 0, team: 0, roundItem: null, roundDone: false, timers: [], keyHandler: null
    };
    const n = game.players.length;
    const { render, L } = ui();
    document.body.classList.add('mp-on');
    render(`
      <div class="mp-wrap n${n} ${facing ? 'facing' : ''}">
        <div class="mp-panels">${game.players.map((pl, i) => `<section class="mp-panel p${i}" data-p="${i}" style="--pc:${pl.color}">
          <header class="mp-head"><span class="mp-av">${P.face(pl.avatar, { happy: true })}</span><b>${ui().esc(pl.name)}</b><span class="mp-score" id="sc${i}">0</span></header>
          <div class="mp-q" id="q${i}"></div>
          <div class="mp-opts" id="o${i}"></div>
          <div class="mp-lock" id="lk${i}">⏳</div>
        </section>`).join('')}</div>
        <div class="mp-center">
          <button class="btn sm ghost" data-act="quit">✕ 結束</button>
          <div class="mp-status" id="mpstatus"></div>
          ${mode === 'race' ? `<button class="btn sm" data-act="replay">🔊 ${L('再聽一次', 'Again')}</button>` : '<span></span>'}
        </div>
      </div>`);
    // 多點觸控：用 pointerdown，多人同時按也能各自反應
    $app.onclick = e => {
      const el = e.target.closest('[data-act]');
      if (!el) return;
      if (el.dataset.act === 'quit') end(true);
      if (el.dataset.act === 'replay' && game.roundItem) SP.speak(G.sentence('listen', game.roundItem, 0).en, { rate: 0.85 });
    };
    $app.querySelector('.mp-panels').addEventListener('pointerdown', onPick);
    game.keyHandler = e => onKey(e);
    window.addEventListener('keydown', game.keyHandler);
    if (mode === 'race') nextRound(); else game.players.forEach((_, i) => nextSolo(i));
    updateStatus();
  }

  const later = (fn, ms) => { const t = setTimeout(fn, ms); game.timers.push(t); return t; };

  function optHTML(kind, it, idx) {
    if (kind === 'word') return `<button class="mp-opt word" data-i="${idx}">${ui().esc(it.en)}</button>`;
    return `<button class="mp-opt" data-i="${idx}">${A.item(it)}</button>`;
  }

  /* 搶答：每回合同一個東西，每個人的選項數量依程度不同 */
  function nextRound() {
    if (game.round >= ROUNDS) { end(false); return; }
    game.round++;
    game.roundDone = false;
    const item = G.rand(poolFor(game.players).filter(it => !game.roundItem || it.id !== game.roundItem.id));
    game.roundItem = item;
    const sentence = G.sentence('listen', item, 0).en;
    game.players.forEach((pl, i) => {
      pl.q = { item, kind: 'pic', options: optionsFor(item, optCount(pl)) };
      pl.lockedUntil = 0;
      document.getElementById('q' + i).innerHTML = `<span class="mp-ask">🎧 ${game.round} / ${ROUNDS}</span>`;
      document.getElementById('o' + i).innerHTML = pl.q.options.map((it, k) => optHTML('pic', it, k)).join('');
      document.getElementById('o' + i).className = 'mp-opts n' + pl.q.options.length;
      document.getElementById('lk' + i).classList.remove('on');
    });
    updateStatus();
    later(() => SP.speak(sentence, { rate: 0.85 }), 350);
  }

  /* 合作：每個人各自一題 */
  function nextSolo(i) {
    const pl = game.players[i];
    pl.q = soloQuestion(pl);
    const q = pl.q;
    const head = q.kind === 'word'
      ? `<div class="mp-pic">${A.item(q.item)}</div>`
      : `<button class="mp-hear" data-hear="${i}">🔊 <b>${ui().esc(q.item.en)}</b></button>`;
    document.getElementById('q' + i).innerHTML = head;
    const o = document.getElementById('o' + i);
    o.className = 'mp-opts n' + q.options.length + (q.kind === 'word' ? ' words' : '');
    o.innerHTML = q.options.map((it, k) => optHTML(q.kind === 'word' ? 'word' : 'pic', it, k)).join('');
  }

  function onPick(e) {
    const hear = e.target.closest('[data-hear]');
    if (hear) { const pl = game.players[+hear.dataset.hear]; SP.speak(pl.q.item.en, { rate: 0.85 }); return; }
    const btn = e.target.closest('.mp-opt');
    if (!btn || btn.disabled) return;
    e.preventDefault();
    const i = +btn.closest('.mp-panel').dataset.p;
    choose(i, +btn.dataset.i, btn);
  }

  /* 鍵盤：玩家 1 用 1–5，玩家 2 用 6–0 */
  function onKey(e) {
    const k = e.key;
    let i = -1, idx = -1;
    if ('12345'.includes(k)) { i = 0; idx = '12345'.indexOf(k); }
    if ('67890'.includes(k)) { i = 1; idx = '67890'.indexOf(k); }
    if (i < 0 || !game.players[i]) return;
    const btn = document.querySelectorAll(`#o${i} .mp-opt`)[idx];
    if (btn && !btn.disabled) choose(i, idx, btn);
  }

  function choose(i, idx, btn) {
    const pl = game.players[i];
    const now = Date.now();
    if (game.mode === 'race' && (game.roundDone || now < pl.lockedUntil)) return;
    const ok = pl.q.options[idx].id === pl.q.item.id;
    if (game.mode === 'race') {
      if (ok) {
        game.roundDone = true;
        pl.score++;
        btn.classList.add('right');
        SP.sfx.good();
        document.getElementById('sc' + i).textContent = pl.score;
        game.players.forEach((other, j) => {
          document.getElementById('q' + j).innerHTML = j === i
            ? `<span class="mp-win">⭐ ${ui().esc(pl.q.item.en)}！+1</span>`
            : `<span class="mp-ask">${ui().esc(pl.name)} 先答對了：<b>${ui().esc(pl.q.item.en)}</b></span>`;
          document.querySelectorAll(`#o${j} .mp-opt`).forEach((b, k) => { b.disabled = true; if (game.players[j].q.options[k].id === pl.q.item.id) b.classList.add('right'); });
        });
        SP.speak(pl.q.item.en, { rate: 0.9 });
        later(nextRound, 1800);
      } else {
        pl.wrong++;
        SP.sfx.soft();
        btn.classList.add('wrong');
        pl.lockedUntil = now + LOCK_MS;
        const lk = document.getElementById('lk' + i);
        lk.classList.add('on');
        later(() => { lk.classList.remove('on'); btn.classList.remove('wrong'); }, LOCK_MS);
      }
    } else {
      document.querySelectorAll(`#o${i} .mp-opt`).forEach((b, k) => { b.disabled = true; if (pl.q.options[k].id === pl.q.item.id) b.classList.add('right'); });
      if (ok) {
        pl.score++; game.team++;
        SP.sfx.good();
        document.getElementById('sc' + i).textContent = pl.score;
      } else {
        SP.sfx.soft();
        btn.classList.add('wrong');
      }
      updateStatus();
      if (game.team >= COOP_GOAL) { later(() => end(false), 900); return; }
      later(() => nextSolo(i), ok ? 700 : 1400);
    }
  }

  function updateStatus() {
    const el = document.getElementById('mpstatus');
    if (!el) return;
    if (game.mode === 'race') el.innerHTML = `⚡ 第 ${game.round} / ${ROUNDS} 題`;
    else el.innerHTML = `🤝 全隊 <b>${game.team}</b> / ${COOP_GOAL}<div class="mp-bar"><i style="width:${Math.min(100, game.team / COOP_GOAL * 100)}%"></i></div>`;
  }

  /* ---------------- 結算 ---------------- */
  function end(quit) {
    if (!game) return;
    game.timers.forEach(clearTimeout);
    window.removeEventListener('keydown', game.keyHandler);
    document.body.classList.remove('mp-on');
    const { render, bind, esc, L } = ui();
    const g = game;
    game = null;
    if (quit) { ui().screenTown ? (S.current() ? ui().screenTown() : ui().screenProfiles()) : null; return; }
    const ranked = g.players.slice().sort((a, b) => b.score - a.score || a.wrong - b.wrong);
    const titles = {};
    if (g.mode === 'race') {
      titles[ranked[0].id] = '🏆 最快手';
      const careful = g.players.slice().sort((a, b) => a.wrong - b.wrong || b.score - a.score)[0];
      if (!titles[careful.id]) titles[careful.id] = '🎯 最細心';
      g.players.forEach(p => { if (!titles[p.id]) titles[p.id] = '💪 越來越棒'; });
    } else {
      g.players.forEach(p => { titles[p.id] = '🤝 好隊友'; });
    }
    // 獎勵：有建立玩家的人得到金幣
    const reward = p => g.mode === 'race' ? (p === ranked[0] ? 8 : 4) : 6;
    g.players.forEach(p => { if (p.profile) { p.profile.coins = (p.profile.coins || 0) + reward(p); G.markToday(p.profile); } });
    S.save();
    render(`
      <section class="panel center summary">
        <h2>${g.mode === 'race' ? '🏁 搶答結束！' : (g.team >= COOP_GOAL ? '🎉 全隊過關！' : '🤝 合作結束')}</h2>
        <ol class="mp-rank">${(g.mode === 'race' ? ranked : g.players).map((p, k) => `<li style="--pc:${p.color}">
          <span class="rank">${g.mode === 'race' ? (['🥇', '🥈', '🥉'][k] || k + 1) : '⭐'}</span>
          <span class="mini-av">${P.face(p.avatar, { happy: true })}</span>
          <b>${esc(p.name)}</b><span>${titles[p.id]}</span><span>答對 ${p.score}</span>
          <span>${p.profile ? `+${reward(p)} 🪙` : ''}</span></li>`).join('')}</ol>
        <div class="row">
          <button class="btn big primary" data-act="again">${L('再玩一次', 'Play again')}</button>
          <button class="btn big ghost" data-act="town">${L('回小鎮', 'Back to town')}</button>
        </div>
      </section>`);
    SP.speak(g.mode === 'race' ? 'Great game!' : 'Great teamwork!');
    bind($app, {
      again: () => start(g.players.map(p => ({ id: p.id, name: p.name, avatar: p.avatar, ageGroup: p.ageGroup, skill: p.skill, level: p.level, profile: p.profile })), g.mode, g.facing),
      town: () => (S.current() ? ui().screenTown() : ui().screenProfiles())
    });
  }

  return { setup, start, end, ROUNDS, COOP_GOAL };
})();
