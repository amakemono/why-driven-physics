/* 模擬の議論に使う「最初のメッセージ」を、画面でコピーされるとおりに取り出す
   node tools/discuss/extract.cjs physics/cm-06.html tools/discuss/cm-06.json 出力先のフォルダ */
const fs = require('fs'), path = require('path'), { browse } = require('../edge.cjs'), [, , page, types, out] = process.argv;
browse(async ({ ev, open }) => {
  if (!await open(page)) throw new Error('ページが開かない'); fs.mkdirSync(out, { recursive: true });
  for (const [k, t] of Object.entries(JSON.parse(fs.readFileSync(types, 'utf8')))) {
    let x = await ev(`(()=>{document.querySelector('[name=aiq][value="${t.sec}"]').click();const m=document.querySelector('#ai-mine');m.value=${JSON.stringify(t.mine)};m.dispatchEvent(new Event('input',{bubbles:true}));return document.querySelector('.aiui .out').value})()`);
    if (t.plant) { if (x.split(t.plant[0]).length !== 2) throw new Error(`${k}：誤りを入れる目印が一つに決まらない`); x = x.replace(t.plant[0], () => t.plant[0] + t.plant[1]); }
    fs.mkdirSync(path.join(out, k), { recursive: true }); fs.writeFileSync(path.join(out, k, 'prompt.md'), x); console.log(k, t.type, t.sec, x.length + '字');
  }
}).catch((e) => { console.log('失敗', e.message); process.exitCode = 1; });
