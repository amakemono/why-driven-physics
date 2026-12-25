# 力学 第4章：本文と解説の式変形で、隣り合う行が等しいことを数値で確かめる   python tools/verify/cm-04-steps.py
from math import *
import random
ok=0
def eq(n,*v,t=1e-6):
    global ok
    for a,b in zip(v,v[1:]): assert abs(a-b)<=t*max(1,abs(a),abs(b)),(n,v)
    ok+=1
D=lambda f,x,h=1e-5:(f(x+h)-f(x-h))/(2*h)
def quad(f,a,b,n=4000): h=(b-a)/n; return h*sum(f(a+h*(i+.5)) for i in range(n))
R=random.Random(4)
for _ in range(20):
    u=lambda a=.3,b=2.5:R.uniform(a,b); m,k,g,x,a,b=u(),u(),u(5,12),u(),u(),u()
    v=lambda s:sqrt(2+sin(s)); eq('v dv/dx',m*v(x)*D(v,x),D(lambda s:m*v(s)**2/2,x))
    # 重力の仕事：でたらめな道 y(x)=... に沿って足しても、高さの差だけになる
    y=lambda s:a*sin(3*s)+b*s; eq('重力の仕事',quad(lambda s:-m*g*D(y,s),0,1),m*g*(y(0)-y(1)),t=1e-4)
    eq('ばね',-quad(lambda s:-k*s,0,x),k*x*x/2); eq('F=-dU/dx',-D(lambda s:k*s*s/2,x),-k*x)
    eq('打ち上げ',k*x*x/2,m*g*(k*x*x/(2*m*g))); eq('止まる距離',m*u()**0*x*x/2,(m*x*x/(2*k))*k)
    U=lambda s:3*s*s-s**3; eq('問2',D(U,x),3*x*(2-x)); eq('問2 2階',D(lambda s:6*s-3*s*s,x),6-6*x)
    h=2.5*a; eq('問8',g*h,g*a/2+2*g*a); eq('問10',2/3,2*(1-2/3))
    P=lambda X,Y:-a*X*Y; eq('問11x',-D(lambda s:P(s,b),x),a*b); eq('問11y',-D(lambda s:P(x,s),b),a*x)
    L=lambda s:(s*s-1)**2+.25*s+.25; eq('地形の図',-D(L,x),-4*x*(x*x-1)-.25)
print('OK',ok,'組')
