// 產生頭像素材的程式：npm install @dicebear/core@9 @dicebear/collection@9 之後執行 node tools/make-avatars.cjs
// 執行後會輸出 final.json 和預覽頁 final.html，再挑選喜歡的編號寫進 data/avatars.js
const { createAvatar } = require('@dicebear/core');
const c = require('@dicebear/collection');
const fs = require('fs');
const seeds = Array.from({ length: 48 }, (_, i) => 'et' + i);
const opts = {
  lorelei: { skinColor: ['f2d3b1', 'ecad80', 'd08b5b', 'b16a3a', 'ffdbb4'], hairColor: ['2c1b18', '4a312c', '724133', 'a55728', 'b58143', '1f1f1f'],
    mouth: ['happy01', 'happy02', 'happy03', 'happy05', 'happy06', 'happy08', 'happy10', 'happy12', 'happy14'],
    backgroundColor: ['b6e3f4', 'c0aede', 'd1d4f9', 'ffd5dc', 'ffdfbf'], beardProbability: 0, frecklesProbability: 15, glassesProbability: 15, earringsProbability: 20 },
  notionists: { backgroundColor: ['e8eef0', 'f1ebe3', 'e3efe6', 'efe6ee', 'e9e7f5'], gestureProbability: 0, bodyIconProbability: 0 }
};
const out = {};
for (const st of Object.keys(opts)) out[st] = seeds.map(s => createAvatar(c[st], { seed: s, radius: 50, randomizeIds: true, ...opts[st] }).toString());
fs.writeFileSync('final.json', JSON.stringify(out));
let html = '<html><head><style>.c{position:relative;width:96px;height:96px}.c svg{width:100%;height:100%;display:block}</style></head><body style="margin:0;background:#eee;font:13px sans-serif">';
for (const st of Object.keys(opts)) html += `<div style="display:grid;grid-template-columns:repeat(12,96px);gap:4px;padding:6px">` + out[st].map((s, i) => `<div class="c">${s}<b style="position:absolute;left:2px;top:0;background:#fff">${i}</b></div>`).join('') + '</div>';
fs.writeFileSync('final.html', html + '</body></html>');
