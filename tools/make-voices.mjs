#!/usr/bin/env node
/*
 * 用 Azure 語音服務把遊戲裡所有句子錄成 mp3。
 * 已經錄過的會跳過，所以可以重複執行（新增單字後再跑一次就會補錄）。
 *
 * 需要環境變數：
 *   AZURE_SPEECH_KEY     Azure 語音資源的金鑰
 *   AZURE_SPEECH_REGION  Azure 語音資源的區域，例如 eastasia
 *
 * 本機執行：AZURE_SPEECH_KEY=... AZURE_SPEECH_REGION=eastasia node tools/make-voices.mjs
 * 只看會錄哪些句子：node tools/make-voices.mjs --list
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const audioDir = path.join(root, 'audio');

/* 載入遊戲本身的資料與句型，確保錄的句子和遊戲念的一模一樣 */
const ctx = { console };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ['data/units.js', 'data/units2.js', 'js/game.js', 'js/voicepacks.js']) {
  vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
}
const ET = ctx.ET;
const phrases = ET.allPhrases();

/* 每個聲音要錄的句子 */
const jobsByKey = new Map();
for (const pack of ET.voicePacks) {
  for (const kind of ['zh', 'en']) {
    const v = pack[kind];
    const key = ET.voiceKey(v);
    if (!jobsByKey.has(key)) jobsByKey.set(key, { key, kind, v, texts: phrases[kind] });
  }
}

if (process.argv.includes('--list')) {
  for (const j of jobsByKey.values()) console.log(`${j.key}: ${j.texts.length} 句`);
  const chars = [...jobsByKey.values()].reduce((n, j) => n + j.texts.join('').length, 0);
  console.log(`共約 ${chars} 個字元`);
  process.exit(0);
}

const KEY = process.env.AZURE_SPEECH_KEY;
const REGION = process.env.AZURE_SPEECH_REGION;
if (!KEY || !REGION) {
  console.error('請先設定 AZURE_SPEECH_KEY 和 AZURE_SPEECH_REGION');
  process.exit(1);
}

const esc = s => s.replace(/[<>&'"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]));
function ssml(job, text) {
  const lang = job.v.voice.slice(0, 5);
  let body;
  if (/^[A-Z]$/.test(text)) {
    body = `<say-as interpret-as="characters">${text}</say-as>`;
  } else if (/^([A-Z])\. \1\.$/.test(text)) {
    const L = text[0];
    body = `<say-as interpret-as="characters">${L}</say-as><break time="500ms"/><say-as interpret-as="characters">${L}</say-as>`;
  } else {
    body = esc(text);
  }
  // 英文用學習者語速（慢一點）；中文稍慢
  const rate = job.kind === 'en' ? '-12%' : '-6%';
  const pitch = job.v.pitch ? ` pitch="${job.v.pitch}"` : '';
  return `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${lang}"><voice name="${job.v.voice}"><prosody rate="${rate}"${pitch}>${body}</prosody></voice></speak>`;
}

const sleep = ms => new Promise(r => setTimeout(r, ms));
const url = `https://${REGION}.tts.speech.microsoft.com/cognitiveservices/v1`;

async function synth(job, text) {
  for (let attempt = 1; attempt <= 6; attempt++) {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': KEY,
        'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
        'User-Agent': 'english-town-voice-maker'
      },
      body: ssml(job, text)
    });
    if (res.ok) return Buffer.from(await res.arrayBuffer());
    if (res.status === 429 || res.status >= 500) {
      const wait = Number(res.headers.get('retry-after')) * 1000 || 5000 * attempt;
      console.log(`  忙碌中（${res.status}），${wait / 1000} 秒後重試`);
      await sleep(wait);
      continue;
    }
    throw new Error(`Azure 回應 ${res.status}：${await res.text()}`);
  }
  throw new Error('重試太多次，請稍後再執行');
}

/* 免費方案每分鐘最多約 20 次，所以每次間隔 3.2 秒 */
const GAP = Number(process.env.VOICE_GAP_MS || 3200);
let made = 0, skipped = 0;
for (const job of jobsByKey.values()) {
  const dir = path.join(audioDir, job.key);
  fs.mkdirSync(dir, { recursive: true });
  console.log(`\n▶ ${job.key}（${job.texts.length} 句）`);
  for (const text of job.texts) {
    const file = path.join(dir, ET.phraseHash(text) + '.mp3');
    if (fs.existsSync(file) && fs.statSync(file).size > 0) { skipped++; continue; }
    const buf = await synth(job, text);
    fs.writeFileSync(file, buf);
    made++;
    if (made % 25 === 0) { console.log(`  已錄 ${made} 句`); writeManifest(); }
    await sleep(GAP);
  }
  writeManifest();
}
writeManifest();
console.log(`\n完成：新錄 ${made} 句，已存在 ${skipped} 句`);

function writeManifest() {
  const out = {};
  for (const d of fs.readdirSync(audioDir, { withFileTypes: true })) {
    if (!d.isDirectory()) continue;
    const files = fs.readdirSync(path.join(audioDir, d.name)).filter(f => f.endsWith('.mp3')).map(f => f.slice(0, -4)).sort();
    if (files.length) out[d.name] = files;
  }
  fs.writeFileSync(path.join(audioDir, 'manifest.js'),
    '/* 自動產生：已錄好的語音檔清單（由 tools/make-voices.mjs 更新） */\nwindow.ET_AUDIO = ' + JSON.stringify(out) + ';\n');
}
