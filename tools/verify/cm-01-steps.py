# 力学 第1章：本文と解説の式変形で、隣り合う行が等しいことを数値で確かめる   python tools/verify/cm-01-steps.py
from math import *
import random
ok=0
def eq(n,*v,t=1e-5):
    global ok
    for a,b in zip(v,v[1:]):
        a,b=(a if isinstance(a,(list,tuple)) else [a]),(b if isinstance(b,(list,tuple)) else [b])
        assert all(abs(p-q)<=t*max(1,abs(p),abs(q)) for p,q in zip(a,b)),(n,v)
    ok+=1
D=lambda f,t,h=1e-5:(f(t+h)-f(t-h))/(2*h)
D2=lambda f,t,h=1e-3:(-f(t+2*h)+16*f(t+h)-30*f(t)+16*f(t-h)-f(t-2*h))/(12*h*h)
V=lambda F,d,t:[d(lambda s:F(s)[i],t) for i in (0,1)]
R=random.Random(1)
for _ in range(40):
    u=lambda a=.3,b=2.5:R.uniform(a,b); b,t,d,a,v0,x0=u(),u(),u(.01,.5),u(-2,2) or 1,u(),u()
    eq('平均の速さ',(b*(t+d)**2-b*t*t)/d,(2*b*t*d+b*d*d)/d,2*b*t+b*d); eq('速度',D(lambda s:b*s*s,t),2*b*t)
    x=lambda s:x0+v0*s+a*s*s/2; v=v0+a*t; eq('一定の加速度',D(x,t),v); eq('加速度',D2(x,t),a)
    if abs(a)>.05: eq('時間を消す',x(t)-x0,.5*(2*v0+a*t)*t,.5*(v0+v)*t,(v*v-v0*v0)/(2*a))
    r,w=u(),u(); P=lambda s:(r*cos(w*s),r*sin(w*s)); vel=[-r*w*sin(w*t),r*w*cos(w*t)]; eq('円の速度',V(P,D,t),vel); eq('円の加速度',V(P,D2,t),[-w*w*q for q in P(t)]); eq('大きさ',hypot(*V(P,D2,t)),r*w*w,hypot(*vel)**2/r)
    # 極座標：適当な r(t), θ(t) で、直交座標の2回微分と比べる
    c=[u() for _ in range(6)]; rr=lambda s:3+c[0]*s+c[1]*sin(c[2]*s); th=lambda s:c[3]*s+c[4]*s*s/5; X=lambda s:(rr(s)*cos(th(s)),rr(s)*sin(th(s)))
    er=(cos(th(t)),sin(th(t)));et=(-er[1],er[0]); q,r1,r2,t1,t2=rr(t),D(rr,t),D2(rr,t),D(th,t),D2(th,t)
    eq('矢印r',V(lambda s:(cos(th(s)),sin(th(s))),D,t),[t1*z for z in et]); eq('矢印θ',V(lambda s:(-sin(th(s)),cos(th(s))),D,t),[-t1*z for z in er])
    eq('極 速度',V(X,D,t),[r1*e+q*t1*f for e,f in zip(er,et)]); eq('極 加速度',V(X,D2,t),[(r2-q*t1**2)*e+(q*t2+2*r1*t1)*f for e,f in zip(er,et)])
    A=V(X,D2,t);W=V(X,D,t); eq('速さの変化',D(lambda s:sum(z*z for z in V(X,D,s)),t,1e-4),2*(A[0]*W[0]+A[1]*W[1]),t=1e-3)
    h,S=u(),u(); f=lambda s:hypot(h,S*s); g=lambda s:atan2(h,S*s); eq('飛行機1',f(t)*D(f,t),S*S*t); eq('飛行機2',D(f,t)**2+f(t)*D2(f,t),S*S,D(f,t)**2+f(t)**2*D(g,t)**2); eq('飛行機3',D2(f,t),f(t)*D(g,t)**2)
    # 問題
    eq('問1',D(lambda s:s**3-6*s*s+9*s,t),3*(t-1)*(t-3)); eq('問2',V(lambda s:(cos(w*s),sin(w*s)),D2,t),[-w*w*cos(w*t),-w*w*sin(w*t)])
    q=u(.2,1.3); G=9.8; xx=v0*t*cos(q); eq('問7',v0*t*sin(q)-G*t*t/2,xx*tan(q)-G/(2*v0**2*cos(q)**2)*xx**2); eq('問7 距離',v0*cos(q)*2*v0*sin(q)/G,v0**2*sin(2*q)/G)
    k=u(); C=lambda s:k*s**3; eq('問11B',(b*(t+d)**2-b*(t-d)**2)/(2*d),2*b*t); eq('問11 A',(C(t+2*d)-C(t))/(2*d),3*k*t*t+6*k*t*d+4*k*d*d); eq('問11 B',(C(t+d)-C(t-d))/(2*d),3*k*t*t+k*d*d)
print('OK',ok,'組')
