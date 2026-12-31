# Acabado pintado de un escenario del duelo: python3 hornea.py <id> x && python3 pinta.py <id>
# Los que tienen fondo(parte) salen en capas (cielo, lejos, fondo); club, santiago y bar, en una sola lámina (se leen de git: no tienen módulo .py)
import sys,os,io,subprocess,shutil
from real import *
AQ=os.path.dirname(os.path.abspath(__file__));n=sys.argv[1];D=f'{AQ}/out/{n}/';os.makedirs(D,exist_ok=True);r=np.random.default_rng(7)
if n in('club','santiago','bar'): # láminas planas originales
    for k in('fondo','barra','publico-1','publico-2','jamon-a','jamon-b','jamon-c','primer'):
        Image.open(io.BytesIO(subprocess.check_output(['git','show',f'03d2332:client/assets/lucha/{n}/{k}.webp'],cwd=AQ))).convert('RGBA').save(f'{D}{k}.plano.png')
    plano=lambda k:abre(f'{D}cerca.png') if k=='cerca' else abre(f'{D}{k}.plano.png')
else:
    Z={'publico-1':(1040,1345),'publico-2':(1040,1345),'barra':(1228,1845),'fondo':(0,1845),'lejos':(0,1845),'cerca':(0,1845)}
    def plano(k):
        if k in Z:return abre(f'{D}{k}.png')[Z[k][0]:Z[k][1]]
        s=f'{D}{k}.plano.webp'
        if not os.path.exists(s) or os.path.getmtime(s)<os.path.getmtime(f'{D}{k}.svg'):shutil.copy(f'{D}{k}.webp',s)
        return abre(s)
HOR=1118
# por escenario: luz que viene del cielo, sombra, tipo de suelo, y para los de capas: cielo, bruma, mar y arena
T=dict(
 club=dict(luz='#ffd0f4',som='#160a3c',suelo='brillo',bri=.8),
 santiago=dict(luz='#ffdca0',som='#22123c',suelo='madera',bri=.6),
 terraza=dict(luz='#ffc27a',som='#2a1838',suelo='madera',bri=.7),
 bar=dict(luz='#ffd090',som='#1a1016',suelo='piedra',bri=.6),
 playa=dict(luz='#ffd08a',som='#4a1f4e',suelo='madera',bri=.35,cielo=dict(G=[(0,'#40306e'),(200,'#74488c'),(330,'#b85c8a'),(430,'#ee8468'),(510,'#ffb066'),(560,'#ffdc92')],luz='#ffc49a',som='#8a4478',sol=(820,500,'#ff9a3c'),den=.6),bruma=('#f0966e',.4),mar=('#f0a070','#2c7486','#174c66','#ffe2a0',820),arena='#e8b982',disco=(820,500,84,'#fff2c4')),
 playanoche=dict(luz='#ffc0ee',som='#140a3a',suelo='brillo',bri=.8,cielo=dict(G=[(0,'#0c0b2c'),(260,'#1c1a56'),(400,'#48287a'),(500,'#8e3f8e'),(560,'#d86a90')],luz='#8a62b8',som='#1c1648',sol=(1065,430,'#a090e0'),den=.42),bruma=('#a04c92',.34),mar=('#a4528c','#2a2a74','#12143e','#fff0d0',1065),arena='#6a4a86',disco=(1065,430,37,'#fff6dc'),estrellas=1),
 rio=dict(luz='#fff2c0',som='#23406a',suelo='piedra',bri=.2,cielo=dict(G=[(0,'#1c6cc0'),(260,'#3c9ce0'),(420,'#86c8ec'),(560,'#dcf0ee')],luz='#ffffff',som='#8fb0d0',sol=(350,235,'#fff0b0'),den=.8),bruma=('#bcdcec',.36),mar=('#9ad8dc','#1a98b4','#0c5e8c','#ffffff',350),arena='#f8dc9c',disco=(350,235,44,'#fffbe0')),
 isla=dict(luz='#ffe8a8',som='#1c3a54',suelo='arena',bri=.3,cielo=dict(G=[(0,'#18508e'),(200,'#2a80b4'),(340,'#58b4c4'),(450,'#8cc8b4'),(560,'#f2c88c')],luz='#fff0cc',som='#5c8cae',sol=(1180,470,'#c88a3a'),den=.6),bruma=('#c8c89c',.2),humo=(700,456),mar=('#b0e0b8','#22a4b0','#0e6684','#fff4c8',1180),arena='#f2d890'),
 feria=dict(luz='#ffd8a0',som='#160e3c',suelo='piedra',bri=.8,cielo=dict(G=[(0,'#0d0c30'),(260,'#221c58'),(420,'#4a2c7e'),(560,'#a04a92')],luz='#8a5cae',som='#1c1648',sol=(645,280,'#a090e0'),den=.45),bruma=('#8a4a94',.24),disco=(645,280,41,'#fff3d0'),estrellas=1),
 neones=dict(luz='#ffc8ea',som='#0e0a2c',suelo='mojado',bri=.9,cielo=dict(G=[(0,'#08081e'),(260,'#181440'),(420,'#42246c'),(560,'#8c3c88')],luz='#7c4a98',som='#120e34',den=.55),bruma=('#7a3c88',.3),estrellas=1),
)[n]
LZ,SO=T['luz'],T['som'];mezc=lambda C,c,k:C*(1-k)+hexa(c)*k
def tapa(C,A,L): # quita la tinta: cada punto toma el color de al lado
    m=(cv2.dilate(L.astype('u1'),np.ones((3,3),'u1'))>0)&(A>.3);w=((A>.5)&~m).astype('f4');q,p=C.astype('f4')*w[...,None],w
    for s in(2,5,12):
        a,b=cv2.GaussianBlur(q,(0,0),s),cv2.GaussianBlur(p,(0,0),s);ok=(p<.5)&(b>.02);C=np.where((m&ok)[...,None],a/np.maximum(b,1e-3)[...,None],C);q=np.where((m&ok)[...,None],C,q);p=np.where(m&ok,1,p)
    return C
def lejano(P,bruma,k): # lo del fondo: relieve grande, veta de roca, bruma hacia el horizonte y línea de tinta blanda
    P=P.astype('f4');P[...,:3]*=P[...,3:];P=cv2.resize(P,(P.shape[1]//2,P.shape[0]//2),interpolation=cv2.INTER_AREA);P[...,:3]/=np.maximum(P[...,3:],1e-3);C,A=P[...,:3],P[...,3];L=lineas(P);C=tapa(C,A,L);H=A.shape[0];Y=np.arange(H)[:,None]*2.
    q=volumen(np.dstack([C,A]),r,LZ,SO,26,.6,.16,l=(-.6,-.55,.5))[...,:3];N=fbm(r,1024,8,10,.62,True);gy,gx=np.gradient(cv2.GaussianBlur(N.astype('f4'),(0,0),1));t=np.clip((-gx*.8-gy*.5)*26,-1,1)[:H%1024 or 1024];t=np.resize(np.tile(t,(H//t.shape[0]+1,2)),(H,2*1024))[:H,:P.shape[1]]
    q=q*(1+t[...,None]*.16);q=mezc(q,bruma,(k*(.35+.65*paso(Y,760,HOR)))[...,None]);w=cv2.GaussianBlur(L.astype('f4'),(0,0),.7)[...,None]*.42;q=q*(1-w)+hexa(TINTA)*w
    return np.dstack([np.clip(q,0,1),A])
def mar(alto,W2,cerca,lejos_,hondo,brilla,sol): # agua en perspectiva: olas que reflejan el cielo y camino de luz bajo el sol
    y,x=np.mgrid[0:alto,0:W2].astype(float);z=1/(y+2.2);m=1024;a=fbm(r,m,8,8,.62);b=fbm(r,m,7,5,.6);u=(x-W2/2)*z
    h=mc(a,[(z*15000)%m,(u*70)%m],order=1,mode='grid-wrap')+.7*mc(b,[(z*6000+u*20)%m,(u*34)%m],order=1,mode='grid-wrap');t=paso(y,0,alto*.75)[...,None]
    C=mez(mez(hexa(cerca),hexa(lejos_),paso(y,-4,26)[...,None]),hexa(hondo),t*.75);C=C*(1+np.clip(-h,0,1)[...,None]*-.5)+hexa(cerca)*(paso(h,.12,.6)*.42)[...,None]
    an=26+y*.75;g=np.exp(-((x-sol)/an)**2)*paso(h,-.12,.3)+np.exp(-((x-sol)/(an*4))**2)*paso(h,.3,.6)*.6;g=g+paso(h,.62,.8)*.35;return np.clip(C*(1-np.clip(g,0,1)[...,None])+hexa(brilla)*np.clip(g,0,1)[...,None],0,1)
def piso(P,tipo,bri,V=-130,y0=272): # la barra con bulto y el suelo según de qué esté hecho
    P=P.astype('f4');H,WW=P.shape[:2];F=volumen(P,r,LZ,SO,14,.5,.05);C=F[...,:3].copy();y,x=np.mgrid[0:H,0:WW].astype(float);m=1024;s=y>=y0
    fr=(y>=128)&~s;C=np.where(fr[...,None],C*(.70+.36*paso(y,y0,128))[...,None],C)
    Zz=np.maximum(y-V,1);u=(x-WW/2)/Zz;v=60000/Zz;a=fbm(r,m,8,16,.72);b=fbm(r,m,6,4,.6);f=lambda M,p,q:mc(M,[(v*p)%m,(u*q)%m],order=1,mode='grid-wrap');G=P[...,:3];L=lineas(P)
    man=f(b,2.2,120);g=f(a,5,420)
    if tipo=='madera':w=f(a,11,130);S=G*(1+man*.34)[...,None];S=S*(1-paso(w,.16,.5)*.17+paso(-w,.2,.55)*.12)[...,None] # vetas cortas a lo largo de la tabla
    elif tipo=='arena':w=f(a,3.4,150)+.5*f(b,6,60);S=pincel(G,9)*(1+man*.2)[...,None];S=S*(1+paso(w,-.1,.5)*.14-paso(-w,.05,.6)*.22)[...,None]*(1+r.normal(0,.035,(H,WW)))[...,None];S=np.where((G[...,1]>G[...,0]*1.05)[...,None],G*(1+g*.4)[...,None],S)
    elif tipo=='piedra':S=G*(1+man*.4+g*.2)[...,None];d=cv2.distanceTransform((~L).astype('u1'),cv2.DIST_L2,5);S=S*(1-.3*np.exp(-d/7))[...,None];gx=np.roll(d,-3,1)-np.roll(d,3,1);S=S*(1+.10*np.clip(gx,-3,3)/3*(d<9))[...,None]
    else:S=G*(1+man*.3+g*.1)[...,None]
    # reflejo de la barra y sus luces, más borroso cuanto más lejos de ella
    R=resplandor(np.clip(C,0,1),.5,1.2)[...,:3];e=np.zeros_like(S);on=(man*7+g*5)*(tipo in('mojado',));kk={'brillo':.62,'mojado':.7,'madera':.26,'piedra':.2,'arena':0}[tipo]
    if kk:
        q=np.clip(y0-(y-y0)*.86+on,104,y0).astype('f4');X=(WW/2+(x-WW/2)*((y0-V)/Zz)**.5+on*2).astype('f4');e=cv2.remap(R.astype('f4'),X,q,cv2.INTER_LINEAR);e=cv2.GaussianBlur(e,(0,0),9,sigmaY=16)*paso(y,y0+300,y0)[...,None]
        S=1-(1-np.clip(S*(1-kk*.25),0,1))*(1-np.clip(e*kk*(1+man[...,None]*.7),0,1))
    if tipo in('brillo','mojado'): # charcos de luz de los focos
        for i,xx in enumerate((420,1040,1640,2240,2860)):c=hexa(('#5fd8ff','#ff5fb8','#ffd45c','#a77bff','#5ff2d0')[i]);d=((x-WW/2-(xx-WW/2)*Zz/(y0+150-V))/250)**2+((y-y0-170)/86)**2;S=S+c*(np.exp(-d*1.2)*(.13+.1*man))[...,None]
    S=S*((1-.58*np.exp(-np.clip(y-y0,0,None)/38))*(1-.34*(np.abs(x-WW/2)/(WW/2))**2.2))[...,None]+hexa(LZ)*(np.exp(-((x-WW/2)/900)**2-((y-y0-190)/170)**2)*.07)[...,None]
    w=cv2.GaussianBlur(L.astype('f4'),(0,0),.7)[...,None]*(.85 if tipo!='arena' else .25);S=S*(1-w)+G*w*.8;C=np.where(s[...,None],S,C);O=resplandor(np.dstack([np.clip(C,0,1),P[...,3]]),.62,bri*.6);O[...,:3]=np.where(s[...,None],np.clip(C,0,1)*.6+O[...,:3]*.4,O[...,:3]);return O
CERCA={'terraza':('cerca',880),'santiago':('fondo',760)} # estos dos tienen su propio guion para lo de detrás: <id>_real.py
LAM=[] # (nombre, altura) de atrás adelante
def saca(k,I,y=0,q=84):guarda(I,D+k+'.webp',q)
if n in CERCA:
    k,y0=CERCA[n];P=plano('cerca');V=volumen(P,r,LZ,SO,20,.6,.08);A=P[...,3];f=np.clip(gf(A,1.2)-gf(np.roll(A,(6,5),(0,1)),2.2),0,1)*A;V[...,:3]=np.clip(V[...,:3]+hexa(LZ)*f[...,None]*.4,0,1);V=resplandor(V,.66,T['bri'])
    saca(k,V[y0:1345]);LAM=[(q,y) for q,y in(('cielo',0),('monte',700),('lejos' if n=='santiago' else 'fondo',780)) if os.path.exists(D+q+'.webp')]+[(k,y0)]
elif 'cielo' in T:
    c=T['cielo'];hy=HOR//2;C=cielo(r,hy+12,c['G'],c['luz'],c['som'],hy+14,c.get('sol'),c['den']);y,x=np.mgrid[0:hy+12,0:W].astype(float)
    if T.get('estrellas'):
        e=np.zeros((hy+12,W,3));m=r.uniform(size=e.shape[:2])>.9988;e[m]=hexa('#fff4dc')*r.uniform(.3,1,(m.sum(),1));e=e*paso(y,hy-20,hy-300)[...,None];C=1-(1-C)*(1-np.clip(e+cv2.GaussianBlur(e.astype('f4'),(0,0),1.1)*2.4,0,1))
    if 'disco' in T:
        sx,sy,R,co=T['disco'];d=np.hypot(x-sx,y-sy);b=fbm(r,512,5,5,.6);t=np.clip(R+.6-d,0,1)[...,None];L=hexa(co)*(1-.1*np.clip(b[(y%512).astype(int),(x%512).astype(int)],0,1)*(1 if T.get('estrellas') else 0))[...,None];C=1-(1-C)*(1-np.clip(hexa(co)*(np.exp(-np.clip(d-R,0,None)/(R*.55))*.5)[...,None],0,1));C=C*(1-t)+L*t
    if 'humo' in T: # penacho del volcán, de ruido, que se abre y se tumba con el viento
        hx,hh=T['humo'];t=np.clip((hh-y)/330,0,1.2);cx=hx+t**1.5*210;an=14+t*105;b=fbm(r,1024,8,6,.6);nn=b[(y*1.5).astype(int)%1024,(x*1.2).astype(int)%1024];b2=b[(y*1.5+7).astype(int)%1024,(x*1.2+9).astype(int)%1024]
        a=paso(1-np.abs(x-cx)/an+nn*.8,.0,.7)*(y<hh)*paso(y,-60,60)*(1-t*.45);l=np.clip(.45+(nn-b2)*2.2-(x-cx)/an*.22,0,1)[...,None];H=mez(hexa('#3e3a58'),hexa('#d8b8a8'),l)+hexa('#ff7a2c')*(np.exp(-(hh-y)/46)*.55)[...,None];C=C*(1-a[...,None]*.9)+H*a[...,None]*.9
    saca('cielo',grano(C,r,.010));LAM.append(('cielo',0))
    Q=lejano(plano('lejos'),*T['bruma']);Q=resplandor(Q,.66,T['bri']);y0=max(0,int(np.argmax(Q[...,3].max(1)>.02))*2-6);y1=(HOR+(4 if 'mar' in T else 227));saca('lejos',np.dstack([grano(Q[...,:3],r,.008),Q[...,3]])[y0//2:y1//2]);LAM.append(('lejos',y0))
    P=plano('cerca');A=P[...,3].copy()
    if 'arena' in T:
        k=np.abs(P[...,:3]-hexa(T['arena'])).max(-1)<.03;y,x=np.mgrid[0:P.shape[0],0:P.shape[1]];z=np.maximum(y-1150,8);b=fbm(r,1024,8,8,.66);w=mc(b,[(90000/z)%1024,((x-1640)*60/z)%1024],order=1,mode='grid-wrap');w2=mc(b,[(y*3.1)%1024,(x*2.3)%1024],order=1,mode='grid-wrap')
    V=volumen(P,r,LZ,SO,20,.6,.08)
    if 'arena' in T:V[...,:3]=np.where(k[...,None],np.clip(P[...,:3]*(1+w*.3+w2*.12+paso(w,.2,.5)*.1)[...,None],0,1),V[...,:3])
    # sombra corta de contacto de todo lo que está de pie, y contraluz
    f=np.clip(gf(A,1.2)-gf(np.roll(A,(6,5),(0,1)),2.2),0,1)*A;V[...,:3]=np.clip(V[...,:3]+hexa(LZ)*f[...,None]*.4,0,1)
    if 'mar' in T:
        M=mar(150,W,*T['mar']);M=cv2.resize(M.astype('f4'),(3280,300),interpolation=cv2.INTER_CUBIC);B=np.zeros_like(V);B[HOR:HOR+282,:,:3]=np.clip(M[:282],0,1);B[HOR:HOR+282,:,3]=1;w=cv2.GaussianBlur((np.abs(np.arange(1845)-HOR)<1).astype('f4')[:,None],(1,5),0)*.35;B[...,:3]=B[...,:3]*(1-w[...,None])+hexa(TINTA)*w[...,None]
        s=cv2.GaussianBlur(np.roll(A,(4,16),(0,1)).astype('f4'),(0,0),7)[...,None]*.25;B[...,:3]=B[...,:3]*(1-s)+hexa(SO)*s*.6;a=V[...,3:];O=a+B[...,3:]*(1-a);V=np.dstack([(V[...,:3]*a+B[...,:3]*B[...,3:]*(1-a))/np.maximum(O,1e-4),O])
    V=resplandor(V,.68,T['bri']);y0=max(0,int(np.argmax(V[...,3].max(1)>.02))-4);saca('fondo',np.dstack([grano(V[...,:3],r,.007),V[...,3]])[y0:1345]);LAM.append(('fondo',y0))
else:
    V=resplandor(volumen(plano('fondo'),r,LZ,SO,20,.62,.08),.6,T['bri']);saca('fondo',np.dstack([grano(V[...,:3],r,.008),V[...,3]])[0:1345]);LAM.append(("fondo",0))
# lo de atrás se corta donde ya lo tapa lo de delante: menos que pintar en cada fotograma
S=np.zeros(1845);alto={}
for q,y in LAM[::-1]:
    i=Image.open(D+q+'.webp').convert('RGBA');e=3280//i.width;a=np.asarray(i)[...,3];t=np.where((S[np.minimum(y+np.arange(i.height)*e,1844)]<1))[0];hh=min(i.height,int(t.max())+6) if len(t) else i.height
    if hh<i.height-8:i.crop((0,0,i.width,hh)).save(D+q+'.webp',quality=86,method=6)
    m=(a.min(1)>=252)
    for v in np.where(m)[0]:S[y+v*e:y+v*e+e]=1
    print(q,i.height,'->',hh)
for k in('publico-1','publico-2'):saca(k,contraluz(volumen(plano(k),r,LZ,SO,16,.55,.04),LZ,.6,abajo=.28,sombra=SO),q=82)
for k in('jamon-a','jamon-b','jamon-c'):saca(k,resplandor(volumen(plano(k),r,LZ,SO,16,.7,.05,sil=62),.7,T['bri']*.5))
try: # las piezas sueltas que se mueven (ciudad.js)
    I=np.asarray(Image.open(io.BytesIO(subprocess.check_output(['git','show',f'03d2332:client/assets/lucha/{n}/ciudad.webp'],cwd=AQ,stderr=subprocess.DEVNULL))).convert('RGBA')).astype(float)/255;saca('ciudad',resplandor(volumen(I,r,LZ,SO,12,.5,.04),.72,T['bri']*.4))
except subprocess.CalledProcessError:pass
saca('barra',piso(plano('barra'),T['suelo'],T['bri']),q=84)
S=Image.new('RGBA',(3280,1845))
for k,y in(*LAM,('publico-1',1040),('barra',1228)):i=Image.open(D+k+'.webp').convert('RGBA');S.alpha_composite(i.resize((3280,i.height*3280//i.width),1),(0,y))
S=S.convert('RGB');S.crop((500,800,2780,1845)).save(f'/tmp/ver/p-{n}.jpg',quality=90);print(n,LAM,{k:os.path.getsize(D+k+'.webp')//1024 for k in('fondo','barra','publico-1')})
