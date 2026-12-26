/* ============================================================
   教科書の共通部品
   ・サーバー不要（index.html をダブルクリックで開ける）にするため、
     fetch や ES モジュールは使わず、普通の <script> だけで組む。
   ============================================================ */
(function () {
  const D = document, W = window;
  const TB = W.TB = W.TB || {};
  TB.base = D.currentScript.src.replace(/assets\/js\/tb\.js.*$/, '');
  TB.cards = {}; TB.terms = {}; TB.sets = {}; TB.parts = []; TB.eqs = {};

  /* ---------- 小道具 ---------- */
  const $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)];
  const el = TB.el = (html) => { const t = D.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  TB.$ = $; TB.$$ = $$;
  TB.store = {
    get(k, d = null) { try { const v = localStorage.getItem('tb:' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem('tb:' + k, JSON.stringify(v)); } catch { /* 保存できない環境でも読むことはできる */ } }
  };

  /* ---------- テーマ（読み込み直後に反映） ---------- */
  const themes = ['auto', 'light', 'dark'], themeName = { auto: '自動', light: '明るい', dark: '暗い' };
  let theme = TB.store.get('theme', 'auto');
  function applyTheme() {
    if (theme === 'auto') delete D.documentElement.dataset.theme; else D.documentElement.dataset.theme = theme;
    D.dispatchEvent(new Event('tb-theme'));
  }
  applyTheme();
  W.matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => D.dispatchEvent(new Event('tb-theme')));

  /* ---------- 数式 ----------
     \X{} 位置  \V{} 速度  \A{} 加速度・力 … 量の色
     \T{名前}{式}                       … 「数式の解剖」で光らせる部分 */
  const macros = {
    '\\X': '\\htmlClass{q-x}{#1}', '\\V': '\\htmlClass{q-v}{#1}', '\\A': '\\htmlClass{q-a}{#1}',
    '\\T': '\\htmlClass{t t-#1}{#2}',
    '\\dd': '\\mathrm{d}', '\\ii': '\\mathrm{i}', '\\ee': '\\mathrm{e}',
    '\\dv': '\\frac{\\mathrm{d}#1}{\\mathrm{d}#2}', '\\avg': '\\langle #1\\rangle',
    '\\Re': '\\operatorname{Re}', '\\Im': '\\operatorname{Im}'
  };
  TB.macros = macros; TB.texErrors = [];
  TB.tex = (src, display = false) => {
    try {
      return katex.renderToString(src, { displayMode: display, throwOnError: true, strict: false, trust: (c) => c.command === '\\htmlClass', macros: { ...macros } });
    } catch (e) {
      TB.texErrors.push(src + ' → ' + e.message); console.error('TeX:', src, e.message);
      return katex.renderToString(src, { displayMode: display, throwOnError: false });
    }
  };
  TB.render = (root) => {
    const w = D.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => n.data.includes('\\(') || n.data.includes('\\[')
        ? (n.parentElement.closest('script,style,.katex,textarea') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) : NodeFilter.FILTER_SKIP
    });
    const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
    for (const n of nodes) {
      const f = D.createDocumentFragment(); let last = 0;
      for (const m of n.data.matchAll(/\\\(([\s\S]+?)\\\)|\\\[([\s\S]+?)\\\]/g)) {
        f.append(n.data.slice(last, m.index));
        const s = D.createElement('span'); s.className = m[2] ? 'dm' : m[1].length < 40 ? 'im nb' : 'im';   // 短い式は途中で改行しない
        s.innerHTML = TB.tex((m[1] || m[2]).trim(), !!m[2]); f.append(s); last = m.index + m[0].length;
      }
      f.append(n.data.slice(last)); n.replaceWith(f);
    }
    links(root);
    return root;
  };

  /* ---------- 章の台帳 ---------- */
  TB.ch = (id) => { for (const p of TB.parts) { const c = p.ch.find((c) => c.id === id); if (c) return { ...c, part: p }; } return null; };
  /* 章の番号。補章（台帳の ex）は、ふつうの章とは別に数える。n は番号だけ（式の番号の頭にもなる）、t は読む形 */
  TB.no = (p, id) => { const c = p.ch.find((d) => d.id === id), n = p.ch.filter((d) => !d.ex === !c.ex).indexOf(c) + 1; return c.ex ? { n: `EX${n}`, t: `補章${n}` } : { n: `${n}`, t: `第${n}章` }; };
  TB.count = (ps) => ps.reduce((s, p) => s + p.ch.filter((c) => !c.ex).length, 0);   // 補章を除いた章の数
  TB.chNo = (c) => TB.no(c.part, c.id).t;
  TB.chUrl = (id) => { const c = TB.ch(id); return TB.base + (c && c.ready ? `${c.part.vol}/${id}.html` : `outline.html#${id}`); };

  function links(root) {
    // 数学カードへの参照  <a data-m="euler">
    for (const a of $$('a[data-m]:not(.mref)', root)) {
      const c = TB.cards[a.dataset.m];
      if (!c) { console.error('数学カードがありません:', a.dataset.m); continue; }
      a.classList.add('mref'); a.href = TB.chUrl(c.ch) + (TB.ch(c.ch).ready && c.at ? c.at : '');
      a.title = '数学の解説を開く'; a.setAttribute('aria-haspopup', 'dialog');
    }
    // 用語集への参照  <a data-w="harmonic">調和振動子</a>
    for (const a of $$('a[data-w]:not(.wref)', root)) {
      const w = TB.terms[a.dataset.w];
      if (!w) { console.error('用語がありません:', a.dataset.w); continue; }
      a.classList.add('wref'); a.href = TB.base + 'glossary.html#t-' + a.dataset.w; a.title = '用語の意味と、つながる分野を開く';
      if (!a.textContent.trim()) a.textContent = w.t;
      if (D.body.dataset.vol !== 'glossary') a.setAttribute('aria-haspopup', 'dialog');
    }
    // 章への参照  <a data-ch="qm-06">
    for (const a of $$('a[data-ch]:not([href])', root)) {
      const [id, at] = a.dataset.ch.split('#'), c = TB.ch(id);
      if (!c) { console.error('章がありません:', id); continue; }
      a.href = TB.chUrl(id) + (c.ready && at ? '#' + at : '');
      if (!c.ready) a.title = '準備中の章（全体構成で内容を見る）';
      if (!a.textContent.trim()) a.textContent = `${c.part.t} ${TB.chNo(c)}「${c.t}」`;
    }
  }

  /* ---------- カード（数学の解説・用語・式） ---------- */
  TB.chShort = (id) => { const c = TB.ch(id.split('#')[0]); return `<b>${c.part.t}</b> <span>${TB.chNo(c)}</span>`; };
  TB.termBody = (w) => `<p>${w.d}</p>${w.f ? `\\[${w.f}\\]` : ''}<h5>なぜ名前がついているのか</h5><p>${w.why}</p>
    ${w.at ? `<h5>どこで出会うか</h5><ul class="at">${w.at.map(([id, s]) => `<li><a data-ch="${id}">${TB.chShort(id)}</a><span>${s}</span></li>`).join('')}</ul>` : ''}`;
  const cardOf = {
    mref(a) {
      const c = TB.cards[a.dataset.m], ch = TB.ch(c.ch), where = `${ch.part.t} ${TB.chNo(ch)}「${ch.t}」`;
      return ['数学の解説', `<h4>${c.t}</h4><div class="g">${c.g}</div>` + (ch.ready ? `<p class="to"><a class="go" href="${a.href}">数学編でくわしく読む</a><br><span class="soon">${where}</span></p>`
        : `<p class="to soon">くわしくは数学編 ${where}（準備中）</p>`)];
    },
    wref(a) { const w = TB.terms[a.dataset.w]; return ['用語の説明', `<h4>${w.t}<small>${w.r}　<i lang="en">${w.en}</i></small></h4>${TB.termBody(w)}<p class="to"><a class="go" href="${a.href}">用語集で見る</a></p>`]; },
    eref(a) { const q = TB.eqs[a.dataset.eq]; return ['式の内容', `<h4>式${q.no}<small>${q.name}</small></h4><div class="dm">${q.html}</div><p class="to"><a class="go" href="#eq-${a.dataset.eq}">この式の場所へ移動</a></p>`]; }
  };
  let card, cardFrom;
  function closeCard(back) {
    if (!card) return; card.remove(); card = null; cardFrom.classList.remove('open'); if (back) cardFrom.focus();
  }
  function openCard(a) {
    const inside = card && card.contains(a), top = card && card.style.top;      // カードの中の用語は、同じ場所で開きかえる
    if (!inside) { const same = cardFrom === a && card; closeCard(); if (same) return; cardFrom = a; a.classList.add('open'); } else card.remove();
    const kind = ['mref', 'wref', 'eref'].find((k) => a.classList.contains(k)), [name, html] = cardOf[kind](a), host = cardFrom.closest('main') || D.body;
    card = el(`<aside class="mcard ${kind}" role="dialog" aria-label="${name}" tabindex="-1">${html}<button aria-label="閉じる">×</button></aside>`);
    host.append(card); TB.render(card);
    const y = cardFrom.getBoundingClientRect().top - host.getBoundingClientRect().top - 12;
    card.style.top = inside ? top : Math.max(0, Math.min(y, host.scrollHeight - card.offsetHeight - 10)) + 'px';
    $('button', card).onclick = () => closeCard(true);
    card.focus({ preventScroll: true });
  }
  D.addEventListener('click', (e) => {
    const a = e.target.closest('a.mref,a.wref,a.eref'), plain = !e.ctrlKey && !e.metaKey && !e.shiftKey;
    if (a && plain && !(a.closest('.mcard') && !a.matches('.wref')) && !(a.matches('.wref') && D.body.dataset.vol === 'glossary')) { e.preventDefault(); openCard(a); }
    else if (card && (!e.target.closest('.mcard') || e.target.closest('.eref .go'))) closeCard();
  });
  D.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeCard(true); });

  /* ---------- 式の番号 ----------
     本文の式に、出てくる順で（章.番号）をふる。問題集と解説集では、問題ごとに (1) から始める。
     左辺のある行を一つの式と数え、「= …」と続く間は、その最後の行に番号がつく。
     ・名前をつける   data-eq="resonance-amp"（式を囲む要素、または式変形の <li> に）
       名前は英語の「もの-何」。番号は章を直すとずれるが、名前は一度つけたら変えない。
       引用する式にだけつけ、章の中で重ならないようにする（章の外から指すときは cm-06:resonance-amp）
     ・引用する       <a data-eq="resonance-amp"></a> → 「式(6.34)」。押すと、その場で式が開く
     ・番号をふらない data-nonum（すぐ下の枠に同じ式があるときなど） */
  function numbers() {
    if (D.body.dataset.vol === 'glossary') return;
    const c = TB.ch(D.body.dataset.ch), pre = c ? TB.no(c.part, c.id).n + '.' : '', count = new Map();
    for (const e of $$('main .dm, main .anat .big, main .chain>li')) {
      const row = e.matches('li'), nx = row && e.nextElementSibling;
      if (e.closest('.final,.mcard,[data-nonum]') || row && !e.dataset.eq && nx && nx.classList.contains('cont')) continue;
      const scope = e.closest('.prob') || D.body, n = (count.get(scope) || 0) + 1; count.set(scope, n);
      const no = `(${pre}${n})`, tag = el(`<span class="no">${no}</span>`), lab = e.closest('[data-eq]'), key = lab && !TB.eqs[lab.dataset.eq] && lab.dataset.eq; let html;
      if (row) { let q = e; while (q.classList.contains('cont') && q.previousElementSibling) q = q.previousElementSibling;   // 「＝」で始まる行は、前の行の左辺を補って見せる
        html = (q === e ? '' : $('.l', q)?.innerHTML || '') + $$('.l,.r,.lr', e).map((x) => x.innerHTML).join(''); tag.style.gridRow = $('.l,.lr', e).style.gridRow; e.append(tag); }
      else { const f = el('<span class="f"></span>'); f.append(...e.childNodes); html = f.innerHTML; e.append(f, tag); e.classList.add('num'); }
      if (key) { tag.id = 'eq-' + key; const box = e.closest('.key,.anat,.thm'), d = e.closest('.deriv'); TB.eqs[key] = { no, html, el: e, name: (box ? $('b', box) : d && $('.ctl b', d))?.innerHTML || '' }; }
    }
    for (const a of $$('a[data-eq]')) {
      const q = TB.eqs[a.dataset.eq]; if (!q) { console.error('式がありません:', a.dataset.eq); continue; }
      a.classList.add('eref'); a.href = '#eq-' + a.dataset.eq; a.title = '式をその場で見る'; a.setAttribute('aria-haspopup', 'dialog'); if (!a.textContent.trim()) a.textContent = '式' + q.no;
    }
  }

  /* ---------- 上部バーと検索 ---------- */
  const vols = { physics: '物理編', math: '数学編', problems: '問題集', solutions: '解説集' };
  function bar() {
    const cur = D.body.dataset.vol, on = (v) => cur === v ? ' aria-current="page"' : '';
    const b = el(`<header class="bar"><a class="home" href="${TB.base}index.html">なぜ？が進める物理学</a><nav aria-label="巻">
      <a href="${TB.base}outline.html"${on('outline')}>全体構成</a>
      ${Object.entries(vols).map(([v, n]) => `<a href="${TB.base}${v}.html"${on(v)}>${n}</a>`).join('')}
      <a href="${TB.base}glossary.html"${on('glossary')}>用語集</a></nav>
      <button class="s">探す<kbd>/</kbd></button><button class="th"></button></header>`);
    const th = $('.th', b), lab = () => { th.textContent = '配色 ' + themeName[theme]; }; lab();
    th.onclick = () => { theme = themes[(themes.indexOf(theme) + 1) % 3]; TB.store.set('theme', theme); applyTheme(); lab(); };
    $('.s', b).onclick = find; D.body.prepend(b);
    D.addEventListener('keydown', (e) => { if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(D.activeElement.tagName)) { e.preventDefault(); find(); } });
  }
  let dlg;
  function find() {
    if (!dlg) {
      const items = [];
      for (const h of $$('main h2[id]')) items.push({ t: h.textContent, s: 'このページ', u: '#' + h.id, k: '' });
      for (const [id, w] of Object.entries(TB.terms)) items.push({ t: w.t, s: '用語集 ・ ' + w.en, u: TB.base + 'glossary.html#t-' + id, k: w.r });
      for (const c of Object.values(TB.cards)) items.push({ t: c.t, s: '数学カード ・ ' + TB.ch(c.ch).part.t, u: TB.chUrl(c.ch) + (TB.ch(c.ch).ready && c.at || ''), k: c.k || '' });
      for (const p of TB.parts) for (const c of p.ch) items.push({ t: c.t, s: `${vols[p.vol]} ・ ${p.t}${c.ready ? '' : ' ・ 準備中'}`, u: TB.chUrl(c.id), k: c.k + (c.q || '') });
      dlg = el(`<dialog class="find" aria-label="教科書内を探す"><input id="find-q" type="search" placeholder="章・用語を入力（例：共振、固有値、くりこみ）" autocomplete="off"><ul></ul><p class="none" hidden>見つかりませんでした。別の言葉で試してください。</p></dialog>`);
      const inp = $('input', dlg), ul = $('ul', dlg);
      const show = () => {
        const q = inp.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
        const hit = items.filter((i) => q.every((w) => (i.t + i.s + i.k).toLowerCase().includes(w)))
          .sort((a, b) => q.length ? (b.t.toLowerCase().includes(q[0]) - a.t.toLowerCase().includes(q[0])) : 0).slice(0, 30);
        ul.replaceChildren(...hit.map((i) => { const li = el('<li><a><span></span><small></small></a></li>'); $('a', li).href = i.u; $('span', li).textContent = i.t; $('small', li).textContent = i.s; return li; }));
        $('.none', dlg).hidden = hit.length > 0;
      };
      inp.oninput = show;
      inp.onkeydown = (e) => { if (e.key === 'Enter') { const a = $('a', ul); if (a) { e.preventDefault(); a.click(); } } };
      dlg.onclick = (e) => { if (e.target === dlg || e.target.closest('a')) dlg.close(); };
      D.body.append(dlg); show();
    }
    dlg.showModal(); $('input', dlg).select();
  }

  /* ---------- 目次 ---------- */
  TB.toc = () => {
    const nav = $('.toc'); if (!nav) return;
    const hs = $$('main h2[id]'); nav.setAttribute('aria-label', 'この章の目次');
    nav.replaceChildren(el('<ol></ol>'));
    const as = hs.map((h) => { const li = el('<li><a></a></li>'), a = $('a', li); a.href = '#' + h.id; a.textContent = h.dataset.s || h.textContent; nav.firstChild.append(li); return a; });
    let wait = 0;
    const mark = () => {
      wait = 0; let k = 0; hs.forEach((h, i) => { if (h.getBoundingClientRect().top < innerHeight * .35) k = i; });
      as.forEach((a, i) => a.classList.toggle('on', i === k));
      if (D.body.dataset.ch && scrollY > 200) TB.store.set('last', { u: location.pathname.split('/').slice(-2).join('/') + '#' + hs[k].id, t: D.title, s: as[k].textContent });
    };
    addEventListener('scroll', () => { wait ||= setTimeout(mark, 120); }, { passive: true }); mark();
  };

  /* ---------- 導出 ----------
     <div class="deriv" data-title="題">
       <p>説明の文</p>
       <ol><li>\[左辺&=右辺\]</li><li>\[&=次の形\]<p>何をしたか</p></li></ol>
       <p>説明の文</p> …
     </div>
     & の位置（ふつうは等号）で縦にそろえる。2行目以降の <p> は、前の行からの操作を表す矢印になる。 */
  function chain(ol) {
    ol.classList.add('chain');
    $$(':scope>li', ol).forEach((li, i) => {
      const note = $(':scope>p', li), src = li.firstChild.data.trim().slice(2, -2).trim(), k = src.indexOf('&'), row = i ? 2 * i + 2 : 1 /* 2行目は、狭い画面で最初の式の説明を置く所 */, cells = [];
      const cell = (c, t) => { const e = el(`<div class="${c}">${TB.tex('\\displaystyle ' + t)}</div>`); e.style.gridRow = row; cells.push(e); };
      if (k >= 0) { cell('l', src.slice(0, k) || '{}'); cell('r', '{}' + src.slice(k + 1)); } else cell('lr', src);
      if (note) { const n = el(`<div class="${i ? 'nt' : 'rem'}"></div>`); n.append(...note.childNodes); n.style.gridRow = i ? row - 1 : row; if (i) cells.unshift(n); else cells.push(n); }
      li.replaceChildren(...cells); if (i && !note) li.classList.add('par'); if (k >= 0 && !src.slice(0, k).trim()) li.classList.add('cont');
    });
  }
  TB.deriv = (root) => {
    for (const d of $$('.deriv', root)) {
      $$(':scope>ol', d).forEach(chain);
      const kids = [...d.children], li = $$('.chain>li', d), ctl = el('<div class="ctl"><b></b><button class="btn step main" hidden></button><button class="btn mode"></button></div>');
      $('b', ctl).textContent = d.dataset.title || '導出';
      const step = $('.step', ctl), mode = $('.mode', ctl); let n = Infinity;
      const upd = () => {
        const on = n !== Infinity; li.forEach((l, i) => { l.classList.toggle('off', i > n); l.classList.toggle('ask', i === n); });
        // 説明の文は、その次の式が問われるときに現れる
        kids.forEach((e, i) => { const nx = kids.slice(i).find((x) => x.matches('.chain')), f = nx ? li.indexOf(nx.firstElementChild) : li.length; e.classList.toggle('off', f > n); });
        step.hidden = !on; step.disabled = n >= li.length; step.textContent = n >= li.length ? 'おわり' : `？の行を見る（${n + 1}/${li.length}）`; mode.textContent = on ? 'すべて表示' : '隠して、自力で追う';
      };
      mode.onclick = () => { n = n === Infinity ? 0 : Infinity; upd(); };
      step.onclick = () => { n++; upd(); };
      upd(); d.prepend(ctl);
    }
  };

  /* ---------- 数式の解剖 ---------- */
  function anatomy() {
    for (const f of $$('.anat')) {
      for (const b of $$('button[data-t]', f)) { const w = el('<span></span>'); w.append(...b.childNodes); b.append(w); }
      const pick = (k) => { f.classList.toggle('act', !!k); $$('.on', f).forEach((e) => e.classList.remove('on')); if (k) { $$(`.t-${k}`, f).forEach((e) => e.classList.add('on')); $(`button[data-t=${k}]`, f)?.classList.add('on'); } };
      let lock = null;
      for (const b of $$('button[data-t]', f)) {
        const k = b.dataset.t; b.onmouseenter = b.onfocus = () => pick(k); b.onmouseleave = b.onblur = () => pick(lock);
        b.onclick = () => { lock = lock === k ? null : k; pick(lock); };
      }
      for (const t of $$('.big .t', f)) {
        const k = [...t.classList].find((c) => c.startsWith('t-')).slice(2);
        t.onmouseenter = () => pick(k); t.onmouseleave = () => pick(lock); t.onclick = (e) => { e.stopPropagation(); lock = lock === k ? null : k; pick(lock); };
      }
    }
  }

  /* ---------- 確認問題 ---------- */
  function quiz() {
    for (const q of $$('.quiz')) q.addEventListener('click', (e) => {
      const b = e.target.closest('.opts button'); if (!b) return;
      $$('.sel', q).forEach((x) => x.classList.remove('sel')); b.classList.add('sel');
    });
  }

  /* ---------- わかりにくい所を知らせる ----------
     GitHubのIssueを書く画面を、場所と引用を入れて開く。ただのリンクなので、通信もAPIキーも要らない。
     ・節の終わり、問題の終わり、ページの下に置く（見出しの横に置くと、狭い画面で見出しが二段になる）。文字を選ぶと、画面の下にも出る
     ・file:// で開いていても、書きこむのは公開ページのURL（手元のフォルダの場所を外に出さないため） */
  const repo = 'https://github.com/amakemono/why-driven-physics', site = 'https://amakemono.github.io/why-driven-physics/';
  TB.reportUrl = (at, quote) => {
    const page = location.href.replace(/[?#].*$/, '').slice(TB.base.length), name = at && (at.dataset.s || ($('h3', at) || at).textContent).replace(/\s+/g, ' ').trim().replace(/^(問\d+)/, '$1 ').slice(0, 60);
    const body = `場所：${D.title}${name ? ' ／ ' + name : ''}\n${site}${page}${at ? '#' + at.id : ''}\n\n${quote ? quote.split('\n').map((l) => '> ' + l).join('\n') + '\n\n' : ''}気になること（「？」だけでもかまいません）：\n`;
    return `${repo}/issues/new?title=${encodeURIComponent(`わかりにくい所：${D.title}${name ? ' ／ ' + name : ''}`)}&body=${encodeURIComponent(body)}`;
  };
  const placeOf = (n) => n.closest('.prob,[id^="t-"]') || $$('main h2[id]').filter((h) => h === n || h.contains(n) || h.compareDocumentPosition(n) & 4).pop() || null;
  function quoteOf(r) {   // 式は、見た目の文字ではなくTeXで写す。式の途中から選ばれていたら、式全体に広げる
    r = r.cloneRange(); const of = (n) => (n.nodeType === 1 ? n : n.parentElement).closest('.katex'), a = of(r.startContainer), b = of(r.endContainer);
    if (a) r.setStartBefore(a); if (b) r.setEndAfter(b);
    const f = D.createElement('div'); f.append(r.cloneContents());
    for (const k of $$('.katex', f)) k.replaceWith('`' + ($('annotation', k)?.textContent || '式') + '`');
    for (const x of $$('p,li,h2,h3,h4,tr,div', f)) x.append('\n');
    const t = f.textContent.replace(/[^\S\n]+/g, ' ').replace(/ ?\n\s*/g, '\n').trim(); return t.length > 300 ? t.slice(0, 300) + '…' : t;
  }
  function report() {
    const a = (at) => { const e = el('<a class="rep" target="_blank" rel="noopener" aria-label="ここのわかりにくい所を知らせる" title="わかりにくい所や間違いを、GitHubで知らせる"></a>'); e.href = TB.reportUrl(at); return e; };   // 文字はCSSで出す（AIに渡す文章などに混ざらないように）
    if (D.body.dataset.ch) {
      const m = $('main'), hs = $$('main h2[id]'), top = (n) => { while (n.parentElement !== m) n = n.parentElement; return n; };
      hs.forEach((h, i) => m.insertBefore(a(h), hs[i + 1] ? top(hs[i + 1]) : $(':scope>.next', m)));
    }
    for (const p of $$('.prob[id]')) p.append(a(p));
    const f = el('<a class="btn main repf" target="_blank" rel="noopener" hidden>ここがわかりにくい</a>'); D.body.append(f); let wait;
    D.addEventListener('selectionchange', () => {
      clearTimeout(wait); wait = setTimeout(() => {   // 押した瞬間に選択が外れる端末があるので、少し待ってから消す
        const s = getSelection(), n = s.rangeCount && s.getRangeAt(0).startContainer, e = n && (n.nodeType === 1 ? n : n.parentElement), q = !s.isCollapsed && e && e.closest('main,.hero') && quoteOf(s.getRangeAt(0));
        f.hidden = !q; if (q) f.href = TB.reportUrl(placeOf(e), q);
      }, 400);
    });
  }

  /* ---------- 起動 ---------- */
  D.addEventListener('DOMContentLoaded', () => {
    bar();
    TB.page && TB.page();           // 各ページが本文を組み立てる場合
    TB.deriv(D); TB.render(D.body); numbers(); TB.toc(); anatomy(); quiz();
    TB.sims && TB.sims(); TB.ai && TB.ai();
    D.body.append(el(`<footer class="foot">この本はAIを使って執筆しており、間違いを含む可能性があります。<a href="${TB.base}outline.html#ai">AIと作り、AIと学ぶ</a><br><a class="repb" target="_blank" rel="noopener">わかりにくい所や間違いを知らせる</a>（GitHubのアカウントが必要です。書いた内容は公開されます）<br>数式表示：KaTeX（MITライセンス）</footer>`));
    $('.repb').href = TB.reportUrl(); report();
    if (location.hash) { const t = D.getElementById(decodeURIComponent(location.hash.slice(1))); if (t) { if (t.tagName === 'DETAILS') t.open = true; t.scrollIntoView({ behavior: 'instant' }); } }
    D.documentElement.dataset.ready = '1';
  });
})();
