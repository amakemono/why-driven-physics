# 力学 第8章：本文と解答の数値を、解説とは独立な方法（慣性系で解いてから見直す・数値積分）で確かめる   python tools/verify/cm-08-answers.py
import math as M
G=9.8; W=2*M.pi/86164.1; RE=6.378e6; rad=M.radians; ng=0
def show(n,a,b,tol=2e-2):
    global ng; ok=abs(a-b)<=tol*max(1e-300,abs(b)); ng+=not ok; print('OK ' if ok else 'NG ',n,'数値',float('%.4g'%a),'本文・解答',b)
def rk(f,y,h):
    a=f(y);b=f([u+h/2*k for u,k in zip(y,a)]);c=f([u+h/2*k for u,k in zip(y,b)]);d=f([u+h*k for u,k in zip(y,c)])
    return [u+h/6*(p+2*q+2*r+s) for u,p,q,r,s in zip(y,a,b,c,d)]
show('自転',W,7.29e-5,2e-3); show('赤道の遠心力',RE*W*W,.034); show('重力との比',RE*W*W/G,.0035,.02); show('60kgの人',60*RE*W*W/G*1000,200,.05); show('重くなる',60*10.8/9.8,66)
f=2*W*M.sin(rad(35)); show('f',f,8.4e-5); show('20m/s',f*20,.0017,.02); show('重力との比',G/(f*20),6000,.05); show('1/f 時間',1/f/3600,3,.12)
g=(9.832-9.780)/9.832; show('赤道の軽さ',g,.005,.08); show('赤道のふくらみ km',6378.1-6356.8,21)
show('パリ',23.934/M.sin(rad(48.85)),32,.02); show('東京',23.934/M.sin(rad(35.7)),41,.01)
# フーコー：回る座標で、コリオリ力つきの振り子を解き、振れる向きの回る速さを見る（自転を速くして比べる）
O=.02; y=[1,0,0,0]; t=0; w2=G/1.0
fn=lambda y:[y[2],y[3],-w2*y[0]+2*O*y[3],-w2*y[1]-2*O*y[2]]
best=[]
while t<60:
    p=y; y=rk(fn,y,.002); t+=.002; r=M.hypot(y[0],y[1])
    if (p[0]*p[2]+p[1]*p[3])>0>=(y[0]*y[2]+y[1]*y[3]): best.append((t,M.atan2(y[1],y[0])))
s=[(a,b) for a,b in best if -M.pi/2<b<=.05]; show('フーコーの回る速さ',-(s[-1][1]-s[0][1])/(s[-1][0]-s[0][0]),O,.01)
show('問1',60*11,660); show('問3',G*M.tan(rad(6)),1.03,1e-3); show('問4',2*M.pi*M.sqrt(RE/G)/60,84.5,2e-3); show('問4 倍率',1436/84.5,17,.01)
# 問5：慣性系で直進させ、回る地面から見る（極の台を角速度 Ωsinφ で回す）
w=W*M.sin(rad(35))
y=[0,0,40,0]
for i in range(4500): y=rk(lambda y:[y[2],y[3],2*w*y[3],-2*w*y[2]],y,1e-4)
show('問5 数値積分',-y[1]*1e3,.339,5e-3); show('砲弾：20 kmを60秒',.5*f*(20000/60)*3600,50,.02)
show('問6',M.sqrt(G/100)*60/2/M.pi,2.99,2e-3); show('歩く',2*M.sqrt(G/100),.63,.01); show('体重比',.626/G,.06,.07); show('問7',(4*M.pi*.1)**2/2/G*100,8.06,2e-3); show('問8',400/2e5/1.2/f,19.9,3e-3)
# 問9：慣性系で、管が横へ押す球を解く
y=[.1,0]; t=0
while y[0]<1: y=rk(lambda y:[y[1],4*y[0]],y,1e-4); t+=1e-4
show('問9',t,1.497,1e-3)
# 問10：慣性系で、中心へ向かう一様でない重力のもとで落とす（赤道面と軸の成分をもつ立体の計算）
ph=rad(35); r0=[RE*M.cos(ph),0,RE*M.sin(ph)]; up=[M.cos(ph),0,M.sin(ph)]; h=100; p=[a+h*b for a,b in zip(r0,up)]; v=[0,W*p[0],0]; gm=G*RE*RE
F=lambda y:y[3:]+[-gm*q/(y[0]**2+y[1]**2+y[2]**2)**1.5 for q in y[:3]]; y=p+v; t=0
while sum(q*q for q in y[:3])>RE*RE: y=rk(F,y,1e-4); t+=1e-4
show('問10',(y[1]*M.cos(W*t)-y[0]*M.sin(W*t))*100,1.8,.02); show('問10 速さの差',W*100*M.cos(ph),.0060,.01)
show('問11',2*M.pi/f/3600,20.87,2e-3); show('問11 半径',.2/f,2.4e3)
show('回転の横成分／重力',9.8/(2*7.292e-5*20),3360,.01)
print('NG',ng); raise SystemExit(ng>0)
