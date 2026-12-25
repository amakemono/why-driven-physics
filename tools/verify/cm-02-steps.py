# 力学 第2章：本文と解説の式変形で、隣り合う行が等しいことを数値で確かめる   python tools/verify/cm-02-steps.py
from math import *
import random
ok=0
def eq(n,*v,t=1e-7):
    global ok
    for a,b in zip(v,v[1:]): assert abs(a-b)<=t*max(1,abs(a),abs(b)),(n,v)
    ok+=1
R=random.Random(2)
for _ in range(30):
    u=lambda a=.3,b=2.5:R.uniform(a,b); m1,m2,F,g,v,th,h=u(),u(),u(),u(5,12),u(),u(.1,1.4),u(.01,.2)
    a=F/(m1+m2); r=m2/(m1+m2)*F; eq('左の箱',m1*a,F-r); eq('右の箱',m2*a,r)
    a=m2/(m1+m2)*g; T=m1/(m1+m2)*m2*g; eq('台車',m1*a,T); eq('おもり',m2*a,m2*g-T)
    a=(m1-m2)/(m1+m2)*g; T=2*m1*m2/(m1+m2)*g; eq('問7 重い側',m1*a,m1*g-T); eq('問7 軽い側',m2*a,T-m2*g); eq('問7 T',m2*(g+a),T)
    t=2*v*sin(th)/g; eq('問8 着地',v*sin(th)*t-g*t*t/2,0); eq('問8 距離',v*cos(th)*t,2*v*v*sin(th)*cos(th)/g,v*v*sin(2*th)/g)
    n=R.randint(2,40); y=0; w=v
    for k in range(n): y+=w*h; w-=g*h
    eq('問11',y,v*n*h-g*n*(n-1)*h*h/2,n*h*(v-g*(n*h-h)/2)); eq('問11 着地',v-g*((2*v/g+h)-h)/2,0)
print('OK',ok,'組')
