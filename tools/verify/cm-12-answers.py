# 力学 第12章：本文と解答の数値を、解説とは独立な方法（運動方程式の数値積分・直接のつり合い・細かい探索）で確かめる   python tools/verify/cm-12-answers.py
import math as M
G=9.8; ng=0
def show(n,a,b,tol=1e-2):
    global ng; ok=abs(a-b)<=tol*max(1e-300,abs(b)); ng+=not ok; print('OK ' if ok else 'NG ',n,'数値',float('%.4g'%a),'本文・解答',b)
def period(parts,th=.01,h=1e-4):      # parts=[(質量,x,y)]（支点が原点、yは上向き）。力のトルクを直接足して揺らす
    I=sum(m*(x*x+y*y) for m,x,y in parts); f=lambda t:sum(-G*m*(x*M.cos(t)-y*M.sin(t)) for m,x,y in parts)/I
    w=t=0
    while True:
        a=th; w+=f(th)*h/2; th+=w*h; w+=f(th)*h/2; t+=h
        if a>0>=th: return 4*(t-h*th/(th-a))
        if abs(th)>1 or t>20: return None
def yaji(al,body=.02,wt=.03,y0=.03): a=M.radians(al); return [(body,0,y0)]+[(wt,s*.15*M.cos(a),-.15*M.sin(a)) for s in (1,-1)]
def com(p): return -sum(m*y for m,x,y in p)/sum(m for m,_,_ in p)
def rod(h,n=400,L=1.): return [(1/n,0,-(h+L*((i+.5)/n-.5))) for i in range(n)]
for al,l,T in ((60,9.0,.88),(30,4.9,1.2),(10,1.2,2.4)): show(f'やじろべえ {al}度 重心cm',com(yaji(al))*100,l); show(f'やじろべえ {al}度 周期',period(yaji(al)),T)
show('腕0度の重心',com(yaji(0))*100,-.75); show('0度で倒れる',period(yaji(0)) is None,1); show('境目の角度',M.degrees(M.asin(1/15)),3.8); show('I',sum(m*(x*x+y*y) for m,x,y in yaji(30)),1.37e-3)
F=(5*35+1.5*15)*G/4; show('腕の筋肉',F,484); show('kg分',F/G,49); show('手の動き',35/4,9,.03)
# はしご：上下・左右・上端まわりのトルク（本文と違う点）から解く
def need(th,s,m=15,W=60): N=(m+W)*G; f=(N*M.cos(th)-m*G*.5*M.cos(th)-W*G*(1-s)*M.cos(th))/M.sin(th); return f/N
s=0
while need(M.radians(65),s)<.35: s+=1e-4
show('滑り始める位置',s,.81); show('69度',M.degrees(M.atan(.9/.35)),69); show('75度で必要なμ',need(M.radians(75),1),.24)
show('本棚',M.degrees(M.atan(15/90)),9.5)
show('棒の最短',min((period(rod(h/100),h=1e-3),h) for h in range(24,35))[1],29,.04); show('最短の周期',period(rod(.2887)),1.53); show('端の相手の周期',period(rod(1/6)),period(rod(.5)),1e-3); show('端の相手cm',100/12/.5,17,.03)
show('ケーター g',4*M.pi**2*.994/2.001**2,9.80,1e-3)
# 問題
show('問1',30*2/40,1.5); show('問2',com([(20,0,3),(30,1,-6),(30,-1,-6)]),3.75); show('問3',(2*G*.5+4*G)/M.sin(M.pi/6),98); show('問4',60*G*.2/1.5,78.4); show('問4 並ぶ高さ',60*G*.2/(.4*60*G),.5)
show('問5',period(yaji(30,1e-9,.03)),period(yaji(30,1e-9,.06)),1e-6)
lo=1.
while need(M.radians(lo),0,15,0)>.3: lo+=.001
show('問6',lo,59.04)
n=720; ring=[(1/n,.25*M.sin(2*M.pi*i/n),-.25+.25*M.cos(2*M.pi*i/n)) for i in range(n)]; show('問7',period(ring,h=1e-3),1.419)
IG=.01082; k=M.sqrt(IG/.5); show('問8（逆に周期を求める）',period([(.25,k,-.12),(.25,-k,-.12)]),1.10); show('問8 k',k,.15,.03)
for x,b in ((1,4),(2,31),(3,227)):
    n=0;d=0
    while d<=x: n+=1; d+=.5/n
    show(f'問9 {x}冊分',n,b,1e-9)
off=[1/2,1/4,1/6,1/8]; right=[sum(off[i:]) for i in range(4)]; show('問9 4冊の重心は机の端',1+sum(r-.5 for r in right)/4,1,1e-9); show('問9 cm',right[0]*20,20.8)
show('問10',min(period(rod(h/200),h=1e-3) for h in range(50,66)),1.525)
print('NG',ng); raise SystemExit(ng>0)
