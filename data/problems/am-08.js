/* ============================================================
   問題セット：解析力学 第8章「正準変換とポアソン括弧」
   書き方は data/problems/cm-06.js の冒頭を参照
   ============================================================ */
{
const R = String.raw;
TB.sets['am-08'] = { ch: 'am-08', lead: R`数値は特に断らないかぎり、有効数字2桁で答える。この問題集では、\(q\)、\(p\) をもとの座標と運動量、\(Q\)、\(P\) を新しい変数とする。`, list: [

/* ───────── 準備運動 ───────── */
{ id: 1, lv: 0, t: '平行四辺形の面積', at: ['am-08', 's2', '物理編 第2節'],
  q: R`<p>横の辺がベクトル \((3,1)\)、もう一つの辺がベクトル \((1,2)\) の平行四辺形の面積はいくらか。</p>`,
  hints: [R`2行2列の行列式 \(ad-bc\) が、面積を与える。`, R`一つ目を \((a,c)=(3,1)\)、二つ目を \((b,d)=(1,2)\) とする。`],
  ans: { type: 'num', val: 5, tol: .02, unit: '' },
  sol: { idea: R`<p>二つのベクトルを並べた行列式が、平行四辺形の面積になる。</p>`,
    steps: [
      [R`ad-bc&=3\times2-1\times1=5`, R`\(a=3\)、\(b=1\)、\(c=1\)、\(d=2\)`]],
    final: R`<p>5</p>`,
    check: R`<p>平行四辺形をちょうど囲む長方形は、横4、縦3で面積12。角の三角形と長方形の合計 \(2\times\left(\frac32+1+1\right)=7\) を引くと5になる。</p>`,
    mean: R`<p>変換で、小さな正方形がこの平行四辺形に移るなら、面積は5倍になる。正準変換ではない。</p>` } },

{ id: 2, lv: 0, t: '括弧を計算する', at: ['am-08', 's4', '物理編 第4節'],
  q: R`<p>\(\{x^2,p\}\) はどれか。</p>`,
  hints: [R`\(\{A,B\}=\dfrac{\partial A}{\partial x}\dfrac{\partial B}{\partial p}-\dfrac{\partial A}{\partial p}\dfrac{\partial B}{\partial x}\)`, R`\(x^2\) を \(p\) で偏微分すると0になるので、第2項は消える。`],
  ans: { type: 'choice', opts: [
    [R`\(2x\)`, 1, R`\(2x\times1-0\times0\) である。`],
    [R`\(0\)`, 0, R`\(x^2\) の、\(x\) による偏微分は0ではない。`],
    [R`\(-2x\)`, 0, R`順番を逆にした \(\{p,x^2\}\) が、\(-2x\) である。`],
    [R`\(2xp\)`, 0, R`\(p\) を \(p\) で偏微分すると1になる。`]] },
  sol: { idea: R`<p>定義どおり、偏微分を互い違いにかける。</p>`,
    steps: [
      [R`\{x^2,p\}&=\frac{\partial(x^2)}{\partial x}\frac{\partial p}{\partial p}-\frac{\partial(x^2)}{\partial p}\frac{\partial p}{\partial x}`],
      [R`&=2x\times1-0=2x`]],
    final: R`<p>\(2x\)</p>`,
    check: R`<p>\(x\) で微分した結果と同じである。一般に、\(\{f(x),p\}=\dv fx\) となる。</p>`,
    mean: R`<p>「\(p\) との括弧をとる」ことは、「\(x\) で微分する」ことにあたる。運動量が平行移動を生み出すことの、もう一つの表し方である。</p>` } },

/* ───────── 基本 ───────── */
{ id: 3, lv: 1, t: '片方をのばしたら', at: ['am-08', 's2', '物理編 第2節'],
  q: R`<p>\(Q=2.5q\)、\(P=ap\) が正準変換になるように、\(a\) の値を決めよ。</p>`,
  hints: [R`条件は \(\dfrac{\partial Q}{\partial q}\dfrac{\partial P}{\partial p}-\dfrac{\partial Q}{\partial p}\dfrac{\partial P}{\partial q}=1\)。`, R`横に2.5倍のびるなら、縦は何倍になればよいか。`],
  ans: { type: 'num', val: .4, tol: .02, unit: '' },
  sol: { idea: R`<p>面積の倍率を1にする。</p>`,
    steps: [
      [R`2.5\times a-0&=1`],
      [R`a&=0.40`]],
    final: R`<p>0.40</p>`,
    check: R`<p>\(2.5\times0.40=1\)。</p>`,
    mean: R`<p>長さの単位を変えると、運動量の単位も逆向きに変えなければならない。座標と運動量は、いつも組になっている。</p>` } },

{ id: 4, lv: 1, t: 'エネルギーとの括弧', at: ['am-08', 's4', '物理編 第4節'],
  q: R`<p>\(H=\dfrac{p^2}{2m}+U(x)\) のとき、\(\{p,H\}\) はどれか。</p>`,
  hints: [R`\(\{p,H\}=\dfrac{\partial p}{\partial x}\dfrac{\partial H}{\partial p}-\dfrac{\partial p}{\partial p}\dfrac{\partial H}{\partial x}\)`, R`\(\{f,H\}\) は、\(f\) の時間変化である。`],
  ans: { type: 'choice', opts: [
    [R`\(-\dv Ux\)`, 1, R`運動量の時間変化は、力に等しい。`],
    [R`\(+\dv Ux\)`, 0, R`第2項のマイナスを忘れている。`],
    [R`\(\dfrac pm\)`, 0, R`それは \(\{x,H\}\)、つまり速度である。`],
    [R`0`, 0, R`0になるのは、力がはたらかないときである。`]] },
  sol: { idea: R`<p>定義で計算し、「時間変化」として意味を確かめる。</p>`,
    steps: [
      [R`\{p,H\}&=0\times\frac pm-1\times\dv Ux=-\dv Ux`]],
    final: R`\[-\dv Ux\]`,
    check: R`<p>\(\dot p=\{p,H\}=-\dv Ux\) は、ニュートンの運動方程式である。</p>`,
    mean: R`<p>運動量が保存するのは、\(U\) が場所によらないとき。つまり、平行移動しても変わらないときである。</p>` } },

{ id: 5, lv: 1, t: 'ばねの、変わらない面積', at: ['am-08', 's3', '物理編 第3節'],
  q: R`<p>質量0.50 kgのおもりを、ばね定数20 N/mのばねにつけ、8.0 cm引いて放した。新しい運動量 \(P=E/\omega\) は、何 J·sか。</p>`,
  hints: [R`\(E=\frac12kA^2\)、\(\omega=\sqrt{k/m}\)。`, R`\(E=0.064\) J、\(\omega=6.32\) rad/s`],
  ans: { type: 'num', val: .010119, tol: .02, unit: 'J·s' },
  sol: { idea: R`<p>エネルギーを角振動数で割る。</p>`,
    steps: [
      [R`E&=\frac12\times20\times0.080^2=0.064\ \mathrm J`],
      [R`\omega&=\sqrt{\frac{20}{0.50}}=6.32\ \mathrm{rad/s}`],
      [R`P&=\frac E\omega=0.010\ \mathrm{J\,s}`]],
    final: R`<p>0.010 J·s</p>`,
    check: R`<p>楕円の面積 \(\pi\times0.080\times0.253=0.0636\) J·sを \(2\pi\) で割ると、0.0101 J·sになる。</p>`,
    mean: R`<p>位置も速度も変わり続けるのに、この値は変わらない。量子力学では、これが \(\hbar\)（約 \(10^{-34}\) J·s）の \((n+\frac12)\) 倍という、とびとびの値だけをとる。</p>` } },

/* ───────── 標準 ───────── */
{ id: 6, lv: 2, t: '角運動量と、位置の括弧', at: ['am-08', 's4', '物理編 第4節'],
  q: R`<p>\(L_z=xp_y-yp_x\) とする。\(\{x,L_z\}\) と \(\{p_x,L_z\}\) の組は、どれか。</p>`,
  hints: [R`\(\{x,L_z\}=\dfrac{\partial L_z}{\partial p_x}\)`, R`\(\{p_x,L_z\}=-\dfrac{\partial L_z}{\partial x}\)`],
  ans: { type: 'choice', opts: [
    [R`\(-y\) と \(-p_y\)`, 1, R`位置の組 \((x,y)\) と運動量の組 \((p_x,p_y)\) が、同じように回る。`],
    [R`\(y\) と \(p_y\)`, 0, R`順番を逆にした \(\{L_z,x\}\)、\(\{L_z,p_x\}\) の値である。`],
    [R`\(-y\) と \(p_y\)`, 0, R`二つ目の式のマイナスを忘れている。`],
    [R`\(0\) と \(0\)`, 0, R`\(L_z\) には、\(p_x\) も \(x\) も入っている。`]] },
  sol: { idea: R`<p>座標との括弧は「運動量による偏微分」、運動量との括弧は「座標による偏微分にマイナスをつけたもの」になる。</p>`,
    steps: [
      [R`\{x,L_z\}&=\frac{\partial L_z}{\partial p_x}=-y`],
      [R`\{p_x,L_z\}&=-\frac{\partial L_z}{\partial x}=-p_y`]],
    final: R`<p>\(-y\) と \(-p_y\)</p>`,
    check: R`<p>わずかな角度 \(\varepsilon\) だけ左回りに回すと、\(x\) は \(-\varepsilon y\) だけ変わる。合っている。</p>`,
    mean: R`<p>位置と運動量は、どちらも空間の中の矢印だから、同じように回る。角運動量との括弧は、「回したときに、どう変わるか」を教えてくれる。</p>` } },

{ id: 7, lv: 2, t: '自由な粒子の、もう一つの保存量', at: ['am-08', 's4', '物理編 第4節'],
  q: R`<p>力を受けない粒子（\(H=\dfrac{p^2}{2m}\)）で、\(G=mx-pt\) という量を考える。正しいものはどれか。</p>`,
  hints: [R`\(\dv Gt=\{G,H\}+\dfrac{\partial G}{\partial t}\) で、第2項を忘れないこと。`, R`\(\{G,H\}=m\cdot\dfrac pm-(-t)\cdot0=p\)`],
  ans: { type: 'choice', opts: [
    [R`保存する。最初の位置の \(m\) 倍である`, 1, R`運動を解くと \(G=mx_0\) となる。`],
    [R`保存しない。\(\{G,H\}=p\) が0でないから`, 0, R`時刻がじかに現れる量では、\(\partial G/\partial t\) も加える。`],
    [R`保存しない。式に時刻が入っているから`, 0, R`時刻が入っていても、値が変わらないことはある。`],
    [R`保存する。\(\{G,H\}=0\) だから`, 0, R`括弧を計算すると、\(p\) になる。`]] },
  sol: { idea: R`<p>時刻がじかに現れる分も含めて、時間変化を計算する。</p>`,
    steps: [
      [R`\{G,H\}&=\frac{\partial G}{\partial x}\frac{\partial H}{\partial p}-\frac{\partial G}{\partial p}\frac{\partial H}{\partial x}=m\cdot\frac pm-0=p`],
      [R`\frac{\partial G}{\partial t}&=-p`],
      [R`\dv Gt&=p-p=0`]],
    final: R`<p>保存する。最初の位置の \(m\) 倍である</p>`,
    check: R`<p>\(x=x_0+\dfrac pmt\) を入れると、\(G=mx_0+pt-pt=mx_0\)。</p>`,
    mean: R`<p>\(G\) が生み出す変化は \(\delta x=-\varepsilon t\)、\(\delta p=-m\varepsilon\) である。これは、速さ \(\varepsilon\) で動く人から見ることにあたる（ガリレイ変換）。動きながら見ても法則が変わらないことが、この保存則を生む（第4章）。</p>` } },

{ id: 8, lv: 2, t: 'わずかな変換の母関数', at: ['am-08', 's5', '物理編 第5節'],
  q: R`<p>母関数には、\(q\) と \(P\) を使う形もある。\(W=F+QP\) とおくと、\(\dd W=p\,\dd q+Q\,\dd P\) となるので、\(p=\dfrac{\partial W}{\partial q}\)、\(Q=\dfrac{\partial W}{\partial P}\) となる。\(W=qP+\varepsilon G(q,P)\)（\(\varepsilon\) はごく小さい）は、どんな変換を表すか。\(\varepsilon\) の1次まで考えよ。</p>`,
  hints: [R`\(p=P+\varepsilon\dfrac{\partial G}{\partial q}\)、\(Q=q+\varepsilon\dfrac{\partial G}{\partial P}\)`, R`\(\varepsilon\) の1次までなら、\(G\) の中の \(P\) は \(p\) としてよい。`],
  ans: { type: 'choice', opts: [
    [R`\(G\) が生み出す、わずかな変化`, 1, R`\(Q-q=\varepsilon\dfrac{\partial G}{\partial p}\)、\(P-p=-\varepsilon\dfrac{\partial G}{\partial q}\) となる。`],
    [R`何も変えない変換`, 0, R`それは \(W=qP\) のときである。`],
    [R`位置と運動量を入れかえる変換`, 0, R`それは \(F=qQ\) のときである。`],
    [R`面積を \((1+\varepsilon)\) 倍にする変換`, 0, R`母関数から作った変換は、面積を変えない。`]] },
  sol: { idea: R`<p>式に入れて、もとの変数からのずれを調べる。</p>`,
    steps: [
      [R`p&=P+\varepsilon\frac{\partial G}{\partial q}\ \ \Rightarrow\ \ P-p=-\varepsilon\frac{\partial G}{\partial q}`],
      [R`Q-q&=\varepsilon\frac{\partial G}{\partial P}\simeq\varepsilon\frac{\partial G}{\partial p}`]],
    final: R`<p>\(G\) が生み出す、わずかな変化</p>`,
    check: R`<p>\(G=p\) なら、\(Q=q+\varepsilon\)、\(P=p\)。平行移動になる。</p>`,
    mean: R`<p>母関数から作った変換は、必ず正準変換になる。だから、どんな \(G\) が生み出す変化も、面積を変えない。第5節の枠で述べたことの、もう一つの証明である。</p>` } },

{ id: 9, lv: 2, t: '保存する量の仲間', at: ['am-08', 's4', '物理編 第4節'],
  q: R`<p>ある力のもとでは、粒子がどんな状態から動き始めても、\(L_x\) と \(L_y\) が、どちらも保存することがわかった。\(L_z\) について、何がいえるか。</p>`,
  hints: [R`どの状態でも二つの量が保存するなら、その括弧も保存する（ポアソンの定理）。`, R`\(\{L_x,L_y\}=L_z\)`],
  ans: { type: 'choice', opts: [
    [R`必ず保存する`, 1, R`保存する二つの量の括弧だから、これも保存する。`],
    [R`必ず0になる`, 0, R`保存するとは、値が変わらないことである。0とは限らない。`],
    [R`保存しないこともある`, 0, R`ポアソンの定理から、その心配はない。`],
    [R`運動を解かなければ、何もいえない`, 0, R`括弧の関係だけで、結論が出る。`]] },
  sol: { idea: R`<p>保存する量どうしの括弧をとって、新しい保存量を作る。</p>`,
    steps: [
      [R`\{L_x,H\}&=0,\qquad\{L_y,H\}=0`],
      [R`\{L_x,L_y\}&=L_z\ \ \Rightarrow\ \ \{L_z,H\}=0`]],
    final: R`<p>必ず保存する</p>`,
    check: R`<p>\(x\) 軸のまわりと、\(y\) 軸のまわりに自由に回してよいなら、その組み合わせで、\(z\) 軸のまわりの回転も作れる。対称性の言葉でも、同じ結論になる。</p>`,
    mean: R`<p>「どんな状態から始めても」という条件が大切である。\(xy\) 平面の中だけの運動なら、中心力でなくても \(L_x=L_y=0\) のままで、\(L_z\) は変わりうる。その運動で、たまたま変わらなかっただけだからである。対称性も保存量も、ばらばらに存在するのではなく、括弧で結びついた「仲間」になっている。その仲間の構造を調べる数学が、リー代数である。</p>` } },

/* ───────── 発展 ───────── */
{ id: 10, lv: 3, t: '磁場の中の、速度どうしの括弧', at: ['am-08', 's4', '物理編 第4節'],
  q: R`<p>磁場 \(B\)（\(z\) 軸の向き）の中の、電荷 \(e\) の粒子では、\(mv_x=p_x+\dfrac{eB}2y\)、\(mv_y=p_y-\dfrac{eB}2x\) である（第7章）。\(\{mv_x,mv_y\}\) はどれか。</p>`,
  hints: [R`\(x\) と \(p_x\) の組、\(y\) と \(p_y\) の組を、別々に計算して足す。`, R`\(x\) の組は \(0\times0-1\times\left(-\dfrac{eB}2\right)\)。`],
  ans: { type: 'choice', opts: [
    [R`\(eB\)`, 1, R`\(x\) の組から \(\dfrac{eB}2\)、\(y\) の組からも \(\dfrac{eB}2\) が出る。`],
    [R`\(0\)`, 0, R`一般化運動量どうしなら0になる。質量×速度は、一般化運動量ではない。`],
    [R`\(\dfrac{eB}2\)`, 0, R`二つの組の、片方だけを数えている。`],
    [R`\(-eB\)`, 0, R`\(x\) の組では、引き算の中のマイナスと合わせて、プラスになる。`]] },
  sol: { idea: R`<p>定義どおり、二つの組の寄与を足す。</p>`,
    steps: [
      [R`x\text{ の組}&:\ 0\times0-1\times\left(-\frac{eB}2\right)=\frac{eB}2`],
      [R`y\text{ の組}&:\ \frac{eB}2\times1-0\times0=\frac{eB}2`],
      [R`\{mv_x,mv_y\}&=eB`]],
    final: R`<p>\(eB\)</p>`,
    check: R`<p>括弧でも、積の微分と同じ規則が使える。\(H=\dfrac{(mv_x)^2+(mv_y)^2}{2m}\) から、\(\dv{(mv_x)}t=\{mv_x,H\}=\dfrac{mv_y}m\{mv_x,mv_y\}=eBv_y\)。磁場の力になっている。</p>`,
    mean: R`<p>もう一つの選び方 \(p_x'=mv_x\)、\(p_y'=mv_y+eBx\) でも、同じ \(eB\) になる。運動量の値は選び方で変わっても、測れる量どうしの括弧は変わらない。磁場の中では、\(mv_x\) と \(mv_y\) が、位置と運動量のような「組」になっているのである。</p>` } },

{ id: 11, lv: 3, t: '正準変換かどうか', at: ['am-08', 's2', '物理編 第2節'],
  q: R`<p>\(Q=\ln\left(\dfrac{\sin p}q\right)\)、\(P=q\cot p\) という変え方は、正準変換か（\(q\gt0\)、\(0\lt p\lt\pi\)、単位は省く。\(\cot p=\cos p/\sin p\)）。</p>`,
  hints: [R`四つの偏微分は、\(\dfrac{\partial Q}{\partial q}=-\dfrac1q\)、\(\dfrac{\partial Q}{\partial p}=\cot p\)、\(\dfrac{\partial P}{\partial q}=\cot p\)、\(\dfrac{\partial P}{\partial p}=-\dfrac q{\sin^2p}\)。`, R`\(\dfrac1{\sin^2p}-\cot^2p\) を計算する。`],
  ans: { type: 'choice', opts: [
    [R`正準変換である`, 1, R`\(\{Q,P\}=\dfrac1{\sin^2p}-\cot^2p=1\)。`],
    [R`正準変換ではない。\(\{Q,P\}=-1\) になるから`, 0, R`順番を逆にした \(\{P,Q\}\) なら、\(-1\) になる。`],
    [R`正準変換ではない。\(\{Q,P\}\) が \(q\) や \(p\) によって変わるから`, 0, R`\(\sin^2p+\cos^2p=1\) を使うと、\(p\) は消える。`],
    [R`\(H\) がわからないと、決められない`, 0, R`条件の式に、\(H\) は入っていない。`]] },
  sol: { idea: R`<p>見た目に惑わされず、条件の式を計算する。</p>`,
    steps: [
      [R`\{Q,P\}&=\left(-\frac1q\right)\left(-\frac q{\sin^2p}\right)-\cot p\cdot\cot p`],
      [R`&=\frac{1-\cos^2p}{\sin^2p}=1`]],
    final: R`<p>正準変換である</p>`,
    check: R`<p>\(q=1\)、\(p=\pi/2\) の近くで確かめる。\(q\) を0.01増やすと、\(Q\) は約 \(-0.01\)、\(P\) は0。\(p\) を0.01増やすと、\(Q\) は0、\(P\) は約 \(-0.01\)。小さな正方形は、180°回るだけで、面積は変わらない。</p>`,
    mean: R`<p>どんなに奇妙な形でも、面積を変えず、裏返しもしなければ、力学の座標として使える。「よい座標」を探す自由は、思いのほか広い。</p>` } }
] };
}
