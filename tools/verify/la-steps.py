# 数学編 線形代数 第1〜5章：本文の式と例を、乱数と直接の計算で確かめる
import sys, random; sys.stdout.reconfigure(encoding='utf-8')
from math import *
n=0; random.seed(3); U=lambda a=-2,b=2: random.uniform(a,b)
def chk(name,a,b,tol=1e-9):
    global n; n+=1
    fl=lambda v:[y for x in v for y in fl(x)] if isinstance(v,(list,tuple)) else [v]
    for p,q in zip(fl(a),fl(b)):
        if abs(p-q)>tol*max(1,abs(q)): print('NG',name,a,b); raise SystemExit(1)
dot=lambda a,b:sum(x*y for x,y in zip(a,b)); cr=lambda a,b:[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
T=lambda A:[list(r) for r in zip(*A)]; mm=lambda A,B:[[dot(r,c) for c in T(B)] for r in A]; mv=lambda A,x:[dot(r,x) for r in A]
det=lambda A:A[0][0] if len(A)==1 else sum((-1)**i*A[i][0]*det([r[1:] for k,r in enumerate(A) if k!=i]) for i in range(len(A)))
V=lambda k=3:[U() for _ in range(k)]; M=lambda k:[V(k) for _ in range(k)]
Rz=lambda t:[[cos(t),-sin(t),0],[sin(t),cos(t),0],[0,0,1]]; Rx=lambda t:[[1,0,0],[0,cos(t),-sin(t)],[0,sin(t),cos(t)]]
for _ in range(200):
    a,b,c=V(),V(),V(); chk('外積の大きさ',dot(cr(a,b),cr(a,b)),dot(a,a)*dot(b,b)-dot(a,b)**2); chk('垂直',dot(cr(a,b),a),0); chk('箱',dot(a,cr(b,c)),dot(b,cr(c,a))); chk('箱と行列式',det(T([a,b,c])),dot(a,cr(b,c)))
    chk('三重積',cr(a,cr(b,c)),[y*dot(a,c)-z*dot(a,b) for y,z in zip(b,c)])
    A,B=M(3),M(3); chk('積の行列式',det(mm(A,B)),det(A)*det(B),1e-7); chk('転置',det(T(A)),det(A)); chk('トレース',sum(mm(A,B)[i][i] for i in range(3)),sum(mm(B,A)[i][i] for i in range(3)))
    R=mm(mm(Rz(U()),Rx(U())),Rz(U())); chk('直交',mm(T(R),R),[[1,0,0],[0,1,0],[0,0,1]]); chk('軸がある',det([[R[i][j]-(i==j) for j in range(3)] for i in range(3)]),0)
    w=V(); O=[[0,-w[2],w[1]],[w[2],0,-w[0]],[-w[1],w[0],0]]; chk('Ω',mv(O,a),cr(w,a))
    p,q,r,s=V(4); d=p*s-q*r; abs(d)>.05 and chk('逆行列',mm([[s/d,-q/d],[-r/d,p/d]],[[p,q],[r,s]]),[[1,0],[0,1]],1e-7)
chk('垂直の例',dot([1,2,2],[2,-2,1]),0)
chk('掃き出し',mv([[1,1,1],[2,3,1],[1,-1,2]],[1,2,3]),[6,11,5]); chk('AB',mm([[2,0],[0,1]],[[0,-1],[1,0]]),[[0,-2],[1,0]]); chk('BA',mm([[0,-1],[1,0]],[[2,0],[0,1]]),[[0,-1],[2,0]])
chk('微分の行列',mv([[0,1,0],[0,0,2],[0,0,0]],[5,3,4]),[3,8,0]); chk('固有',mv([[2,1],[1,2]],[1,1]),[3,3]); chk('固有2',mv([[2,1],[1,2]],[1,-1]),[1,-1]); chk('連成',mv([[2,-1],[-1,2]],[1,-1]),[3,-3])
a,b,c,d=-5,1,2,-1; chk('火の玉',[b+d,a+2*b-3*d,-2*b+c],[0,0,0])
for y1,y2 in[(1,0),(0,sqrt(3))]: x,y=(y1+y2)/sqrt(2),(y1-y2)/sqrt(2); chk('楕円',2*x*x+2*x*y+2*y*y,3)
A,B=mm(Rz(pi/2),Rx(pi/2)),mm(Rx(pi/2),Rz(pi/2)); assert abs(A[0][1]-B[0][1])+abs(A[0][2]-B[0][2])>.5; chk('120度',degrees(acos((sum(A[i][i] for i in range(3))-1)/2)),120)
E=[[1.,0],[0,1.]]; t=[[1.,0],[0,1.]]; th=1.1
for k in range(1,30): t=[[v/k for v in r] for r in mm(t,[[0,-th],[th,0]])]; E=[[x+y for x,y in zip(p,q)] for p,q in zip(E,t)]
chk('e^J',E,[[cos(th),-sin(th)],[sin(th),cos(th)]])
# 質量の違うおもり：固有ベクトルは質量の重みで直交する
m1,m2,k11,k12,k22=1.,3.,2.,-1.,2.; p,q=k11/m1+k22/m2,(k11*k22-k12**2)/m1/m2; v=[(k12,-(k11-L*m1)) for L in((p+sqrt(p*p-4*q))/2,(p-sqrt(p*p-4*q))/2)]; chk('重み',m1*v[0][0]*v[1][0]+m2*v[0][1]*v[1][1],0)
print('OK',n,'件')
