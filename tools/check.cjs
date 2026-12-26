/* 文章とデータの点検（ブラウザ不要）   node tools/check.cjs
   リンク、章・カード・用語・式の参照切れ、数式の書き誤り、標準のTeXへの変換、章に必要な部品がそろっているかを調べる。
   章を足しても書きかえなくてよい（ページと問題は自動で見つける）。NG が1件でもあれば終了コード1。 */
const fs = require('fs'), path = require('path');
process.chdir(path.join(__dirname, '..'));
const read = (f) => fs.readFileSync(f, 'utf8'), ls = (d, x) => (fs.existsSync(d) ? fs.readdirSync(d).filter((f) => f.endsWith(x)).map((f) => `${d}/${f}`) : []);
let ng = 0, warn = 0, tex = 0;
const err = (...a) => { ng++; console.log('NG  ', ...a); }, note = (...a) => { warn++; console.log('注意', ...a); };

/* 教科書の部品を読みこむ */
const mod = require(path.resolve('assets/vendor/katex/katex.min.js')), katex = mod.renderToString ? mod : globalThis.katex;
globalThis.window = globalThis; globalThis.document = {};
const TB = globalThis.TB = { $() {}, $$() { return []; }, el() {}, cards: {}, terms: {}, sets: {}, parts: [] };
const run = (f) => (0, eval)(read(f));
['data/catalog.js', 'data/math-cards.js', 'data/terms.js', 'data/prompts.js', ...ls('data/problems', '.js')].forEach(run);
TB.macros = (0, eval)('({' + read('assets/js/tb.js').match(/const macros = \{([\s\S]*?)\n  \};/)[1] + '})'); run('assets/js/ai.js');

const ch = new Map(TB.parts.flatMap((p) => p.ch.map((c) => [c.id, { ...c, p, no: p.ch.filter((d) => !d.ex === !c.ex).indexOf(c) + 1, file: `${p.vol}/${c.id}.html` }])));
const pages = ['index.html', 'outline.html', 'glossary.html', 'physics.html', 'math.html', 'problems.html', 'solutions.html', ...['physics', 'math', 'problems', 'solutions'].flatMap((d) => ls(d, '.html'))];

/* ページの中の位置（id）。JavaScript が作るものも足す */
const ids = Object.fromEntries(pages.map((p) => [p, new Set([...read(p).matchAll(/\bid="([^"$]+)"/g)].map((m) => m[1]))]));
for (const p of TB.parts) { ids['outline.html'].add(p.id); p.ch.forEach((c) => ids['outline.html'].add(c.id)); }
for (const k in TB.terms) ids['glossary.html'].add('t-' + k);
for (const [id, s] of Object.entries(TB.sets)) for (const d of ['problems', 'solutions']) s.list.forEach((p) => ids[`${d}/${id}.html`]?.add('q' + p.id));

/* 数式：書き誤りと、標準のTeXに直しても表示が変わらないこと */
const dec = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const seen = (h) => h.replace(/<span class="katex-mathml">[\s\S]*?<\/math><\/span>/, '').replace(/<[^>]+>/g, '').replace(/\s+/g, '');
/* 分母が積なのに、かっこがない割り算（1/2m は、1/(2m) とも m/2 とも読める） */
const ATOM = String.raw`(?:\\[XVA]\{(?:[^{}]|\{[^{}]*\})*\}|\\(?:alpha|beta|gamma|delta|epsilon|varepsilon|eta|theta|kappa|lambda|mu|nu|rho|sigma|tau|phi|varphi|omega|Omega|pi|ell|hbar|Theta|varTheta)(?![a-zA-Z])|[A-Za-z])(?:[_^](?:\{(?:[^{}]|\{[^{}]*\})*\}|\\[a-zA-Z]+(?![a-zA-Z])|\w))*`;
const SLASH = new RegExp(String.raw`/(?:\d+(?:\.\d+)?\s*${ATOM}|${ATOM}\s*${ATOM})`);
function math(name, src, big) {
  const t = dec(src.trim()), k0 = t.indexOf('&'), rows = k0 < 0 || /\\begin/.test(t.slice(0, k0)) ? [t] : [t.slice(0, t.indexOf('&')), '{}' + t.slice(t.indexOf('&') + 1)];
  const sl = t.replace(/\\(?:mathrm|mathsf|text)\s*\{[^{}]*\}/g, '').match(SLASH); if (sl) err(name, '割り算の分母にかっこがない（1/2m ではなく 1/(2m)）', sl[0], '：', t.slice(0, 60));
  for (const r of rows) {
    tex++;
    try {
      const o = { displayMode: big, throwOnError: true, strict: false }, a = katex.renderToString(r, { ...o, trust: true, macros: { ...TB.macros } }), p = TB.plainTex(r), b = katex.renderToString(p, o);
      if (seen(a) !== seen(b) || /\\(X|V|A|T|ii|ee|dd|dv|avg|htmlClass)(?![a-zA-Z])/.test(p)) err(name, '標準のTeXに直すと変わる', r, '→', p);
    } catch (e) { err(name, '数式', r.slice(0, 80), e.message); }
  }
}

const oldNames = ['hooke', 'linearity'];   // 「もの-何」の決まりより前につけた名前。名前は変えないので、そのまま使う
const usedTerms = new Set();
function scan(name, s, dir) {
  if (/\[object |="(undefined|NaN)|[" ,L]NaN/.test(s)) err(name, '図の部品に、文字にならない値が入っている');
  for (const m of s.matchAll(/\\\[\s*\[\].{0,30}/g)) err(name, '式の頭に、空のかっこ [] が見えている', m[0]);
  for (const t of s.matchAll(/<table[\s\S]*?<\/table>/g)) { if (/colspan|rowspan/.test(t[0])) continue; const n = [...t[0].matchAll(/<tr[\s\S]*?<\/tr>/g)].map((r) => (r[0].match(/<t[dh][\s>]/g) || []).length); if (new Set(n).size > 1) err(name, '表の列の数が、行によって違う', n.join(',')); }
  for (const m of s.replace(/\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]/g, '').matchAll(/\[[wm]:\w+|\{\{[\w-]+|\[\[|\*\*|\$/g)) err(name, '下書きの略記が残っている', m[0]);   // 章を組み立てる途中の印
  for (const m of s.matchAll(/data-m="([^"]+)"/g)) if (!TB.cards[m[1]]) err(name, '数学カードがない', m[1]);
  for (const m of s.matchAll(/data-w="([^"]+)"/g)) { usedTerms.add(m[1]); if (!TB.terms[m[1]]) err(name, '用語がない', m[1]); }
  const def = [...s.matchAll(/<(?!a\b)\w+[^>]*data-eq="([^"]+)"/g)].map((m) => m[1]), ref = new Set([...s.matchAll(/<a[^>]*data-eq="([^"]+)"/g)].map((m) => m[1]));
  for (const r of ref) if (!def.includes(r)) err(name, '引用した式がない', r);
  def.forEach((d, i) => { if (def.indexOf(d) !== i) err(name, '式の名前が重なっている', d); if (!ref.has(d)) note(name, '名前をつけたのに引用していない式', d); if (!/^[a-z0-9]+(-[a-z0-9]+)+$/.test(d) && !oldNames.includes(d)) note(name, '式の名前は「もの-何」の形に', d); });
  for (const m of s.matchAll(/data-ch="([a-z]{2}-(?:\d\d|ex\d+))(?:#(\w+))?"/g)) { const c = ch.get(m[1]); if (!c) err(name, '章がない', m[1]); else if (m[2] && c.ready && !ids[c.file].has(m[2])) err(name, '章の中の位置がない', m[0]); }
  for (const m of s.matchAll(/data-ch="([a-z]{2}-(?:\d\d|ex\d+))[^"]*">([^<]+?) (第|補章)(\d+)章?</g)) { const c = ch.get(m[1]); if (c && (c.p.t !== m[2] || c.no !== +m[4] || !!c.ex !== (m[3] !== '第'))) err(name, '章のリンクの文字と台帳が違う', m[0]); }
  for (const m of s.matchAll(/href="(?:\.\.\/physics\/|\.\.\/math\/)?([a-z]{2}-(?:\d\d|ex\d+))\.html"><b>(?:次の章|補章\d+)<\/b>([^<]+)</g)) { const c = ch.get(m[1]); if (!c || !m[2].includes(c.t)) err(name, '「次の章」の題と、開くページが違う', `${m[1]} ${m[2]}`); }
  for (const m of s.matchAll(/href="([^"$]+)"/g)) {
    if (/^https?:/.test(m[1])) { err(name, '外部へのリンク', m[1]); continue; }
    const [f, h] = m[1].split('#'), t = f ? path.posix.normalize(dir + '/' + f) : name;
    if (!fs.existsSync(t)) err(name, 'リンク先がない', m[1]); else if (h && !ids[t]?.has(h)) err(name, 'リンク先の位置がない', m[1]);
  }
  for (const m of s.matchAll(/\\\(([\s\S]+?)\\\)|\\\[([\s\S]+?)\\\]/g)) { if (/<[A-Za-z/!?]/.test(m[0])) err(name, '式の中の「<」の直後に文字がある（\\lt を使う）', m[0]); math(name, m[1] || m[2], !!m[2]); }
}

/* 台帳 */
for (const [id, c] of ch) for (const d of ['problems', 'solutions']) if (!!c.set !== fs.existsSync(`${d}/${id}.html`)) err('data/catalog.js', id, c.set ? 'set があるのにページがない' : 'ページがあるのに set がない（一覧に出ない）', `${d}/${id}.html`);
const used = new Set([...ch.values()].flatMap((c) => c.m || []));
for (const p of TB.parts) for (const q of p.pre || []) if (!TB.parts.some((x) => x.id === q)) err('台帳', p.id, '先に読む部がない', q);
for (const [id, c] of ch) {
  if (id !== `${c.p.id}-${c.ex ? 'ex' + c.no : String(c.no).padStart(2, '0')}`) err('台帳', id, `id の番号が、部の中の順番（${c.ex ? '補章' : ''}${c.no}）と違う`);
  if (!c.ex && c.p.ch.findIndex((d) => d.ex) >= 0 && c.p.ch.findIndex((d) => d.ex) < c.p.ch.findIndex((d) => d.id === id)) err('台帳', id, '補章は、部のふつうの章の後に置く');
  for (const m of c.m || []) if (ch.get(m)?.p.vol !== 'math') err('台帳', id, '数学の章がない', m);
  if (!!c.ready !== fs.existsSync(c.file)) err('台帳', id, c.ready ? 'ready なのにファイルがない' : 'ファイルがあるのに ready がない');
  if (c.p.vol === 'math' && !used.has(id)) note('台帳', id, '物理のどの章からも使われていない');
  if (c.ready && c.p.vol === 'physics' && !TB.sets[id]) note('台帳', id, '問題がまだない');
}
/* ページ */
for (const p of pages) scan(p, read(p).replace(/<script>[\s\S]*?<\/script>/g, ''), path.posix.dirname(p));
/* 止まった図：tools/figs.cjs の描き方と、ページの中の SVG がそろっているか */
for (const b of require('./figs.cjs').sync(false)) err('図', b);
/* 章に必要な部品 */
for (const c of [...ch.values()].filter((x) => x.ready && fs.existsSync(x.file))) {
  const s = read(c.file), need = (ok, what, f = err) => { if (!ok) f(c.file, what); };
  need(s.includes(`・ ${c.ex ? '補章' + c.no : `第${c.no}章`}</p>`), '扉に書いた章の番号が、台帳と違う'); if (c.ex) need(/<p class="skip"><strong>この章は補章である/.test(s), '補章の初めに、飛ばせることを書いていない');
  need(s.includes(`data-ch="${c.id}"`), 'body の data-ch が章の番号と違う'); need(/<section class="goals">/.test(s), '到達目標（.goals）がない'); need(/<nav class="next"/.test(s), '章の終わりの行き先（.next）がない');
  need(/<h3 id="conv">/.test(s), '「記号の約束」（id="conv"）がまだない', c.p.vol === 'physics' ? err : note);
  need(/data-ai="discuss"/.test(s), '「議論」の問い（data-ai="discuss"）がまだない', c.p.vol === 'physics' ? err : note);
  for (const m of s.matchAll(/data-sec="(\w+)"/g)) need(ids[c.file].has(m[1]), `議論の問いの節がない ${m[1]}`);
  const js = [...s.matchAll(/<script src="\.\.\/([^"]+)"/g)].map((m) => m[1]), order = ['katex.min.js', 'tb.js', 'catalog.js', 'math-cards.js', 'terms.js', 'prompts.js', 'ai.js', 'sims.js'], at = js.map((f) => order.indexOf(path.posix.basename(f)));
  need(at.every((v, i) => !i || v > at[i - 1]), 'script の順番が違う');
  if (c.p.vol === 'physics') need(/<h2[^>]*>.*まとめ[\s\S]*?<th>何を表すか<\/th><th>式<\/th><th>本文<\/th><th>覚え方<\/th>/.test(s), 'まとめの表（何を表すか／式／本文／覚え方）がない');
  const goal = (s.match(/<section class="goals">[\s\S]*?<\/ul>/) || [''])[0].match(/<li>[\s\S]*?<\/li>/g) || []; need(goal.length >= 3 && goal.length <= 6, `到達目標が ${goal.length} 個（四つから六つが目安）`, note);
  for (const k of new Set([...s.matchAll(/data-w="([^"]+)"/g)].map((m) => m[1]))) {   // 図の中で、用語が説明より先に出ていないか
    const at = s.indexOf(`data-w="${k}"`), f = [...s.slice(0, at).matchAll(/<figure[\s\S]*?<\/figure>/g)].find((m) => m[0].includes(TB.terms[k]?.t)); if (f) note(c.file, `図の中で「${TB.terms[k].t}」が、説明より先に出ている`);
  }
  for (const x of s.split('<h2 id="').slice(1)) {   // 一つの節が、章のように長くなっていないか
    const n = x.slice(x.indexOf('>') + 1).replace(/\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|<[^>]+>|\s+/g, '').length; if (n > 3000) note(c.file, `節 ${x.slice(0, x.indexOf('"'))} が ${n} 字ある（3,000字を超えたら、分けるか、削るか、章にする）`);
  }
  need(!/class="kind">名前の意味/.test(s), '「名前の意味」の囲みがある（名前の由来と理由は、用語集の why に書く）', note);
  for (const g of goal) need(!/理解する|理解できる/.test(g), `到達目標は、できたか判定できる言い方に：${g.slice(4, 40)}`, note);
}
/* 同じ名前を二度使うと、前のものが黙って上書きされ、別の章の図や用語が入れかわる */
for (const [f, re] of [['tools/figs.cjs', /^F\.(\w+) = /gm], ['assets/js/sims.js', /^ {2}S\.(\w+) = /gm], ['data/terms.js', /^(\w+): \{ t:/gm], ['data/math-cards.js', /^ {2}(\w+): \{ t:/gm]]) {
  const seen = new Set(); for (const [, k] of read(f).matchAll(re)) { if (seen.has(k)) err(f, '同じ名前が二度使われている', k); seen.add(k); }
}
/* カード・用語・問題 */
for (const [k, c] of Object.entries(TB.cards)) { const h = ch.get(c.ch); if (!h) err('カード', k, '章がない', c.ch); else if (c.at && h.ready && !ids[h.file].has(c.at.slice(1))) err('カード', k, '位置がない', c.at); scan('カード:' + k, c.g, 'physics'); }
for (const [k, w] of Object.entries(TB.terms)) {
  for (const f of ['t', 'r', 'en', 'd', 'why', 'at']) if (!w[f]) err('用語', k, `${f} がない`); if (!/^[ぁ-んー]+$/.test(w.r)) err('用語', k, 'よみは、ひらがなで', w.r);
  scan('用語:' + k, [w.d, w.why, w.f ? `\\[${w.f}\\]` : '', ...w.at.map(([i, t]) => t + `<a data-ch="${i}">`)].join('\n'), '.');
}
for (const [id, set] of Object.entries(TB.sets)) for (const p of set.list) {
  const s = p.sol, n = `問題 ${id} 問${p.id}`, c = ch.get(p.at[0]);
  scan(n, [p.q, ...p.hints, s.idea, s.final, s.check, s.mean, s.more || '', ...s.steps.flatMap((x) => (typeof x === 'string' ? [x] : [`\\[${x[0]}\\]`, x[1] || ''])), ...(p.ans.opts || []).flatMap((o) => [o[0], o[2]])].join('\n'), 'solutions');
  if (p.ans.val !== undefined && Math.abs(+p.ans.val.toPrecision(2) - p.ans.val) > p.ans.tol * Math.abs(p.ans.val)) err(n, '2桁に丸めて答えると、許容差に入らない', p.ans.val, p.ans.tol);
  if (!ids[c.file]?.has(p.at[1])) err(n, '対応する節がない'); if (p.ans.opts && p.ans.opts.filter((o) => o[1]).length !== 1) err(n, '正解が一つではない');
}
for (const k in TB.terms) if (!usedTerms.has(k)) note('用語', k, '本文から一度も使われていない');
console.log(`ページ ${pages.length}、章 ${[...ch.values()].filter((c) => c.ready).length}/${ch.size}、用語 ${Object.keys(TB.terms).length}、数式 ${tex}　→　NG ${ng} 件、注意 ${warn} 件`);
process.exitCode = ng ? 1 : 0;
