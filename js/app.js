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
  function render(html) { SP.stop(); ET.town.stop(); applyTheme(); $app.innerHTML = html; window.scrollTo(0, 0); }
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
  const icon = n => `<svg class="ico" viewBox="0 0 32 32" aria-hidden="true">${ICONS[n] || ''}</svg>`;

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
    if (list.length >= 2) {
      const rows = list.map(p => ({ p, w: ET.srs.learnedThisWeek(p), d: G.streakDays(p) }))
        .sort((a, b) => b.w - a.w || b.d - a.d)
        .map((r, i) => `<li><span class="rank">${['🥇', '🥈', '🥉'][i] || i + 1}</span><span class="mini-av">${avatarSVG(r.p, true)}</span><b>${esc(r.p.name)}</b><span>本週學會 ${r.w} 字</span><span>🔥 ${r.d} 天</span></li>`).join('');
      board = `<section class="panel board"><h3>家庭排行榜 <small>Family board · 本週</small></h3><ol>${rows}</ol></section>`;
    }
    render(`
      <header class="hero">
        <div class="hero-art">${A.animal('fox', null, { happy: true, hat: 'cap' })}${A.fruit('apple')}${A.letter('A')}</div>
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
    bind($app, {
      choose: id => { S.setCurrent(id); SP.sfx.tap(); screenTown(); },
      add: screenNewProfile,
      settings: screenSettings
    });
  }

  /* ================= 新增玩家 ================= */
  function screenNewProfile() {
    const kinds = Object.keys(A.animalKinds);
    const presets = ET.people.presets;
    const chosen = { age: null, avatar: { kind: kinds[0], hat: null }, idx: 0 };
    const charGrid = () => {
      if (chosen.age === 'teen' || chosen.age === 'adult') {
        return presets.map((pr, i) => `<button class="avpick ${chosen.idx === i ? 'on' : ''}" data-act="pick" data-arg="${i}" aria-label="人物 ${i + 1}">${ET.people.person(pr, { happy: true })}</button>`).join('');
      }
      return kinds.map((k, i) => `<button class="avpick ${chosen.idx === i ? 'on' : ''}" data-act="pick" data-arg="${i}" aria-label="${A.animalKinds[k].zh}">${A.animal(k, null, { happy: true })}<span>${A.animalKinds[k].zh}</span></button>`).join('');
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
        chosen.avatar = (chosen.age === 'teen' || chosen.age === 'adult') ? Object.assign({}, presets[+i]) : { kind: kinds[+i], hat: null };
        $app.querySelectorAll('.avpick').forEach(b => b.classList.toggle('on', b === el)); SP.sfx.tap();
      },
      age: (a, el) => {
        const wasPerson = chosen.age === 'teen' || chosen.age === 'adult';
        chosen.age = a;
        const isPerson = a === 'teen' || a === 'adult';
        if (wasPerson !== isPerson || !chosen.avatar) { chosen.idx = 0; chosen.avatar = isPerson ? Object.assign({}, presets[0]) : { kind: kinds[0], hat: null }; }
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
      <p class="world-tip">👆 ${L('點地面走路、點建築物進去、點居民聽英文招呼', 'Tap to walk, tap buildings to enter, tap neighbors to say hi')}</p>
      </div><div class="tl-right">
      <button class="btn huge primary" data-act="open">${icon('shop')} ${L('開店做生意', 'Open the shop')}</button>
      <div class="menu">
        <button class="mbtn" data-act="book">${icon('book')} ${L('單字圖鑑', 'Word book')}</button>
        <button class="mbtn" data-act="focus">${icon('target')} ${L('本週主題', 'Weekly theme')}<em>${focusUnit ? focusUnit.zh : '全部'}</em></button>
        <button class="mbtn" data-act="decor">${icon('paint')} ${L('布置攤位', 'Decorate')}</button>
        <button class="mbtn" data-act="switch">${icon('people')} ${L('換玩家', 'Switch player')}</button>
      </div></div></div>
      ${nextReward ? `<p class="next-reward">🎁 Lv ${p.level + 1}：${nextReward.zh}</p>` : ''}
      <p class="stats">⭐ 已學會 ${ET.srs.learnedCount(p)} 個單字 · 🔥 連續 ${G.streakDays(p)} 天</p>`);
    const go = { shop: runShift, book: () => screenBook(G.unlockedUnits(p)[0]), board: screenFocus, garden: screenDecor };
    ET.town.mount(document.getElementById('world'), p, { onAction: id => go[id] && go[id](), L, speak: SP.speak });
    bind($app, {
      open: runShift,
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
      const customer = ET.people.randomCustomer(p.ageGroup);
      let attempts = 0, done = false, basket = [], timer = null, result = null;
      const rate = test ? 0.85 : G.speechRate(p);
      const say = (slow) => SP.speak(q.say, { rate: slow ? 0.6 : rate });
      const showText = q.kind === 'word';

      const header = test
        ? `<div class="qtop"><span>🎉 開幕日 ${'●'.repeat(ctx.i + 1)}${'○'.repeat(Math.max(0, ctx.total - ctx.i - 1))}</span><button class="btn ghost sm" data-act="quit">跳過</button></div>`
        : `<div class="qtop"><span>${L('客人', 'Customer')} ${ctx.i + 1} / ${ctx.total}</span><span class="coins">🪙 <b id="sc">${ctx.sh.coins}</b></span><button class="btn ghost sm" data-act="quit">${L('打烊', 'Close')}</button></div>`;
      const instr = q.kind === 'word' ? (kid ? '選出正確的英文' : '選出正確的英文單字')
        : q.kind === 'count' ? '聽客人要什麼、要幾個，點水果放進籃子，再交給客人'
          : '仔細聽，客人想要什麼？';

      render(`
        ${header}
        <section class="counter-stage">
          <div class="customer" id="cust">${ET.people.face(customer)}</div>
          <div class="bubble">
            ${q.kind === 'word' ? `<div class="bubble-item">${A.item(q.item)}</div>` : ''}
            <p class="say ${showText ? '' : 'hidden'}" id="say">${esc(q.say)}</p>
            <p class="say-zh hidden" id="sayzh">${esc(q.zh)}</p>
            <div class="bubble-btns">
              <button class="btn sm" data-act="replay">🔊 ${L('再聽一次', 'Again')}</button>
              ${!test ? `<button class="btn sm ghost" data-act="slow">🐢 ${L('慢速', 'Slow')}</button>` : ''}
              ${!showText && !test ? `<button class="btn sm ghost" data-act="reveal">👀 ${L('看英文', 'Show text')}</button>` : ''}
              ${!test ? `<button class="btn sm ghost" data-act="zh">中</button>` : ''}
            </div>
          </div>
        </section>
        <p class="instr">${instr}</p>
        ${q.kind === 'count' ? `<div class="basket"><div class="basket-items" id="bk"><span class="muted">🧺 籃子是空的</span></div><div class="row"><button class="btn sm ghost" data-act="clear">清空</button><button class="btn primary" data-act="give">交給客人 ✓</button></div></div>` : ''}
        <div class="opts n${q.options.length} ${q.kind}" id="opts">${q.options.map((it, i) => optionHTML(q, it, i)).join('')}</div>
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
            <button class="btn" data-act="hear">🔊 ${L('聽發音', 'Listen')}</button>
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
      ET.srs.mark(p, item.id, r.firstTry);
      G.adapt(p, r.firstTry);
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
    if (ups.includes(5)) { if (p.avatar.type === 'person') { if (!p.avatar.acc) p.avatar.acc = 'cap'; } else if (!p.avatar.hat) p.avatar.hat = 'tophat'; }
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
      <header class="bar"><button class="btn ghost sm" data-act="back">← ${L('小鎮', 'Town')}</button><h2>📖 ${L('單字圖鑑', 'Word book')}</h2></header>
      <div class="tabs">${tabs}</div>
      <p class="muted center">${open ? `${u.zh} ${u.en}：學會 ${learned} / ${u.items.length}（點單字聽發音，★ 越多越熟）` : `🔒 升到 Lv 2 就會開放`}</p>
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
      <header class="bar"><button class="btn ghost sm" data-act="back">← ${L('小鎮', 'Town')}</button><h2>🎯 ${L('本週主題', 'Weekly theme')}</h2></header>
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
      <header class="bar"><button class="btn ghost sm" data-act="back">← ${L('小鎮', 'Town')}</button><h2>🎨 ${L('布置攤位', 'Decorate')}</h2><span class="coins">🪙 <b>${p.coins}</b></span></header>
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
        <h3>語速</h3>
        <div class="row" style="justify-content:flex-start;margin-top:4px">
          ${[[0.65, '🐢 很慢'], [0.85, '🙂 慢（預設）'], [1, '🐇 正常']].map(([v, t]) => `<button class="btn sm ${(st.speed || 0.85) === v ? 'primary' : 'ghost'}" data-act="speed" data-arg="${v}">${t}</button>`).join('')}
        </div>
      </section>
      <section class="panel">
        <h3>聲音角色 <small>錄音室品質，每台裝置都一樣</small></h3>
        <div class="vcards">${(ET.voicePacks || []).map(pk => {
          const ready = SP.audioReady(pk);
          const on = ready && (st.voicePack || ET.voicePacks[0].id) === pk.id && st.voicePack !== 'device';
          return `<button class="vcard ${on ? 'on' : ''}" data-act="pack" data-arg="${pk.id}" ${ready ? '' : 'disabled'}>
            <b>${esc(pk.name)}</b><small>${esc(pk.desc)}</small><span>${ready ? '▶ 試聽並選用' : '尚未錄音'}</span></button>`;
        }).join('')}
          <button class="vcard ${st.voicePack === 'device' || !(ET.voicePacks || []).some(pk => SP.audioReady(pk)) ? 'on' : ''}" data-act="pack" data-arg="device"><b>裝置內建語音</b><small>用這台裝置的聲音</small><span>▶ 選用</span></button>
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
      pack: id => {
        st.voicePack = id; S.save(); screenSettings();
        SP.speakZh('你好，歡迎來到英文小鎮！').then(() => SP.speak('Hello! I want an apple, please.', { rate: 0.9 }));
      },
      pickvoice: arg => {
        const i = arg.indexOf('|'); const kind = arg.slice(0, i); const uri = arg.slice(i + 1);
        if (kind === 'zh') st.voiceZh = uri; else st.voiceEn = uri;
        S.save(); screenSettings();
        if (kind === 'zh') SP.speakZh('你好，歡迎來到英文小鎮！'); else SP.speak('Hello! I want an apple, please.', { rate: 0.9 });
      },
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

  /* ---- 啟動 ---- */
  S.load();
  screenProfiles();
  ET.debug = { screenTown, runShift, screenBook };
})();
