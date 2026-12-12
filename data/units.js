/*
 * 英文小鎮 單字庫
 * 新增單字：在對應單元的 items 裡加一筆資料即可。
 * 新增單元：在 ET_UNITS 加一個新物件，並在 js/game.js 的 unlockedUnits() 設定解鎖條件。
 *
 * 欄位說明
 *   id      唯一代號（英文小寫、不重複）
 *   en      英文
 *   zh      中文
 *   type    letter | number | fruit（決定圖片和題目句型）
 *   level   CEFR 程度：Pre-A1、A1、A2…
 *   ex      英文例句
 *   exZh    例句中文
 *   plural  複數（水果用）
 *   article a 或 an（水果用）
 *   value   數值（數字用）
 */
window.ET_UNITS = [
  {
    id: 'alphabet',
    zh: '字母',
    en: 'Alphabet',
    icon: 'ABC',
    items: [
      ['A', 'apple', '蘋果'], ['B', 'banana', '香蕉'], ['C', 'cat', '貓'], ['D', 'dog', '狗'],
      ['E', 'egg', '蛋'], ['F', 'fish', '魚'], ['G', 'grape', '葡萄'], ['H', 'hat', '帽子'],
      ['I', 'ice cream', '冰淇淋'], ['J', 'juice', '果汁'], ['K', 'kite', '風箏'], ['L', 'lemon', '檸檬'],
      ['M', 'mango', '芒果'], ['N', 'nose', '鼻子'], ['O', 'orange', '柳橙'], ['P', 'pear', '梨子'],
      ['Q', 'queen', '女王'], ['R', 'rabbit', '兔子'], ['S', 'sun', '太陽'], ['T', 'tree', '樹'],
      ['U', 'umbrella', '雨傘'], ['V', 'van', '廂型車'], ['W', 'watermelon', '西瓜'], ['X', 'box', '盒子'],
      ['Y', 'yo-yo', '溜溜球'], ['Z', 'zoo', '動物園']
    ].map(([L, word, wordZh]) => ({
      id: 'letter-' + L.toLowerCase(),
      en: L,
      zh: '字母 ' + L,
      type: 'letter',
      level: 'Pre-A1',
      ex: L === 'X' ? 'X is in box.' : `${L} is for ${word}.`,
      exZh: L === 'X' ? 'box（盒子）裡有 X。' : `${L} 開頭的單字：${word}（${wordZh}）。`
    }))
  },
  {
    id: 'fruits',
    zh: '水果',
    en: 'Fruits',
    icon: '🍎',
    items: [
      { id: 'apple', en: 'apple', zh: '蘋果', plural: 'apples', article: 'an', ex: 'I eat an apple every day.', exZh: '我每天吃一顆蘋果。' },
      { id: 'banana', en: 'banana', zh: '香蕉', plural: 'bananas', article: 'a', ex: 'Monkeys like bananas.', exZh: '猴子喜歡香蕉。' },
      { id: 'orange', en: 'orange', zh: '柳橙', plural: 'oranges', article: 'an', ex: 'This orange is sweet.', exZh: '這顆柳橙很甜。' },
      { id: 'grape', en: 'grape', zh: '葡萄', plural: 'grapes', article: 'a', ex: 'The grapes are purple.', exZh: '這些葡萄是紫色的。' },
      { id: 'strawberry', en: 'strawberry', zh: '草莓', plural: 'strawberries', article: 'a', ex: 'I like strawberry cake.', exZh: '我喜歡草莓蛋糕。' },
      { id: 'watermelon', en: 'watermelon', zh: '西瓜', plural: 'watermelons', article: 'a', ex: 'Watermelon is great in summer.', exZh: '夏天吃西瓜最棒了。' },
      { id: 'pear', en: 'pear', zh: '梨子', plural: 'pears', article: 'a', ex: 'The pear is green.', exZh: '這顆梨子是綠色的。' },
      { id: 'peach', en: 'peach', zh: '桃子', plural: 'peaches', article: 'a', ex: 'This peach is soft.', exZh: '這顆桃子軟軟的。' },
      { id: 'lemon', en: 'lemon', zh: '檸檬', plural: 'lemons', article: 'a', ex: 'The lemon is sour.', exZh: '檸檬是酸的。' },
      { id: 'cherry', en: 'cherry', zh: '櫻桃', plural: 'cherries', article: 'a', ex: 'There is a cherry on the cake.', exZh: '蛋糕上有一顆櫻桃。' },
      { id: 'pineapple', en: 'pineapple', zh: '鳳梨', plural: 'pineapples', article: 'a', ex: 'Pineapples grow in Taiwan.', exZh: '台灣有種鳳梨。' },
      { id: 'mango', en: 'mango', zh: '芒果', plural: 'mangoes', article: 'a', ex: 'Mango ice is my favorite.', exZh: '芒果冰是我的最愛。' }
    ].map(f => Object.assign({ type: 'fruit', level: 'Pre-A1' }, f))
  },
  {
    id: 'numbers',
    zh: '數字',
    en: 'Numbers',
    icon: '123',
    items: ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
      'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty']
      .map((w, i) => {
        const n = i + 1;
        const zhNums = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十'];
        return {
          id: 'num-' + n,
          en: w,
          zh: zhNums[i],
          type: 'number',
          value: n,
          level: n <= 10 ? 'Pre-A1' : 'A1',
          ex: n === 1 ? 'I have one nose.' : `I see ${w} birds.`,
          exZh: n === 1 ? '我有一個鼻子。' : `我看到${zhNums[i]}隻鳥。`
        };
      })
  }
];

/* 之後會開放的單元（目前只顯示在地圖上） */
window.ET_FUTURE_UNITS = [
  { id: 'colors', zh: '顏色', en: 'Colors', icon: '🎨' },
  { id: 'animals', zh: '動物', en: 'Animals', icon: '🐾' },
  { id: 'family', zh: '家庭', en: 'Family', icon: '👪' },
  { id: 'school', zh: '學校', en: 'School', icon: '🏫' },
  { id: 'clothes', zh: '衣服', en: 'Clothes', icon: '👕' },
  { id: 'weather', zh: '天氣', en: 'Weather', icon: '☀️' }
];
