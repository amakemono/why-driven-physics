# 力学 第10章：本文と解説の式変形で、隣り合う行が等しいことを数値で確かめる   python tools/verify/cm-10-steps.py
from math import *
import random
ok=0
def eq(n,*v,t=1e-6):
    global ok
    for a,b in zip(v,v[1:]): assert abs(a-b)<=t*max(1,abs(a),abs(b)),(n,v)
    ok+=1
X=lambda a,b:[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
dot=lambda a,b:sum(p*q for p,q in zip(a,b))
def quad(f,a,b,n=2000): h=(b-a)/n; return h*sum(f(a+h*(i+.5)) for i in range(n))
R=random.Random(10); u=lambda a=.3,b=2.5:R.uniform(a,b)
for _ in range(20):
    M,Rr,h,g=u(),u(),u(),9.8
    eq('円板',quad(lambda r:r*r*2*M*r/Rr**2,0,Rr),M*Rr*Rr/2,t=1e-5)
    ps=[(u(),[u(-2,2) for _ in range(3)]) for _ in range(6)]; mt=sum(m for m,_ in ps); G=[sum(m*r[i] for m,r in ps)/mt for i in range(3)]; q=[(m,[r[i]-G[i] for i in range(3)]) for m,r in ps]
    eq('平行軸',sum(m*((r[0]-h)**2+r[1]**2) for m,r in q),sum(m*(r[0]**2+r[1]**2) for m,r in q)+mt*h*h)
    w=[u(-2,2) for _ in range(3)]; L=[0]*3
    for m,r in ps: l=X(r,X(w,r)); L=[a+m*b for a,b in zip(L,l)]
    T=[[sum(m*((dot(r,r) if i==j else 0)-r[i]*r[j]) for m,r in ps) for j in range(3)] for i in range(3)]
    for i in range(3): eq('慣性テンソル',L[i],dot(T[i],w),sum(m*(dot(r,r)*w[i]-dot(r,w)*r[i]) for m,r in ps))
    c=u(0,1); v=sqrt(2*g*h/(1+c)); eq('転がる',M*g*h,.5*M*v*v+.5*c*M*Rr**2*(v/Rr)**2)
    th,ell,om,I=u(.2,1.4),u(),u(),u(); r=[ell*sin(th),0,ell*cos(th)]; N=X(r,[0,0,-M*g]); eq('トルクの大きさ',sqrt(dot(N,N)),M*g*ell*sin(th)); eq('真横',N[0],0); eq('真横2',N[2],0); O=M*g*ell/(I*om); eq('首振り',O*I*om*sin(th),sqrt(dot(N,N)))
    I1,I2,I3=u(),u(),u(); w1,w2,w3=u(-2,2),u(-2,2),u(-2,2); W=[w1,w2,w3]; LL=[I1*w1,I2*w2,I3*w3]; d=[-z for z in X(W,LL)]
    eq('オイラー1',d[0],(I2-I3)*w2*w3); eq('オイラー2',d[1],(I3-I1)*w3*w1); eq('オイラー3',d[2],(I1-I2)*w1*w2)
    eq('ずれ',(I3-I1)*w1*(I1-I2)*w1*w2/I3/I2,-(I1-I2)*(I1-I3)/(I2*I3)*w1**2*w2)
    m1,m2=u(2,3),u(.5,2); a=(m1-m2)*g/(m1+m2+M/2); T1,T2=m1*(g-a),m2*(g+a); eq('問7',.5*M*Rr**2*a/Rr,(T1-T2)*Rr)
print('OK',ok,'組')
