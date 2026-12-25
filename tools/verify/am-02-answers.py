# 解析力学 第2章：本文と解答の数値を、力の式の数値積分や、図のデータで確かめる   python tools/verify/am-02-answers.py
import math as M,re
G=9.8; ng=0; P2=2*M.pi
def show(n,a,b,tol=1.5e-2):
    global ng; ok=abs(a-b)<=tol*max(1e-300,abs(b)); ng+=not ok; print('OK ' if ok else 'NG ',n,'数値',float('%.4g'%a),'本文・解答',b)
def rk(f,s,h):
    k1=f(s); k2=f([x+h/2*k for x,k in zip(s,k1)]); k3=f([x+h/2*k for x,k in zip(s,k2)]); k4=f([x+h*k for x,k in zip(s,k3)]); return [x+h/6*(a+2*b+2*c+d) for x,a,b,c,d in zip(s,k1,k2,k3,k4)]
def period(f,s,x0,h=1e-3):       # s=[x,v] を x0 より上から始め、上向きに横切る間隔を測る
    t=0; c=[]
    while len(c)<3:
        n=rk(f,s,h); t+=h
        if s[0]<x0<=n[0]: c.append(t-h*(n[0]-x0)/(n[0]-s[0]))
        s=n
    return (c[2]-c[0])/2
show('境目 rad/s',M.sqrt(G/.1),9.9); show('境目 毎秒',M.sqrt(G/.1)/P2,1.6,.02)
def settle(n):                   # 抵抗を入れて落ち着かせる
    O=P2*n; s=[.05,0]
    for _ in range(20000): s=rk(lambda s:[s[1],M.sin(s[0])*(O*O*M.cos(s[0])-G/.1)-2*s[1]],s,2e-3)
    return M.degrees(s[0])
show('問3',settle(2),51.65); show('1.5回では底',settle(1.5)+1,1); show('2.4回の図の値',settle(2.4),64.5)
O=P2*2; q0=M.acos(G/(.1*O*O)); show('問6',period(lambda s:[s[1],M.sin(s[0])*(O*O*M.cos(s[0])-98)],[q0+.01,0],q0),.64)
show('問4',M.degrees(M.atan(2/9.8)),11.53)
m=Mm=.5; r0=.3; p2=m*Mm*G*r0**3; show('問7',period(lambda s:[s[1],(p2/m/s[0]**3-Mm*G)/(m+Mm)],[r0+.002,0],r0),.90); show('問7 回る',M.sqrt(Mm*G/m/r0),5.7); show('比',M.sqrt(1.5),1.2,.03)
s=[M.pi/2,0]
while s[0]>0: s=rk(lambda s:[s[1],-G*M.sin(s[0])],s,1e-4)      # l=1
show('問8',.2*(s[1]**2+G),5.88)
I1,I3,mg=2e-4,5e-5,.1*G*.04
def U(w,q): p=I3*w; return (p*(1-M.cos(q)))**2/(2*I1*M.sin(q)**2)+mg*M.cos(q)
w=100
while U(w,.02)<U(w,.001): w+=.2
show('問9',w/P2,17.83)
s=[.1,0]; t=0
while s[0]<.5: s=rk(lambda s:[s[1],P2**2*s[0]],s,1e-4); t+=1e-4
show('問10',t,.365)
# こまの図（am-02 と cm-10 で同じ寸法）
js=open('assets/js/sims.js',encoding='utf8').read(); m=re.search(r'I3 = ([\d.e-]+), I1 = ([\d.e-]+), gl = ([\d.]+)',js); I3,I1,gl=map(float,m.groups()); show('図のI3',I3,.03**2/2); show('図のI1',I1,.04**2+.03**2/4); show('図のgl',gl,G*.04)
w=P2*25; a,b,c=I1*M.cos(M.pi/6),-I3*w,gl; D=M.sqrt(b*b-4*a*c); show('遅い首振り',(-b-D)/2/a/P2,1.0,.04); show('速い首振り',(-b+D)/2/a/P2,6.1); show('眠りごまの境目',2*M.sqrt(I1*gl)/I3/P2,19)
show('半球から離れる角度',M.degrees(M.acos(2/3)),48)
print('NG',ng)
