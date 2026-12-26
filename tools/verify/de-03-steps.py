# 数学編 常微分方程式 第3章「定数係数の2階線形微分方程式」：本文の式と数値を、数値微分と乱数で確かめる（補章1の確認問題も）
import sys, random; sys.stdout.reconfigure(encoding='utf-8')
from cmath import exp, sin, cos, sqrt
n=0; random.seed(1); U=lambda a=-2,b=2: random.uniform(a,b)
def chk(name,a,b,tol=1e-6):
    global n; n+=1
    if abs(a-b)>tol*max(1,abs(b)): print('NG',name,a,b); raise SystemExit(1)
H=2e-3   # 5点の公式。誤差は H^4 の程度
d1=lambda f,t:(f(t-2*H)-8*f(t-H)+8*f(t+H)-f(t+2*H))/12/H
d2=lambda f,t:(-f(t-2*H)+16*f(t-H)-30*f(t)+16*f(t+H)-f(t+2*H))/12/H/H
L=lambda f,b,c:lambda t:d2(f,t)+b*d1(f,t)+c*f(t)
# 1節の表
x,v,rows=1,0,[]
for _ in range(4): a=-3*v-2*x; rows.append((x,v,a)); x,v=x+.1*v,v+.1*a
for r,k in zip(rows,[(1,0,-2),(1,-.2,-1.4),(.98,-.34,-.94),(.946,-.434,-.59)]):
    for p,q in zip(r,k): chk('1節の表',p,q,6e-4)
for _ in range(200):
    t,b,c,s,w,F,W0,m=U(),U(),U(),U(-1,1),U(.3,3),U(),U(.3,3),U(-1,1)
    # 2節 演算子の例
    for f,g in[(lambda t:t,3+2*t),(lambda t:t*t,2+6*t+2*t*t),(lambda t:t+t*t,5+8*t+2*t*t)]: chk('2節の表',L(f,3,2)(t),g)
    # 3節 Eの微分と不等式（y''=-by'-cy を使う）、連立方程式を消去した形
    y,q=U(),U(); Ed=2*y*q+2*q*(-b*q-c*y); chk('3節 Eの微分',Ed,2*(1-c)*y*q-2*b*q*q)
    assert Ed<=(abs(1-c)+2*abs(b))*(y*y+q*q)+1e-12
    x1,x2,v1,v2,X,V=[U() for _ in range(6)]; D=x1*v2-x2*v1
    if abs(D)>.1:
        c1,c2=(X*v2-x2*V)/D,(x1*V-X*v1)/D; chk('3節 位置',c1*x1+c2*x2,X); chk('3節 速度',c1*v1+c2*v2,V)
    # 4・5節 複素数の根。σ=-b/2、ω=√(4c-b²)/2
    C=(b*b+4*w*w)/4; lam=-b/2+1j*sqrt(4*C-b*b)/2; chk('4節 σとω',lam*lam+b*lam+C,0)
    l=s+1j*w; z=lambda t:exp(s*t).real*(cos(w*t)+1j*sin(w*t)); u=lambda t:exp(-s*t).real*(cos(w*t)-1j*sin(w*t))
    chk('5節 z',d1(z,t),l*z(t)); chk('5節 u',d1(u,t),-l*u(t)); chk('5節 zu',z(t)*u(t),1); chk('5節 z(0)',z(0),1)
    # 6節 極限と L[t e^λt]
    e=1e-6; chk('6節 極限',(exp((m+e)*t)-exp(m*t))/e,t*exp(m*t),1e-4)
    chk('6節 L[te]',L(lambda t:t*exp(m*t),b,c)(t),((m*m+b*m+c)*t+2*m+b)*exp(m*t))
    # 7節 例の特解、共鳴の公式、重根、共鳴の例
    chk('7節 例',L(lambda t:2*cos(t)+sin(t),2,5)(t),10*cos(t))
    if abs(2*m+b)>.1: chk('7節 共鳴',L(lambda t:F/(2*m+b)*t*exp(m*t),b,-m*m-b*m)(t),F*exp(m*t))
    chk('7節 t^2',L(lambda t:F/2*t*t*exp(m*t),-2*m,m*m)(t),F*exp(m*t))
    r=lambda t:t*sin(W0*t)/2/W0; chk('7節 共鳴の例',L(r,0,W0*W0)(t),cos(W0*t)); chk('7節 実部',(t/(2j*W0)*exp(1j*W0*t)).real,r(t))
# 4節 扉の解と、2秒後。5節 ブレーキを変えて、静かに放したとき、行き過ぎるか
door=lambda t:2*exp(-t)-exp(-2*t); chk('扉',L(door,3,2)(1),0); chk('扉 x(0)',door(0),1); chk('扉 v(0)',d1(door,0),0); chk('2秒後',door(2),.25,.005); chk('2√2',2*sqrt(2),2.8,.03)
def lowest(b):
    p,q=(-b+sqrt(b*b-8))/2,(-b-sqrt(b*b-8))/2; return min(((q*exp(p*t/100)-p*exp(q*t/100))/(q-p)).real for t in range(3000))
assert lowest(3)>0 and lowest(2.85)>0 and lowest(2.5)<-1e-3; print('  いちばん小さい開き  b=3:',f'{lowest(3):.1e}','b=2.5:',f'{lowest(2.5):.1e}')
# 補章1の確認問題：λ^a g^b ρ^c。質量 c=0、時間 -2b=-1、長さ a+b-3c=1
a,b,c=.5,.5,0; chk('補章1',a+b-3*c,1); chk('補章1',-2*b,-1); chk('補章1 4倍で2倍',4**a,2)
print('OK',n,'件')
