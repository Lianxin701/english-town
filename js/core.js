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
  /* silent＝雲端合併時使用，不改更新時間、不觸發上傳 */
  function save(silent) {
    if (!silent) {
      const cur = current();
      if (cur) cur.updatedAt = Date.now();
    }
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* 私密模式等情況，仍可在這次遊玩中使用 */ }
    if (!silent && ET.cloud) ET.cloud.schedule();
  }
  function uid() { return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  function createProfile({ name, avatar, ageGroup }) {
    const p = {
      id: uid(), name, avatar, ageGroup, created: Date.now(),
      level: 1, xp: 0, coins: 0,
      skill: ageGroup === 'kid' ? 1 : 2,
      streakRight: 0, streakWrong: 0,
      words: {}, focus: 'all', decor: [], days: [],
      numbersUnlocked: false, placementDone: false, shifts: 0, updatedAt: Date.now()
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
    d.deleted = [...new Set([...(d.deleted || []), id])];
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

  /* ---- 挑選聲音：中文一律優先台灣國語，英文挑清楚的聲音，也可以在設定頁自己選 ---- */
  const norm = l => (l || '').toLowerCase().replace(/_/g, '-');
  const isTW = v => /^zh-tw|^cmn-hant-tw|^zh-hant-tw/.test(norm(v.lang)) || /臺灣|台灣|taiwan/i.test(v.name);
  const isEN = v => norm(v.lang).startsWith('en');
  const isZh = v => /^(zh|cmn)/.test(norm(v.lang));
  // macOS 的特效聲音（聽起來很怪），不要拿來念題目
  const novelty = /albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|deranged|hysterical|pipe organ|fred|junior|ralph/i;

  function scoreVoice(v, kind) {
    if (novelty.test(v.name)) return -100;
    let s = 0;
    if (/natural|neural|online|premium|enhanced|plus/i.test(v.name)) s += 40;
    if (/google/i.test(v.name)) s += 30;
    if (!v.localService) s += 5;
    if (kind === 'en') {
      const l = norm(v.lang);
      if (l === 'en-us') s += 20; else if (l === 'en-gb') s += 12; else s += 4;
      if (/samantha|ava|allison|aria|jenny|emma|guy|michelle|zoe|susan|serena|andrew|brian/i.test(v.name)) s += 15;
    } else {
      if (isTW(v)) s += 100;
      if (/hsiaochen|hsiaoyu|yunjhe|hanhan|yating|zhiwei|mei-?jia|meijia/i.test(v.name)) s += 20;
    }
    return s;
  }
  function candidates(kind) {
    const list = voices.filter(kind === 'en' ? isEN : isZh);
    return list.map(v => ({ v, s: scoreVoice(v, kind) })).filter(x => x.s > -100).sort((a, b) => b.s - a.s).map(x => x.v);
  }
  function chosenVoice(kind) {
    const st = ET.store.settings();
    const uri = kind === 'en' ? st.voiceEn : st.voiceZh;
    if (uri) { const v = voices.find(x => x.voiceURI === uri); if (v) return v; }
    return candidates(kind)[0] || null;
  }
  function hasTaiwanVoice() { return voices.some(isTW); }
  function listVoices(kind) { return candidates(kind); }

  function muted() { return ET.store.settings().muted; }

  /* ---- 預先錄好的 Azure 音檔 ---- */
  let audioEl = null;
  function currentPack() {
    const st = ET.store.settings();
    const packs = ET.voicePacks || [];
    if (st.voicePack === 'device') return null;
    const p = packs.find(x => x.id === st.voicePack) || packs.find(x => x.id === ET.defaultVoicePack) || packs[0];
    return p && audioReady(p) ? p : null;
  }
  function audioReady(pack) {
    const A = window.ET_AUDIO || {};
    return !!(A[ET.voiceKey(pack.zh)] || A[ET.voiceKey(pack.en)]);
  }
  function audioFile(pack, kind, text) {
    const v = pack[kind];
    const key = ET.voiceKey(v);
    const list = (window.ET_AUDIO || {})[key];
    const h = ET.phraseHash(text);
    return list && list.includes(h) ? `audio/${key}/${h}.mp3` : null;
  }
  function stopAudio() { if (audioEl) { try { audioEl.pause(); } catch (e) { /* ignore */ } audioEl = null; } }
  function playFile(src, playbackRate) {
    return new Promise(resolve => {
      stopAudio();
      const a = new Audio(src);
      audioEl = a;
      a.preservesPitch = true; a.mozPreservesPitch = true; a.webkitPreservesPitch = true;
      a.playbackRate = playbackRate;
      let done = false;
      const end = ok => { if (!done) { done = true; resolve(ok); } };
      a.onended = () => end(true);
      a.onerror = () => end(false);
      a.play().catch(() => end(false));
      setTimeout(() => end(true), 12000);
    });
  }

  function speak(text, opts = {}) {
    const { lang = 'en-US', rate = 0.9, voice = null } = opts;
    if (muted() || !text) return Promise.resolve();
    const kind = /^zh/i.test(lang) ? 'zh' : 'en';
    const pack = (voice || opts.device) ? null : (opts.pack && audioReady(opts.pack) ? opts.pack : currentPack());
    const src = pack && audioFile(pack, kind, text);
    if (src) {
      try { synth && synth.cancel(); } catch (e) { /* ignore */ }
      // 音檔用「學習者語速」錄製；再依設定的語速和慢速播放調整
      const sp = ET.store.settings().speed || 0.9;
      const pr = Math.max(0.5, Math.min(1.5, (rate / 0.9) * (sp / 0.85)));
      return playFile(src, pr).then(ok => ok ? undefined : speakDevice(text, opts));
    }
    return speakDevice(text, opts);
  }

  function speakDevice(text, { lang = 'en-US', rate = 0.9, queue = false, voice = null } = {}) {
    return new Promise(resolve => {
      if (!synth || muted() || !text) { resolve(); return; }
      stopAudio();
      if (!voices.length) loadVoices();
      if (!queue) { try { synth.cancel(); } catch (e) { /* ignore */ } }
      const u = new SpeechSynthesisUtterance(text);
      const kind = /^zh/i.test(lang) ? 'zh' : 'en';
      const v = voice || chosenVoice(kind);
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = lang;
      // 語速：設定頁可選，預設「慢」
      const sp = ET.store.settings().speed || 0.9;
      u.rate = Math.max(0.4, Math.min(1.3, rate * sp));
      let finished = false;
      const end = () => { if (!finished) { finished = true; resolve(); } };
      u.onend = end; u.onerror = end;
      setTimeout(() => { try { synth.speak(u); } catch (e) { end(); } }, queue ? 0 : 60);
      setTimeout(end, 9000);
    });
  }
  function speakZh(text, opts = {}) {
    // 中文念慢一點點比較清楚
    return speak(text, Object.assign({ lang: 'zh-TW', rate: 0.92 }, opts));
  }
  function stop() { stopAudio(); try { synth && synth.cancel(); } catch (e) { /* ignore */ } }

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

  return { speak, speakZh, stop, sfx, listVoices, chosenVoice, hasTaiwanVoice, reload: loadVoices, currentPack, audioReady };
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

/* ---------- 語音辨識（口說練習）：使用瀏覽器內建功能，免費 ---------- */
ET.listen = (() => {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const supported = !!SR;
  let current = null;
  function recognize({ lang = 'en-US', timeout = 7000 } = {}) {
    return new Promise((resolve, reject) => {
      if (!SR) { reject(new Error('unsupported')); return; }
      try { ET.speech.stop(); } catch (e) { /* ignore */ }
      const r = new SR();
      current = r;
      r.lang = lang; r.interimResults = false; r.maxAlternatives = 5; r.continuous = false;
      let done = false;
      const finish = (fn, v) => { if (!done) { done = true; clearTimeout(t); try { r.stop(); } catch (e) { /* ignore */ } fn(v); } };
      const t = setTimeout(() => finish(resolve, []), timeout);
      r.onresult = e => {
        const alts = [];
        for (const res of e.results) for (const a of res) alts.push(a.transcript);
        finish(resolve, alts);
      };
      r.onerror = e => finish(e.error === 'no-speech' ? resolve : reject, e.error === 'no-speech' ? [] : new Error(e.error));
      r.onend = () => finish(resolve, []);
      try { r.start(); } catch (e) { finish(reject, e); }
    });
  }
  function stop() { try { current && current.abort(); } catch (e) { /* ignore */ } }
  return { supported, recognize, stop };
})();
