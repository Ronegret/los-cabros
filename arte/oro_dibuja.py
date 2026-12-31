# Monedas, billete, lingote, saco y destello por código. python3 oro.py <salida>
import numpy as np,cv2,sys,os
from PIL import Image
S=sys.argv[1];os.makedirs(S,exist_ok=True);K=4
T=(28,13,16);CREMA=(255,246,226)
def lienzo(w,h):return np.zeros((h*K,w*K,4),np.uint8)
def P(p):return (np.array(p,float)*K*16).round().astype(np.int32)
def poli(I,p,c):cv2.fillPoly(I,[P(p)],(*c,255),cv2.LINE_AA,4)
def lin(I,p,c,g,cerrada=False):cv2.polylines(I,[P(p)],cerrada,(*c,255),max(1,int(g*K)),cv2.LINE_AA,4)
def elip(cx,cy,a,b,n=90,i=0,f=6.2832):return [(cx+a*np.cos(t),cy+b*np.sin(t)) for t in np.linspace(i,f,n)]
def cierra(I,tinta=3.2,halo=0):  # sin filo claro: Rodrigo no quiere márgenes alrededor de los objetos
    m=(I[...,3]>127).astype('uint8');e=lambda g:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(g*2*K)+1,)*2)
    a=cv2.GaussianBlur(cv2.dilate(m,e(tinta))*255,(5,5),0)/255.;b=cv2.GaussianBlur(cv2.dilate(m,e(tinta+halo))*255,(5,5),0)/255.
    F=I.astype(float);al=F[...,3]/255;C=np.zeros_like(F)
    A=b;R=np.stack([np.full_like(b,v) for v in CREMA],-1)          # filo claro: sobre asfalto oscuro
    R=R*(1-a[...,None])+np.array(T)*a[...,None];R=R*(1-al[...,None])+F[...,:3]*al[...,None]
    C[...,:3]=R*A[...,None];C[...,3]=A*255;h,w=m.shape;C=cv2.resize(C,(w//K,h//K),interpolation=cv2.INTER_AREA);z=C[...,3:]/255;C[...,:3]=np.where(z>0,C[...,:3]/np.maximum(z,1e-3),0)
    return Image.fromarray(C.clip(0,255).astype('uint8'))
ORO=(255,200,44);LUZ=(255,240,150);SOM=(224,138,20);HON=(150,78,10)
def jarra(I,cx,cy,s,c,l):
    poli(I,[(cx-13*s,cy-9*s),(cx+9*s,cy-9*s),(cx+8*s,cy+18*s),(cx-12*s,cy+18*s)],c)
    lin(I,elip(cx+10*s,cy+4*s,8*s,8*s,30,-1.4,1.5),c,4.6*s)
    for x,y,r in ((-10,-12,7),(-1,-15,8),(8,-11,6.5)):poli(I,elip(cx+x*s,cy+y*s,r*s,r*s,24),c)
    for x in(-7,-1.5,4):lin(I,[(cx+x*s,cy-1*s),(cx+x*s,cy+12*s)],l,2.6*s)
def cara():
    I=lienzo(120,120);poli(I,elip(60,60,50,50),ORO)
    poli(I,elip(60,60,50,50,60,-.35,2.3)+elip(60,60,41,41,60,-.35,2.3)[::-1],SOM);lin(I,elip(60,60,46,46,60,2.7,4.9),LUZ,5)
    poli(I,elip(60,60,37,37),SOM);poli(I,elip(61.5,62,34.5,34.5),(255,184,34));lin(I,elip(60,60,37.5,37.5),HON,2.2)
    jarra(I,61,62,1.18,HON,(255,184,34));return I
CARA=cara()
def moneda(n,N=8):
    a=n/N*np.pi;c=abs(np.cos(a));g=9*abs(np.sin(a));d=1 if np.cos(a)*np.sin(a)>=0 else -1;I=lienzo(120,120);b=max(50*c,.6)
    H=cv2.convexHull(np.float32(elip(60-d*g/2,60,b,50)+elip(60+d*g/2,60,b,50)))[:,0]
    poli(I,H,SOM)
    for y in np.linspace(-46,46,15):
        x=b*np.sqrt(max(0,1-(y/50)**2));lin(I,[(60-d*g/2-d*x*(1 if c>.05 else 0),60+y),(60+d*g/2-d*x*(1 if c>.05 else 0),60+y)],HON,1.6)
    if c>.05:
        w=120*K;M=np.float32([[c,0,(60+d*g/2)*K-60*K*c],[0,1,0]]);f=cv2.warpAffine(CARA,M,(w,w),flags=cv2.INTER_AREA);al=f[...,3:]/255.;I[...,:3]=(I[...,:3]*(1-al)+f[...,:3]*al).astype('uint8');I[...,3]=np.maximum(I[...,3],f[...,3])
        q=(n*22)%150-20                             # el brillo barre la cara al girar
        m=np.zeros(I.shape[:2],np.uint8);cv2.fillPoly(m,[P([(q-9,0),(q+7,0),(q-23,120),(q-39,120)])],255,cv2.LINE_AA,4)
        r=(m>0)&(f[...,3]>200);I[r,:3]=(I[r,:3]*.35+np.array(LUZ)*.65).astype('uint8')
    else: lin(I,[(60-1.5,16),(60-1.5,104)],LUZ,2.6)
    return cierra(I)
tira=Image.new('RGBA',(960,120))
for n in range(8):tira.paste(moneda(n),(n*120,0))
tira.save(S+'/moneda.webp',quality=92,method=6)
def billete():
    I=lienzo(190,120);v,cl,os=(70,176,112),(176,232,170),(30,104,74)
    f=lambda x,y:(x,y+7*np.sin((x-15)/160*5.2)-.10*(x-95));L=lambda x0,y0,x1,y1:[f(x,y0) for x in np.linspace(x0,x1,30)]+[f(x,y1) for x in np.linspace(x1,x0,30)]
    poli(I,L(18,24,172,98),v);poli(I,L(18,88,172,98),os);poli(I,L(27,32,163,86),cl);poli(I,L(32,37,158,81),v)
    x,y=f(95,59);poli(I,elip(x,y,23,23),cl);jarra(I,x,y-1,.72,os,cl)
    for q in(48,142):x,y=f(q,59);poli(I,elip(x,y,8,11),cl)
    return cierra(I)
def lingote():
    I=lienzo(170,110);A=[(46,26),(140,26),(126,56),(30,56)];poli(I,A,LUZ);poli(I,[(30,56),(126,56),(134,92),(18,92)],ORO);poli(I,[(140,26),(126,56),(134,92),(154,60)],SOM)
    lin(I,[(30,56),(126,56),(140,26)],HON,2);lin(I,[(126,56),(134,92)],HON,2);poli(I,[(54,34),(120,34),(113,48),(45,48)],(255,216,90));poli(I,[(36,64),(52,64),(46,86),(28,86)],LUZ);poli(I,[(58,64),(64,64),(60,86),(53,86)],LUZ);jarra(I,94,73,.6,HON,ORO);return cierra(I)
def saco():
    I=lienzo(150,170);c,s,l=(206,160,98),(158,108,58),(236,200,140)
    p=[(56,44),(94,44),(106,62),(128,96),(130,130),(112,148),(38,148),(20,130),(22,96),(44,62)];p=[tuple(q) for q in cv2.approxPolyDP(np.float32(p),.1,True)[:,0]]
    from scipy.interpolate import splprep,splev
    k,_=splprep(np.array(p+[p[0]]).T,s=40,per=True);p=list(zip(*splev(np.linspace(0,1,120),k)))
    poli(I,[(52,20),(66,30),(75,18),(86,30),(98,20),(92,50),(58,50)],c);poli(I,[(86,30),(98,20),(92,50),(80,50)],s);poli(I,p,c)
    m=np.zeros(I.shape[:2],np.uint8);cv2.fillPoly(m,[P(p)],1,8,4);D=np.roll(np.roll(m,-9*K,0),-12*K,1);q=(m>0)&(D==0);I[q,:3]=s
    lin(I,elip(58,102,24,34,30,2.9,4.1),l,5);lin(I,[(56,48),(75,52),(95,48)],(150,40,46),7)
    poli(I,elip(75,104,25,25),HON);poli(I,elip(75,104,22,22),ORO);jarra(I,76,104,.72,HON,ORO);return cierra(I)
def destello():
    t=Image.new('RGBA',(480,120))
    for n in range(4):
        r=[20,46,34,14][n];I=lienzo(120,120);p=[(60+np.cos(i*np.pi/4+.12*n)*(r if i%2==0 else r*.17),60+np.sin(i*np.pi/4+.12*n)*(r if i%2==0 else r*.17)) for i in range(8)]
        poli(I,p,ORO);poli(I,[(60+(x-60)*.62,60+(y-60)*.62) for x,y in p],(255,255,240));t.paste(cierra(I,1.6,0),(n*120,0))
    return t
for n,f in dict(billete=billete,lingote=lingote,saco=saco,destello=destello).items():f().save(f'{S}/{n}.webp',quality=92,method=6)
