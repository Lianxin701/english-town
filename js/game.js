/* 遊戲規則：單元解鎖、等級、難度調整、出題 */
window.ET = window.ET || {};

ET.game = (() => {
  const units = window.ET_UNITS;
  const unitById = Object.fromEntries(units.map(u => [u.id, u]));
  const allItems = units.flatMap(u => u.items.map(it => Object.assign(it, { unit: u.id })));
  const itemById = Object.fromEntries(allItems.map(it => [it.id, it]));

  const rand = arr => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---- 解鎖與等級 ---- */
  function numbersOpen(p) { return p.level >= 2 || p.numbersUnlocked; }
  /* 新單元的開放等級 */
  const unitLevels = { colors: 2, animals: 3, clothes: 4, school: 5, weather: 6, family: 7 };
  function unlockedUnits(p) {
    const list = ['alphabet', 'fruits'];
    if (numbersOpen(p)) list.push('numbers');
    Object.entries(unitLevels).forEach(([u, lv]) => { if (unitById[u] && (p.level >= lv || (u === 'colors' && p.numbersUnlocked))) list.push(u); });
    return list;
  }
  function canCount(p) { return numbersOpen(p) && p.level >= 3; }
  function xpNeed(level) { return 60 + 40 * level; }
  function uiStage(p) { return p && p.level >= 4 ? 1 : 0; }

  /* 升級時解鎖的內容（之後的階段會再加） */
  const levelRewards = {
    2: { zh: '數字屋開張！新單元：數字、顏色', en: 'New: Numbers and Colors!' },
    3: { zh: '新單元：動物；客人開始點「好幾個」水果', en: 'New: Animals!' },
    4: { zh: '新單元：衣服；介面改成英文為主', en: 'New: Clothes!' },
    5: { zh: '新單元：學校用品', en: 'New: School things!' },
    6: { zh: '新單元：天氣', en: 'New: Weather!' },
    7: { zh: '新單元：家庭', en: 'New: Family!' },
    8: { zh: '全部單元都開放了，繼續加油！', en: 'All units unlocked!' }
  };


  function addXp(p, amount) {
    const ups = [];
    p.xp += amount;
    while (p.xp >= xpNeed(p.level)) {
      p.xp -= xpNeed(p.level);
      p.level++;
      ups.push(p.level);
    }
    return ups;
  }

  /* ---- 難度：連對 3 題變難、連錯 2 題變簡單（不顯示給玩家） ---- */
  function adapt(p, correct) {
    if (correct) { p.streakRight++; p.streakWrong = 0; } else { p.streakWrong++; p.streakRight = 0; }
    if (p.streakRight >= 3) { p.skill = Math.min(5, p.skill + 1); p.streakRight = 0; }
    if (p.streakWrong >= 2) { p.skill = Math.max(1, p.skill - 1); p.streakWrong = 0; }
  }
  function speechRate(p) { return [0, 0.72, 0.8, 0.88, 0.95, 1.0][p.skill] || 0.85; }
  function optionCount(p) { return [0, 2, 3, 4, 4, 5][p.skill] || 3; }

  /* ---- 選字 ---- */
  function poolFor(p) {
    const unl = unlockedUnits(p);
    let pick = unl;
    if (p.focus && p.focus !== 'all' && unl.includes(p.focus) && Math.random() < 0.75) pick = [p.focus];
    return allItems.filter(it => pick.includes(it.unit));
  }
  function freshOrder(p) {
    // 各單元交錯介紹新單字，避免一直都是字母
    const lists = unlockedUnits(p).map(u => unitById[u].items);
    const out = []; const max = Math.max(...lists.map(l => l.length));
    for (let i = 0; i < max; i++) lists.forEach(l => { if (l[i]) out.push(l[i]); });
    return out;
  }
  function nextWord(p, ctx) {
    return ET.srs.pick(p, poolFor(p), freshOrder(p), ctx);
  }

  /* ---- 出題 ---- */
  const numWords = unitById.numbers.items.map(i => i.en);

  function distractors(item, n) {
    const same = unitById[item.unit].items.filter(i => i.id !== item.id);
    return shuffle(same).slice(0, n);
  }

  function sentence(kind, item, n) {
    if (item.say) {
      if (kind === 'word') return { en: item.ask, zh: item.askZh };
      return { en: item.say, zh: item.sayZh };
    }
    if (item.type === 'fruit') {
      if (kind === 'listen') return { en: `I want ${item.article} ${item.en}, please.`, zh: `我想要一個${item.zh}。` };
      if (kind === 'word') return { en: 'What is this?', zh: '這是什麼？' };
      if (kind === 'count') return { en: `I want ${numWords[n - 1]} ${item.plural}, please.`, zh: `我想要 ${n} 個${item.zh}。` };
    }
    if (item.type === 'letter') return { en: `Can I have the letter ${item.en}, please?`, zh: `可以給我字母 ${item.en} 嗎？` };
    if (item.type === 'number') {
      if (kind === 'listen') return { en: `Number ${item.en}, please!`, zh: `請給我數字${item.zh}！` };
      return { en: 'What number is this?', zh: '這是數字幾？' };
    }
    return { en: item.en, zh: item.zh };
  }

  function build(p, item, { isNew = false, test = false } = {}) {
    let kind = 'listen';
    if (!isNew && !test) {
      const kinds = ['listen', 'listen'];
      const kidReader = p.ageGroup !== 'kid' || p.skill >= 4;
      if (item.type !== 'letter' && p.skill >= 3 && kidReader) kinds.push('word');
      if (item.type === 'fruit' && canCount(p) && p.skill >= 2) kinds.push('count', 'count');
      kind = rand(kinds);
    }
    let nOpt = test ? (p.ageGroup === 'kid' ? 3 : 4) : optionCount(p);
    if (isNew) nOpt = Math.min(nOpt, 3);

    let options, n = 0;
    if (kind === 'count') {
      options = shuffle([item, ...distractors(item, p.skill >= 4 ? 2 : 1)]);
      const maxN = p.ageGroup === 'kid' ? Math.min(5, 2 + p.skill) : Math.min(9, 3 + p.skill);
      n = 2 + Math.floor(Math.random() * (maxN - 1));
    } else {
      options = shuffle([item, ...distractors(item, nOpt - 1)]);
    }
    const s = sentence(kind, item, n);
    return { kind, item, options, n, say: s.en, zh: s.zh };
  }

  /* ---- 開幕日（快速程度判斷）：最多 4 題，依年齡從不同難度開始，答對變難、答錯變簡單 ---- */
  const ladder = [
    { unit: 'alphabet', kind: 'listen', n: 2, zh: '字母' },
    { unit: 'fruits', kind: 'listen', n: 3, zh: '水果單字' },
    { unit: 'numbers', kind: 'listen', n: 4, max: 10, zh: '數字' },
    { unit: 'fruits', kind: 'word', n: 4, zh: '讀英文單字' },
    { unit: 'numbers', kind: 'word', n: 4, min: 11, zh: '進階數字' }
  ];
  const PLACEMENT_MAX = 4;
  function placementStart(p) { return p.ageGroup === 'kid' ? 0 : 2; }
  function placementQuestion(p, step, used) {
    const L = ladder[step];
    const pool = unitById[L.unit].items.filter(it => !used.includes(it.id) && (!L.min || it.value >= L.min) && (!L.max || it.value <= L.max));
    const item = rand(pool);
    const same = shuffle(unitById[L.unit].items.filter(i => i.id !== item.id && (!L.min || i.value >= L.min) && (!L.max || i.value <= L.max))).slice(0, L.n - 1);
    const sct = sentence(L.kind, item, 0);
    return { kind: L.kind, item, options: shuffle([item, ...same]), n: 0, say: sct.en, zh: sct.zh };
  }
  /* 回傳下一步；null 代表結束 */
  function placementNext(state, correct) {
    state.asked++;
    if (correct) { state.best = Math.max(state.best, state.step); state.miss = 0; } else state.miss++;
    if (state.asked >= PLACEMENT_MAX || state.miss >= 2 || (correct && state.step === ladder.length - 1)) return null;
    state.step = correct ? Math.min(ladder.length - 1, state.step + 1) : Math.max(0, state.step - 1);
    return state.step;
  }
  function applyPlacement(p, state, results) {
    results.forEach(r => { if (r.correct) ET.srs.setKnown(p, r.item.id); });
    const best = state.best;
    p.skill = best >= 4 ? 4 : best === 3 ? 3 : best >= 1 ? 2 : 1;
    if (p.ageGroup === 'kid') p.skill = Math.min(p.skill, 3);
    if (best >= 2 || results.some(r => r.correct && r.item.unit === 'numbers')) p.numbersUnlocked = true;
    p.placementDone = true;
    const levelName = ['入門', '入門', '初級', '初級進階', '中級'][Math.max(0, best)] || '入門';
    return { best, levelName, right: results.filter(r => r.correct).length, total: results.length };
  }

  /* ---- 打卡天數 ---- */
  function today() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
  function markToday(p) { const t = today(); if (!p.days.includes(t)) p.days.push(t); if (p.days.length > 400) p.days = p.days.slice(-400); }
  function streakDays(p) {
    const set = new Set(p.days);
    const d = new Date();
    if (!set.has(today())) d.setDate(d.getDate() - 1);
    let n = 0;
    for (;;) {
      const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      if (!set.has(k)) break;
      n++; d.setDate(d.getDate() - 1);
    }
    return n;
  }

  /* ---- 攤位布置 ---- */
  const decorItems = [
    { id: 'flowers', zh: '花盆', en: 'Flower pots', price: 30, icon: '🌷' },
    { id: 'sign', zh: '招牌', en: 'Shop sign', price: 50, icon: '🪧' },
    { id: 'lights', zh: '彩燈', en: 'Party lights', price: 80, icon: '💡' },
    { id: 'umbrella', zh: '遮陽傘', en: 'Sun umbrella', price: 120, icon: '⛱️' }
  ];

  return {
    units, unitById, allItems, itemById, rand, shuffle,
    numbersOpen, unitLevels, unlockedUnits, canCount, xpNeed, uiStage, levelRewards, addXp,
    adapt, speechRate, nextWord, build, sentence, ladder, placementStart, placementQuestion, placementNext, applyPlacement,
    markToday, streakDays, decorItems
  };
})();
