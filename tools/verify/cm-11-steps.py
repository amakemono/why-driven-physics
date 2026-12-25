# 力学 第11章：式変形で、隣り合う行が等しいことを乱数で確かめる   python tools/verify/cm-11-steps.py
from math import *
import random
ok=0
def eq(n,*v,t=1e-9):
    global ok
    for a,b in zip(v,v[1:]): assert abs(a-b)<=t*max(1,abs(a),abs(b)),(n,v)
    ok+=1
X=lambda a,b:[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
S=lambda vs:[sum(c) for c in zip(*vs)]
R=random.Random(12); u=lambda a=.3,b=2.:R.uniform(a,b); V=lambda:[R.uniform(-1,1) for _ in range(3)]
for _ in range(30):
    r=[V() for _ in range(4)]; F=[V() for _ in range(3)]; F.append([-c for c in S(F)]); a=V()
    for p,q in zip(S([X([x-y for x,y in zip(z,a)],f) for z,f in zip(r,F)]),S([X(z,f) for z,f in zip(r,F)])): eq('測る点',p,q)
    m=[u() for _ in r]; g=V(); M=sum(m); C=[sum(k*z[i] for k,z in zip(m,r))/M for i in range(3)]
    for p,q in zip(S([X(z,[k*c for c in g]) for z,k in zip(r,m)]),X(C,[M*c for c in g])): eq('重力のトルク',p,q)
    ml,Mp,s,th,L=u(),u(),u(0,1),u(.6,1.4),u(); W=(ml/2+s*Mp)*9.8/tan(th); eq('はしご',W*L*sin(th),ml*9.8*L/2*cos(th)+Mp*9.8*s*L*cos(th)); eq('条件',W/((ml+Mp)*9.8),(ml/2+s*Mp)/(ml+Mp)/tan(th))
    h1,h2=u(),u(); k2=h1*h2; eq('支点',(k2+h1*h1)/h1,(k2+h2*h2)/h2,h1+h2); eq('整理',k2*(h2-h1),h1*h2*(h2-h1))
    k,h=u(),u(); eq('問10',(k*k+h*h)/h,k*k/h+h,(k/sqrt(h)-sqrt(h))**2+2*k)
    al=u(.2,1.5); mm,A=u(),u(); eq('問5',2*mm*A*A/(2*mm*9.8*A*sin(al)),A/(9.8*sin(al)))
    n=R.randint(1,9); eq('問9',((n-1)*0+L/2)/n,L/(2*n))
print('OK',ok,'組')
