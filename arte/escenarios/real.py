# Fondos con luz y relieve de verdad: cielo con nubes iluminadas, montañas calculadas como terreno y ciudad con ventanas que alumbran.
# Todo sale de ruido y cuentas (numpy), sin fotos ni servicios de pago. Trabaja a la mitad de tamaño: lo lejano queda suave y ocupa menos.
import numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter as gf,map_coordinates as mc
import cv2
TINTA='#1a101e'
W=1640 # media anchura del lienzo de kit.py
hexa=lambda c:np.array([int(c[i:i+2],16) for i in(1,3,5)],float)/255
mez=lambda a,b,t:a+(b-a)*t
paso=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def fbm(r,n,oct=6,base=4,pers=.5,cresta=False): # cuadrado de n que se repite; con cresta salen aristas de montaña
    o=np.zeros((n,n));a=1;t=0;f=base
    for _ in range(oct):
        if f>n//2:break
        g=r.normal(size=(f,f));y,x=np.mgrid[0:n,0:n]*f/n;q=mc(g,[y,x],order=3,mode='grid-wrap');q=q/2.2
        if cresta:q=1-np.abs(np.clip(q,-1,1))*1.6;q=np.clip(q,0,1)**2
        o+=q*a;t+=a;a*=pers;f*=2
    return o/t
def rampa(P,y): # degradado vertical suave
    P=sorted(P);Y=[p[0] for p in P];C=np.array([hexa(p[1]) for p in P]);return np.stack([np.interp(y,Y,C[:,i]) for i in range(3)],-1)
def cielo(r,alto,G,luz,sombra,hor,sol=None,densidad=.5):
    y,x=np.mgrid[0:alto,0:W].astype(float);I=rampa(G,y[:,0])[:,None].repeat(W,1)
    if sol:sx,sy,cs=sol;d=np.hypot((x-sx)*.6,y-sy);I=I+hexa(cs)*(np.exp(-d/90)*.55+np.exp(-d/420)*.2)[...,None]
    n=1024;N=fbm(r,n,8,3,.56);N2=fbm(r,n,7,4,.55);z=1/np.maximum(hor-y,6);u=(x-W/2)*z*1.25;v=z*150 # nubes en un techo que se aleja
    f=lambda M,a,b:mc(M,[(v*a*130+b)%n,(u*a*150+b*2)%n],order=1,mode='grid-wrap')
    q=lambda du,dv:mc(N,[(v*150+dv)%n,(u*240+du)%n],order=1,mode='grid-wrap')*.7+mc(N2,[(v*480+dv*2)%n,(u*760+du*2)%n],order=1,mode='grid-wrap')*.3
    D=q(0,0);L=q(-9 if sol and sol[0]<W/2 else 9,-7);a=paso(D,.02+(.5-densidad)*.5,.42+(.5-densidad)*.5);k=np.clip(.5+(D-L)*3.2,0,1)
    k=k*(.55+.45*paso(y,0,hor));C=mez(hexa(sombra),hexa(luz),k[...,None]);h=paso(y,hor-10,hor-130);A=(a*h*.86)[...,None]
    return np.clip(I*(1-A)+C*A,0,1)
def sierra(r,alto,hor,cumbre,LUZ,SOM,NIEVE,NSOM,bruma,nieve=.5,lados=.4,z0=1.,z1=3.2,amp=1.,semi=4,filas=520,bosque=None):
    # terreno en perspectiva, de lejos a cerca, con la luz rasante desde la izquierda
    n=2048;H=fbm(r,n,9,semi,.5,True)*.62+fbm(r,n,6,2,.5)*.5;H=np.clip(H,0,None)**1.25;H/=np.percentile(H,99.7)
    gy,gx=np.gradient(gf(H,1.2));k=n/9.;nx,ny=-gx*k*1.7,-gy*k*1.7;l=np.array([-.72,.2,.52]);l/=np.linalg.norm(l);S=(nx*l[0]+ny*l[1]+l[2])/np.sqrt(nx*nx+ny*ny+1);S=paso(S,.02,.86);PEN=np.hypot(gx,gy)*k
    G=fbm(r,n,9,64,.7);I=np.zeros((alto,W,3));A=np.zeros((alto,W));Y=np.arange(alto)[:,None];X=(np.arange(W)-W/2)/W
    for z in np.linspace(z1,z0,filas):
        p=[np.full(W,(z*330)%n),(X*z*640+700)%n];h=mc(H,p,order=1,mode='grid-wrap');s=mc(S,p,order=1,mode='grid-wrap');q=mc(PEN,p,order=1,mode='grid-wrap');g=mc(G,p,order=1,mode='grid-wrap')
        e=np.sin(np.pi*np.clip((z-z0)/(z1-z0),0,1))**.6*(lados+(1-lados)*(.5+.5*np.cos(X*9+1)));ys=hor-(h*e*amp*cumbre*1.0)*(1.6/(.6+z*.5))+ (z1-z)/(z1-z0)*18
        t=paso(h*e+g*.16-q*.05,nieve-.07,nieve+.07)[:,None];ro=mez(hexa(SOM),hexa(LUZ),s[:,None])*(1+g[:,None]*.34)
        if bosque:ro=mez(hexa(bosque[1]),hexa(bosque[0]),np.clip(s[:,None]*.8+g[:,None]*.9,0,1))
        c=mez(ro,mez(hexa(NSOM),hexa(NIEVE),np.clip(s*1.25,0,1)[:,None]),t if not bosque else 0);c=mez(c,hexa(bruma),.16+.42*(z-z0)/(z1-z0));m=Y>=ys[None]
        I=np.where(m[...,None],c[None],I);A=np.maximum(A,np.clip(Y-ys[None]+.5,0,1))
    t=np.argmax(A>.98,0);I=np.where((Y<=t[None])[...,None],I[np.minimum(t+1,alto-1),np.arange(W)][None],I) # el color sube por encima del filo: sin puntos negros en la cresta
    b=paso(Y,hor-cumbre*.5,hor+14)[...,None]*.62;I=I*(1-b)+hexa(bruma)*b;return np.dstack([np.clip(I,0,1),A])
def edificios(r,alto,filas,luces,bruma,x0=0,x1=W,ss=3):
    # filas de lejos a cerca: (y del tejado mín, máx, ancho mín, máx, color, color en sombra, cuánta bruma, base)
    im=Image.new('RGBA',(W*ss,alto*ss));em=Image.new('RGB',(W*ss,alto*ss));d,g=ImageDraw.Draw(im),ImageDraw.Draw(em);B=hexa(bruma);C=lambda c,f=1:tuple(int(v) for v in np.clip(np.asarray(c)*f*255,0,255))
    for y0,y1,a0,a1,co,cs,h,base in filas:
        x=x0-20.
        while x<x1:
            w=r.uniform(a0,a1);y=r.uniform(y0,y1) if r.uniform()>.12 else y0-(y1-y0)*.35;t=r.uniform(.86,1.1);c,s=mez(hexa(co)*t,B,h),mez(hexa(cs)*t,B,h);f=w*r.uniform(.62,.76);R=lambda D,a,b,e,q,col:D.rectangle([a*ss,b*ss,e*ss,q*ss],fill=col)
            for i in range(24):k=i/24;yy=y+(base-y)*k;yz=y+(base-y)*(k+1/24);R(d,x,yy,x+f,yz+1,C(mez(c,B,k*.4)));R(d,x+f,yy,x+w,yz+1,C(mez(s,B,k*.4)))
            R(d,x,y,x+f,y+1,C(np.minimum(c*1.35,1)));R(d,x+w*.2,y-w*.09,x+w*.5,y,C(s))
            if r.uniform()<.3:R(d,x+w*.34,y-w*.42,x+w*.34+.8,y,C(s,.8));R(g,x+w*.34-.6,y-w*.42-.6,x+w*.34+1.4,y-w*.42+1,(255,70,50))
            for ln in((x,y,x+.5,base),(x+f,y,x+f+.4,base),(x+w-.5,y,x+w,base),(x,y,x+w,y+.6)):R(d,*ln,C(mez(hexa(TINTA),mez(c,B,.3),.62))) # línea de tinta blanda
            vw=max(1.7,w*.05);vh=vw*1.25;px,py=vw*1.9,vh*2.05;enc=r.uniform(.16,.42);ti=r.integers(3)
            for ca,cb,osc in((x+vw,x+f-vw,1),(x+f+vw*.7,x+w-vw*.7,.62)):
                q=px*(1 if osc==1 else .72)
                for yy in np.arange(y+vh*1.6,base,py):
                    piso=r.uniform()<.05
                    if ti==2 and osc==1:R(d,ca,yy,cb,yy+vh*.8,C(mez(s*.72,B,h*.3)))
                    for xx in np.arange(ca,cb-vw*.6,q):
                        if r.uniform()<(enc if not piso else .9):
                            L=hexa(luces[r.integers(len(luces))])*r.uniform(.55,1.05)*osc;R(d,xx,yy,xx+vw*(.72 if osc<1 else 1),yy+vh,C(mez(L,B,h*.45)));R(g,xx,yy,xx+vw,yy+vh,C(L*(1-h*.55)))
                        elif ti<2:R(d,xx,yy,xx+vw*(.72 if osc<1 else 1),yy+vh,C(mez((c if osc==1 else s)*.62,B,h*.35)))
            x+=w*r.uniform(.8,1.12)
    a=np.asarray(im.resize((W,alto),1)).astype(float)/255;e=np.asarray(em.resize((W,alto),1)).astype(float)/255;return a,e
def brillo(I,e,k=1.):b=gf(e,(1.4,1.4,0))*.7+gf(e,(5,5,0))*1.1+gf(e,(18,18,0))*1.5;return 1-(1-np.clip(I,0,1))*(1-np.clip(b*k,0,1))
def grano(I,r,k=.012):return np.clip(I+r.normal(0,k,I.shape[:2])[...,None],0,1)
def guarda(A,f,q=86):Image.fromarray((np.clip(A,0,1)*255+.5).astype('uint8')).save(f,quality=q,method=6)
def abre(f):return np.asarray(Image.open(f).convert('RGBA')).astype(float)/255
def contraluz(P,luz,k=.55,dx=-5,dy=-7,sombra='#3a2448',abajo=.35): # a los dibujos de cerca: sombra propia y un filo de luz por el lado del sol
    A=P[...,3];C=P[...,:3];f=np.clip(gf(A,1.2)-gf(np.roll(A,(-dy,-dx),(0,1)),2.2),0,1)*A;v=np.linspace(0,1,A.shape[0])[:,None,None];C=C*(1-abajo*v)+hexa(sombra)*abajo*v*.6
    m=gf(A*0+C.mean(-1),14);C=C*(1+.25*(C.mean(-1)-m))[...,None];return np.dstack([np.clip(C+hexa(luz)*f[...,None]*k,0,1),A])
def madera(P,r,luz,bombillas,V=-130,y0=272,tapa=(104,132),frente=(132,252)):
    # barra y suelo: veta de verdad, brillo de barniz, reflejo de las luces y sombra bajo la barra. P: la lámina barra (empieza en 1228)
    H,WW=P.shape[:2];C=P[...,:3].copy();y,x=np.mgrid[0:H,0:WW].astype(float);n=1024;a=fbm(r,n,8,8,.7);b=fbm(r,n,6,4,.6)
    Z=np.maximum(y-V,1);u=(x-WW/2)/Z;v=60000/Z;g=mc(a,[(v*.55)%n,(u*900)%n],order=1,mode='grid-wrap');g2=mc(b,[(v*.9)%n,(u*230)%n],order=1,mode='grid-wrap');s=y>=y0
    gr=mc(a,[(y*7+gf(b,3)[0,0])%n,(x*.35+(x//164)*317)%n],order=1,mode='grid-wrap');fr=(y>=frente[0])&(y<frente[1])
    C=np.where(s[...,None],C*(1+g*.55+g2*.3)[...,None],C);C=np.where(fr[...,None],C*(1+gr*.5)[...,None]*(.62+.5*paso(y,frente[1],frente[0]))[...,None],C)
    br=np.zeros((H,WW))
    for q in bombillas:br+=np.exp(-((x-WW/2-(q-WW/2)*(Z/(y0-V))**.35)/(36+Z*.05))**2)
    br=br*(.6+.7*g2+.5*g)*paso(y,H*1.1,y0)*s;so=1-.6*np.exp(-np.clip(y-y0,0,None)/46)*s;lz=1-.42*(np.abs(x-WW/2)/(WW/2))**2.2*s
    C=C*(so*lz)[...,None]+hexa(luz)*np.clip(br,0,2)[...,None]*.2;t=(y>=tapa[0])&(y<tapa[1]);C=np.where(t[...,None],C*(.8+.35*np.exp(-((y-tapa[0]-5)/6)**2))[...,None],C)
    return np.dstack([np.clip(C,0,1),P[...,3]])
def pincel(x,r=3): # pincelada (Kuwahara), la misma que usa la arena: arte/escenas3d/tinta.py
    x=x.astype('f4');b=lambda i,ax,ay:cv2.boxFilter(i,-1,(r+1,r+1),anchor=(ax,ay),borderType=cv2.BORDER_REFLECT);L=[];l=x.mean(2)
    for ax in(0,r):
        for ay in(0,r):m=b(x,ax,ay);L.append((m,b(l*l,ax,ay)-b(l,ax,ay)**2))
    V=np.stack([v for _,v in L]);w=1/(1e-5+np.maximum(V,0))**2;w/=w.sum(0);return sum(m*q[...,None] for (m,_),q in zip(L,w))
def lineas(P,tinta='#1c0d12'): # dónde están las líneas de tinta de un dibujo: del color de la tinta y finas
    o=((np.abs(P[...,:3]-hexa(tinta)).max(-1)<.055)&(P[...,3]>.5)).astype('u1');g=cv2.morphologyEx(o,cv2.MORPH_OPEN,np.ones((11,11),'u1'));return (o&(1-cv2.dilate(g,np.ones((3,3),'u1'))))>0
def planos(A,L): # lo que es un tablero (paneles, azulejos, paredes, carteles): trozos entre líneas que llenan su rectángulo
    n,I,E,_=cv2.connectedComponentsWithStats(((A>.5)&~L).astype('u1'),connectivity=4);O=np.zeros(A.shape,'f4')
    for i in range(1,n):
        x,y,w,h,a=E[i]
        if w*h<1400 or min(w,h)<30:continue
        m=(I[y:y+h,x:x+w]==i).astype('u1');k=max(cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)[0],key=cv2.contourArea);_,(p,q),_=cv2.minAreaRect(k)
        if min(p,q)>34 and cv2.contourArea(k)>.86*p*q:O[y:y+h,x:x+w][m>0]=1
    return O
def volumen(P,r,luz='#fff0d0',som='#2a1838',R=20,k=.55,gra=.07,tinta='#1c0d12',sil=0,l=(-.55,-.68,.48)):
    # de color plano a bulto: cada trozo entre líneas de tinta se redondea y se ilumina desde arriba a la izquierda. La tinta se queda como estaba
    P=P.astype('f4');C,A=P[...,:3],P[...,3];L=lineas(P,tinta);D=cv2.distanceTransform(((A>.5)&~L).astype('u1'),cv2.DIST_L2,5);h=np.zeros_like(D)
    for q,w in((R,.6),(R*2.6,.4)):u=np.clip(D/q,0,1);h+=w*q*np.sqrt(np.clip(1-(1-u)**2,0,1))
    F=planos(A,L);b=5*np.sqrt(np.clip(1-(1-np.clip(D/5,0,1))**2,0,1))*.8;h=cv2.GaussianBlur(h,(0,0),2.6);h=h*(1-F*.7)+cv2.GaussianBlur(b,(0,0),.9)*F # en lo plano, solo un canto fino de luz
    if sil:B=cv2.distanceTransform((A>.5).astype('u1'),cv2.DIST_L2,5);u=np.clip(B/sil,0,1);h=h*.4+cv2.GaussianBlur(sil*np.sqrt(np.clip(1-(1-u)**2,0,1)),(0,0),3)*.9 # la redondez es la del objeto entero, no la de cada gajo
    gy,gx=np.gradient(h);m=np.sqrt(gx*gx*1.4+gy*gy*1.4+1);s=(-gx*1.18*l[0]-gy*1.18*l[1]+l[2])/m-l[2]
    n=fbm(r,512,7,6,.62);y,x=np.mgrid[0:P.shape[0],0:P.shape[1]];t=n[y%512,(x+y//512*97)%512];t2=n[(y//3)%512,(x//4)%512]
    G=cv2.resize(cv2.dilate(cv2.resize(D,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),np.ones((23,23),'u1')),(D.shape[1],D.shape[0]));s=s*(1-.8*paso(cv2.GaussianBlur(G,(0,0),12),34,80))+t2*.16;a=np.clip(s,0,1)[...,None]*k;b=np.clip(-s,0,1)[...,None]*k*1.25;q=C*(1+(t*gra)[...,None]);q=q*(1-b)+hexa(som)*b*.5;q=q+(1-q)*(hexa(luz)*(.35*C+.65*C.max(-1,keepdims=True)))*a*1.15
    m=lambda I:I.max(-1)+.04;z=cv2.GaussianBlur(np.clip(m(q)/m(C),.35,1.9).astype('f4'),(0,0),1.3)[...,None];f=pincel(C,2);f=np.where(np.abs(f-C).max(-1,keepdims=True)>.05,C,f);q=np.clip(f*z,0,1)*.7+np.clip(q,0,1)*.3 # la luz va por encima, suave; el dibujo se queda nítido
    w=cv2.GaussianBlur(L.astype('f4'),(0,0),.8)[...,None];q=q*(1-w)+C*w;return np.dstack([np.clip(q,0,1),A])
def resplandor(I,umbral=.62,k=.7,s=(6,22,70)): # lo que da luz de verdad (neones, bombillas, pantallas) la reparte a su alrededor
    C=I[...,:3].astype('f4');m=C.max(-1);sa=(m-C.min(-1))/(m+.01);e=C*(np.clip((m-umbral)/(1-umbral),0,1)*np.clip(sa*1.6,0,1))[...,None];b=sum(cv2.GaussianBlur(e,(0,0),q)*w for q,w in zip(s,(.55,.5,.55)))*k;O=1-(1-C)*(1-np.clip(b,0,1));return np.dstack([O,I[...,3:]]) if I.shape[2]>3 else O

def perfil(I,k=.32): # línea de tinta blanda en el borde de lo lejano
    A=I[...,3].astype('f4');e=np.clip(A-cv2.erode(A,np.ones((3,3),'u1')),0,1);e=cv2.GaussianBlur(e,(0,0),.6)[...,None]*k*1.4;return np.dstack([I[...,:3]*(1-e)+hexa(TINTA)*e,A])
def torres(alto,tx,ty,cie,r,luz='#ffe0a0'): # edificio inventado: dos losas de cristal con el tejado en cuña, una hacia cada lado. Devuelve color, máscara y luces
    y,x=np.mgrid[0:alto,0:W].astype(float);F=np.zeros((alto,W,3));A=np.zeros((alto,W));E=np.zeros((alto,W,3));re=rampa([(ty+q,c) for q,c in cie],y[:,0])[:,None]
    for a,b,t,m,o in((6,31,30,.55,.74),(-32,8,0,-.42,1)):
        u=(x-tx-a)/(b-a);cu=ty+t+(x-tx-(a+b)/2)*m+8;d=np.clip(np.minimum(np.minimum(x-tx-a,tx+b-x),y-cu)+.5,0,1);C=re*(o*(.7+.42*np.exp(-((u-.24)/.2)**2)))[...,None];C=C*np.where((y%6<1)|(np.abs((u*5)%1)<.09),.76,1)[...,None]
        q=np.clip(1-np.minimum(np.minimum(np.abs(x-tx-a),np.abs(tx+b-x)),np.abs(y-cu)),0,1)[...,None]*.5;C=C*(1-q)+hexa(TINTA)*q;v=(r.uniform(size=d.shape)>.975)&(d>.9)&(y%6==3)&(y>cu+8);E=E*(1-d[...,None]);E[v]=hexa(luz)*.8;F=F*(1-d[...,None])+C*d[...,None];A=A+d*(1-A)
    return np.clip(F,0,1),A,E
