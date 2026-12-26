/* ============================================================
   数学カード
   物理編・問題集の本文で <a data-m="キー">語</a> と書くと、読んでいる
   場所の横にこのカードが開く。くわしい解説は数学編の ch / at へ続く。
   t: 題  ch: 載っている章  at: 章の中の位置  g: 要点  k: 検索用の別名
   ============================================================ */
Object.assign(TB.cards, {
  derivative: { t: '極限と微分', ch: 'ca-02', at: '#s2', k: '導関数 接線 傾き 極限', g: String.raw`
    \[f'(t)=\lim_{h\to0}\frac{f(t+h)-f(t)}{h}\]
    <p>\(\lim\) は、\(h\) を0に近づけたときに落ち着いていく先を表す。\(h=0\) を入れるのではない。グラフでは、接線の傾きになる。</p>
    <p>よく使うのは \((t^n)'=n\,t^{n-1}\)。\(t^2\) なら \(2t\)、\(t^3\) なら \(3t^2\) になる。</p>` },
  product: { t: '積の微分', ch: 'ca-02', at: '#s3', k: 'ライプニッツの規則', g: String.raw`
    \[(fg)'=f'g+fg'\]
    <p>一つずつ順に微分して、足す。三つの積でも同じで、\((fgh)'=f'gh+fg'h+fgh'\) となる。</p>
    <p>数とベクトルの積でも成り立つ。</p>` },
  chain: { t: '合成関数の微分', ch: 'ca-02', at: '#s3', k: '連鎖律 置換', g: String.raw`
    \[\dv{}{t}f(\theta(t))=f'(\theta)\,\dv{\theta}{t}\]
    <p>外側の関数を微分し、中身の微分をかける。たとえば \(\dv{}{t}\sin\theta=\cos\theta\;\dot\theta\)、\(\dv{}{t}r^2=2r\dot r\)。</p>` },
  trigdiff: { t: '三角関数の微分', ch: 'ca-02', at: '#s4', k: 'サイン コサイン ラジアン', g: String.raw`
    \[\dv{}{t}\sin\omega t=\omega\cos\omega t,\quad\dv{}{t}\cos\omega t=-\omega\sin\omega t\]
    <p>微分するたびに \(\omega\) が一つ前に出る。角度をラジアンで測ったときだけ、余分な係数がつかない。</p>` },
  integral: { t: '積分と面積', ch: 'ca-04', at: '#s3', k: '定積分 微分積分学の基本定理', g: String.raw`
    <p>\(\int_a^bf(t)\,\dd t\) は、グラフと横軸の間を細い長方形に分けて足し、幅を縮めた極限である。横軸より下の部分は、負の面積として数える。</p>
    <p>\(F'(t)=f(t)\) となる \(F\) が見つかれば、</p>
    \[\int_a^bf(t)\,\dd t=F(b)-F(a)\]
    <p>積分は、微分の逆の計算になる。</p>` },
  vector: { t: 'ベクトルの成分と引き算', ch: 'la-01', at: '#s2', k: '矢印 成分 足し算', g: String.raw`
    <p>向きと長さをもつ矢印。平面では、横と縦の成分の組 \((a_x,a_y)\) で表せる。長さは \(\sqrt{a_x^2+a_y^2}\)。</p>
    <p>足し算も引き算も、成分ごとにする。\(\boldsymbol b-\boldsymbol a\) は、根元をそろえたときに、\(\boldsymbol a\) の先端から \(\boldsymbol b\) の先端へ引いた矢印になる。</p>` },
  taylor: { t: 'テイラー展開', ch: 'ca-03', at: '#s2', k: '近似 べき級数', g: String.raw`
    <p>なめらかな関数は、一点での微分係数だけを使って、その近くの値を多項式で書ける。</p>
    \[f(a+h)=f(a)+f'(a)h+\frac{1}{2}f''(a)h^2+\cdots\]
    <p>\(h\) が小さいほど、後ろの項は急速に小さくなる。だから「最初に残る項」がふるまいを決める。</p>` },
  extremum: { t: '極小の条件', ch: 'ca-02', at: '#s6', k: '極値 2階微分', g: String.raw`
    <p>\(f'(a)=0\) かつ \(f''(a)>0\) なら、\(a\) で極小になる。\(f''\) は曲がりの強さで、正なら下に凸（谷の底）を表す。</p>
    <p>\(f''(a)=0\) のときは、これだけでは判定できない。より高次の項を見る。</p>` },
  linear: { t: '線形と重ね合わせ', ch: 'de-03', at: '#s2', k: '重ね合わせの原理 線形性', g: String.raw`
    <p>未知関数とその微分が1次でしか現れない方程式を線形という。右辺が0なら、二つの解 \(x_1,x_2\) から作った</p>
    \[c_1x_1(t)+c_2x_2(t)\]
    <p>もまた解になる。</p>` },
  general: { t: '2階線形方程式の一般解', ch: 'de-03', at: '#s3', k: '一般解 自由度 初期条件', g: String.raw`
    <p>2階の線形同次方程式の解は、独立な二つの解の重ね合わせで尽くされる。</p>
    <p>自由に選べる定数は二つ。物理では「最初の位置」と「最初の速度」がこれを決める。</p>` },
  unique: { t: '解の一意性', ch: 'de-03', at: '#s3', k: '初期値問題', g: String.raw`
    <p>ある時刻の \(x\) と \(\dot x\) を決めると、解はただ一つに決まる。</p>
    <p>だから、どんな方法で見つけた解でも、方程式と初期条件を満たしていれば、それが答えである。</p>` },
  chareq: { t: '特性方程式', ch: 'de-03', at: '#s4', k: '指数関数を代入', g: String.raw`
    <p>\(x=\ee^{\lambda t}\) は、微分しても \(\lambda\) 倍になるだけ。これを \(\ddot x+b\dot x+cx=0\) に入れると</p>
    \[\lambda^2+b\lambda+c=0\]
    <p>微分方程式が、ただの2次方程式に変わる。</p>` },
  euler: { t: 'オイラーの公式', ch: 'de-03', at: '#s5', k: '複素指数関数 回転', g: String.raw`
    \[\ee^{\ii\theta}=\cos\theta+\ii\sin\theta\]
    <p>\(\ee^{\ii\omega t}\) は、複素平面の単位円の上を角速度 \(\omega\) で回る点。その影（実部）が \(\cos\omega t\) になる。</p>
    <p>振動とは、回転を横から見たものである。</p>` },
  repeated: { t: '重根のときの解', ch: 'de-03', at: '#s6', k: '臨界減衰', g: String.raw`
    <p>特性方程式の根が \(\lambda\) 一つに重なると、解は \(\ee^{\lambda t}\) だけでは足りない。もう一つは</p>
    \[t\,\ee^{\lambda t}\]
    <p>近い二つの根の解の「差」をとり、根を近づけた極限として現れる。</p>` },
  complexmethod: { t: '複素数の方法', ch: 'de-03', at: '#s7', k: '特解 強制振動 フェーザ', g: String.raw`
    <p>右辺が \(F\cos\omega t\) のときは、\(F\ee^{\ii\omega t}\) に置きかえて \(x=X\ee^{\ii\omega t}\) を代入する。微分は \(\ii\omega\) をかけるだけになり、</p>
    \[X=\frac{F}{P(\ii\omega)}\]
    <p>最後に実部をとれば、もとの問題の解になる。\(P\) は特性多項式。</p>` },
  polar: { t: '複素数の極形式', ch: 'cx-01', at: '#s3', k: '絶対値 偏角', g: String.raw`
    \[a+\ii b=\sqrt{a^2+b^2}\;\ee^{\ii\delta},\quad \tan\delta=\frac{b}{a}\]
    <p>絶対値は振幅、偏角は位相を表す。割り算では、絶対値は割られ、偏角は引かれる。</p>` },
  compose: { t: '三角関数の合成', ch: 'ca-01', at: '#s5', k: '振幅 位相 合成', g: String.raw`
    \[a\cos\theta+b\sin\theta=\sqrt{a^2+b^2}\,\cos(\theta-\phi)\]
    <p>ただし \(\cos\phi=\dfrac{a}{\sqrt{a^2+b^2}}\)、\(\sin\phi=\dfrac{b}{\sqrt{a^2+b^2}}\)。右辺を加法定理で開くと左辺になる。</p>` },
  average: { t: '三角関数の平均', ch: 'ca-04', at: '#s4', k: '時間平均 1/2', g: String.raw`
    <p>1周期で平均すると</p>
    \[\avg{\cos^2\theta}=\avg{\sin^2\theta}=\tfrac12,\quad \avg{\sin\theta\cos\theta}=0\]
    <p>\(\cos^2\) と \(\sin^2\) は同じ形でずれているだけなので平均は等しく、足すと1だから、それぞれ半分になる。</p>` },
  ellipse: { t: '楕円の面積', ch: 'ca-06', at: '#s4', k: '面積 変数変換', g: String.raw`
    <p>\(\dfrac{x^2}{a^2}+\dfrac{y^2}{b^2}=1\) が囲む面積は \(\pi ab\)。半径1の円を、横に \(a\) 倍、縦に \(b\) 倍に引きのばしたと考えればよい。</p>` },
  binomial: { t: '(1+x) のべきの近似', ch: 'ca-03', at: '#s4', k: '二項展開 近似', g: String.raw`
    \[(1+x)^{\alpha}\simeq 1+\alpha x\qquad(|x|\ll1)\]
    <p>テイラー展開の1次まで。たとえば \(\sqrt{1+x}\simeq1+\tfrac{x}{2}\)、\(\dfrac{1}{1+x}\simeq1-x\)。</p>` },
  separation: { t: '変数分離', ch: 'de-02', at: '#s2', k: '1階微分方程式', g: String.raw`
    <p>\(\dv{x}{t}=g(x)\) は、\(x\) を左辺、\(t\) を右辺に集めて積分できる。</p>
    \[\int\frac{\dd x}{g(x)}=\int\dd t\]
    <p>周期を求めるときは、折り返し点から折り返し点まで積分する。</p>` },
  expdecay: { t: '一定の割合で減る量', ch: 'de-02', at: '#s3', k: '指数関数 1階線形 緩和', g: String.raw`
    \[\dv{u}{t}=-\frac{u}{\tau}\quad\Rightarrow\quad u(t)=u(0)\,\ee^{-t/\tau}\]
    <p>「残りに比例した速さで減る」量は、必ず指数関数になる。\(\tau\) だけ待つごとに、\(1/\ee\)（約37%）に減る。</p>
    <p>右辺を微分すると、もとの式に戻ることで確かめられる。</p>` },
  partialfrac: { t: '部分分数に分ける', ch: 'ca-04', at: '#s6', k: '有理関数の積分 対数', g: String.raw`
    \[\frac{1}{1-s^2}=\frac12\left(\frac1{1-s}+\frac1{1+s}\right)\]
    <p>右辺を通分すると左辺になる。分ければ、それぞれは対数に積分できる。\(|s|\lt1\) のとき</p>
    \[\int_0^{s}\frac{\dd s'}{1-s'^2}=\frac12\ln\frac{1+s}{1-s}\]` },
  tanh: { t: '双曲線関数 tanh', ch: 'ca-01', at: '#s8', k: 'ハイパボリックタンジェント 双曲線正接', g: String.raw`
    \[\tanh u=\frac{\ee^{u}-\ee^{-u}}{\ee^{u}+\ee^{-u}}\]
    <p>「ハイパボリック・タンジェント」と読む。\(u\) が小さいときは \(\tanh u\simeq u\)、大きいときは1に近づく。</p>
    <p>\(\tanh1=0.76\)、\(\tanh2=0.96\)、\(\tanh3=0.995\)。</p>` },
  resolve: { t: 'ベクトルを二つの向きに分ける', ch: 'la-01', at: '#s2', k: '成分 分解 斜面', g: String.raw`
    <p>大きさ \(F\) のベクトルが、ある軸と角度 \(\theta\) をなすとき、その軸に沿う成分は \(F\cos\theta\)、軸に垂直な成分は \(F\sin\theta\) である。</p>
    <p>迷ったら \(\theta=0\) を入れて確かめる。角度が0なら、軸に沿う成分が全部になるはずである。</p>` },
  dot: { t: '内積と、2乗の微分', ch: 'la-01', at: '#s3', k: 'スカラー積 直交', g: String.raw`
    \[\boldsymbol a\cdot\boldsymbol b=|\boldsymbol a||\boldsymbol b|\cos\theta\]
    <p>垂直なら0になる。同じベクトルどうしなら、長さの2乗になる。積の微分と同じように計算できて</p>
    \[\dv{}{t}(\boldsymbol v\cdot\boldsymbol v)=2\,\boldsymbol v\cdot\dv{\boldsymbol v}{t}\]` },
  cross: { t: '外積', ch: 'la-01', at: '#s4', k: 'ベクトル積 右ねじ', g: String.raw`
    <p>\(\boldsymbol a\times\boldsymbol b\) は、\(\boldsymbol a\) と \(\boldsymbol b\) の両方に垂直なベクトル。大きさは \(|\boldsymbol a||\boldsymbol b|\sin\theta\) で、二つが平行なら0になる。</p>
    <p>向きは、\(\boldsymbol a\) から \(\boldsymbol b\) へ回した右ねじが進む向き。順番を入れかえると、逆向きになる。</p>` },
  /* 力学 第4章で足したカード */
  lineint: { t: '線積分', ch: 'va-01', at: '#s3', k: '道に沿った積分 仕事', g: String.raw`
    \[\int_{\mathrm A}^{\mathrm B}\boldsymbol F\cdot\dd\boldsymbol r\]
    <p>道を短い矢印 \(\dd\boldsymbol r\) に分け、それぞれの場所の \(\boldsymbol F\) との内積を、道に沿って足したもの。</p>
    <p>計算するときは、道を一つの変数で \(\boldsymbol r(s)\) と表し、\(\int\boldsymbol F\cdot\dv{\boldsymbol r}{s}\,\dd s\) とする。すると、ふつうの積分になる。同じ2点を結んでも、道が違えば、値は違ってよい。</p>` },
  partial: { t: '偏微分', ch: 'ca-05', at: '#s2', k: '多変数 ∂', g: String.raw`
    \[\frac{\partial f}{\partial x}=\lim_{h\to0}\frac{f(x+h,y)-f(x,y)}{h}\]
    <p>変数がいくつもある関数を、一つだけ動かして微分する。ほかの変数は、ただの定数とみなせばよい。\(f=x^2y\) なら、\(\dfrac{\partial f}{\partial x}=2xy\)、\(\dfrac{\partial f}{\partial y}=x^2\)。</p>` },
  grad: { t: '勾配', ch: 'va-01', at: '#s2', k: 'グラディエント ナブラ', g: String.raw`
    \[\nabla U=\left(\frac{\partial U}{\partial x},\ \frac{\partial U}{\partial y},\ \frac{\partial U}{\partial z}\right)\]
    <p>それぞれの向きの傾き（<b>偏微分</b>）を並べたベクトル。\(U\) が最も急に増える向きを指し、長さがその傾きになる。</p>
    <p>地図の等高線でいえば、線に垂直で、上り坂の向きである。\(U=mgy\) なら \(\nabla U=(0,\ mg,\ 0)\)。</p>` },

  /* 力学 第7章で足したカード */
  conic: { t: '円錐曲線の極座標での式', ch: 'ca-06', at: '#s6', k: '楕円 放物線 双曲線 焦点 離心率', g: String.raw`
    \[r=\frac{\ell}{1+e\cos\theta}\]
    <p>一つの焦点から測った距離 \(r\) を、方角 \(\theta\) で表した式。\(0\le e\lt1\) なら楕円、\(e=1\) なら放物線、\(e\gt1\) なら双曲線になる。</p>
    <p>楕円では、最も近い所が \(\dfrac{\ell}{1+e}\)、最も遠い所が \(\dfrac{\ell}{1-e}\)。足すと \(2a\)、かけると \(b^2\) なので、\(a=\dfrac{\ell}{1-e^2}\)、\(b=a\sqrt{1-e^2}\)。</p>` },

  /* 力学 第10章で足したカード */
  symdiag: { t: '対称行列の対角化', ch: 'la-04', at: '#s5', k: '固有値 固有ベクトル 直交', g: String.raw`
    <p>実数の対称行列 \(A\)（\(A_{ij}=A_{ji}\)）には、互いに垂直な固有ベクトルが、次元の数だけある。</p>
    \[A\,\boldsymbol e_i=\lambda_i\,\boldsymbol e_i\]
    <p>それらを座標の軸に選ぶと、行列は対角形になり、対角線には固有値 \(\lambda_i\) が並ぶ。たとえば \(\begin{pmatrix}2&1\\1&2\end{pmatrix}\) は、斜め45°の軸を選ぶと \(\begin{pmatrix}3&0\\0&1\end{pmatrix}\) になる。</p>` },

  /* 力学 補章1で足したカード */
  loglog: { t: '両対数グラフ', ch: 'ca-01', at: '#s7', k: '対数 べき乗 傾き', g: String.raw`
    <p>べき乗の関係 \(y=Cx^{\alpha}\) は、両辺の対数をとると</p>
    \[\log y=\alpha\log x+\log C\]
    <p>となる。横軸も縦軸も対数の目盛りにすると、<b>傾き \(\alpha\) の直線</b>になる。係数 \(C\) は、直線の高さを決める。</p>
    <p>一目盛りが10倍を表すので、とても小さい値から大きい値までを、一枚に描ける。</p>` },

  loglaw: { t: '対数と指数の微分関係', ch: 'de-02', at: '#s3', k: '対数微分', g: String.raw`
    \[\frac{\dot E}{E}=\dv{}{t}\ln E\]
    <p>「割合の変化」どうしが比例していれば、もとの量はべき乗の関係になる。
    \(\dfrac{\dot E}{E}=\alpha\dfrac{\dot k}{k}\) なら \(E\propto k^{\alpha}\)。</p>` },

  /* 解析力学 第1章で足したカード */
  multichain: { t: '多変数の連鎖律', ch: 'ca-05', at: '#s4', k: '全微分 合成関数', g: String.raw`
    \[\dv{}{t}f(x(t),y(t),t)=\frac{\partial f}{\partial x}\dot x+\frac{\partial f}{\partial y}\dot y+\frac{\partial f}{\partial t}\]
    <p>関数の中の変数がどれも時間で変わるときは、一つずつ動かした変化を、すべて足す。最後の項は、\(f\) の式に時刻がじかに入っているときだけ現れる。</p>
    <p>たとえば \(f=x^2y\) なら、\(\dot f=2xy\,\dot x+x^2\dot y\)。</p>` },

  /* 解析力学 第3章で足したカード */
  byparts: { t: '部分積分', ch: 'ca-04', at: '#s5', k: '積の微分 積分', g: String.raw`
    \[\int_a^bf\,\dot g\,\dd t=\Bigl[fg\Bigr]_a^b-\int_a^b\dot f\,g\,\dd t\]
    <p>積の微分 \((fg)'=\dot fg+f\dot g\) を積分し、移項したもの。微分の印を、一方からもう一方へ移せる。そのとき符号が変わり、両端の値が残る。</p>
    <p>\(g\) が両端で0なら、両端の項は消える。</p>` },

  /* 解析力学 第7章で足したカード */
  mixedpartial: { t: '偏微分の順番', ch: 'ca-05', at: '#s5', k: '偏微分', g: String.raw`
    \[\frac{\partial^2f}{\partial x\,\partial y}=\frac{\partial^2f}{\partial y\,\partial x}\]
    <p>どちらの変数で先に偏微分しても、結果は同じになる（2回の偏微分が連続な、ふつうの関数の場合）。</p>
    <p>\(f=x^2y^3\) なら、先に \(x\) で \(2xy^3\)、次に \(y\) で \(6xy^2\)。先に \(y\) で \(3x^2y^2\)、次に \(x\) で \(6xy^2\)。</p>
    <p>どちらの順番も、小さな長方形の四つの角の値を使った \(f(\text{右上})-f(\text{左上})-f(\text{右下})+f(\text{左下})\) を、面積で割ったものだからである。</p>` },

  /* 解析力学 第8章で足したカード */
  det2: { t: '2行2列の行列式', ch: 'la-03', at: '#s4', k: '行列', g: String.raw`
    \[\begin{vmatrix}a&b\\c&d\end{vmatrix}=ad-bc\]
    <p>二つのベクトル \((a,c)\) と \((b,d)\) が張る、平行四辺形の面積を表す。一つ目から二つ目へ左回りなら正、右回りなら負になる。</p>
    <p>行列で図形を変換すると、面積は \(ad-bc\) 倍になる。負なら、図形が裏返る。0なら、平面がつぶれて線になり、もとに戻せない。</p>` },

  /* 解析力学 第10章で足したカード */
  sepvar: { t: '偏微分方程式の変数分離', ch: 'pd-01', at: '#s6', k: '微分方程式', g: String.raw`<p>未知の関数を、一つずつの変数だけの関数の和（または積）と仮定して、方程式を分ける方法である。</p><p>たとえば \(f(x)=g(y)\) が、どの \(x\) と \(y\) でも成り立つとする。\(x\) だけを動かしても右辺は変わらないので、左辺も変わらない。だから、両辺とも同じ定数になる。</p><p>この定数を使って、\(f(x)=c\)、\(g(y)=c\) と、二つの簡単な方程式に分けられる。微分方程式の両辺に変数を集める「変数分離」とは、名前は同じだが、別の方法である。</p>` }
});
