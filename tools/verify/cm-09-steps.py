# 力学 第9章：本文と解説の式変形で、隣り合う行が等しいことを数値で確かめる   python tools/verify/cm-09-steps.py
from math import *
import random
ok=0
def eq(n,*v,t=1e-6):
    global ok
    for a,b in zip(v,v[1:]): assert abs(a-b)<=t*max(1,abs(a),abs(b)),(n,v)
    ok+=1
R=random.Random(9)
for _ in range(25):
    u=lambda a=.3,b=2.5:R.uniform(a,b); m1,m2,v1,v2,F,e=u(),u(),u(),u(-2,2),u(),u(0,1); M=m1+m2; mu=m1*m2/M
    eq('相対加速度',F/m1+F/m2,F/mu); V=(m1*v1+m2*v2)/M; w=[(1+e)*V-e*q for q in (v1,v2)]
    eq('重心から見て',w[0],V-e*(v1-V)); eq('運動量',m1*v1+m2*v2,m1*w[0]+m2*w[1]); eq('はね返り',w[1]-w[0],e*(v1-v2))
    K=m1*v1**2/2+m2*v2**2/2; K2=m1*w[0]**2/2+m2*w[1]**2/2; eq('分け方',K,M*V*V/2+mu*(v1-v2)**2/2); eq('失う分',K-K2,(1-e*e)*mu*(v1-v2)**2/2)
    eq('移る割合',m2*(2*m1*v1/M)**2/2/(m1*v1**2/2),4*m1*m2/M**2)
    s=u(-.95,.95); n=(sqrt(1-s*s),-s); k=v1*n[0]; a=(v1-k*n[0],-k*n[1]); b=(k*n[0],k*n[1]); eq('直角',a[0]*b[0]+a[1]*b[1],0); eq('エネルギー',v1**2,sum(q*q for q in a+b)); eq('2乗',v1**2,sum(q*q for q in a+b)+2*(a[0]*b[0]+a[1]*b[1]))
    # ロケット：小さく分けて吹き出し、対数の式と比べる
    m0,ue=u(2,5),u(); m=m0; v=0; N=20000; d=(m0-1)/N
    for _i in range(N): v+=ue*d/(m-d/2); m-=d
    eq('ロケット',v,ue*log(m0/1),t=1e-5)
    r1,r2=[(u(-2,2),u(-2,2)) for _ in '12']; c=u(-2,2); f=(c*(r1[0]-r2[0]),c*(r1[1]-r2[1])); X=lambda a,b:a[0]*b[1]-a[1]*b[0]; g=(-f[0],-f[1])
    eq('中の力のトルク',X(r1,f)+X(r2,g),X((r1[0]-r2[0],r1[1]-r2[1]),f),0)
    eq('問7',1+2*e/(1-e) if e<.99 else 0,(1+e)/(1-e) if e<.99 else 0)
    if m2<m1:
        U=m2/M*v1; Vc=m1/M*v1; eq('問10',max(atan2(U*sin(q/2000),Vc+U*cos(q/2000)) for q in range(6284)),asin(m2/m1),t=1e-5)
print('OK',ok,'組')
