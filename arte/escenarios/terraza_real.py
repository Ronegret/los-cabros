# La terraza de Santiago con el fondo pintado: python3 terraza_real.py. Escribe cielo, monte y fondo encima de los de terraza.py (hornea primero)
import os,numpy as np;from PIL import Image,ImageDraw
from real import *
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'out/terraza/');r=np.random.default_rng(5)
C=cielo(r,590,[(0,'#2b3a78'),(150,'#5b549c'),(290,'#a3689f'),(390,'#e08a86'),(480,'#f6a274'),(570,'#ffce96')],'#ffc0a0','#7a4f8c',575,(330,560,'#e8823c'),.66)
guarda(grano(C,r),D+'cielo.webp')
M=sierra(np.random.default_rng(3),300,215,196,'#d98a88','#43386c','#ffe9dc','#8478b4','#dc98a0',nieve=.27,lados=.66,semi=5,amp=1.05)
guarda(np.dstack([grano(M[...,:3],r),M[...,3]]),D+'monte.webp') # empieza en y=700
A,B0=260,390 # el lienzo del fondo empieza en y=780
R2=np.random.default_rng(12);cerro=sierra(np.random.default_rng(8),A,196,100,'#6d7a58','#2c4048','#ffffff','#ffffff','#c08a90',nieve=9,lados=1,z0=1,z1=1.9,semi=3,filas=300,bosque=('#7e8a5a','#24383c'));X=np.arange(W);m=np.exp(-((X-370)/165.)**4)
Y=np.arange(A)[:,None];top=np.argmax(cerro[...,3]>.5,0);per=196-(82+8*np.sin(X*.021)+5*np.sin(X*.057+1))*np.exp(-((X-355)/150.)**2) # el cerro: su perfil propio con la textura del terreno
def corre(I):y=np.clip(Y-per+ np.minimum(top,170)+3,0,A-1);return np.stack([mc(I[...,i],[y,np.broadcast_to(X,(A,W))],order=1) for i in range(3)],-1)
ce=corre(cerro);al=np.clip(Y-per,0,1)*(per<192);F=np.zeros((A,W,3));AL=np.zeros((A,W))
E=np.zeros((A,W,3));LU=['#ffd68a','#ffbe6a','#fff0c8','#ffd68a','#cfe6ff']
def pon(I,a):
    global F,AL;F=F*(1-a[...,None])+I*a[...,None];AL=AL+a*(1-AL)
a,e=edificios(R2,A,[(150,176,14,28,'#a07aa8','#74598e',.52,A),(140,176,20,38,'#8d6ca2','#5e4a84',.36,A)],LU,'#e0a0a0');pon(a[...,:3],a[...,3]);E=e*.7
pon(ce,al);E*=(1-al)[...,None]
a,e=edificios(R2,A,[(152,186,30,56,'#6f5a94','#43386c',.2,A)],LU,'#c88a9c');pon(a[...,:3],a[...,3]);E=E*(1-a[...,3:])+e
# la torre de cristal: refleja el cielo y se curva hacia la punta
tx,ty=1005,34;y=Y[:,0].astype(float);an=np.where(y<ty,0,np.where(y<ty+26,11+13*np.sqrt(np.clip((y-ty)/26,0,1)),24+5*paso(y,60,240)))[:,None];u=(X-tx)/np.maximum(an,.1);dentro=np.clip((an-np.abs(X-tx))+.5,0,1)*(an>0)
re=rampa([(ty,'#ffd9b0'),(ty+50,'#e79a94'),(ty+110,'#8d78b0'),(A,'#4a4a86')],y)[:,None]*(.62+.5*np.exp(-((u+.45)/.3)**2)-.3*paso(u,.2,1))[...,None];re=re*np.where((Y%5==0)|(np.abs((u*6)%1)<.12),.78,1)[...,None];pon(np.clip(re,0,1),dentro);E*=(1-dentro)[...,None]
pi=(np.abs(X-tx)<1)&(Y>10)&(Y<=ty);pon(np.ones((A,W,3))*hexa('#6a5480'),pi.astype(float));E[8:11,tx-1:tx+2]=[1,.3,.2]
v=(R2.uniform(size=(A,W))>.985)&(np.abs(u)<.9)&(Y>70)&(Y%5==2);E[v]=hexa('#ffe0a0')*.8
h=paso(Y,120,215)[...,None]*.42;F=F*(1-h)+hexa('#e8a08e')*h;G=brillo(F,E,.85);g=np.clip(gf(E,(9,9,0)).max(-1)*1.6,0,.5);AL2=AL+(1-AL)*g*.6;G=np.where(AL[...,None]<.05,np.clip(hexa('#ffc890'),0,1),G)
guarda(np.dstack([grano(G,r),AL2]),D+'fondo.webp')
LZ='#ffc27a';K=np.random.default_rng(4)
def sale(k,A,caja):x0,y0,x1,y1=caja;guarda(A[y0:y1,x0:x1],D+k+'.webp',82)
sale('cerca',contraluz(abre(D+'cerca.png'),LZ,.5,abajo=.18),(0,880,3280,1400))
for k in('publico-1','publico-2'):P=abre(D+k+'.png')[1040:1345];sale(k,contraluz(P,LZ,.8,abajo=.55),(0,0,3280,305))
sale('barra',madera(abre(D+'barra.png')[1228:],K,'#ffd08a',range(120,3280,304)),(0,0,3280,617))
S=Image.new('RGBA',(3280,1845))
for k,yy in(('cielo',0),('monte',700),('fondo',780),('cerca',880),('publico-1',1040),('barra',1228)):i=Image.open(D+k+'.webp').convert('RGBA');i=i.resize((3280,i.height*3280//i.width),1);S.alpha_composite(i,(0,yy))
S.convert('RGB').save(D+'todo.jpg',quality=90);S.crop((500,740,2500,1400)).convert('RGB').save(D+'cerca.jpg',quality=92)
