/* 画面の点検   node tools/pages.cjs [ページ…]
   ダブルクリックで開いたとき（file://）と同じ条件で、すべてのページを開き、部品が動くか、数式の誤りがないか、
   スマートフォンからパソコンまでの幅で横にはみ出さないか、「議論」の文章がコピーできるかを調べる。 */
const fs = require('fs'), path = require('path'), { browse, sleep, root } = require('./edge.cjs');
const list = process.argv.slice(2).length ? process.argv.slice(2) : ['index.html', 'outline.html', 'glossary.html', 'physics.html', 'math.html', 'problems.html', 'solutions.html', ...['physics', 'math', 'problems', 'solutions'].flatMap((d) => fs.readdirSync(path.join(root, d)).filter((f) => f.endsWith('.html')).map((f) => `${d}/${f}`))];
let ng = 0; const say = (ok, ...a) => { if (!ok) ng++; console.log(ok ? 'OK' : 'NG', ...a); };
browse(async ({ cmd, ev, open, errors }) => {
  for (const f of list) {
    await cmd('Emulation.setDeviceMetricsOverride', { width: 1300, height: 900, deviceScaleFactor: 1, mobile: false });
    if (!await open(f)) { say(false, f, '起動が終わらない', ...errors); continue; }
    const bad = await ev(`(()=>{const raw=[];const w=document.createTreeWalker(document.body,4);while(w.nextNode())if(/\\\\[(\\[]/.test(w.currentNode.data)&&!w.currentNode.parentElement.closest('script,style,textarea,.katex'))raw.push(w.currentNode.data.trim().slice(0,40));return [...TB.texErrors,...raw,...[...document.querySelectorAll('.katex-error')].map(e=>e.textContent.slice(0,40)),...[...document.querySelectorAll('.katex-html svg')].filter(e=>e.getClientRects().length&&!e.getBoundingClientRect().width).map(e=>'矢印などが見えない式：'+e.closest('.katex').querySelector('annotation').textContent.slice(0,40))]})()`);
    const wide = [];
    for (const w of [360, 480, 768, 1024, 1300]) { await cmd('Emulation.setDeviceMetricsOverride', { width: w, height: 900, deviceScaleFactor: 1, mobile: false }); await sleep(120); const o = await ev('document.documentElement.scrollWidth-innerWidth'); if (o > 1) wide.push(`${w}pxで${o}pxはみ出し`);
      const lap = await ev(`[...document.querySelectorAll('.chain')].flatMap(c=>{const f=[...c.querySelectorAll('.l,.r,.lr')].map(e=>e.getBoundingClientRect());return [...c.querySelectorAll('.nt,.rem')].filter(n=>{const p=n.getBoundingClientRect();return p.width&&f.some(q=>q.width&&Math.min(p.right,q.right)-Math.max(p.left,q.left)>2&&Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top)>3)}).map(n=>n.textContent.slice(0,20))})`);
      if (lap.length) wide.push(`${w}pxで式と説明が重なる：${lap.slice(0, 3).join('、')}`); }
    say(!bad.length && !wide.length && !errors.length, f, ...bad, ...wide, ...errors);
    const rep = await ev(`[...document.querySelectorAll('.rep,.repb')].map(a=>decodeURIComponent(a.href)).filter(u=>!u.startsWith('https://github.com/amakemono/why-driven-physics/issues/new?')||/file:|Users/.test(u)||!u.includes('https://amakemono.github.io/why-driven-physics/${f}')).length+(document.querySelector('.repb')?0:1)`);
    if (rep) say(false, f, '「知らせる」のリンクがないか、公開ページ以外の場所が入っている');
    if (await ev('!!document.querySelector(".aiui")')) {
      await cmd('Emulation.setDeviceMetricsOverride', { width: 1300, height: 900, deviceScaleFactor: 1, mobile: false }); await cmd('Page.bringToFront');
      const n = await ev('document.querySelectorAll("[name=aiq]").length'), size = []; let same = true;
      for (let i = 0; i < n; i++) {
        await ev(`(()=>{document.querySelectorAll('[name=aiq]')[${i}].click();const m=document.querySelector('#ai-mine');m.value='点検用の説明 ${i}';m.dispatchEvent(new Event('input',{bubbles:true}))})()`);
        await ev('navigator.clipboard.writeText("")'); await ev('document.querySelector(".aiui .btn.main").click()'); await sleep(200);
        const [got, out] = await ev('(async()=>[await navigator.clipboard.readText(),document.querySelector(".aiui .out").value])()'); size.push(got.length); same &&= got.length > 500 && got.replace(/\r/g, '') === out.replace(/\r/g, '') && got.includes('点検用の説明 ' + i) && !/undefined|\[object/.test(got);
      }
      say(same, f, `議論の文章 ${n}種 コピーできた字数`, size.join(' '));
    }
  }
}).then(() => { console.log(`ページ ${list.length}　→　NG ${ng} 件`); process.exitCode = ng ? 1 : 0; }, (e) => { console.log('失敗', e.message); process.exitCode = 1; });
