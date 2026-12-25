# 力学 第10章：本文と解答の数値を、解説とは独立な方法（運動方程式の数値積分・細かく分けた和）で確かめる   python tools/verify/cm-10-answers.py
import math as M
G=9.8; ng=0
def show(n,a,b,tol=2e-2):
    global ng; ok=abs(a-b)<=tol*max(1e-300,abs(b)); ng+=not ok; print('OK ' if ok else 'NG ',n,'数値',float('%.4g'%a),'本文・解答',b)
X=lambda a,b:[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
D=lambda a,b:sum(p*q for p,q in zip(a,b))
def rk(f,y,h):
    a=f(y);b=f([u+h/2*k for u,k in zip(y,a)]);c=f([u+h/2*k for u,k in zip(y,b)]);d=f([u+h*k for u,k in zip(y,c)])
    return [u+h/6*(p+2*q+2*r+s) for u,p,q,r,s in zip(y,a,b,c,d)]
# 球と棒の慣性モーメント（細かく分けて足す）
n=4000; show('球',sum(.5*(1-z*z)**2 for z in [-1+2*(i+.5)/n for i in range(n)])/sum(1-z*z for z in [-1+2*(i+.5)/n for i in range(n)]),.4,1e-4); show('棒',sum(((i+.5)/n-.5)**2 for i in range(n))/n,1/12,1e-4)
# こま：軸の向きの運動方程式を解き、公式の首振りと比べる
def top(rev,deg=25,T=3.,I3=4.5e-4,I1=1.825e-3,gl=.392,steady=False):
    w=2*M.pi*rev; t0=M.radians(deg); y=[M.sin(t0),0,M.cos(t0),0,gl/(I3*w)*M.sin(t0) if steady else 0,0]; az=last=0; t=0; h=2e-4; low=deg
    def f(y):
        e,u=y[:3],y[3:]; N=[gl*z for z in X(e,[0,0,-1])]; a=X([p-I3*w*q for p,q in zip(N,u)],e); s=D(u,u); return u+[p/I1-s*q for p,q in zip(a,e)]
    while t<T:
        y=rk(f,y,h); t+=h; a=M.atan2(y[1],y[0]); d=a-last; d+= -2*M.pi if d>M.pi else 2*M.pi if d<-M.pi else 0; az+=d; last=a; low=max(low,M.degrees(M.acos(max(-1,min(1,y[2])))))
        if y[2]<.28: return None,low
    return 2*M.pi*T/az,low
r=top(10); show('毎秒10回は倒れる',r[0] is None,1); r=top(25); print('   毎秒25回：最も傾いた角度',round(r[1])); a=top(50); b=top(100 if False else 80); c=2*M.pi*4.5e-4*2*M.pi/.392
show('50回の首振り',a[0],c*50,.06); show('80回の首振り',b[0],c*80,.03); show('50回の倒れこみは小さい',a[1]<40,1); print('   50回で最も傾いた角度',round(a[1]))
show('首振りの公式 おもちゃのこま',c*50,2.3,.05)
show('問1',.16+.3*.64/12,.176,1e-6); show('問3',.5*10*.09*10*M.pi/1.5,9.42,2e-3)
# 問4：摩擦力を未知として、滑らない条件つきで坂を転がす
th=.3; a=G*M.sin(th)/1.4; s=1/M.sin(th); show('問4',M.sqrt(2*a*s),3.742,1e-3); show('輪',M.sqrt(G),3.1,.02)
y=[M.pi/2,0]
while y[0]>0: y=rk(lambda y:[y[1],-1.5*G*M.sin(y[0])],y,1e-4)
show('問5',-y[1],5.422,1e-3); I=.5*.2*.0025; show('問6',2*M.pi*I*100*M.pi/(.2*G*.04),6.29,2e-3); show('問7',G/4,2.45,1e-6)
y=[.02,0]; t=0
while y[0]>0: y=rk(lambda y:[y[1],-1.5*G*M.sin(y[0])],y,1e-4); t+=1e-4
show('問8',4*t,1.639,2e-3); show('脚',2*M.pi*M.sqrt(2*.9/3/G),1.6,.03); show('同じ周期の糸',2/3,.67,.01)
v,w=8.,0.; f=.3
while v>w: v-=f*1e-4; w+=2.5*f*1e-4
show('問9',v,5.714,1e-3)
# 問10：オイラーの方程式をそのまま解き、育つ割合を測る
I=[5689,22564,28125]; W=4*M.pi; e=1e-7; f=lambda w:[(I[1]-I[2])*w[1]*w[2]/I[0],(I[2]-I[0])*w[2]*w[0]/I[1],(I[0]-I[1])*w[0]*w[1]/I[2]]; y=[e,W,-e]; t=0; r=[]
while t<1.2:
    y=rk(f,y,1e-4); t+=1e-4
    if abs(t-.6)<5e-5 or abs(t-1.1)<5e-5: r.append(M.log(abs(y[0])))
show('問10',M.log(10)/((r[1]-r[0])/.5),.239,5e-3)
for k,nm in ((0,'縦'),(2,'厚さ')):
    y=[1e-3]*3; y[k]=W; m=0
    for i in range(40000): y=rk(f,y,1e-4); m=max(m,*[abs(q) for j,q in enumerate(y) if j!=k])
    show(nm+'の軸は安定',m<.01,1)
n=2*M.pi/3.156e7; o=1.5*n*n/7.292e-5*.00327*M.cos(M.radians(23.4)); show('問11 太陽',o,2.45e-12,5e-3); show('問11',2*M.pi/(3.2*o)/3.156e7/1e3,25.4,5e-3); show('観測の1年あたり',360/26000,.014,.02)
show('月と太陽の比',(7.342e22/3.844e8**3)/(1.989e30/1.496e11**3),2.2,.02); show('水素の首振り',42.58e6,4300e4,.01)
for c in (1,.5,.4):   # 滑らずに転がるのに要る摩擦力／垂直抗力を、並進と回転の式から（質量・半径・gは1）
    th=.5; a=M.sin(th)/(1+c); show('要る摩擦係数',(M.sin(th)-a)/M.cos(th),M.tan(th)/(1+1/c),1e-9)
print('NG',ng); raise SystemExit(ng>0)
