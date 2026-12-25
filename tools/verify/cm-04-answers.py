# 力学 第4章：本文と解答の数値を、解説とは独立な方法（運動方程式の数値積分・直接代入）で確かめる   python tools/verify/cm-04-answers.py
import math as M
G=9.8; ng=0
def show(n,a,b,tol=2e-2):
    global ng; ok=abs(a-b)<=tol*max(1e-300,abs(b)); ng+=not ok; print('OK ' if ok else 'NG ',n,'数値',float('%.4g'%a),'本文・解答',b)
def rk(f,y,h):
    a=f(y);b=f([u+h/2*k for u,k in zip(y,a)]);c=f([u+h/2*k for u,k in zip(y,b)]);d=f([u+h*k for u,k in zip(y,c)])
    return [u+h/6*(p+2*q+2*r+s) for u,p,q,r,s in zip(y,a,b,c,d)]
def until(f,y,stop,h=1e-4):
    t=0
    while not stop(y): y=rk(f,y,h);t+=h
    return t,y
# コース：線路に沿う力だけで動かし、着いたときの速さが √(2gh) になるか
for nm,pts in (('まっすぐ',(1.5,1,.5)),('こぶ',(.6,1.5,.4)),('急',(.5,.16,.04))):
    h=(2,)+pts+(0,); m=[h[1]-h[0]]+[(h[i+1]-h[i-1])/2 for i in (1,2,3)]+[0]
    def slope(x): i=max(0,min(3,int(x)));t=x-i;a,b,p,q=h[i],h[i+1],m[i],m[i+1];return p+2*(3*(b-a)-2*p-q)*t+3*(2*(a-b)+p+q)*t*t
    def f(y): d=slope(y[0]);c=1/M.sqrt(1+d*d);return [y[1]*c,-G*d*c]
    t,y=until(f,[0,0],lambda y:y[0]>=4); show('コース '+nm+' %.2f秒'%t,y[1],6.3,.01)
show('時速50kmの停止距離→100km',14*4,56,1e-6); show('時速50kmで14mの減速',(50/3.6)**2/28,6.9,.01)
t,y=until(lambda y:[y[1],(-200*y[0]/.05 if y[0]<0 else 0)-G],[-.1,0],lambda y:y[1]<0,1e-5); show('ばねで打ち上げ',y[0]+.1,2.0,.03)
m=4/3*M.pi*1e-9*1000; show('雨粒の質量 mg',m*1e6,4.2,.01); show('重力の仕事',m*G*2000,.082,.01); show('運動エネルギー',m*6.5**2/2,9e-5,.03); show('割合',m*6.5**2/2/(m*G*2000),.001,.1)
show('階段',60*G*3,1800,.03); show('車',1200*(100/3.6)**2/2,4.6e5,.01); show('2000kcal',2000*4184,8.4e6,.01); show('1日の何分の1',8.4e6/1764,5000,.06); show('電池 3.7V 4000mAh',3.7*4*3600,5e4,.08); show('人が一日中100W',100,100)
N=100000; show('問1',sum(((i+.5)/N)**2/N for i in range(N)),1/3,1e-6)
t,y=until(lambda y:[y[2],y[3],1.5,2.0],[0,0,2.4,1.8],lambda y:1.5*y[0]+2*y[1]>=5); show('問3',M.hypot(y[2],y[3]),4.359,1e-3)
a=(40/3.6)**2/20; show('問4',(100/3.6)**2/2/a,62.5,1e-6); show('問4 減速',a,6.2,.01)
t,y=until(lambda y:[y[1],-G*M.sin(y[0])],[M.pi/3,0],lambda y:y[0]<=0); show('問5',-y[1],3.13,1e-3)
v=100/3.6; show('問6',.5*.3*1.2*2.2*v**3/1e3,8.49,2e-3); show('問6 力',.5*.3*1.2*2.2*v*v,310,.02)
t,y=until(lambda y:[y[1],G-(100*(y[0]-20)/60 if y[0]>20 else 0)],[0,1e-9],lambda y:y[1]<0,1e-3); show('問7',y[0],42.3,2e-3); show('問7 引く力/重さ',100*(y[0]-20)/588,3.8,.01)
def loop(h):   # 円の内側を、角度で追う。コースが押す力が負になったら離れる
    v2=2*G*h; th,w=0,M.sqrt(v2)/2
    while th<2*M.pi:
        th,w=rk(lambda y:[y[1],-G/2*M.sin(y[0])],[th,w],1e-3)
        if 2*w*w+G*M.cos(th)<0 or w<=0: return False
    return True
lo,hi=2,10
for _ in range(20): h=(lo+hi)/2; lo,hi=(lo,h) if loop(h) else (h,hi)
show('問8',hi,5.0,3e-3)
for d in (20,35):
    th=M.radians(d); L=10/M.sin(th); v2=2*G*(M.sin(th)-.1*M.cos(th))*L; show(f'問9 傾き{d}°',L*M.cos(th)+v2/2/(.1*G),100,1e-6)
t,y=until(lambda y:[y[1],G*M.sin(y[0])],[1e-3,0],lambda y:y[1]**2>=G*M.cos(y[0])); show('問10',M.degrees(y[0]),48.19,2e-3)
W=0; n=2000; q=[(0,0),(1,0),(1,1),(0,1),(0,0)]
for (a,b),(c,d) in zip(q,q[1:]):
    for i in range(n): s=(i+.5)/n; x,y=a+(c-a)*s,b+(d-b)*s; W+=(1*y*(c-a)+3*x*(d-b))/n
show('問11',W,2,1e-6)
print('NG',ng); raise SystemExit(ng>0)
