# 解析力学 第1章：本文と解答の数値を、束縛力を未知数に入れたふつうの運動方程式や、直接の寸法計算で確かめる   python tools/verify/am-01-answers.py
import math as M
G=9.8; ng=0
def show(n,a,b,tol=1.5e-2):
    global ng; ok=abs(a-b)<=tol*max(1e-300,abs(b)); ng+=not ok; print('OK ' if ok else 'NG ',n,'数値',float('%.4g'%a),'本文・解答',b)
def solve(A,b):
    n=len(b); A=[r[:]+[c] for r,c in zip(A,b)]
    for i in range(n):
        p=max(range(i,n),key=lambda r:abs(A[r][i])); A[i],A[p]=A[p],A[i]
        for r in range(n):
            if r!=i: f=A[r][i]/A[i][i]; A[r]=[x-f*y for x,y in zip(A[r],A[i])]
    return [A[i][n]/A[i][i] for i in range(n)]
W=400*G; show('重さ',W,3900); show('手の動き cm',2*M.pi*20,126); show('手の力',W*.002/(2*M.pi*.2),6.2); show('水 g',W*.002/(2*M.pi*.2)/G*1000,640)
# ひし形の腕を、継ぎ手の力のつり合いで解く：上の角で 2 C sinθ = W、横の角で 2 C cosθ = F
jack=lambda W,th:2*(W/(2*M.sin(th)))*M.cos(th)
show('45度のねじ',jack(W,M.pi/4),W); show('問4',jack(3000,M.radians(15)),11196)
# 動滑車：張力 S を未知数に m a = mg − S、M a/2 = 2S − Mg
show('動滑車',solve([[1,1],[.5,-2]],[G,-G])[0],3.9); show('動滑車 つり合い',solve([[1,1],[1,-2]],[G,-2*G])[0]+1,1)
show('問3',200*2*M.pi*17/(3*2*M.pi*34),33); show('問3 足',2*M.pi*.17,1.07); show('問3 自転車',6*M.pi*.34,6.4)
show('問6',solve([[2,-1],[1.5,1]],[-2*G*.5,1.5*G])[0],1.4)
# 問7：放物線の針金。弧に沿った運動 s'' = −g sinα を積分
def per(b,x0,h=1e-5):
    x=x0; v=0; t=0
    while x>0: c=1/M.sqrt(1+(x/b)**2); v+=-G*(x/b)*c*h; x+=v*c*h; t+=h
    return 4*t
show('問7',per(.5,.005),1.42,5e-3)
# 問8：力とトルク Ma = Mg sin − f、(1/2)MR² a/R = fR
show('問8',solve([[1,1],[.5,-1]],[G*M.sin(M.radians(20)),0])[0],2.2345); show('滑り落ちる',G*M.sin(M.radians(20)),3.4,.02)
# 問9：面の力 N を未知数に。くさび M A = −N sin（小物体が下る向きを正）、小物体 横 m(A+s cos)=N sin、縦 −m s sin = N cos − mg
s,c=.5,M.sqrt(.75); show('問9',abs(solve([[2,0,s],[1,c,-s],[0,-s,-c]],[0,0,-G])[0]),1.886)
# 問10：3段。寸法から差分で
y=lambda t:3*M.sin(t); x=lambda t:M.cos(t); show('問10',2000*(y(.786)-y(.785))/(x(.785)-x(.786)),6000)
print('NG',ng)
