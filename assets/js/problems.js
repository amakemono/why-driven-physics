/* ============================================================
   問題集と解説集の表示
   <main data-set="cm-06" data-mode="problems|solutions">
   ============================================================ */
(function () {
  const TB = window.TB, { $, $$, el } = TB;
  const LV = ['数学の準備運動', '基本', '標準', '発展'], MARK = { ok: '○ 解けた', half: '△ あやしい', ng: '× まだ' };

  /* 「1/3」「2.5e-3」「２．５×10^-3」などを数として読む */
  TB.num = (s) => {
    s = s.normalize('NFKC').replace(/\s|,/g, '').replace(/[−–ー]/g, '-').replace(/[×x*]10\^?\(?([+-]?\d+)\)?/i, 'e$1').replace(/^約/, '');
    const f = s.match(/^([+-]?[\d.]+)\/([\d.]+)$/); if (f) return +f[1] / +f[2];
    return /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s) ? +s : NaN;
  };

  TB.page = () => {
    const main = $('main[data-set]'), set = TB.sets[main.dataset.set], mode = main.dataset.mode, sol = mode === 'solutions';
    const key = (p) => `p:${set.ch}:${p.id}`, get = (p) => TB.store.get(key(p), {}), put = (p, o) => { TB.store.set(key(p), { ...get(p), ...o }); refresh(); };
    const other = (p) => `../${sol ? 'problems' : 'solutions'}/${set.ch}.html#q${p.id}`;
    const state = { lv: 'all', st: 'all' }, nodes = new Map();

    const tools = el(`<div class="tools"><div class="grp" role="group" aria-label="状態で絞り込む"></div><span class="prog" aria-live="polite"></span></div>`);
    const mk = (label, k, v) => { const b = el(`<button class="btn" aria-pressed="${state[k] === v}"></button>`); b.textContent = label; b.onclick = () => { state[k] = v; $$('button', b.parentElement).forEach((x) => x.setAttribute('aria-pressed', x === b)); refresh(); }; return b; };
    $('.grp', tools).append(mk('すべて', 'st', 'all'), mk('未挑戦', 'st', 'new'), mk('△と×だけ', 'st', 'weak'));
    main.append(tools);
    if (!sol) main.append(el(`<p>${set.lead}</p>`));
    const empty = el('<p hidden>この条件にあてはまる問題はありません。</p>'); main.append(empty);

    LV.forEach((name, lv) => {
      const list = set.list.filter((p) => p.lv === lv); if (!list.length) return;
      const sec = el(`<section><h2 id="lv${lv}">${name}</h2></section>`); main.append(sec);
      for (const p of list) { const n = sol ? solution(p) : problem(p); nodes.set(p, n); sec.append(n); }
    });

    function head(p) {
      const [ch, at, name] = p.at;
      return `<header><h3><span class="no">問${p.id}</span>${p.t}</h3><span class="lv"><a data-ch="${ch}#${at}">${name}</a></span><span class="badge"></span></header>`;
    }

    function selfRow(p, n) {
      const r = el(`<div class="self"><span>できばえを記録：</span>${Object.entries(MARK).map(([k, v]) => `<button class="btn ${k}" data-k="${k}">${v}</button>`).join('')}<a href="${other(p)}" style="margin-left:auto">${sol ? '問題へ戻る' : '解説を読む'}</a></div>`);
      r.onclick = (e) => { const k = e.target.dataset?.k; if (k) put(p, { s: get(p).s === k ? null : k }); };
      n.append(r);
    }

    function problem(p) {
      const n = el(`<article class="prob" id="q${p.id}">${head(p)}<div class="q">${p.q}</div><div class="ans"></div><div class="hints"><button class="btn"></button></div></article>`);
      const hb = $('.hints button', n); let h = 0;
      const lab = () => { hb.textContent = h < p.hints.length ? `ヒントを見る（${h}/${p.hints.length}）` : 'ヒントは以上です'; hb.disabled = h >= p.hints.length; }; lab();
      hb.onclick = () => { const q = el(`<p>${p.hints[h++]}</p>`); hb.before(q); TB.render(q); lab(); put(p, { h: Math.max(h, get(p).h || 0) }); };
      const right = () => { if (!get(p).s || get(p).s === 'ng') put(p, { s: h ? 'half' : 'ok' }); };
      const box = $('.ans', n);
      if (p.ans.type === 'num') {
        box.append(el(`<form class="ansrow"><label for="a${p.id}">答え</label><input type="text" id="a${p.id}" inputmode="decimal" autocomplete="off"><span>${p.ans.unit}</span><button class="btn main">判定する</button><p class="res" aria-live="polite"></p></form>`));
        $('form', box).onsubmit = (e) => {
          e.preventDefault(); const v = TB.num($('input', box).value), r = $('.res', box), a = p.ans.val; r.className = 'res';
          if (Number.isNaN(v)) { r.textContent = '数で入力してください（例：0.25、1/4、2.5e-3）'; return; }
          const d = Math.abs(v - a) / Math.abs(a);
          if (d <= p.ans.tol) { r.classList.add('ok'); r.textContent = '○ 正解。解説で、答えの意味まで確かめよう'; right(); return; }
          r.classList.add('ng'); const q = v / a, l = Math.log10(Math.abs(q));
          r.textContent = '× ' + (q < 0 ? '符号を確かめよう' : Math.abs(l - Math.round(l)) < .012 && Math.round(l) ? '数字は合っているが、桁が違う。単位の換算を確かめよう' : Math.abs(q - 2 * Math.PI) < .15 || Math.abs(q * 2 * Math.PI - 1) < .03 ? '2π倍ずれている。振動数と角振動数を区別しよう' : d < .08 ? '惜しい。途中の丸め方を確かめよう' : 'まだ違う。ヒントを使ってもよい');
        };
      } else {
        const f = el(`<div class="quiz" style="border:0;margin:0;padding:0" role="group" aria-label="選択肢"><div class="opts">${p.ans.opts.map(([t, ok, fb]) => `<button${ok ? ' data-ok' : ''}>${t}<span class="fb">${fb}</span></button>`).join('')}</div></div>`);
        f.addEventListener('click', (e) => { if (e.target.closest('button[data-ok]')) right(); }); box.append(f);
      }
      selfRow(p, n); return n;
    }

    /* 文字列は説明の文、[式, 操作] は式変形の一行。続く行は一つの式変形にまとまる */
    function steps(list) {
      let h = '', open = false;
      for (const x of list) {
        if (typeof x === 'string') { h += `${open ? '</ol>' : ''}<p>${x}</p>`; open = false; continue; }
        h += `${open ? '' : '<ol>'}<li>\\[${x[0]}\\]${x[1] ? `<p>${x[1]}</p>` : ''}</li>`; open = true;
      }
      return h + (open ? '</ol>' : '');
    }

    function solution(p) {
      const s = p.sol, sec = (t, b) => b ? `<h4>${t}</h4>${b}` : '';
      const n = el(`<article class="prob sol" id="q${p.id}">${head(p)}<details class="st"><summary>問題文</summary>${p.q}</details>
        ${sec('着眼点', s.idea)}
        <div class="deriv" data-title="解答">${steps(s.steps)}</div>
        <div class="final"><b>答え</b>${s.final}</div>
        ${sec('答えを確かめる', s.check)}${sec('物理的な意味', s.mean)}${sec('もう一歩先へ', s.more)}</article>`);
      selfRow(p, n); return n;
    }

    function refresh() {
      let ok = 0, seen = 0, shown = 0;
      for (const [p, n] of nodes) {
        const s = get(p).s || null; if (s === 'ok') ok++; if (s) seen++;
        const b = $('.badge', n); b.className = 'badge ' + (s || ''); b.textContent = s ? MARK[s] : '';
        $$('.self [data-k]', n).forEach((x) => x.setAttribute('aria-pressed', x.dataset.k === s));
        const vis = state.st === 'all' || (state.st === 'new' ? !s : s === 'half' || s === 'ng'); n.hidden = !vis; if (vis) shown++;
      }
      $$('section', main).forEach((sec) => { sec.hidden = !$$('.prob', sec).some((n) => !n.hidden); });
      $('.prog', tools).textContent = `${set.list.length}題中 ○ ${ok}題、記録済み ${seen}題`; empty.hidden = shown > 0;
    }
    refresh();
  };
})();
