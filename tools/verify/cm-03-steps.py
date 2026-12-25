# 力学 第3章：本文と解説の式変形で、隣り合う行が等しいことを数値で確かめる   python tools/verify/cm-03-steps.py
from math import *
import random
ok=0
def eq(n,*v,t=1e-6):
    global ok
    for a,b in zip(v,v[1:]): assert abs(a-b)<=t*max(1,abs(a),abs(b)),(n,v)
    ok+=1
D=lambda f,t,h=1e-5:(f(t+h)-f(t-h))/(2*h)
def quad(f,a,b,n=4000): h=(b-a)/n; return h*sum(f(a+h*(i+.5)) for i in range(n))
R=random.Random(3)
for _ in range(30):
    u=lambda a=.3,b=2.5:R.uniform(a,b); m,g,c,b,h,t=u(),u(),u(),u(),u(),u(.1,2)
    # 落下
    eq('自由落下',g*sqrt(2*h/g),sqrt(2*g*h)); V=sqrt(m*g/c); T=V/g; eq('つり合い',m*g-c*V*V,0); v=V*u(0,.95)/1
    if v<V: eq('書きかえ',(m*g-c*v*v)/m,g*(1-v*v/V/V)); s=v/V; eq('部分分数',1/(1-s*s),.5*(1/(1-s)+1/(1+s))); eq('積分',quad(lambda x:1/(1-x*x),0,s),.5*log((1+s)/(1-s)),t=1e-4)
    E=exp(2*t/T); s=(E-1)/(E+1); eq('tanh',(1+s)/(1-s),E,t=1e-5); eq('tanh2',s,(exp(t/T)-exp(-t/T))/(exp(t/T)+exp(-t/T)),tanh(t/T))
    f=lambda x:V*tanh(x/T); eq('解',m*D(f,t),m*g-c*f(t)**2)
    r,rw,ro,C,et=u(),u(),u(),u(),u(); eq('雨粒',4/3*pi*r**3*rw*g/(.5*C*ro*pi*r*r),8*rw*g*r/(3*C*ro)); eq('ストークス',4/3*pi*r**3*rw*g/(6*pi*et*r),2*rw*g*r*r/(9*et))
    W=m*g/b; ta=m/b; eq('τ',ta,W/g); f=lambda x:W*(1-exp(-x/ta)); eq('ねばりの解',m*D(f,t),m*g-b*f(t),-m*(f(t)-W)/ta)
    # 磁場：円の半径と周期が、成分の運動方程式を満たす
    q,B,v=u(),u(),u(); r=m*v/(q*B); P=2*pi*m/(q*B); eq('周期',2*pi*r/v,P); vx=lambda x:v*cos(2*pi*x/P); vy=lambda x:-v*sin(2*pi*x/P)
    eq('磁場x',m*D(vx,t),q*vy(t)*B); eq('磁場y',m*D(vy,t),-q*vx(t)*B); eq('中心向き',m*v*v/r,q*v*B)
    # 問題
    f=lambda x:3*(1-exp(-2*x)); eq('問1',D(f,t),6-2*f(t))
    v0=u(); eq('問7',quad(lambda x:x/(1+x*x/V/V),0,v0),V*V/2*log(1+v0*v0/V/V),t=1e-4)
    mu,th=u(.1,.5),u(1,6); F=lambda x:exp(mu*x); eq('問10',D(F,th),mu*F(th),t=1e-5); d=1e-4; eq('問10 垂直',(1*sin(d/2)+(1+mu*d)*sin(d/2))/d,1,t=1e-3)
    Ey=u(); k=Ey/B; w=q*B/m; ux=lambda x:-k*cos(w*x); uy=lambda x:k*sin(w*x); vx=lambda x:k+ux(x); eq('問11x',m*D(vx,t),q*B*uy(t)); eq('問11y',m*D(uy,t),q*Ey-q*B*vx(t),-q*B*ux(t))
print('OK',ok,'組')
