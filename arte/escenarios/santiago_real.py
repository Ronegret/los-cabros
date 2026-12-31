# Patio Buena Vista: cordillera, ciudad y casas de colores. python3 santiago_real.py (escribe cielo, monte y lejos; las casas y la guirnalda, en cerca.png, las pinta pinta.py)
import io,subprocess
from real import *
import os
AQ=os.path.dirname(os.path.abspath(__file__));D=AQ+'/out/santiago/';os.makedirs(D,exist_ok=True);r=np.random.default_rng(9)
guarda(grano(cielo(r,590,[(0,'#1f1c5c'),(200,'#4a3a8a'),(340,'#8c4c94'),(430,'#d06a8c'),(510,'#f0907c'),(580,'#ffbc86')],'#f0a0a8','#4e3484',575,(900,560,'#d8703c'),.6),r),D+'cielo.webp')
M=perfil(sierra(np.random.default_rng(21),300,215,190,'#c87c94','#35306a','#ffe2dc','#7c72b8','#c0809c',nieve=.25,lados=.7,semi=5,amp=1.1));guarda(np.dstack([grano(M[...,:3],r),M[...,3]]),D+'monte.webp')
A=260;R2=np.random.default_rng(31);F=np.zeros((A,W,3));AL=np.zeros((A,W));E=np.zeros((A,W,3));LU=['#ffd68a','#ffbe6a','#ff9ad0','#8fe6e0','#ffd68a']
def pon(I,a,e):
    global F,AL,E;a=a[...,None];F=F*(1-a)+I*a;AL=AL+a[...,0]*(1-AL);E=E*(1-a)+e
a,e=edificios(R2,A,[(146,174,16,30,'#8a6aa0','#5c4888',.5,A),(136,176,22,40,'#74589a','#46387c',.32,A)],LU,'#c0809c');pon(a[...,:3],a[...,3],e*.7)
pon(*torres(A,1062,58,[(0,'#ffc8a8'),(45,'#d07c96'),(100,'#7460a4'),(200,'#3a3674')],R2,'#8fe6ff'))
a,e=edificios(R2,A,[(156,190,34,60,'#5a4688','#33285e',.14,A)],LU,'#a87498');pon(a[...,:3],a[...,3],e)
h=paso(np.arange(A)[:,None],120,215)[...,None]*.36;F=F*(1-h)+hexa('#d07c92')*h;G=brillo(F,E,.85);g=np.clip(gf(E,(9,9,0)).max(-1)*1.6,0,.5);G=np.where(AL[...,None]<.05,hexa('#ffc890'),G);guarda(np.dstack([grano(G,r),AL+(1-AL)*g*.6]),D+'lejos.webp')
# casas de la lámina plana y guirnalda nueva
P=np.asarray(Image.open(io.BytesIO(subprocess.check_output(['git','show','03d2332:client/assets/lucha/santiago/fondo.webp'],cwd=AQ))).convert('RGBA')).copy();m=np.zeros((1845,3280),'u1')
z=3280/1968
for x0,x1,y0,x2,x3 in((-9,324.5,244,-9,314),(332,635,276,342,626),(1332,1651.5,261,1342,1640),(1660,1980,236,1670,1980)):
    m[int(560+y0*z):int(560+(y0+31)*z),max(0,int(x0*z)):int(x1*z)]=255;m[int(560+(y0+31)*z):1301,max(0,int(x2*z)):int(x3*z)]=255
m[1298:]=255;P[...,3]=m;I=Image.fromarray(P);S=4;K='#1a0b14'
for x0,x1 in((-40,1120),(1120,2240),(2240,3400)):
    L=Image.new('RGBA',((x1-x0+80)*S,190*S));d=ImageDraw.Draw(L);Y=lambda t:20+116*4*t*(1-t);T=np.linspace(0,1,80);X=lambda t:40+(x1-x0)*t
    d.line([(X(t)*S,Y(t)*S) for t in T],fill=K,width=6*S,joint='curve')
    for i in range(14):
        t=(i+.6)/14.2;x,y=X(t)*S,Y(t)*S
        if i%2:
            for q,c in((17,K),(12.5,'#ffe9a0')):d.ellipse([x-q*S,y+20*S-q*S,x+q*S,y+20*S+q*S],fill=c)
        else:
            for q,c in((1,K),(.8,['#ffd35c','#ff9ad0','#ff5a6a','#5fe6d0','#fff0dc','#ffd35c','#ff9ad0'][i//2])):d.polygon([(x-32*q*S,y+(1-q)*20*S-2*S),(x+32*q*S,y+(1-q)*20*S-2*S),(x,y+(56-(1-q)*42)*S)],fill=c)
    I.alpha_composite(L.resize((L.width//S,190),1).crop((-x0+40,0,L.width//S,190)) if x0<0 else L.resize((L.width//S,190),1),(max(0,x0-40),764)) if x1<3280 else I.alpha_composite(L.resize((L.width//S,190),1).crop((0,0,3280-x0+40,190)),(x0-40,764))
I.save(D+'cerca.png');subprocess.check_call(['python3','pinta.py','santiago'],cwd=AQ)
