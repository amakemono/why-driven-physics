# 力学 第5章：本文と解答の数値を、解説とは独立な方法で確かめる   python tools/verify/cm-05-answers.py
import math as M
G=9.8; ng=0
def show(n,a,b,tol=2e-2):
    global ng; ok=abs(a-b)<=tol*max(1e-300,abs(b)); ng+=not ok; print('OK ' if ok else 'NG ',n,'数値',float('%.4g'%a),'本文・解答',b)
def rk(f,y,h):
    a=f(y);b=f([u+h/2*k for u,k in zip(y,a)]);c=f([u+h/2*k for u,k in zip(y,b)]);d=f([u+h*k for u,k in zip(y,c)])
    return [u+h/6*(p+2*q+2*r+s) for u,p,q,r,s in zip(y,a,b,c,d)]
v=M.sqrt(2*G); show('卵の速さ',v,4.4); show('卵の運動量',.06*v,.27); show('床の力',.06*v/.001,270); show('クッション',.06*v/.05,5,.08)
show('飛行士',2*6/120,.1); show('追突',1e4/2500,4); show('エネルギー前',.5e3*100,5e4); show('後',.5*2500*16,2e4)
# ひもを引く：直交座標で、中心を向く力だけ（目標の半径へゆっくり引く）を加えて運動方程式を解く
def pull(m,r0,v0,r1,T=60.):
    y=[r0,0,0,v0]; W=0; h=.0005; N=int(T/h)
    for i in range(N):
        tgt=r0+(r1-r0)*min(1,(i*h)/(T*.9)); 
        def f(y):
            r=M.hypot(y[0],y[1]); vr=(y[0]*y[2]+y[1]*y[3])/r; vt=(y[0]*y[3]-y[1]*y[2])/r; F=m*vt*vt/r+m*400*(r-tgt)+m*40*vr
            return [y[2],y[3],-F*y[0]/r/m,-F*y[1]/r/m]
        y=rk(f,y,h)
    return M.hypot(y[0],y[1]),M.hypot(y[2],y[3])
r,v=pull(1,.6,1,.3); show('ひもを半分に引いた速さ',v,2,5e-3)
r,v=pull(.2,.6,1,.2); show('問7 仕事',.1*(v*v-1),.8,5e-3); show('問7 力の比',(v*v/r)/(1/.6),27,1e-2)
a,b=1.1+7*.36,1.1+7*.0225; show('腕を広げた合計',a,3.6); show('縮めた合計',b,1.3,.04); show('腕の分',7*.36,2.5); show('腕の分2',7*.0225,.16); show('回転',1.5*a/b,4.3)
show('地球 近日点×速さ',1.471*30.3,1.521*29.3,5e-3)
# 面積速度：ケプラー以外の力でも一定か
for nm,F in (('引力',lambda r:-1/r**3),('ばね',lambda r:-1)):
    y=[1,0,0,.75]; A=[]
    for k in range(9):
        s=0
        for _ in range(550): p=y; y=rk(lambda z:[z[2],z[3],F(M.hypot(*z[:2]))*z[0],F(M.hypot(*z[:2]))*z[1]],y,.001); s+=(p[0]*y[1]-p[1]*y[0])/2
        A.append(s)
    show('面積 '+nm,min(A),max(A),1e-4)
show('問1',.3*20-.1*10,5); show('問3',.145*85/.001/1e3,12.325,1e-6); show('問4',.5*40*9/(.5*40*9+.5*60*4)*100,60,1e-6); show('問5',30*2/50,1.2)
# 問6：近日点から万有引力で飛ばし、遠日点での速さを見る（GM は 4π² AU³/年²、1 AU/年=4.74 km/s）
mu=4*M.pi**2; r=.59; vv=54/4.7405; E=vv*vv/2-mu/r; e=r*vv*vv/mu-1; ra=r*(1+e)/(1-e); show('問6 角運動量',54*.59/35,.91,5e-3); print('   （軌道から出した遠日点は %.0f 天文単位。数値が2桁なので目安）'%ra)
V=M.sqrt(2*G*.08); show('問8',2.01/.01*V,251.7,1e-3); show('問8 誤りの値',M.sqrt(2*G*.08*201),18,.02); show('弾のエネルギー',.5*.01*251.7**2,320,.02); show('めりこんだ後',2.01*G*.08,1.6,.02)
w=4*6/5; show('問9',18-.5*5*(.5*w)**2,3.6,1e-6)
# 問10：n個の粒の鎖が次々に着くとして、最後の1割の平均の力を、力積から求める
n=20000; t=lambda i:M.sqrt(2*(i/n)/G); i0=int(.98*n); imp=sum(M.sqrt(2*G*(i/n))/n for i in range(i0,n)); dt=t(n)-t(i0); show('問10',(imp/dt+.99*G)/G,3,.02)
L=7.3e22*3.8e8*1e3; show('問11 L',L,2.8e34); dL=L*(M.sqrt(1+.038/3.8e8*1e3)-1)/1e3; T=2*M.pi/7.3e-5; show('問11',86400*dL/(8e37*7.3e-5)*100*1e3,2.0,.2); show('Iω',8e37*7.3e-5,5.8e33)
show('4億年前の1日',365.25*24/400,22,.01)
show('卵の重さ',.06*G,.6,.03); show('クッションが押す力',.06*M.sqrt(2*G)/.05+.06*G,6,.03)
print('NG',ng); raise SystemExit(ng>0)
