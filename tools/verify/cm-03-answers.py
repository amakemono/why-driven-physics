# 力学 第3章：本文と解答の数値を、解説とは独立な方法（数値積分・直接代入）で確かめる   python tools/verify/cm-03-answers.py
import math as M
G,ETA,RHO=9.8,1.8e-5,1.2; ng=0
def show(n,a,b,tol=2e-2):
    global ng; ok=abs(a-b)<=tol*max(1e-300,abs(b)); ng+=not ok; print('OK ' if ok else 'NG ',n,'数値',float('%.4g'%a),'本文・解答',b)
def rk(f,y,t1,n=20000):
    h=t1/n
    for _ in range(n):
        a=f(y);b=f([u+h/2*k for u,k in zip(y,a)]);c=f([u+h/2*k for u,k in zip(y,b)]);d=f([u+h*k for u,k in zip(y,c)])
        y=[u+h/6*(p+2*q+2*r+s) for u,p,q,r,s in zip(y,a,b,c,d)]
    return y
def until(f,y,stop,h):                       # stop(y) になるまで進め、(時刻, y) を返す
    t=0
    while not stop(y): y=rk(f,y,h,1);t+=h
    return t,y
# 本文
t,y=until(lambda y:[y[1],G],[0,0],lambda y:y[0]>=2000,1e-3);show('重力だけで2km',y[1],198,.005);show('時速',y[1]*3.6,710,.01)
vt=lambda d:(lambda r:M.sqrt(4/3*M.pi*r**3*1000*G/(.5*.5*RHO*M.pi*r*r)))(d/2000)
for d,v in((1,4.7),(2,6.6),(3,8.1),(5,10.4)): show(f'雨粒 {d}mm',vt(d),v,.01)
V=vt(2);tau=V/G;show('τ',tau,.67,.01);f=lambda y:[y[1],G*(1-(y[1]/V)**2)]
for k,p in((1,.76),(2,.96),(3,.995)): show(f'{k}τ の割合',rk(f,[0,0],k*tau)[1]/V,p,.006)
show('3τ で落ちる距離',rk(f,[0,0],3*tau)[0],10,.05)
r=1e-5;m=4/3*M.pi*r**3*1000;b=6*M.pi*ETA*r;show('雲の粒',rk(lambda y:[y[1],G-b/m*y[1]],[0,0],40*m/b)[1],.012,.02);show('1km落ちる時間(日)',1000/.0121/86400,1,.06)
show('雲の粒に2乗の式',vt(.02),.7,.07);show('10分で',vt(.02)*600,400,.02);show('見誤り(倍)',vt(.02)/.0121,50,.12)
show('Re 雲',RHO*.0121*2e-5/ETA,.02,.25);show('Re 雨',RHO*6.6*2e-3/ETA,900,.03);show('カップ4枚/1枚',M.sqrt(4),2)
show('分子の衝突(桁)',M.log10(2.5e25*470/4*4*M.pi*1e-6),22.5,.01)
q,mp=1.602e-19,1.673e-27;w=q*5e-5/mp
t,y=until(lambda y:[y[2],y[3],w*y[3],-w*y[2]],[0,0,0,4e5],lambda y:y[3]<0,1e-7);show('陽子の円の半径',y[0]/1,84,.01)   # 四分の一周で、横に半径だけ進む
print('   1周(ms)',4*t*1e3)
# 問題
show('問1',rk(lambda y:[6-2*y[0]],[0],.8)[0],3*(1-M.exp(-1.6)),1e-6)
t,_=until(lambda y:[1-y[0]**2],[0],lambda y:y[0]>=.99,1e-4);show('問2',t,2.647,1e-3)
show('問3',(M.sqrt(1/5.0**4)/M.sqrt(1/55**4)),121,1e-6)
r=5e-6;m=4/3*M.pi*r**3*1000;b=6*M.pi*ETA*r;show('問4 分',2/(m*G/b)/60,11.02,.005)
show('問5',(60*1.5+60*G)/G,69.2,.002)
c,s=M.cos(M.pi/6),M.sin(M.pi/6);t,y=until(lambda y:[y[1],G*s-.2*G*c],[0,0],lambda y:y[0]>=4,1e-4);show('問6',y[1],5.06,.002)
f=lambda y:[y[1],-G-G*y[1]*abs(y[1])/1600];t,y=until(f,[0,40],lambda y:y[1]<=0,1e-4);show('問7 高さ',y[0],56.6,.002);H=y[0]
t2,y=until(f,[H,0],lambda y:y[0]<=0,1e-4);show('問7 戻る速さ',-y[1],28,.02);print('   上り',t,'下り',t2)
v=1e-3/9.18;lo,hi=1e-8,1e-4
for _ in range(80):
    r=(lo+hi)/2;lo,hi=(r,hi) if 4/3*M.pi*r**3*900*G/(6*M.pi*ETA*r)<v else (lo,r)
show('問8 半径',r,1e-6,.01);show('問8 倍数',4/3*M.pi*r**3*900*G/7.69e4/1.6e-19,3,.01)
def half(m,q=1.6e-19,B=.1,v=1e5):
    w=q*B/m;n=20000;y=rk(lambda y:[y[2],y[3],w*y[3],-w*y[2]],[0,0,0,v],M.pi/w,n);return y[0]
u=1.66e-27;show('問9 cm',(half(14*u)-half(12*u))*100,4.15,.002);show('問9 直径12',half(12*u)*100,25,.02);show('問9 直径14',half(14*u)*100,29,.01)
N=200000;T=1.
for i in range(N): T+=.3*T*6*M.pi/N
show('問10',T,285.6,.001);show('問10 トン',60*T/1000,17,.02)
y=[0.,0.];mx=0
for i in range(4000): y=rk(lambda y:[y[1],1-y[0]],y,.002,1);mx=max(mx,M.hypot(*y))
show('問11',mx,2,1e-4)
show('3τの間に落ちる距離',6.6*.67*M.log(M.cosh(3)),10,.05); show('空気の浮力の割合の逆数',1000/1.2,800,.06); show('砂粒の浮力の割合',1/2.65,.4,.07)
print('NG',ng)
