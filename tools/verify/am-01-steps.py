# 解析力学 第1章：式変形の検算（文字に数を入れ、隣り合う行が等しいかを調べる）   python tools/verify/am-01-steps.py
import random
from math import sin,cos,tan,pi
R=random.Random(1); u=lambda a=.3,b=2.:R.uniform(a,b); ok=0
def eq(n,*v,t=1e-5):
    global ok
    for a,b in zip(v,v[1:]): assert abs(a-b)<=t*max(1,abs(a),abs(b)),(n,v)
    ok+=1
d=lambda f,x,h=1e-4:(f(x+h)-f(x-h))/(2*h)
def EL(L,q,v,a,h=1e-4):   # d/dt(∂L/∂q') − ∂L/∂q を数値微分で作る（変数がいくつでも）
    n=len(q); P=lambda q,v,j:(L(q,[x+(h if i==j else 0) for i,x in enumerate(v)])-L(q,[x-(h if i==j else 0) for i,x in enumerate(v)]))/(2*h)
    at=lambda s:([x+y*s+z*s*s/2 for x,y,z in zip(q,v,a)],[y+z*s for y,z in zip(v,a)])
    return [(P(*at(h),j)-P(*at(-h),j))/(2*h)-(L([x+(h if i==j else 0) for i,x in enumerate(q)],v)-L([x-(h if i==j else 0) for i,x in enumerate(q)],v))/(2*h) for j in range(n)]
g=9.8
for _ in range(30):
    a,W,th=u(),u(),u(.2,1.3); F=W/tan(th); eq('ジャッキ',-W*d(lambda t:2*a*sin(t),th)-F*d(lambda t:2*a*cos(t),th),0)
    m,M,x,v,ac=u(),u(),u(),u(),u(-2,2)
    eq('動滑車',EL(lambda q,w:.5*m*w[0]**2+.5*M*(w[0]/2)**2+m*g*q[0]-M*g*q[0]/2,[x],[v],[ac])[0],-((m*g-m*ac)-(M*g+M*ac/2)/2),(m+M/4)*ac-(m-M/2)*g)
    l=u(); eq('振り子',EL(lambda q,w:.5*m*l*l*w[0]**2+m*g*l*cos(q[0]),[x],[v],[ac])[0],m*l*l*ac+m*g*l*sin(x),t=1e-4)
    # 慣性の項と運動エネルギー：r(q,t)=(q cos t, q² + sin(q t))
    r=lambda q,t:(q*cos(t),q*q+sin(q*t)); q0,v0,t0=u(),u(),u(); Q=lambda t:q0+v0*(t-t0)+ac*(t-t0)**2/2; V=lambda q,w,t,h=1e-4:[(r(q+w*h,t+h)[i]-r(q-w*h,t-h)[i])/(2*h) for i in (0,1)]
    acc=[(r(Q(t0+1e-3),t0+1e-3)[i]-2*r(q0,t0)[i]+r(Q(t0-1e-3),t0-1e-3)[i])/1e-6 for i in (0,1)]; left=sum(acc[i]*d(lambda z:r(z,t0)[i],q0) for i in (0,1))
    T=lambda q,w,t:.5*sum(z*z for z in V(q,w,t)); pv=lambda t:d(lambda w:T(Q(t),w,t),v0+ac*(t-t0)); eq('慣性の項',left,d(pv,t0,1e-3)-d(lambda z:T(z,v0,t0),q0),t=1e-3)
    eq('問1',EL(lambda q,w:.5*m*q[0]**2*w[0]**2,[x],[v],[ac])[0],m*(x*x*ac+x*v*v),t=1e-4)
    b=u(); eq('問7',EL(lambda q,w:m/2*(1+q[0]**2/b**2)*w[0]**2-m*g*q[0]**2/(2*b),[x],[v],[ac])[0]/m,(1+x*x/b/b)*ac+x*v*v/b/b+g/b*x,t=1e-4)
    al=u(.2,1.3); X2=-m*g*sin(al)*cos(al)/(M+m*sin(al)**2); s2=g*sin(al)-X2*cos(al)
    e=EL(lambda q,w:M/2*w[0]**2+m/2*((w[0]+w[1]*cos(al))**2+(w[1]*sin(al))**2)+m*g*q[1]*sin(al),[x,.4],[v,.3],[X2,s2]); eq('問9 X',e[0],0,t=1e-4); eq('問9 s',e[1],0,t=1e-4)
print('OK',ok,'組')
