/* 四冊それぞれの入口（physics.html・math.html・problems.html・solutions.html）
   読める章の一覧を、台帳（data/catalog.js）の ready と set から作る。章を足しても、ここは直さなくてよい。 */
TB.page = () => {
  const { $, el } = TB, v = document.body.dataset.vol, book = v === 'physics' || v === 'math', parts = TB.parts.filter((p) => !book || p.vol === v);
  const open = (c) => (book ? c.ready : c.set), what = { physics: '章を読む', math: '章を読む', problems: '問題を解く', solutions: '解説を読む' }[v];
  let rest = 0;
  for (const p of parts) {
    const list = p.ch.map((c) => [c, TB.no(p, c.id).t]).filter(([c]) => open(c)); rest += p.ch.length - list.length; if (!list.length) continue;
    $('#list').append(el(`<section class="vpart"><h2>${p.t}</h2><ol class="vlist">${list.map(([c, n]) => `<li><a href="${v}/${c.id}.html" title="${what}"><span class="n">${n}</span><span><b>${c.t}</b>${c.q ? `<span class="q">${c.q}</span>` : ''}<span class="k">${c.k}</span></span></a></li>`).join('')}</ol></section>`));
  }
  $('#rest').innerHTML = book ? `ほかの${rest}章は準備中です。<a href="outline.html#${v}">全体構成</a>で、予定している章と、その問いを見られます。` : 'ほかの章は準備中です。物理編の章ができるのに合わせて増えます。';
  const last = TB.store.get('last');
  if (book && last && last.u.startsWith(v + '/')) { const r = el('<p class="vlast">続きから読む：<a></a></p>'), a = $('a', r); a.href = last.u; a.textContent = `${last.t} ・ ${last.s}`; $('#list').before(r); }
};
