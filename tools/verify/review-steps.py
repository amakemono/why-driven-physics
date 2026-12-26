# 校正で書き足した式と数値の検算（2026-12-26、数学編22章）。動かし方：python tools/verify/review-steps.py
import sys, numpy as np
from math import *
sys.stdout.reconfigure(encoding='utf-8'); N=B=0
def ok(name,a,b,e=1e-9):
    global N,B; N+=1
    if not np.allclose(np.array(a,complex),np.array(b,complex),atol=e,rtol=e): B+=1; print('NG',name,a,b)
D=lambda f,t,h=1e-4:(f(t+h)-f(t-h))/2/h
D2=lambda f,t,h=1e-3:(f(t+h)-2*f(t)+f(t-h))/h/h
rng=np.random.default_rng(3); q0,q1,q2,q3=rng.uniform(.3,.9,4)   # 確かめに使う、でたらめな値
# 微分積分
ok('ca-01 火星',log(1.88)/log(1.52),1.51,.005); ok('ca-01 e^x',(1+2/1e7)**1e7,exp(2),1e-5)
g=lambda a:a-sin(a); a=radians(5); ok('ca-03 8倍',g(2*a)/g(a),8,.02); ok('ca-03 割合4倍',g(2*a)/sin(2*a)/(g(a)/sin(a)),4,.03); ok('ca-03 sin.5',sin(.5),.479425,1e-6)
for X in (3,10): ok('ca-03 半分以下',max(X/(n+1) for n in range(2*X,2*X+50))<=.5,True)
ok('ca-02 tan',D(tan,q0),1+tan(q0)**2,1e-6); ok('ca-02 arcsin',D(asin,q0),1/sqrt(1-q0**2),1e-6)
A,K,C=1.3,-.7,2.1; f=lambda x,y:3+A*x*x/2+K*x*y+C*y*y/2+x**3-2*x*y*y; gg=lambda s:f(s*q0,s*q1)
ok("ca-05 g''",D2(gg,0),A*q0**2+2*K*q0*q1+C*q1**2,1e-5); ok("ca-05 g'",D(gg,0),0,1e-6)
for c in (.5,.99): ok('ca-04 広義',np.trapezoid(1/np.sqrt(1-(u:=np.linspace(-c,c,400001))**2),u),2*asin(c),1e-6)
for h in (.1,.05):   # 長方形の和のずれ：左端は半分、真ん中は4分の1
    q=lambda h,m:sum(exp(h*(i+m)) for i in range(round(1/h)))*h-(e-1); ok('ca-04 左端',q(h,0)/q(h/2,0),2,.05); ok('ca-04 真ん中',q(h,.5)/q(h/2,.5),4,.01)
# 線形代数
ok('la-01 8.7',10*cos(radians(30)),8.7,.05); a1,b1=rng.normal(size=(2,3)); n=a1/np.linalg.norm(a1); bp=b1-n*(n@b1); ok('la-01 90°回す',np.linalg.norm(a1)*np.cross(n,bp),np.cross(a1,b1))
M=rng.normal(size=(3,3)); M2=M.copy(); M2[:,1]*=2.5; ok('la-03 k倍',np.linalg.det(M2),2.5*np.linalg.det(M)); H=M+M.T; w,P=np.linalg.eigh(H); v=rng.normal(size=3); ok('la-04 2次形式',(P@v)@H@(P@v),(w*v*v).sum())
Q=rng.normal(size=(3,3))+1j*rng.normal(size=(3,3)); Q=Q+Q.conj().T; w,U=np.linalg.eigh(Q); ok('la-05 直交',U[:,0].conj()@U[:,2],0)
w,V=np.linalg.eigh(M.T@M); sg=np.sqrt(w); U=M@V/sg; ok('la-05 U直交',U.T@U,np.eye(3),1e-7); ok('la-05 SVD',U@np.diag(sg)@V.T,M,1e-7)
q=.7; ok('la-05 回転の固有値',np.sort_complex(np.linalg.eigvals([[cos(q),-sin(q)],[sin(q),cos(q)]])),[cos(q)-1j*sin(q),cos(q)+1j*sin(q)])
Z=np.array([[0,-1,0],[1,0,0],[0,0,1]]); Xr=np.array([[1,0,0],[0,0,-1],[0,1,0]]); ok('la-05 120°',np.trace(Z@Xr),0)
# 微分方程式
def mid(h):
    X=1.
    for _ in range(round(1/h)): X+=h*(X+h/2*X)
    return e-X
ok('de-01 中点法 h²',mid(.01)/mid(.005),4,.03)
for T in (.5,1,3): u=lambda t:(cos(t)+T*sin(t))/(1+T*T); ok('de-02 追う温度',D(u,q1)+u(q1)/T,cos(q1)/T,1e-6); ok('de-02 大きさと遅れ',cos(q1-atan(T))/sqrt(1+T*T),u(q1))
r,th=1.4,q0; x,y=r*cos(th),r*sin(th); vx,vy=-y+x*(1-r*r),x+y*(1-r*r); ok('de-04 r',x*vx+y*vy,r*r*(1-r*r)); ok('de-04 θ',x*vy-y*vx,r*r)
# de-04：でたらめな2次の H の、谷・山・峠と固有値
for _ in range(200):
    a,b,c=rng.normal(size=3); w=np.linalg.eigvals([[b,c],[-a,-b]]); ok('de-04 中心か峠',np.allclose(w.real if a*c-b*b>0 else w.imag,0,atol=1e-9),True); ok('de-04 行列式',np.linalg.det([[b,c],[-a,-b]]),a*c-b*b)
ok('de-06 xとθ',D(lambda h:sin(pi*h)**2,q0),pi*sin(2*pi*q0),1e-6); ok('de-06 -2',D(lambda r:r*(1-r*r),1),-2,1e-6)
X=.2137; S=0
for _ in range(200000): S+=log(max(1e-300,abs(4*(1-2*X)))); X=4*X*(1-X)
ok('de-06 ln2',S/200000,log(2),.005); ok('de-06 特別な点',log(abs(4*(1-0))),log(4))
# 勾配・複素数・変分・群・偏微分
F=lambda P:(-3*(P[1]-1.5),3*(P[0]-2))
def line(pts): return sum(np.dot(F((np.array(a)+b)/2),np.subtract(b,a)) for a,b in zip(pts,pts[1:]))
up=line([(.7,.8),(.7,2.8),(3.3,2.8),(3.3,2.2)]); dn=line([(.7,.8),(.7,.2),(3.3,.2),(3.3,2.2)]); ok('va-01 上と下',[up,dn],[-20.28,20.28],1e-6); ok('va-01 差',dn-up,6*2.6**2)
ok('va-01 1/y²',[D(lambda x:x/q1,q0),D(lambda y:q0/y,q1)],[q1/q1**2,-q0/q1**2],1e-6)
ok('vr-01 終点',[.5*(pi-sin(pi)),.5*(1-cos(pi))],[pi/2,1])
ok('vr-02 ずらした放物線',q0*(q0+q1)-q0**2/2,q0**2/2+q1*q0)
perm=lambda *c:(lambda i:c[(c.index(i)+1)%len(c)] if i in c else i); ok('gp-01 (123)',[perm(1,2,3)(i) for i in (1,2,3)],[perm(1,3)(perm(1,2)(i)) for i in (1,2,3)])
s1=np.array([[0,1],[1,0]],complex);s2=np.array([[0,-1j],[1j,0]]);s3=np.diag([1,-1]).astype(complex); X1=np.zeros((3,3));X1[1,2]=-1;X1[2,1]=1;X2=np.zeros((3,3));X2[0,2]=1;X2[2,0]=-1;X3=np.zeros((3,3));X3[0,1]=-1;X3[1,0]=1
cm=lambda a,b:a@b-b@a
for J1,J2,J3 in ((s1/2,s2/2,s3/2),(1j*X1,1j*X2,1j*X3)):
    ok('gp-03 J1²',cm(J1@J1,J3),-1j*(J1@J2+J2@J1)); ok('gp-03 J2²',cm(J2@J2,J3),1j*(J1@J2+J2@J1)); ok('gp-03 [J1,J2]',cm(J1,J2),1j*J3)
    w,V=np.linalg.eigh(J3); ok('gp-03 360°',V@np.diag(np.exp(-2j*pi*w))@V.conj().T,(1 if len(w)==3 else -1)*np.eye(len(w)))
Y=rng.normal(size=(3,3)); ok('gp-03 det',(np.linalg.det(np.eye(3)+1e-6*Y)-1)/1e-6,np.trace(Y),1e-4)
ok('pd-01 14時間',(.01**2/2e-9)/3600,13.9,.02); xs=np.linspace(-40,40,200001); ok('pd-01 √πb',np.trapezoid(np.exp(-xs**2/3),xs),sqrt(3*pi),1e-7)
print('検算',N,'件　NG',B,'件')
