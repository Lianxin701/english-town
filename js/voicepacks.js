/*
 * 聲音角色（Azure 預先錄好的音檔）
 * 每個角色有一個台灣國語聲音和一個英文聲音。
 * 新增或修改角色後，到 GitHub 的 Actions 執行「錄製語音」就會補錄。
 */
window.ET = window.ET || {};

ET.voicePacks = [
  { id: 'chen', name: '晨晨老師', desc: '溫柔女聲', zh: { voice: 'zh-TW-HsiaoChenNeural' }, en: { voice: 'en-US-JennyNeural' } },
  { id: 'yu', name: '小瑜姊姊', desc: '活潑女聲', zh: { voice: 'zh-TW-HsiaoYuNeural' }, en: { voice: 'en-US-AriaNeural' } },
  { id: 'jhe', name: '雲哲哥哥', desc: '清楚男聲', zh: { voice: 'zh-TW-YunJheNeural' }, en: { voice: 'en-US-GuyNeural' } },
  { id: 'an', name: '安安', desc: '小女孩聲音', zh: { voice: 'zh-TW-HsiaoYuNeural', pitch: '+10%' }, en: { voice: 'en-US-AnaNeural' } },
  { id: 'ke', name: '阿克老師', desc: '沉穩男聲', zh: { voice: 'zh-TW-YunJheNeural', pitch: '-5%' }, en: { voice: 'en-US-ChristopherNeural' } }
];

/* 沒有自己選過聲音時用的預設角色 */
ET.defaultVoicePack = 'ke';

/* 一個聲音設定對應一個資料夾名稱，例如 zh-TW-HsiaoYuNeural_p+10 */
ET.voiceKey = v => v.voice + (v.pitch ? '_p' + v.pitch.replace('%', '') : '');

/* 文字 → 檔名（FNV-1a 雜湊，瀏覽器和錄音程式共用） */
ET.phraseHash = text => {
  let h = 0x811c9dc5;
  const s = String(text).trim();
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0');
};

/* 遊戲裡所有會念出來的句子（錄音程式依照這份清單錄音） */
ET.allPhrases = () => {
  const G = ET.game;
  const en = new Set(), zh = new Set();
  G.allItems.forEach(it => {
    en.add(it.en);
    if (it.type === 'letter') en.add(`${it.en}. ${it.en}.`);
    en.add(it.ex);
    zh.add(it.zh);
    en.add(G.sentence('listen', it, 0).en);
    if (it.say) en.add(G.sentence('word', it, 0).en);
    if (it.type === 'fruit') for (let n = 2; n <= 9; n++) en.add(G.sentence('count', it, n).en);
  });
  ['What is this?', 'What number is this?', 'Try again!',
    'Thank you!', 'Great job!', 'Perfect!', 'Awesome!', 'Thanks a lot!',
    'Great job! Welcome to English Town!', 'Level up! Great work!', 'Perfect! Amazing work!', 'Good job today!',
    'Hello! I want an apple, please.', 'This is the new English voice.',
    // 小鎮居民的招呼
    'Hello!', 'Nice to see you!', 'How are you?', 'Have a nice day!', 'I love fruit!', 'See you later!', 'Good morning!', 'Good evening!',
    // 多人遊戲
    'Great game!', 'Great teamwork!'
  ].forEach(t => en.add(t));
  ['歡迎來到英文小鎮！我們先玩幾題小測驗。', '歡迎來到英文小鎮！我們一起來學英文吧。', '這是新的中文語音。', '你好，歡迎來到英文小鎮！'
  ].forEach(t => zh.add(t));
  return { en: [...en], zh: [...zh] };
};
