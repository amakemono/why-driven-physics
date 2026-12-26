# 数学編 va-01・cx-01・vr-01・vr-02・gp-01・gp-03・pd-01：本文の式と数値を確かめる
import sys, random, cmath, itertools; sys.stdout.reconfigure(encoding='utf-8')
from math import *
n=0; random.seed(5); U=lambda a=-2,b=2: random.uniform(a,b)
def chk(name,a,b,tol=1e-6):
    global n; n+=1
    if abs(a-b)>tol*max(1,abs(b)): print('NG',name,a,b); raise SystemExit(1)
D=lambda f,t,h=1e-3:(f(t-2*h)-8*f(t-h)+8*f(t+h)-f(t+2*h))/12/h
D2=lambda f,t,h=1e-3:(-f(t-2*h)+16*f(t-h)-30*f(t)+16*f(t+h)-f(t+2*h))/12/h/h
def quad(f,a,b,N=2000): h=(b-a)/N; return h*sum(f(a+(i+.5)*h) for i in range(N))
def line(F,pts,N=2000):
    s=0
    for (a,b),(c,d) in zip(pts,pts[1:]): s+=quad(lambda q:sum(u*v for u,v in zip(F(a+(c-a)*q,b+(d-b)*q),(c-a,d-b))),0,1,N)
    return s
# ---- va-01
A,B=(.7,.8),(3.3,2.2); up=[A,(.7,2.8),(3.3,2.8),B]; dn=[A,(.7,.2),(3.3,.2),B]; W=lambda x,y:(-3*(y-1.5),3*(x-2))
for p in(up,dn,[A,B]): chk('重力',line(lambda x,y:(0,-5),p),-7)
chk('上回り',line(W,up),-20.28); chk('下回り',line(W,dn),20.28); chk('差',line(W,dn)-line(W,up),6*2.6*2.6)
F=lambda x,y:(-y,x); chk('直線',line(F,[(1,0),(0,1)]),1); circ=[(cos(i*pi/2000),sin(i*pi/2000)) for i in range(1001)]; chk('円',line(F,circ,2),pi/2,1e-5)
G=lambda x,y:(-y/(x*x+y*y),x/(x*x+y*y)); C=[(cos(i*pi/500),sin(i*pi/500)) for i in range(1001)]; chk('穴のまわり',line(G,C,2),2*pi,1e-5); chk('穴を囲まない',line(G,[(1,0),(2,0),(2,1),(1,1),(1,0)]),0)
for _ in range(50):
    x,y=U(.5,2),U(.5,2); f=lambda x,y:x*x*y+y**3; chk('φx',D(lambda s:f(s,y),x),2*x*y); chk('φy',D(lambda s:f(x,s),y),x*x+3*y*y); chk('x/y',D(lambda s:x/s,y),-x/y/y); chk('渦なし',D(lambda s:G(s,y)[1],x),D(lambda s:G(x,s)[0],y))
# ---- cx-01
chk('割り算',abs((1+3j)/(1+1j)-(2+1j)),0); chk('8乗',abs((1+1j)**8-16),0); chk('√i',abs(((1+1j)/sqrt(2))**2-1j),0)
for _ in range(50):
    t,a,b,w=U(),complex(U(),U()),complex(U(),U()),U(1,3); chk('cos³',cos(t)**3,cos(3*t)/4+3*cos(t)/4); chk('3cos+4sin',3*cos(t)+4*sin(t),5*cos(t-atan2(4,3)))
    chk('平均',quad(lambda s:(a*cmath.exp(1j*w*s)).real*(b*cmath.exp(1j*w*s)).real,0,2*pi/w,200)*w/2/pi,(a*b.conjugate()).real/2); chk('三相',cos(t)+cos(t+2*pi/3)+cos(t+4*pi/3),0)
# ---- vr-01
def slide(f,N=20000):
    T=0; x0,y0=f(0)
    for i in range(1,N+1): x,y=f((i/N)**2); T+=2*hypot(x-x0,y-y0)/(sqrt(19.6*y0)+sqrt(19.6*y)); x0,y0=x,y
    return T
cy=slide(lambda s:(.5*(pi*s-sin(pi*s)),sin(pi*s/2)**2)); st=slide(lambda s:(pi/2*s,s)); chk('サイクロイド',cy,pi*sqrt(.5/9.8),1e-4); chk('0.71',cy,.71,.002); chk('直線',st,.84,.003)
own=[slide(lambda s:(pi/2*s,1-(1-s)**(k/2)),4000) for k in range(2,25)]; assert min(own)>cy and min(own)<st and own[-1]>min(own); print('自分の坂 最短 %.4f（曲がり具合 %.1f）'%(min(own),(own.index(min(own))+2)/2),'12なら %.4f'%own[-1])
for _ in range(50):
    q=U(.3,2.8); y1=sin(q)/(1-cos(q)); chk('最速降下線',(1-cos(q))*(1+y1*y1),2); l=U(1,2); x=U(-.9,.9); y=lambda x:sqrt(l*l-x*x); chk('円弧',D(lambda s:D(y,s)/sqrt(1+D(y,s)**2),x),-1/l,1e-5)
# ---- vr-02
best=max((cos(i/1e4)+2*sin(i/1e4)) for i in range(62832)); chk('√5',best,sqrt(5))
for _ in range(50):
    a,p=U(.5,3),U(); f=lambda x:a*x*x/2; chk('g(p)',max(p*x-f(x) for x in[p/a+i/1e3 for i in range(-50,51)]),p*p/2/a); s=U(.5,2); g=lambda p:.75*p**(4/3); chk('4次 g',s**3*s-s**4/4,g(s**3)); chk("g'",D(g,s**3),s,1e-5)
# ---- gp-01
mul=lambda a,b:tuple(a[b[i]] for i in range(len(b)))   # 先に b
r,s,e=(1,2,0),(0,2,1),(0,1,2); assert mul(r,s)==(1,0,2) and mul(s,r)==(2,1,0) and mul(s,r)==mul(mul(r,r),s) and mul(mul(r,s),mul(r,s))==e
G={e}
while True:
    N={mul(a,b) for a in G|{r,s} for b in G|{r,s}}|G
    if N==G: break
    G=N
assert len(G)==6; n+=5
# 立方体・正四面体の回転を、行列で数える
def det(M): return sum(M[0][i]*(M[1][(i+1)%3]*M[2][(i+2)%3]-M[1][(i+2)%3]*M[2][(i+1)%3]) for i in range(3))
R=[[[sg[i]*(p[i]==j) for j in range(3)] for i in range(3)] for p in itertools.permutations(range(3)) for sg in itertools.product((1,-1),repeat=3)]
app=lambda M,v:tuple(sum(M[i][j]*v[j] for j in range(3)) for i in range(3)); T={(1,1,1),(1,-1,-1),(-1,1,-1),(-1,-1,1)}
chk('立方体',sum(det(M)==1 for M in R),24); chk('四面体',sum(det(M)==1 and {app(M,v) for v in T}==T for M in R),12); chk('四面体 鏡も',sum({app(M,v) for v in T}==T for M in R),24)
# ---- gp-03
mm=lambda A,B:[[sum(A[i][k]*B[k][j] for k in range(len(B))) for j in range(len(B[0]))] for i in range(len(A))]
add=lambda A,B,k=1:[[a+k*b for a,b in zip(p,q)] for p,q in zip(A,B)]
def same(name,A,B,tol=1e-9):
    global n; n+=1
    if max(abs(a-b) for p,q in zip(A,B) for a,b in zip(p,q))>tol: print('NG',name,A,B); raise SystemExit(1)
com=lambda A,B:add(mm(A,B),mm(B,A),-1); sc=lambda A,k:[[k*a for a in p] for p in A]; I=lambda k:[[float(i==j) for j in range(k)] for i in range(k)]
def ex(A):
    S=T=I(len(A))
    for k in range(1,40): T=sc(mm(T,A),1/k); S=add(S,T)
    return S
X=[[[0,0,0],[0,0,-1],[0,1,0]],[[0,0,1],[0,0,0],[-1,0,0]],[[0,-1,0],[1,0,0],[0,0,0]]]; P=[[[0,1],[1,0]],[[0,-1j],[1j,0]],[[1,0],[0,-1]]]; Y=[sc(p,-.5j) for p in P]
for i in range(3): j,k=(i+1)%3,(i+2)%3; same('[X,X]',com(X[i],X[j]),X[k]); same('[Y,Y]',com(Y[i],Y[j]),Y[k])
for _ in range(20):
    v=[random.gauss(0,1) for _ in range(3)]; m=sqrt(sum(a*a for a in v)); K=[[0]*3 for _ in range(3)]
    for a,x in zip(v,X): K=add(K,x,a/m)
    t=U(0,3); same('ロドリゲス',ex(sc(K,t)),add(add(I(3),K,sin(t)),mm(K,K),1-cos(t)))
same('360°',ex(sc(Y[2],2*pi)),sc(I(2),-1)); same('720°',ex(sc(Y[2],4*pi)),I(2))
def diff(d,i,j):
    q=radians(d); A=mm(ex(sc(X[j],q)),ex(sc(X[i],q))); B=mm(ex(sc(X[i],q)),ex(sc(X[j],q))); M=mm(A,[list(c) for c in zip(*B)]); return degrees(acos((M[0][0]+M[1][1]+M[2][2]-1)/2))
print('食い違い 20° %.2f°、10° %.2f°'%(diff(20,0,2),diff(10,0,2))); chk('20°',diff(20,0,2),7,.03); chk('10°',diff(10,0,2),1.7,.03)
for d in range(1,8):   # 固有値の並び：j=d/2-1/2 の行列を作って確かめる
    j=(d-1)/2; ms=[j-i for i in range(d)]; J3=[[ms[a]*(a==b) for b in range(d)] for a in range(d)]; Jp=[[sqrt(j*(j+1)-ms[b]*(ms[b]+1))*(a==b-1) for b in range(d)] for a in range(d)]; Jm=[list(c) for c in zip(*Jp)]
    J1,J2=sc(add(Jp,Jm),.5),sc(add(Jp,Jm,-1),-.5j); same('J',com(J1,J2),sc(J3,1j)); same('J²',add(add(mm(J1,J1),mm(J2,J2)),mm(J3,J3)),sc(I(d),j*(j+1))); same('J-J+',mm(Jm,Jp),add(add(sc(I(d),j*(j+1)),mm(J3,J3),-1),J3,-1))
# ポアソン括弧：{Lx,Ly}=Lz、{Lx,py}=pz、{x,Lz}=-y
def pb(f,g,z,h=1e-4):
    d=lambda F,i:(F(z[:i]+[z[i]+h]+z[i+1:])-F(z[:i]+[z[i]-h]+z[i+1:]))/2/h
    return sum(d(f,i)*d(g,i+3)-d(f,i+3)*d(g,i) for i in range(3))
Lx=lambda z:z[1]*z[5]-z[2]*z[4]; Ly=lambda z:z[2]*z[3]-z[0]*z[5]; Lz=lambda z:z[0]*z[4]-z[1]*z[3]
for _ in range(20): z=[U() for _ in range(6)]; chk('LL',pb(Lx,Ly,z),Lz(z)); chk('Lp',pb(Lx,lambda z:z[4],z),z[5]); chk('xL',pb(lambda z:z[0],Lz,z),-z[1]); chk('yL',pb(lambda z:z[1],Lz,z),z[0])
# ---- pd-01
for _ in range(50):
    x,t,c,d=U(),U(.3,2),U(.5,2),U(.3,2); u=lambda x,t:(exp(-(x-c*t)**2)+exp(-(x+c*t)**2))/2+(sin(x+c*t)-sin(x-c*t))/2/c; chk('ダランベール',D2(lambda s:u(x,s),t),c*c*D2(lambda s:u(s,t),x),1e-5); chk('初速',D(lambda s:u(x,s),0),cos(x))
    K=lambda x,t:exp(-x*x/4/d/t)/sqrt(4*pi*d*t); chk('熱核',D(lambda s:K(x,s),t),d*D2(lambda s:K(s,t),x),1e-5)
chk('合計',quad(lambda x:K(x,1),-20,20),1); chk('1cm',1e-4/2e-9/3600,14,.02); chk('10cm',1e-2/2e-9/86400,58,.01)
print('OK',n,'件')
