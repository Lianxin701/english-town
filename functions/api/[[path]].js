/*
 * 英文小鎮 雲端 API（Cloudflare Pages Functions + D1，免費方案）
 *
 * 需要在 Cloudflare Pages 專案設定一個 D1 資料庫綁定，名稱為 DB。
 * 資料表會在第一次呼叫時自動建立。
 *
 * POST /api/account   建立雲端存檔      { pin, data }            → { code, friendId, updated }
 * POST /api/load      讀取              { code, pin }            → { data, updated, friendId }
 * POST /api/save      儲存              { code, pin, data }      → { updated }
 * POST /api/board     更新排行榜分數    { code, pin, entries }   → { ok }
 * GET  /api/board?scope=public|friends&ids=a,b,c                  → { week, rows }
 *
 * 不收集 Email 或任何個資；密碼用 PBKDF2 加鹽雜湊後才儲存；猜錯太多次會暫時鎖定。
 */

const MAX_DATA = 900 * 1024;
const LOCK_AFTER = 10, LOCK_MINUTES = 15;

let ready = false;
async function init(db) {
  if (ready) return;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS accounts (code TEXT PRIMARY KEY, friend_id TEXT UNIQUE, salt TEXT, pin_hash TEXT, data TEXT, updated INTEGER, created INTEGER)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS attempts (code TEXT PRIMARY KEY, fails INTEGER, until INTEGER)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS board (friend_id TEXT, pid TEXT, week TEXT, name TEXT, age TEXT, words INTEGER, streak INTEGER, public INTEGER, updated INTEGER, PRIMARY KEY (friend_id, pid, week))`)
  ]);
  ready = true;
}

const json = (obj, status = 200) => new Response(JSON.stringify(obj), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
});
const bad = (msg, status = 400) => json({ error: msg }, status);

const enc = new TextEncoder();
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
function randomCode() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const r = crypto.getRandomValues(new Uint8Array(8));
  const s = [...r].map(x => A[x % A.length]).join('');
  return `ET-${s.slice(0, 4)}-${s.slice(4)}`;
}
async function hashPin(pin, saltHex) {
  const salt = saltHex ? Uint8Array.from(saltHex.match(/../g).map(h => parseInt(h, 16))) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', enc.encode(String(pin)), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, key, 256);
  return { salt: hex(salt), hash: hex(bits) };
}
async function friendIdFor(code) {
  const d = await crypto.subtle.digest('SHA-256', enc.encode('friend:' + code));
  return hex(d).slice(0, 8).toUpperCase();
}
const validPin = pin => /^\d{4}$/.test(String(pin || ''));
const normCode = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^ET/, '');
const fmtCode = raw => raw.length === 8 ? `ET-${raw.slice(0, 4)}-${raw.slice(4)}` : '';
function weekKey(d = new Date()) {
  // 以台灣時間的週一為一週的開始
  const t = new Date(d.getTime() + 8 * 3600e3);
  const day = (t.getUTCDay() + 6) % 7;
  t.setUTCDate(t.getUTCDate() - day);
  return t.toISOString().slice(0, 10);
}

async function verify(db, codeIn, pin) {
  const code = fmtCode(normCode(codeIn));
  if (!code || !validPin(pin)) return { error: bad('同步碼或密碼格式不正確') };
  const now = Date.now();
  const att = await db.prepare('SELECT fails, until FROM attempts WHERE code = ?').bind(code).first();
  if (att && att.until > now) return { error: bad(`嘗試太多次，請 ${Math.ceil((att.until - now) / 60000)} 分鐘後再試`, 429) };
  const acc = await db.prepare('SELECT * FROM accounts WHERE code = ?').bind(code).first();
  const ok = acc && (await hashPin(pin, acc.salt)).hash === acc.pin_hash;
  if (!ok) {
    const fails = (att && att.until <= now && att.fails >= LOCK_AFTER ? 0 : (att ? att.fails : 0)) + 1;
    const until = fails >= LOCK_AFTER ? now + LOCK_MINUTES * 60000 : 0;
    await db.prepare('INSERT INTO attempts (code, fails, until) VALUES (?, ?, ?) ON CONFLICT(code) DO UPDATE SET fails = excluded.fails, until = excluded.until').bind(code, fails, until).run();
    return { error: bad('同步碼或密碼不對', 401) };
  }
  if (att) await db.prepare('DELETE FROM attempts WHERE code = ?').bind(code).run();
  return { acc, code };
}

export async function onRequest({ request, env, params }) {
  if (!env.DB) return bad('雲端資料庫尚未設定（請在 Cloudflare Pages 綁定 D1，名稱 DB）', 503);
  const db = env.DB;
  await init(db);
  const path = (params.path || []).join('/');
  const method = request.method;

  if (method === 'GET' && path === 'board') {
    const url = new URL(request.url);
    const scope = url.searchParams.get('scope') || 'public';
    const week = weekKey();
    let rows;
    if (scope === 'friends') {
      const ids = (url.searchParams.get('ids') || '').toUpperCase().split(',').map(s => s.trim()).filter(s => /^[0-9A-F]{8}$/.test(s)).slice(0, 30);
      if (!ids.length) return json({ week, rows: [] });
      rows = (await db.prepare(`SELECT friend_id, pid, name, age, words, streak FROM board WHERE week = ? AND friend_id IN (${ids.map(() => '?').join(',')}) ORDER BY words DESC, streak DESC LIMIT 50`).bind(week, ...ids).all()).results;
    } else {
      rows = (await db.prepare('SELECT friend_id, pid, name, age, words, streak FROM board WHERE week = ? AND public = 1 ORDER BY words DESC, streak DESC LIMIT 30').bind(week).all()).results;
    }
    return json({ week, rows });
  }

  if (method !== 'POST') return bad('不支援的請求', 405);
  let body;
  try { body = await request.json(); } catch (e) { return bad('資料格式不正確'); }

  if (path === 'account') {
    if (!validPin(body.pin)) return bad('密碼要是 4 位數字');
    const data = JSON.stringify(body.data || {});
    if (data.length > MAX_DATA) return bad('存檔太大');
    const { salt, hash } = await hashPin(body.pin);
    const now = Date.now();
    for (let k = 0; k < 5; k++) {
      const code = randomCode();
      const fid = await friendIdFor(code);
      try {
        await db.prepare('INSERT INTO accounts (code, friend_id, salt, pin_hash, data, updated, created) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(code, fid, salt, hash, data, now, now).run();
        return json({ code, friendId: fid, updated: now });
      } catch (e) { /* 同步碼重複的機率極低，再試一次 */ }
    }
    return bad('建立失敗，請再試一次', 500);
  }

  const v = await verify(db, body.code, body.pin);
  if (v.error) return v.error;

  if (path === 'load') {
    return json({ code: v.code, data: JSON.parse(v.acc.data || '{}'), updated: v.acc.updated, friendId: v.acc.friend_id });
  }
  if (path === 'save') {
    const data = JSON.stringify(body.data || {});
    if (data.length > MAX_DATA) return bad('存檔太大');
    const now = Date.now();
    await db.prepare('UPDATE accounts SET data = ?, updated = ? WHERE code = ?').bind(data, now, v.code).run();
    return json({ updated: now });
  }
  if (path === 'board') {
    const week = weekKey(), now = Date.now();
    const entries = Array.isArray(body.entries) ? body.entries.slice(0, 12) : [];
    const stmts = entries.map(e => db.prepare(`INSERT INTO board (friend_id, pid, week, name, age, words, streak, public, updated) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(friend_id, pid, week) DO UPDATE SET name = excluded.name, age = excluded.age, words = excluded.words, streak = excluded.streak, public = excluded.public, updated = excluded.updated`)
      .bind(v.acc.friend_id, String(e.pid).slice(0, 40), week, String(e.name || '').slice(0, 12), String(e.age || '').slice(0, 6), Math.max(0, Math.min(9999, e.words | 0)), Math.max(0, Math.min(999, e.streak | 0)), e.public ? 1 : 0, now));
    if (stmts.length) await db.batch(stmts);
    return json({ ok: true, week });
  }
  return bad('找不到這個功能', 404);
}
