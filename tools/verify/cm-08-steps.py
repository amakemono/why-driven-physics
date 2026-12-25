# 力学 第8章：本文と解説の式変形で、隣り合う行が等しいことを数値で確かめる   python tools/verify/cm-08-steps.py
from math import *
import random
ok=0
def eq(n,*v,t=1e-6):
    global ok
    for a,b in zip(v,v[1:]): assert abs(a-b)<=t*max(1,abs(a),abs(b)),(n,v)
    ok+=1
D=lambda f,x,h=1e-4:(f(x+h)-f(x-h))/(2*h)
D2=lambda f,x,h=1e-3:(-f(x+2*h)+16*f(x+h)-30*f(x)+16*f(x-h)-f(x-2*h))/12/h/h
def cross(a,b): return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
R=random.Random(8)
for _ in range(20):
    u=lambda a=.3,b=1.6:R.uniform(a,b); a,b,c,d,W,t=u(),u(),u(),u(),R.uniform(-1.5,1.5),u()
    r=lambda s:2+a*sin(b*s); q=lambda s:c*s+d*cos(s)          # 台の上の極座標
    th=lambda s:q(s)+W*s; rd,rdd=D(r,t),D2(r,t); qd,qdd=D(q,t),D2(q,t)
    ar=rdd-r(t)*(qd+W)**2; eq('a_r',ar,(rdd-r(t)*qd**2)-2*W*r(t)*qd-r(t)*W*W)
    at=r(t)*D2(th,t)+2*rd*D(th,t); eq('a_θ',at,(r(t)*qdd+2*rd*qd)+2*W*rd,t=1e-5)
    # 直交座標で、地面の加速度＝台の加速度＋2Ω×v'＋Ω×(Ω×r')（台の軸で書いて比べる）
    X=lambda s:[r(s)*cos(th(s)),r(s)*sin(th(s))]; Y=lambda s:[r(s)*cos(q(s)),r(s)*sin(q(s))]; O=[0,0,W]
    A=[D2(lambda s:X(s)[i],t) for i in (0,1)]; p=[*Y(t),0]; v=[D(lambda s:Y(s)[i],t) for i in (0,1)]+[0]; g=[D2(lambda s:Y(s)[i],t) for i in (0,1)]; c1,c2=cross(O,v),cross(O,cross(O,p))
    rot=[A[0]*cos(W*t)+A[1]*sin(W*t),-A[0]*sin(W*t)+A[1]*cos(W*t)]
    for i in (0,1): eq('回る座標',rot[i],g[i]+2*c1[i]+c2[i],t=1e-5)
    f=[-2*z for z in c1]; eq('仕事をしない',f[0]*v[0]+f[1]*v[1],0); eq('右へ',f[0],2*W*v[1]); eq('右へ2',f[1],-2*W*v[0]); eq('大きさ',hypot(*f),2*abs(W)*hypot(*v))
    ph=u(-1.5,1.5); O=[0,W*cos(ph),W*sin(ph)]; vv=[a,b,0]; z=[-2*k for k in cross(O,vv)]; eq('水平',z[0],2*W*sin(ph)*b); eq('水平2',z[1],-2*W*sin(ph)*a)
    G=9.8; z=[-2*k for k in cross(O,[0,0,-G*t])]; eq('問10',z[0],2*W*G*t*cos(ph)); x=lambda s:W*G*s**3*cos(ph)/3; eq('問10 積分',D2(x,t),2*W*G*t*cos(ph),t=1e-5)
    rr=lambda s:a/2*(exp(W*s)+exp(-W*s)); eq('問9',D2(rr,t),W*W*rr(t),t=1e-5); eq('問9 始め',D(rr,0),0); eq('問7',D(lambda s:W*W*s*s/2/G,t),t*W*W/G)
print('OK',ok,'組')
