/* 核心：存檔、語音音效、間隔複習 */
window.ET = window.ET || {};

/* ---------- 存檔（瀏覽器 localStorage，每位玩家分開） ---------- */
ET.store = (() => {
  const KEY = 'englishTown.v1';
  let data = null;
  let currentId = null;

  function blank() { return { version: 1, profiles: [], settings: { muted: false } }; }

  function load() {
    if (data) return data;
    try { data = JSON.parse(localStorage.getItem(KEY)); } catch (e) { data = null; }
    if (!data || !Array.isArray(data.profiles)) data = blank();
    if (!data.settings) data.settings = { muted: false };
    return data;
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* 私密模式等情況，仍可在這次遊玩中使用 */ }
  }
  function uid() { return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  function createProfile({ name, avatar, ageGroup }) {
    const p = {
      id: uid(), name, avatar, ageGroup, created: Date.now(),
      level: 1, xp: 0, coins: 0,
      skill: ageGroup === 'kid' ? 1 : 2,
      streakRight: 0, streakWrong: 0,
      words: {}, focus: 'all', decor: [], days: [],
      numbersUnlocked: false, placementDone: false, shifts: 0
    };
    load().profiles.push(p);
    save();
    return p;
  }
  function profiles() { return load().profiles; }
  function get(id) { return load().profiles.find(p => p.id === id) || null; }
  function current() { return get(currentId); }
  function setCurrent(id) { currentId = id; }
  function remove(id) {
    const d = load();
    d.profiles = d.profiles.filter(p => p.id !== id);
    if (currentId === id) currentId = null;
    save();
  }
  function settings() { return load().settings; }

  function exportJSON() {
    return JSON.stringify({ app: 'english-town', exported: new Date().toISOString(), ...load() }, null, 2);
  }
  function importJSON(text) {
    const obj = JSON.parse(text);
    if (!obj || !Array.isArray(obj.profiles)) throw new Error('bad file');
    const d = load();
    let added = 0, updated = 0;
    obj.profiles.forEach(p => {
      if (!p || !p.id || !p.name || !p.avatar) return;
      const i = d.profiles.findIndex(x => x.id === p.id);
      if (i >= 0) { d.profiles[i] = p; updated++; } else { d.profiles.push(p); added++; }
    });
    save();
    return { added, updated };
  }

  return { load, save, createProfile, profiles, get, current, setCurrent, remove, settings, exportJSON, importJSON };
})();

/* ---------- 語音與音效 ---------- */
ET.speech = (() => {
  const synth = window.speechSynthesis;
  let voices = [];
  function loadVoices() { try { voices = synth ? synth.getVoices() : []; } catch (e) { voices = []; } }
  if (synth) { loadVoices(); try { synth.addEventListener('voiceschanged', loadVoices); } catch (e) { /* 舊瀏覽器 */ } }

  function pickVoice(lang) {
    const l = lang.toLowerCase();
    const exact = voices.filter(v => v.lang && v.lang.toLowerCase().replace('_', '-') === l);
    const pref = exact.find(v => /google|samantha|natural|premium|enhanced/i.test(v.name));
    if (pref) return pref;
    if (exact[0]) return exact[0];
    const base = l.split('-')[0];
    return voices.find(v => v.lang && v.lang.toLowerCase().startsWith(base)) || null;
  }

  function muted() { return ET.store.settings().muted; }

  function speak(text, { lang = 'en-US', rate = 0.9, queue = false } = {}) {
    return new Promise(resolve => {
      if (!synth || muted() || !text) { resolve(); return; }
      if (!queue) { try { synth.cancel(); } catch (e) { /* ignore */ } }
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      const v = pickVoice(lang);
      if (v) u.voice = v;
      u.rate = rate;
      let finished = false;
      const end = () => { if (!finished) { finished = true; resolve(); } };
      u.onend = end; u.onerror = end;
      setTimeout(() => { try { synth.speak(u); } catch (e) { end(); } }, queue ? 0 : 60);
      setTimeout(end, 9000);
    });
  }
  function speakZh(text, opts = {}) {
    const hasTW = voices.some(v => /zh[-_]TW/i.test(v.lang));
    return speak(text, Object.assign({ lang: hasTW ? 'zh-TW' : 'zh-CN', rate: 1 }, opts));
  }
  function stop() { try { synth && synth.cancel(); } catch (e) { /* ignore */ } }

  let ctx = null;
  function tone(freqs, { dur = 0.11, type = 'sine', vol = 0.18 } = {}) {
    if (muted()) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      freqs.forEach((f, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = type; o.frequency.value = f;
        const t = ctx.currentTime + i * dur;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur * 1.6);
        o.connect(g).connect(ctx.destination);
        o.start(t); o.stop(t + dur * 1.8);
      });
    } catch (e) { /* 沒有音效也能玩 */ }
  }
  const sfx = {
    good: () => tone([660, 880, 1320], { dur: 0.1 }),
    soft: () => tone([392, 330], { dur: 0.14, type: 'triangle', vol: 0.12 }),
    coin: () => tone([1200, 1600], { dur: 0.06, type: 'square', vol: 0.05 }),
    tap: () => tone([520], { dur: 0.05, type: 'triangle', vol: 0.08 }),
    level: () => tone([523, 659, 784, 1047], { dur: 0.13 })
  };

  return { speak, speakZh, stop, sfx };
})();

/* ---------- 間隔複習（Leitner 卡盒法） ----------
 * 第 1 盒：答錯或剛學，下次開店就會再出現
 * 第 2–6 盒：答對一次往上一盒，間隔 1、2、4、8、16 天
 * 第 3 盒以上算「學會」
 */
ET.srs = (() => {
  const DAY = 864e5;
  const intervals = [0, 0, DAY, 2 * DAY, 4 * DAY, 8 * DAY, 16 * DAY];
  const LEARNED_BOX = 3;

  function rec(p, id) { return p.words[id] || null; }
  function ensure(p, id) {
    if (!p.words[id]) p.words[id] = { box: 1, due: 0, seen: 0, right: 0, wrong: 0, last: 0, learnedAt: 0 };
    return p.words[id];
  }
  function mark(p, id, correct) {
    const r = ensure(p, id);
    r.seen++; r.last = Date.now();
    if (correct) { r.right++; r.box = Math.min(6, r.box + 1); } else { r.wrong++; r.box = 1; }
    if (r.box >= LEARNED_BOX && !r.learnedAt) r.learnedAt = Date.now();
    r.due = Date.now() + intervals[r.box];
  }
  function setKnown(p, id) {
    const r = ensure(p, id);
    r.box = Math.max(r.box, LEARNED_BOX); r.seen = Math.max(1, r.seen); r.right++;
    r.learnedAt = r.learnedAt || Date.now(); r.due = Date.now() + intervals[r.box]; r.last = Date.now();
  }
  function isLearned(p, id) { const r = rec(p, id); return !!(r && r.box >= LEARNED_BOX); }
  function learnedCount(p) { return Object.values(p.words).filter(r => r.box >= LEARNED_BOX).length; }
  function learnedThisWeek(p) {
    const since = Date.now() - 7 * DAY;
    return Object.values(p.words).filter(r => r.box >= LEARNED_BOX && r.learnedAt >= since).length;
  }

  /* 從題庫挑下一個單字：優先到期要複習的，再介紹新單字，最後複習最不熟的 */
  function pick(p, pool, freshOrder, ctx) {
    const now = Date.now();
    const notRecent = it => !ctx.recent.includes(it.id);
    const due = pool.filter(it => { const r = rec(p, it.id); return r && r.due <= now && notRecent(it); })
      .sort((a, b) => rec(p, a.id).box - rec(p, b.id).box);
    const fresh = freshOrder.filter(it => !rec(p, it.id) && pool.includes(it));
    const wantNew = fresh.length && ctx.newBudget > 0 && (!due.length || Math.random() < 0.4);
    if (due.length && !wantNew) {
      const top = due.slice(0, 3);
      return { item: top[Math.floor(Math.random() * top.length)], isNew: false };
    }
    if (fresh.length && ctx.newBudget > 0) return { item: fresh[0], isNew: true };
    const seen = pool.filter(it => rec(p, it.id) && notRecent(it))
      .sort((a, b) => (rec(p, a.id).box - rec(p, b.id).box) || (rec(p, a.id).last - rec(p, b.id).last));
    if (seen.length) {
      const top = seen.slice(0, 4);
      return { item: top[Math.floor(Math.random() * top.length)], isNew: false };
    }
    if (fresh.length) return { item: fresh[0], isNew: true };
    const any = pool.filter(notRecent);
    const item = any[Math.floor(Math.random() * any.length)] || pool[0];
    return { item, isNew: !rec(p, item.id) };
  }

  return { mark, setKnown, isLearned, learnedCount, learnedThisWeek, pick, rec, LEARNED_BOX };
})();
