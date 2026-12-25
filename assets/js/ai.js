/* ============================================================
   AIと学ぶための部品
   教科書にAIは組み込まない。通信もしない。学ぶ人がふだん使っているAIに
   貼りつける文章を、いま画面にある内容から組み立てて、コピーするだけ。
   ・TB.plainTex(src)  この教科書だけの命令（\X \A \ii など）を、標準のTeXに直す
   ・TB.md(nodes)      本文の要素を Markdown に直す。式番号は画面と同じになる
   ・TB.ai()           <section class="ai" data-ai="discuss"> に、コピーの画面を作る
   指示の文面は data/prompts.js にある。
   ============================================================ */
(function () {
  const TB = window.TB, { $, $$, el } = TB, D = document;

  /* ---------- 標準のTeXへ ---------- */
  // 引数を一つ読む：{…} か、一つの命令か、一文字
  function arg(s, i) {
    while (s[i] === ' ') i++;
    if (s[i] === '{') { let d = 0, j = i; do { if (s[j] === '\\') j++; else if (s[j] === '{') d++; else if (s[j] === '}') d--; j++; } while (d && j < s.length); return [s.slice(i + 1, j - 1), j]; }
    const m = /^\\(?:[a-zA-Z]+|[\s\S])/.exec(s.slice(i)); return m ? [m[0], i + m[0].length] : [s[i] || '', i + 1];
  }
  TB.plainTex = (s) => {
    let out = '', i = 0;
    const put = (t) => { if (/\\[a-zA-Z]+$/.test(out) && /^[a-zA-Z]/.test(t)) out += ' '; out += t; };   // \omega と t がくっつかないように
    while (i < s.length) {
      const m = /^\\(?:[a-zA-Z]+|[\s\S])/.exec(s.slice(i));
      if (!m) { put(s[i++]); continue; }
      i += m[0].length;
      if (/^\\[dt]?frac$/.test(m[0])) {   // \frac1\ii のように、かっこを省いた分数は、かっこをつけて書く
        const [p, j] = arg(s, i), [q, k] = arg(s, j); out += `${m[0]}{${TB.plainTex(p)}}{${TB.plainTex(q)}}`; i = k; continue;
      }
      const body = m[0] === '\\htmlClass' ? '#2' : { '\\lt': '<', '\\gt': '>' }[m[0]] || TB.macros[m[0]];
      if (!body) { out += m[0]; continue; }
      const n = Math.max(0, ...[...body.matchAll(/#(\d)/g)].map((x) => +x[1])), a = [];
      for (let k = 0; k < n; k++) { const [v, j] = arg(s, i); a.push(v); i = j; }
      put(TB.plainTex(body.replace(/#(\d)/g, (_, k) => a[k - 1])));
    }
    return out;
  };
  const tex = (e) => TB.plainTex($('annotation', e).textContent.replace(/^\\displaystyle\s*/, '').replace(/^\{\}/, '')).trim();

  /* ---------- 本文をMarkdownへ ---------- */
  const SKIP = '.ctl,.mcard,.ai,.next,.no,.stage,.ctls,.btns,canvas,script,button.btn';
  const BLOCK = 'p,div,ul,ol,table,figure,aside,section,details,fieldset,h1,h2,h3,h4,h5,.dm';
  const tidy = (s) => s.replace(/\s+/g, ' ').trim();
  const quote = (s) => s.split('\n').map((l) => ('> ' + l).trimEnd()).join('\n');
  const no = (e) => { const t = $(':scope>.no', e); return t ? ` \\tag{${t.textContent.slice(1, -1)}}` : ''; };
  const line = (e) => {
    if (e.nodeType === 3) return e.data;
    if (e.nodeType !== 1 || e.matches(SKIP)) return '';
    if (e.matches('.im')) return `$${tex(e)}$`;
    if (e.tagName === 'BR') return ' ';
    if (e.tagName === 'SUP') return `^(${e.textContent})`;
    const t = [...e.childNodes].map(line).join('');
    if (e.tagName === 'B' && e.closest('.anat li')) return `**${t}**：`;
    return e.tagName === 'STRONG' ? `**${t}**` : t;
  };
  const inline = (e) => tidy(line(e));
  const cell = (e) => inline(e).replace(/\$[^$]+\$/g, (m) => m.replace(/\\?\|/g, (b) => (b === '|' ? '\\vert ' : '\\Vert '))).replace(/\|/g, '／');

  function chain(ol) {
    return $$(':scope>li', ol).map((li) => {
      const note = $('.nt', li), rem = $('.rem', li), row = $$('.l,.r,.lr', li).map(tex).join('').replace(/^\{\}/, '');
      return (note ? `（↓ ${inline(note)}）\n\n` : '') + `$$${row}${no(li)}$$` + (rem ? `\n\n（${inline(rem)}）` : '');
    }).join('\n\n');
  }
  function table(t) {
    const rows = $$('tr', t).map((r) => '| ' + [...r.children].map(cell).join(' | ') + ' |'), n = $('tr', t).children.length;
    if (!$('thead', t)) rows.unshift('|' + ' |'.repeat(n)); rows.splice(1, 0, '|' + '---|'.repeat(n)); return rows.join('\n');
  }
  function list(l) {
    return [...l.children].filter((x) => !x.matches(SKIP)).map((li, i) => {
      const body = $(BLOCK, li) ? TB.md(li.childNodes) : inline(li), head = l.tagName === 'OL' && !l.matches('.ladder') ? `${i + 1}. ` : '- ';
      return head + body.split('\n').map((s, k) => (k && s ? '  ' + s : s)).join('\n');
    }).join('\n');
  }
  function quiz(q) {
    const bs = $$('.opts button', q), text = (b) => tidy([...b.childNodes].filter((x) => !(x.matches && x.matches('.fb'))).map(line).join('')), L = 'ABCDEF';
    const ok = bs.findIndex((b) => b.dataset.ok !== undefined);
    return quote(`**［確認問題］** ${inline($('legend', q)).replace(/^確認\s*/, '')}\n\n${bs.map((b, i) => `- ${L[i]}：${text(b)}`).join('\n')}\n\n${ok < 0 ? '（予想なので正解はつけない）' : `正解は${L[ok]}。`}${bs.map((b, i) => `${L[i]}について：${inline($('.fb', b))}`).join(' ')}`);
  }
  function figure(f) {
    const cap = $('figcaption', f), b = $('b', cap), read = $('.read', f), tries = $('.try', f);
    const set = [...$$('.ctls label', f).map((l) => { const o = $('output', l); return tidy(l.textContent.replace(o ? o.textContent : '', '')) + (o ? ' ' + o.textContent : ''); }), ...$$('.ctls button[aria-pressed=true]', f).map((x) => tidy(x.textContent))];
    return quote(`**［${f.matches('.fig') ? '図' : '動く図'}］${inline(b)}**　${tidy([...cap.childNodes].filter((x) => x !== b).map(line).join(''))}`
      + (tries ? `\n\n読者への課題：\n${list(tries)}` : '') + (set.length ? `\n\n図のいまの設定：${set.join('、')}` : '') + (read ? `\n\n図のいまの表示：${tidy(line(read).replace(/　/g, '；'))}` : ''));
  }
  const block = (e) => {
    const t = e.tagName;
    if (e.matches(SKIP)) return '';
    if (/^H[1-5]$/.test(t)) return '#'.repeat(+t[1]) + ' ' + ($('.n', e) ? '第' + $('.n', e).textContent + '節 ' : '') + tidy([...e.childNodes].filter((x) => !(x.matches && x.matches('.n'))).map(line).join(''));
    if (e.matches('.dm,.num')) return `$$${tex(e)}${no(e)}$$`;
    if (e.matches('.chain')) return chain(e);
    if (e.matches('.quiz')) return quiz(e);
    if (t === 'FIGURE') return figure(e);
    if (t === 'TABLE') return table(e);
    if (t === 'UL' || t === 'OL') return list(e);
    if (e.matches('.key,.thm,.anat')) { const b = $(':scope>b', e); return `**【${inline(b)}】**\n\n` + TB.md([...e.childNodes].filter((x) => x !== b)); }
    if (e.matches('.mnote')) { const b = $(':scope>b', e); return quote(`**［欄外］${b ? inline(b) : ''}**\n\n` + TB.md([...e.childNodes].filter((x) => x !== b))); }
    if (e.matches('.box')) { const k = $('.kind', e), h = $('h3,h4', e); return quote(`**［${k ? inline(k) : '囲み'}］${h ? inline(h) : ''}**\n\n` + TB.md([...e.childNodes].filter((x) => x !== k && x !== h))); }
    if (e.matches('.deriv')) return `**［導出］${inline($('.ctl b', e))}**\n\n` + TB.md(e.childNodes);
    if (t === 'DETAILS') { const s = $('summary', e); return `**${inline(s)}**\n\n` + TB.md([...e.childNodes].filter((x) => x !== s)); }
    return $(BLOCK, e) && t !== 'P' ? TB.md(e.childNodes) : inline(e);
  };
  TB.md = (nodes) => {
    const out = []; let run = '';
    const flush = () => { if (tidy(run)) out.push(tidy(run)); run = ''; };
    for (const e of nodes) { if (e.nodeType === 1 && e.matches(BLOCK)) { flush(); const s = block(e); if (s) out.push(s); } else run += line(e); }
    flush(); return out.join('\n\n');
  };

  /* ---------- 章の部品を集める ---------- */
  const section = (id) => { const h = D.getElementById(id), a = [h]; for (let e = h.nextElementSibling; e && !e.matches('h2'); e = e.nextElementSibling) a.push(e); return a; };
  const until = (h) => { const a = []; for (let e = h.nextElementSibling; e && !e.matches('h2,h3,.next,.ai'); e = e.nextElementSibling) a.push(e); return a; };
  const goals = () => list($('.goals ul'));
  const conv = () => TB.md(until($('#conv')));
  const summary = () => TB.md($$('main h2').filter((h) => /まとめ/.test(h.textContent)).flatMap(until));
  const frames = () => $$('main .key,main .thm,main .anat').map(block).join('\n\n');
  const doubts = () => $$('main .box').filter((b) => /誤解|疑問|つまずき/.test($('.kind', b)?.textContent)).map(block).join('\n\n');
  // 式変形の一行を、単独で読める式にする（「＝」で始まる行には、前の行から左辺を補う）
  const whole = (li) => { let t = $$('.l,.r,.lr', li).map(tex).join(''), p = li; while (/^=/.test(t) && (p = p.previousElementSibling)) { const l = $('.l', p); if (l && tex(l)) t = tex(l) + t; } return t; };
  // 節の中で番号だけ引用されている、ほかの節の式
  const cited = (els) => {
    const keys = new Set(els.flatMap((e) => $$('a.eref', e)).map((a) => a.dataset.eq));
    return [...keys].map((k) => TB.eqs[k]).filter((q) => !els.some((e) => e.contains(q.el)))
      .map((q) => (q.el.matches('li') ? `$$${whole(q.el)}${no(q.el)}$$` : `$$${tex(q.el)}${no(q.el)}$$`)).join('\n\n');
  };

  /* ---------- 議論の画面 ----------
     <section class="ai" data-ai="discuss"><ul><li data-sec="s3">問い</li>…<li>章全体の問い</li></ul></section> */
  function discuss(root) {
    const key = 'ai:' + D.body.dataset.ch, saved = TB.store.get(key, {}), ch = TB.ch(D.body.dataset.ch), P = TB.prompts.discuss;
    const qs = $$(':scope>ul>li', root).map((li) => { const h = li.dataset.sec && D.getElementById(li.dataset.sec); return { id: li.dataset.sec || 'all', where: h ? `第${$('.n', h).textContent}節` : '章全体', name: h ? h.dataset.s.replace(/^\d+ /, '') : ch.t, q: inline(li), html: li.innerHTML }; });
    let cur = qs.find((q) => q.id === saved.cur) || qs[0]; const text = { ...saved.text };
    const ui = el(`<div class="aiui">
      <fieldset><legend><b>1</b>議論する問いを選ぶ</legend>${qs.map((q) => `<label><input type="radio" name="aiq" value="${q.id}"${q === cur ? ' checked' : ''}><span><small>${q.where}</small>${q.html}</span></label>`).join('')}</fieldset>
      <div class="st"><label for="ai-mine"><b>2</b>自分の言葉で、答えを書いてみる</label><textarea id="ai-mine" rows="6" placeholder="うまく言えない所は「ここがあやしい」と書いておけばよい。空欄のままなら、説明を書くところからAIが付き合う。"></textarea></div>
      <div class="st"><p class="lb"><b>3</b>コピーして、ふだん使っているAIに貼りつける</p><button class="btn main">議論の文章をコピー</button><span class="done" role="status"></span>
      <p class="how">質問は一つずつ来る。5〜8回ほど答えると、できたことと、あやしいことのまとめが出る。途中でやめるときは「終わり」と送る。</p>
      <details><summary>コピーされる文章を見る<span class="len"></span></summary><textarea class="out" rows="14" readonly aria-label="コピーされる文章"></textarea></details></div></div>`);
    $(':scope>ul', root).replaceWith(ui);
    const mine = $('#ai-mine', ui), out = $('.out', ui), done = $('.done', ui);
    const make = () => {
      const all = cur.id === 'all', els = all ? [] : section(cur.id), ref = all ? '' : cited(els), my = mine.value.trim();
      return P.text({
        chapter: `${ch.part.t} ${TB.chNo(ch)}「${ch.t}」`, where: all ? '章全体' : `${cur.where}「${cur.name}」`, question: cur.q, mine: my ? quote(my) : P.blank,
        goals: goals(), conventions: conv(), summary: summary(), body: all ? `${P.noBody}\n\n${frames()}\n\n${doubts()}` : TB.md(els) + (ref ? `\n\n### ${P.cited}\n\n${ref}` : '')
      });
    };
    const show = () => { const t = make(); out.value = t; $('.len', ui).textContent = `（約${(Math.round(t.length / 100) * 100).toLocaleString()}字）`; };
    const save = () => TB.store.set(key, { cur: cur.id, text });
    mine.value = text[cur.id] || ''; show();
    ui.addEventListener('change', (e) => { if (e.target.name === 'aiq') { cur = qs.find((q) => q.id === e.target.value); mine.value = text[cur.id] || ''; done.textContent = ''; save(); show(); } });
    mine.oninput = () => { text[cur.id] = mine.value; done.textContent = ''; save(); show(); };
    $('.btn.main', ui).onclick = async () => {
      done.textContent = ''; show(); let ok = true;   // 図の表示など、押した瞬間の状態で作り直す
      try { await navigator.clipboard.writeText(out.value); }
      catch {                                         // 使えないブラウザでは、見えない欄を選んでコピーする
        const t = el('<textarea class="ghost" aria-hidden="true"></textarea>'); t.value = out.value; D.body.append(t); t.select(); ok = D.execCommand('copy'); t.remove();
        if (!ok) { $('details', ui).open = true; out.focus(); out.select(); }
      }
      done.textContent = ok ? 'コピーした。AIの入力欄に貼りつけよう。' : 'コピーできなかった。下の文章が選ばれているので、Ctrl+C でコピーしよう。';
    };
    $('details', ui).ontoggle = show;
  }
  TB.ai = () => { for (const r of $$('.ai[data-ai=discuss]')) discuss(r); };
})();
