# 解析力学 第3章：式変形の検算（文字に数を入れ、隣り合う行が等しいかを調べる）   python tools/verify/am-03-steps.py
import random
from math import sin,cos,exp,pi
R=random.Random(3); u=lambda a=.3,b=2.:R.uniform(a,b); ok=0
def eq(n,*v,t=1e-5):
    global ok
    for a,b in zip(v,v[1:]): assert abs(a-b)<=t*max(1,abs(a),abs(b)),(n,v)
    ok+=1
d=lambda f,x,h=1e-4:(f(x+h)-f(x-h))/(2*h)
def I(f,a,b,n=400): h=(b-a)/n; return h/3*sum((1 if i in(0,n) else 4 if i%2 else 2)*f(a+i*h) for i in range(n+1))
def EL(L,q,v,a,t0=0,h=1e-4):
    P=lambda t:d(lambda w:L(q+v*(t-t0)+a*(t-t0)**2/2,w,t),v+a*(t-t0)); return d(P,t0,1e-3)-d(lambda z:L(z,v,t0),q)
for _ in range(30):
    m,g,c,T=u(),u(),u(),u(); x=lambda t:c*t*(T-t); v=lambda t:c*(T-2*t)
    eq('投げる：運動',I(lambda t:m/2*v(t)**2,0,T),m*c*c*T**3/6); eq('投げる：位置',I(lambda t:m*g*x(t),0,T),m*g*c*T**3/6)
    S=lambda c:m*T**3/6*(c*c-g*c); eq('最小',d(S,g/2),0); eq('最小値',S(g/2),-m*g*g*T**3/24)
    a,b,h,X=u(),u(),u(),u(); U=lambda x:x**3+g*x; F=lambda x:m/2*((x-a)/h)**2*h+m/2*((b-x)/h)**2*h-U(x)*h
    eq('一点をずらす',d(F,X),m*(X-a)/h-m*(b-X)/h-d(U,X)*h,-h*(m/h*((b-X)/h-(X-a)/h)+d(U,X)),t=1e-4)
    # 変分：L=q'^2 q^2/2 - q^3、q=1+sin t、η=t(T-t)e^t
    L=lambda q,w,t=0:w*w*q*q/2-q**3; q=lambda t:1+sin(t); w=lambda t:cos(t); e=lambda t:t*(T-t)*exp(t); ed=lambda t:d(e,t)
    s=d(lambda k:I(lambda t:L(q(t)+k*e(t),w(t)+k*ed(t)),0,T),0); Lq=lambda t:d(lambda z:L(z,w(t)),q(t)); Lw=lambda t:w(t)*q(t)**2
    eq('変分',s,I(lambda t:Lq(t)*e(t)+Lw(t)*ed(t),0,T),I(lambda t:(Lq(t)-d(Lw,t))*e(t),0,T),t=1e-4)
    A,W,n=u(),u(),R.randint(1,3); eq('振動子の作用',I(lambda t:m/2*(A*n*pi/T*cos(n*pi*t/T))**2-m/2*W*W*(A*sin(n*pi*t/T))**2,0,T),m*A*A*T/4*(n*n*pi*pi/T/T-W*W))
    x0,v0,V,t0=u(),u(),u(),u(); eq('動く人',m/2*(v0-V)**2,m/2*v0*v0-m*V*v0+m/2*V*V,m/2*v0*v0+d(lambda t:-m*V*(x0+v0*(t-t0))+m/2*V*V*t,t0))
    G,k,ac=u(),u(),u(); eq('問7',EL(lambda q,w,t:exp(2*G*t)*(m/2*w*w-k/2*q*q),x0,v0,ac,t0)/exp(2*G*t0),m*ac+2*m*G*v0+k*x0,t=1e-4)
    eq('問5',EL(lambda q,w,t:c*q*w,x0,v0,ac),0,t=1e-4); eq('問5 誤答',EL(lambda q,w,t:c*t*w,x0,v0,ac,t0),c,t=1e-4)
    eq('問1',I(lambda t:t*t*(T-2*t),0,T),-I(lambda t:2*t*t*(T-t),0,T),-T**4/6); th=u(.5,3); yp=sin(th)/(1-cos(th)); eq('問9',(1-cos(th))*(1+yp*yp),2)
print('OK',ok,'組')
