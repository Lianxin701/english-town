/*
 * 雲端存檔與排行榜（Cloudflare Pages Functions + D1，免費方案）
 * 用「同步碼＋4 位數密碼」，不需要 Email。
 */
window.ET = window.ET || {};

ET.cloud = (() => {
  const S = ET.store;
  const KEY = 'englishTown.cloud';
  let link = null;      // { code, pin, friendId, lastSync, friends: [] }
  let timer = null, busy = false, lastError = '';

  function loadLink() {
    if (link) return link;
    try { link = JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { link = null; }
    return link;
  }
  function saveLink() { try { link ? localStorage.setItem(KEY, JSON.stringify(link)) : localStorage.removeItem(KEY); } catch (e) { /* ignore */ } }
  const linked = () => !!loadLink();
  const available = () => /^https?:$/.test(location.protocol) && !/claude\.ai|claudeusercontent/.test(location.host);

  async function api(path, body) {
    const res = await fetch('/api/' + path, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {});
    let out = {};
    try { out = await res.json(); } catch (e) { /* ignore */ }
    if (!res.ok) throw new Error(out.error || '連線失敗，請稍後再試');
    return out;
  }

  /* 要上傳的資料：玩家與已刪除名單（設定留在各裝置） */
  function snapshot() {
    const d = S.load();
    return { version: 1, profiles: d.profiles, deleted: d.deleted || [] };
  }
  /* 合併：同一位玩家取比較新的那份；刪除過的玩家不會再出現 */
  function merge(remote) {
    const d = S.load();
    const deleted = [...new Set([...(d.deleted || []), ...((remote && remote.deleted) || [])])];
    const byId = new Map();
    [...(d.profiles || []), ...((remote && remote.profiles) || [])].forEach(p => {
      if (!p || !p.id || deleted.includes(p.id)) return;
      const cur = byId.get(p.id);
      if (!cur || (p.updatedAt || 0) > (cur.updatedAt || 0)) byId.set(p.id, p);
    });
    const before = JSON.stringify(d.profiles);
    d.profiles = [...byId.values()].sort((a, b) => (a.created || 0) - (b.created || 0));
    d.deleted = deleted;
    S.save(true);
    return before !== JSON.stringify(d.profiles);
  }

  async function create(pin) {
    const out = await api('account', { pin, data: snapshot() });
    link = { code: out.code, pin, friendId: out.friendId, lastSync: out.updated, friends: [] };
    saveLink();
    await pushBoard().catch(() => {});
    return out;
  }
  async function login(code, pin) {
    const out = await api('load', { code, pin });
    link = { code: out.code, pin, friendId: out.friendId, lastSync: out.updated, friends: (loadLink() && loadLink().friends) || [] };
    saveLink();
    merge(out.data);
    await push();
    return out;
  }
  function logout() { link = null; saveLink(); }

  /* 雙向同步：先下載合併，再上傳 */
  async function sync() {
    if (!linked() || !available() || busy) return false;
    busy = true;
    try {
      const out = await api('load', { code: link.code, pin: link.pin });
      const changed = merge(out.data);
      await push();
      lastError = '';
      return changed;
    } catch (e) { lastError = e.message; return false; }
    finally { busy = false; }
  }
  async function push() {
    const out = await api('save', { code: link.code, pin: link.pin, data: snapshot() });
    link.lastSync = out.updated; saveLink();
    await pushBoard().catch(() => {});
  }
  async function pushBoard() {
    if (!linked()) return;
    const entries = S.profiles().map(p => ({
      pid: p.id, name: p.name, age: p.ageGroup,
      words: ET.srs.learnedThisWeek(p), streak: ET.game.streakDays(p), public: !!p.publicBoard
    }));
    await api('board', { code: link.code, pin: link.pin, entries });
  }
  /* 存檔後幾秒自動上傳（連續改動只傳一次） */
  function schedule() {
    if (!linked() || !available()) return;
    clearTimeout(timer);
    timer = setTimeout(() => { if (!busy) { busy = true; push().then(() => { lastError = ''; }).catch(e => { lastError = e.message; }).finally(() => { busy = false; }); } }, 4000);
  }

  async function board(scope) {
    const ids = scope === 'friends' ? [loadLink() && loadLink().friendId, ...((loadLink() && loadLink().friends) || [])].filter(Boolean) : [];
    return api(`board?scope=${scope}${ids.length ? '&ids=' + ids.join(',') : ''}`);
  }
  function addFriend(id) {
    const f = String(id || '').toUpperCase().replace(/[^0-9A-F]/g, '');
    if (!/^[0-9A-F]{8}$/.test(f)) throw new Error('好友碼是 8 個英文字母或數字');
    if (link.friendId === f) throw new Error('這是你自己的好友碼');
    link.friends = [...new Set([...(link.friends || []), f])].slice(0, 30);
    saveLink();
  }
  function removeFriend(id) { link.friends = (link.friends || []).filter(x => x !== id); saveLink(); }

  return { linked, available, create, login, logout, sync, schedule, board, addFriend, removeFriend, info: () => loadLink(), error: () => lastError, pushBoard };
})();
