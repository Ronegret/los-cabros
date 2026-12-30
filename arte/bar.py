import numpy as np,math,subprocess,json
W,H=3280,1845;INK='#1c0d10';R=np.random.default_rng(11)
SUELO=1500;PIES=1587;TAPA=1332
def cr(P,n=8,cerr=False):
    P=np.array(P,float);N=len(P);o=[]
    for i in range(N if cerr else N-1):
        a,b,c,d=(P[(i+k)%N] if cerr else P[min(max(i+k,0),N-1)] for k in(-1,0,1,2))
        for t in np.linspace(0,1,n,endpoint=False):o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    if not cerr:o.append(P[-1])
    return np.array(o)
def seg(P,cerr=False,paso=40):
    P=np.array(P,float);o=[]
    for i in range(len(P) if cerr else len(P)-1):
        a,b=P[i],P[(i+1)%len(P)];n=max(1,int(np.hypot(*(b-a))/paso))
        for t in range(n):o.append(a+(b-a)*t/n)
    if not cerr:o.append(P[-1])
    return np.array(o)
f=lambda P:'M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in P)
def tinta(P,w=3,col=INK,cerr=False,pu=.25,op=1):
    P=np.array(P,float);n=len(P)
    if n<2:return ''
    d=np.gradient(P,axis=0)
    if cerr:d=(np.roll(P,-1,0)-np.roll(P,1,0))
    L=np.hypot(d[:,0],d[:,1])+1e-6;N=np.c_[-d[:,1],d[:,0]]/L[:,None];t=np.linspace(0,1,n)
    k=1+.28*np.sin(t*R.uniform(6,14)+R.uniform(0,6))
    if not cerr:k=k*np.clip(np.minimum(t,1-t)/pu+.12,0,1)
    k=k[:,None]*w/2;A,B=P+N*k,P-N*k
    if cerr:return f'<path d="{f(A)}Z{f(B[::-1])}Z" fill="{col}" fill-rule="evenodd" opacity="{op}"/>'
    return f'<path d="{f(np.r_[A,B[::-1]])}Z" fill="{col}" opacity="{op}"/>'
def pol(P,c,op=1):return f'<path d="{f(np.array(P,float))}Z" fill="{c}" opacity="{op}"/>'
def forma(P,c,w=3.4,curvo=False,s=None,op=1):
    Q=cr(P,8,True) if curvo else seg(P,True)+0;Q=Q+R.normal(0,.35,Q.shape);return pol(Q,c,op)+(s or '')+(tinta(Q,w,cerr=True) if w else '')
rec=lambda x,y,w,h:[(x,y),(x+w,y),(x+w,y+h),(x,y+h)]
def caja(x,y,w,h,c,g=3.4,s=None):return forma(rec(x,y,w,h),c,g,s=s)
def lin(x0,y0,x1,y1,w=2.4,col=INK,op=1,cu=0):
    m=((x0+x1)/2+R.normal(0,1.2)+cu*(y1-y0),(y0+y1)/2+R.normal(0,1.2)-cu*(x1-x0));return tinta(cr([(x0,y0),m,(x1,y1)],8),w,col,pu=.3,op=op)
CID=[0]
def clip(P,dentro):CID[0]+=1;return f'<clipPath id="k{CID[0]}"><path d="{f(np.array(P,float))}Z"/></clipPath><g clip-path="url(#k{CID[0]})">{dentro}</g>'
def elipse(x,y,a,b,n=20,g=0):t=np.linspace(0,2*np.pi,n,endpoint=False)+g;return np.c_[x+np.cos(t)*a,y+np.sin(t)*b]
def veta(x,y,w,h,n,col=INK,op=.5):
    o=''
    for _ in range(n):
        l=R.uniform(.08,.35)*max(w,h);a=x+R.uniform(0,max(1,w-(l if w>h else 0)));b=y+R.uniform(.1,.9)*h if w>h else y+R.uniform(0,h-l)
        o+=lin(a,b,a+l,b+R.normal(0,1),1.8,col,op) if w>h else lin(a+0,b,a+R.normal(0,1),b+l,1.8,col,op)
    return o
MAD,MAD2,MADL='#6d4638','#553329','#855a45'
def viga(x,y,w,h):return caja(x,y,w,h,MAD,3.8,pol(rec(x,y+h*.62,w,h*.38),MAD2)+pol(rec(x,y,w,h*.12),MADL)+veta(x+10,y+8,w-20,h-16,int(w/110)+2))
BOT=['#4c6659','#6f5a3a','#5a3d42','#40565f','#7a6a4a','#64463a']
def botella(x,y,h,c=None):
    c=c or BOT[R.integers(len(BOT))];w=h*.3;t=R.integers(3);cu={0:.55,1:.42,2:.62}[int(t)]
    P=[(x-w/2,y),(x-w/2,y-h*cu),(x-w*.17,y-h*(cu+.16)),(x-w*.17,y-h*.95),(x+w*.17,y-h*.95),(x+w*.17,y-h*(cu+.16)),(x+w/2,y-h*cu),(x+w/2,y)]
    s=clip(P,pol(rec(x+w*.12,y-h,w,h),'#1c0d10',.28)+pol(rec(x-w*.5,y-h*.42,w,h*.24),'#b9a988')+pol(rec(x+w*.12,y-h*.42,w,h*.24),'#8f8068'))+lin(x-w*.32,y-h*.5,x-w*.32,y-h*.12,2.2,'#cfd0b8',.55)
    return forma(P,c,2.8,s=s)+caja(x-w*.2,y-h,w*.4,h*.09,'#8d6a4a',2.2)
def jarra(x,y,h,op=1):
    w=h*.72;P=[(x-w/2,y-h),(x+w/2,y-h),(x+w*.46,y),(x-w*.46,y)]
    return tinta(cr([(x+w*.46,y-h*.82),(x+w*.9,y-h*.72),(x+w*.86,y-h*.28),(x+w*.44,y-h*.2)]),h*.11)+forma(P,'#c08f3e',2.6,s=clip(P,pol(rec(x+w*.15,y-h,w,h),'#946a2c')+lin(x-w*.25,y-h*.7,x-w*.24,y-h*.12,2.4,'#e8c983')))+forma([(x-w*.55,y-h*.86),(x-w*.5,y-h*1.08),(x-w*.2,y-h*1.2),(x+w*.1,y-h*1.12),(x+w*.4,y-h*1.18),(x+w*.58,y-h*.94),(x+w*.3,y-h*.82),(x-w*.1,y-h*.88)],'#e4dcc8',2.6,True)
def estante(x,y,w,n,hm):
    o='';xs=np.linspace(x+24,x+w-24,n)
    for q in xs:o+=botella(q+R.normal(0,3),y,hm*R.uniform(.72,1.))
    return o+viga(x-8,y,w+16,18)+pol(rec(x-4,y+20,w+8,12),INK,.3)
def barril(x,y,r):
    E=elipse(x,y,r,r,28);s=clip(E,pol([(x+r*.1,y+r),(x+r*.55,y),(x+r*.2,y-r),(x+r*2,y-r),(x+r*2,y+r)],MAD2)+''.join(lin(x+q*r,y-r*.95,x+q*r,y+r*.95,2.2) for q in(-.62,-.32,0,.32,.62)))
    return forma(E,'#79503d',4,s=s)+tinta(elipse(x,y,r*.84,r*.84,28),2.6,cerr=True)+tinta(elipse(x,y,r*.92,r*.92,28),r*.1,'#4a4a4c',cerr=True)+tinta(elipse(x,y,r,r,28),4,cerr=True)+forma(elipse(x,y+r*.45,r*.09,r*.09,10),'#c9a24a',2.4)
def lampara(x,y0,y,r):
    o=lin(x,y0,x,y-r*.7,4)+pol([(x-r*.9,y),(x+r*.9,y),(x+r*3.4,y+r*5.2),(x-r*3.4,y+r*5.2)],'url(#luz)',.6)+pol([(x-r*.6,y),(x+r*.6,y),(x+r*2,y+r*5.2),(x-r*2,y+r*5.2)],'url(#luz)',.6)
    P=cr([(x-r,y),(x-r*.86,y-r*.45),(x-r*.3,y-r*.78),(x+r*.3,y-r*.78),(x+r*.86,y-r*.45),(x+r,y)],8);return o+forma(elipse(x,y+r*.06,r*.36,r*.3,14),'#fff0bf',2.6)+pol(P,'#3f5753')+clip(P,pol(rec(x+r*.2,y-r,r,r),'#2c3f3d'))+tinta(np.r_[P,P[:1]],3.8,pu=.01)+lin(x-r*.7,y-r*.18,x-r*.35,y-r*.55,2.6,'#93aba0',.8,-.1)
def ventana(cx,y0,y1,w):
    a=w/2;arco=[(cx+math.cos(t)*a,y0+a*.72-math.sin(t)*a*.72) for t in np.linspace(math.pi,0,22)];P=arco+[(cx+a,y1),(cx-a,y1)];x0=cx-a
    s=pol(rec(x0,y0,w,y1-y0),'#8c8294')+pol(rec(x0,y0+(y1-y0)*.45,w,y1),'#b39a8c')+pol(rec(x0,y0+(y1-y0)*.68,w,y1),'#cbab86')
    q=x0-10
    while q<cx+a:
        b=R.uniform(60,120);t=y1-R.uniform(.22,.42)*(y1-y0);s+=forma([(q,y1),(q,t),(q+b/2,t-R.uniform(14,38)),(q+b,t),(q+b,y1)],'#77667a',2.6)+(caja(q+b*.3,t+30,17,24,'#e2bf80',2) if R.random()<.6 else '')+(caja(q+b*.65,t+66,17,24,'#e2bf80',2) if R.random()<.6 else '');q+=b
    if cx<1500:s+=forma(elipse(cx+70,y0+150,46,46,24),'#e9dfc4',2.6,s=pol(elipse(cx+84,y0+142,8,7),'#cfc3a8')+pol(elipse(cx+56,y0+166,11,9),'#cfc3a8'))
    s+=pol([(x0+w*.1,y1),(x0+w*.35,y0),(x0+w*.47,y0),(x0+w*.22,y1)],'#fff',.09)+pol([(x0+w*.27,y1),(x0+w*.52,y0),(x0+w*.56,y0),(x0+w*.31,y1)],'#fff',.09)
    o=clip(P,s)+tinta(seg(P,True),26,MAD,True)+tinta(seg([(p[0]+(13 if p[0]>cx else -13),p[1]-(13 if p[1]<y0+a*.7 else 0)) for p in P],True),3.6,cerr=True)+tinta(seg([(cx+(p[0]-cx)*(a-13)/a,p[1]+(13 if p[1]<y0+a*.7 else 0)) for p in P],True),3,cerr=True)
    for k in(-1/3,0,1/3) if w>420 else(0,):o+=caja(cx+k*w-6,y0+8+(abs(k)*110),12,y1-y0-12-abs(k)*110,MAD,2.6)
    for k in(.42,.72):o+=caja(x0+10,y0+(y1-y0)*k,w-20,12,MAD,2.6)
    return o+viga(x0-34,y1,w+68,30)
def cuadro(x,y,w,h,t):
    o=caja(x,y,w,h,'#a07a48',3.4,pol(rec(x+w*.7,y,w*.3,h),'#7f5e38'));m=11;o+=caja(x+m,y+m,w-2*m,h-2*m,'#b9ad93',2.6);cx,cy=x+w/2,y+h/2
    if t==0:o+=clip(rec(x+m,y+m,w-2*m,h-2*m),pol(rec(x,cy+h*.1,w,h),'#7d8468')+pol(elipse(cx+w*.2,cy-h*.12,9,9),'#c9834a')+forma([(x,cy+h*.12),(cx-w*.15,cy-h*.2),(cx+w*.12,cy+h*.12)],'#6d7489',2.2))
    if t==1:o+=clip(rec(x+m,y+m,w-2*m,h-2*m),forma([(cx-w*.3,y+h),(cx-w*.2,cy+h*.14),(cx+w*.2,cy+h*.14),(cx+w*.3,y+h)],'#5a4a55',2.2)+forma(elipse(cx,cy-h*.06,w*.14,h*.17),'#b98f74',2.2)+forma([(cx-w*.2,cy-h*.16),(cx-w*.1,cy-h*.32),(cx+w*.1,cy-h*.32),(cx+w*.2,cy-h*.16)],'#3d3036',2.2))
    if t==2:o+=jarra(cx-6,cy+h*.22,h*.4)
    return o
def diana(x,y,r):
    o=''
    for k,c in((1,'#2f2529'),(.84,'#b9ad93'),(.62,'#7d4038'),(.42,'#b9ad93'),(.2,'#47635c')):o+=forma(elipse(x,y,r*k,r*k,26),c,2.6)
    for i in range(10):t=i*math.pi/5+.3;o+=lin(x+math.cos(t)*r*.2,y+math.sin(t)*r*.2,x+math.cos(t)*r*.84,y+math.sin(t)*r*.84,1.8)
    return o+lin(x+4,y-6,x+34,y-20,4,'#c9a24a')+forma([(x+30,y-22),(x+48,y-32),(x+50,y-18),(x+36,y-12)],'#8f3d3a',2.2)
def fondo():
    o=pol(rec(0,0,W,H),'#7f6763')+pol(rec(0,0,W,470),'#6e5856')+pol(rec(0,0,W,250),'#5b4649')
    # ladrillo visto suelto
    for _ in range(46):
        x,y=R.uniform(0,W),R.uniform(300,1240)
        for a in range(R.integers(2,5)):o+=forma(rec(x+a%2*26+(a//2)*52,y+(a%2)*21,46,17),['#8d6a60','#75595a','#876e66'][R.integers(3)],2)
    o+=pol(rec(0,1150,W,H),'#5d6d69')
    for x in range(0,W,58):o+=lin(x,1168,x,SUELO,1.8,op=.5)
    for y in range(1215,SUELO,50):o+=tinta(seg([(0,y),(W,y)],paso=90),1.8,op=.5)
    o+=viga(0,1144,W,24)
    for cx in(1230,2050):o+=ventana(cx,300,868,560)
    for cx in(410,2870):
        o+=caja(cx-290,330,580,548,'#4d393b',4,pol(rec(cx-290,330,580,40),INK,.35)+pol(rec(cx-290,330,34,548),INK,.25))
        for k in(-190,0,190):o+=barril(cx+k,790,86)
        for k in(-95,95):o+=barril(cx+k,632,86)
        o+=viga(cx-300,872,600,24);o+=estante(cx-270,508,540,15,118)
    # zona que se ve de cerca
    for cx in(410,2870):o+=estante(cx-280,1108,560,17,100)
    for i,(x,y,w,h,t) in enumerate([(930,1000,92,112,1),(1050,1020,120,88,0),(1385,1004,98,108,2),(1770,1010,124,92,0),(1920,1000,90,110,1),(2300,1004,98,110,2)]):o+=cuadro(x,y,w,h,t)
    o+=diana(1262,1060,56)+forma(elipse(2150,1056,50,50,26),'#b9ad93',5,s=lin(2150,1056,2150,1022,4)+lin(2150,1056,2174,1068,4)+''.join(lin(2150+math.cos(t)*40,1056+math.sin(t)*40,2150+math.cos(t)*46,1056+math.sin(t)*46,3) for t in np.arange(0,6.28,math.pi/6)))
    for x in(0,820,1640,2460,3280):
        o+=caja(x-36,200,72,SUELO-200,MAD,4,pol(rec(x+8,200,30,SUELO),MAD2)+pol(rec(x-36,200,9,SUELO),MADL)+veta(x-30,220,60,SUELO-260,16));o+=forma([(x-36,470),(x-150,250),(x-112,250),(x-36,392)],MAD,3.6)+forma([(x+36,470),(x+150,250),(x+112,250),(x+36,392)],MAD2,3.6)
    o+=viga(0,908,W,46)
    for x in range(60,W,100):o+=tinta(cr([(x,950),(x,966),(x+9,974),(x+15,964)]),4.4,'#2c2426')
    for x in range(120,W,410):
        k=(x-W/2)*.16;o+=forma([(x-30,0),(x+30,0),(x+24-k,250),(x-24-k,250)],MAD2,3.8,s=veta(x-20,20,30,200,3))
    o+=viga(0,206,W,56)
    for x in(615,1435,1845,2665):o+=lampara(x,262,700 if x in(615,2665) else 640,74)
    o+=pol(rec(0,0,W,210),'#1c0d10',.18);return o
PIEL=['#b98d74','#a87a62','#8a6251','#c09a82','#765346'];PELO=['#33262a','#4e382f','#6d5140','#8d7a68','#2b2024','#7c4d38'];ROPA=['#5d6675','#75606b','#66705f','#7d6455','#54525f','#8a7760','#5b6f72','#7a5054']
def persona(x,y,e,p,s,lejos=False):
    q=np.random.default_rng(s);P_=PIEL[q.integers(5)];h=PELO[q.integers(6)];r=ROPA[q.integers(8)];t=q.integers(6);tipo=q.integers(3);b=q.random()<.42;gl=q.random()<.25
    if p:y-=14*e*(1 if s%3 else .3);x+=(6 if s%2 else -6)*e
    L=2.8;o='';hy=y-70*e;an=48*e*(1.1 if tipo==2 else 1)
    def brazo(l,modo):
        S=np.array([x+l*an*.84,y-14*e]);
        if modo=='alto':C=S+[l*20*e,-34*e];M=C+[-l*4*e,-46*e]
        elif modo=='jarra':C=S+[l*22*e,22*e];M=C+[-l*2*e,-42*e]
        else:return ''
        def tr(a,b_,w0,w1,c):d=(b_-a)/np.hypot(*(b_-a));n=np.array([-d[1],d[0]]);return forma([a+n*w0,b_+n*w1,b_-n*w1,a-n*w0],c,L)
        z=tr(S,C,12*e,10*e,r)+tr(C,M,9*e,7*e,P_);z+=forma(elipse(*M,10.5*e,10.5*e,12),P_,L)
        if modo=='jarra' or (s%4==0):z+=jarra(M[0]+l*3*e,M[1]+9*e,30*e)
        return z
    m=['alto' if p else 'jarra','alto' if p else ''] if tipo==0 else ['alto' if p else '','jarra'] if tipo==1 else ['jarra' if p else '','alto' if (p and s%2) else '']
    B=cr([(x-an*.9,y+120*e),(x-an,y+10*e),(x-an*.72,y-20*e),(x-14*e,y-32*e),(x+14*e,y-32*e),(x+an*.72,y-20*e),(x+an,y+10*e),(x+an*.9,y+120*e)],6)
    o+=forma(B[::2],r,L,s=clip(B,pol([(x+an*.25,y-60*e),(x+an*1.3,y-60*e),(x+an*1.3,y+140*e),(x+an*.45,y+140*e)],INK,.24)))
    o+=forma([(x-11*e,y-46*e),(x+11*e,y-46*e),(x+12*e,y-26*e),(x,y-18*e),(x-12*e,y-26*e)],P_,L)
    C=elipse(x,hy,25*e,31*e,18);cu=clip(C,pol(elipse(x+25*e,hy+4*e,17*e,36*e),INK,.2))
    if b:cu+=clip(C,forma([(x-30*e,hy+2*e),(x-14*e,hy+9*e),(x,hy+7*e),(x+14*e,hy+9*e),(x+30*e,hy+2*e),(x+26*e,hy+40*e),(x-26*e,hy+40*e)],h,2.2))
    if t==3:o+=forma([(x-30*e,hy+30*e),(x-34*e,hy-12*e),(x-18*e,hy-36*e),(x+18*e,hy-36*e),(x+34*e,hy-12*e),(x+30*e,hy+30*e)],h,L,True)
    o+=forma(elipse(x-25*e,hy+3*e,5*e,7*e,8),P_,2.2)+forma(elipse(x+25*e,hy+3*e,5*e,7*e,8),P_,2.2)+forma(C,P_,L,s=cu)
    if p:o+=forma(cr([(x-10*e,hy+13*e),(x,hy+11*e),(x+10*e,hy+13*e),(x+5*e,hy+23*e),(x-5*e,hy+23*e)],5,True)[::2],'#2a1218',0)
    if t in(0,3):o+=forma([(x-27*e,hy-4*e),(x-25*e,hy-26*e),(x-8*e,hy-38*e),(x+14*e,hy-37*e),(x+27*e,hy-22*e),(x+27*e,hy-4*e),(x+18*e,hy-16*e),(x-6*e,hy-18*e),(x-19*e,hy-14*e)],h,L)
    if t==1:o+=forma([(x-27*e,hy-8*e),(x-30*e,hy-28*e),(x-14*e,hy-32*e),(x-10*e,hy-44*e),(x+2*e,hy-34*e),(x+14*e,hy-44*e),(x+18*e,hy-31*e),(x+30*e,hy-28*e),(x+27*e,hy-8*e),(x+12*e,hy-18*e),(x-10*e,hy-16*e)],h,L)
    if t==2:o+=forma([(x-27*e,hy-10*e),(x-22*e,hy-32*e),(x,hy-40*e),(x+22*e,hy-32*e),(x+27*e,hy-10*e)],r if s%2 else '#6b5a4c',L,True)+forma([(x-28*e,hy-12*e),(x+40*e,hy-14*e),(x+38*e,hy-8*e),(x-28*e,hy-6*e)],'#54443c',L)
    if t==4:
        for a in np.linspace(math.pi*1.02,-.02*math.pi,8):o+=forma(elipse(x+math.cos(a)*25*e,hy-6*e-math.sin(a)*28*e,11*e,11*e,10),h,2.4)
    if lejos:pass
    return brazo(-1,m[0])*0+o+brazo(-1,m[0])+brazo(1,m[1])
def publico(p):
    o='';n=27
    for i in range(n):o+=persona(40+i*(W-80)/(n-1)+((i*37)%23-11),1258,.92,p,200+i,True)
    o='<g>'+o+'</g>'+''  # fila de atrás, velada
    o=f'<g filter="url(#lejos)">{o}</g>'
    n=22;k0=len(o)
    for i in range(n):o+=persona(80+i*(W-160)/(n-1)+((i*53)%37-18),1322,1.12,p,40+i)
    return o[:k0]+'<g filter="url(#cerca)">'+o[k0:]+'</g>'
def barra():
    o=pol(rec(0,SUELO,W,H-SUELO),'#8a7668');cx=W/2;ho=1290
    ys=[SUELO,1524,1558,1606,1674,1770,1900]
    for j in range(6):
        for i in range(-19,20):
            if (i+j)%2:
                P=[]
                for yy,ii in((ys[j],i),(ys[j],i+1),(ys[j+1],i+1),(ys[j+1],i)):P.append((cx+ii*.72*(yy-ho),yy))
                o+=pol(P,'#7a675c')
    for yy in ys[1:-1]:o+=tinta(seg([(0,yy),(W,yy)],paso=70),1.6+(yy-SUELO)/110,op=.75)
    for i in range(-24,25):o+=tinta(seg([(cx+i*.72*(SUELO-ho),SUELO),(cx+i*.72*(H+60-ho),H+60)]),2.6,pu=.6,op=.75)
    for _ in range(60):x,y=R.uniform(0,W),R.uniform(1530,1830);o+=lin(x,y,x+R.uniform(12,46),y+R.normal(0,3),2,op=.5)
    o+=pol(rec(0,SUELO,W,34),INK,.32)
    o+=''.join(f'<ellipse cx="{x}" cy="1650" rx="620" ry="150" fill="url(#foco)"/>' for x in(820,1640,2460))
    o+=pol(rec(0,TAPA+26,W,SUELO-TAPA-26),'#58716c')
    for x in range(-30,W,164):
        P=rec(x+16,TAPA+52,132,86);o+=caja(x,TAPA+26,164,SUELO-TAPA-46,'#5f7a74',3,pol(rec(x,TAPA+26,164,18),'#3f5653'))+forma(P,'#6b867f',2.8,s=pol([(x+16,TAPA+52),(x+148,TAPA+52),(x+136,TAPA+64),(x+28,TAPA+64),(x+28,TAPA+138),(x+16,TAPA+138)],'#4b6560'))
        if R.random()<.8:a=x+R.uniform(40,90);o+=lin(a,TAPA+74,a+R.uniform(10,30),TAPA+74+R.uniform(10,30),2,op=.5)
    o+=caja(-10,SUELO-24,W+20,24,'#3f3034',3.4)
    y=TAPA+118;o+=tinta(seg([(-10,y),(W+10,y)],paso=100),13,INK)+tinta(seg([(-10,y),(W+10,y)],paso=100),7,'#b48f4c',pu=.001)+tinta(seg([(-10,y-2),(W+10,y-2)],paso=60),2,'#e4cb8c',pu=.001)
    for x in range(52,W,328):o+=caja(x-6,y-14,12,30,'#8f6e38',2.8)
    o+=viga(-12,TAPA,W+24,28)+pol(rec(0,TAPA+28,W,8),INK,.35)
    for x,k in((150,0),(196,0),(520,1),(700,2),(905,0),(1120,3),(1190,0),(1450,1),(1700,0),(1745,0),(1960,2),(2140,3),(2330,0),(2560,1),(2790,0),(2840,2),(3080,3),(3150,0)):
        if k==0:o+=jarra(x,TAPA+3,42)
        if k==1:
            for d in(0,24,46):o+=botella(x+d,TAPA+3,74-d*.3)
        if k==2:o+=forma([(x-44,TAPA-9),(x+44,TAPA-9),(x+30,TAPA+3),(x-30,TAPA+3)],'#b9ad93',2.8)+forma([(x-34,TAPA-9),(x-24,TAPA-24),(x-4,TAPA-19),(x+12,TAPA-27),(x+34,TAPA-9)],'#9c5a45',2.8,s=lin(x-14,TAPA-20,x-10,TAPA-11,2.4,'#d9b39a')+lin(x+8,TAPA-23,x+14,TAPA-11,2.4,'#d9b39a'))
        if k==3:
            o+=caja(x-15,TAPA-62,30,65,'#a98748',3,pol(rec(x+3,TAPA-62,12,65),'#7d6232'))+caja(x-42,TAPA-74,84,20,'#a98748',3,pol(rec(x-42,TAPA-62,84,8),'#7d6232'))
            for d in(-28,0,28):o+=caja(x+d-4,TAPA-102,8,28,'#3a2a2e',2.6)+tinta([(x+d,TAPA-54),(x+d,TAPA-47),(x+d,TAPA-40)],7,pu=.05)
    return o
def jamon(k):
    w,h=[(92,196),(84,214),(100,184)][k];cx,y0=90,96;c,c2,c3=[('#a4593f','#7f3f30','#c27a55'),('#97503a','#743a2c','#b56c4a'),('#a8694a','#824a34','#c78c62')][k]
    o=tinta(cr([(cx,0),(cx+2,40),(cx,y0+6)]),6.5)+tinta(cr([(cx,0),(cx+2,40),(cx,y0+6)]),3.2,'#b59b74',pu=.02)
    P=cr([(cx-9,y0),(cx-10,y0+h*.24),(cx-w*.36,y0+h*.46),(cx-w*.5,y0+h*.72),(cx-w*.3,y0+h*.95),(cx+w*.04,y0+h),(cx+w*.38,y0+h*.92),(cx+w*.5,y0+h*.68),(cx+w*.32,y0+h*.42),(cx+11,y0+h*.22),(cx+10,y0)],7,True)
    s=clip(P,pol(cr([(cx+w*.06,y0-10),(cx+w*.12,y0+h*.4),(cx+w*.24,y0+h*.7),(cx-w*.05,y0+h*.93),(cx-w*.5,y0+h*1.02),(cx+w,y0+h*1.1),(cx+w,y0-10)],6),c2)+pol(cr([(cx-w*.34,y0+h*.62),(cx-w*.2,y0+h*.48),(cx-w*.14,y0+h*.6),(cx-w*.26,y0+h*.8)],6,True),c3))
    s+=tinta(cr([(cx-w*.26,y0+h*.84),(cx-w*.02,y0+h*.74),(cx+w*.2,y0+h*.58),(cx+w*.2,y0+h*.44)]),2.8)
    for i in range(7):a=cx+R.uniform(-.28,.3)*w;b=y0+h*R.uniform(.5,.9);s+=lin(a,b,a+R.uniform(5,13),b+R.uniform(6,16),2.2,op=.8)
    o+=forma(P[::2],c,4,s=s)+forma([(cx-11,y0+4),(cx-15,y0-12),(cx-4,y0-19),(cx,y0-10),(cx+6,y0-19),(cx+15,y0-11),(cx+11,y0+4)],'#4a3230',3)
    for d in(14,21,28):o+=tinta(cr([(cx-12,y0+d),(cx,y0+d+4),(cx+12,y0+d)]),4.6,'#c4ac82',pu=.05)
    return o
def primer():
    o='';D='#170b10'
    def tab(x,y,e):return pol(cr([(x-120*e,y),(x-110*e,y-26*e),(x+110*e,y-26*e),(x+120*e,y),(x+110*e,y+24*e),(x-110*e,y+24*e)],6,True),D)+''.join(pol([(x+a*e-12*e,y),(x+a*e+12*e,y),(x+a*1.5*e+12*e,y+700),(x+a*1.5*e-12*e,y+700)],D) for a in(-80,80))+pol(rec(x-105*e,y+190*e,210*e,18*e),D)
    o+=tab(210,1560,1.5)+tab(3090,1590,1.4)
    def bo(x,y,h):w=h*.3;return pol([(x-w/2,y),(x-w/2,y-h*.55),(x-w*.17,y-h*.72),(x-w*.17,y-h),(x+w*.17,y-h),(x+w*.17,y-h*.72),(x+w/2,y-h*.55),(x+w/2,y)],D)
    return o+bo(150,1530,300)+bo(262,1530,240)+bo(3050,1560,270)
def svg(c):return f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}"><defs><filter id="lejos" color-interpolation-filters="sRGB"><feColorMatrix values=".22 0 0 0 .235  0 .22 0 0 .185  0 0 .22 0 .215  0 0 0 1 0"/></filter><filter id="cerca" color-interpolation-filters="sRGB"><feColorMatrix values=".50 0 0 0 .055  0 .50 0 0 .035  0 0 .50 0 .06  0 0 0 1 0"/></filter><linearGradient id="luz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffdf9a" stop-opacity=".22"/><stop offset="1" stop-color="#ffdf9a" stop-opacity="0"/></linearGradient><radialGradient id="foco"><stop offset="0" stop-color="#ffe6b0" stop-opacity=".30"/><stop offset="1" stop-color="#ffe6b0" stop-opacity="0"/></radialGradient><filter id="b"><feGaussianBlur stdDeviation="9"/></filter></defs>{c}</svg>'
import sys
CAPAS=dict(fondo=fondo,barra=barra,**{'publico-1':lambda:publico(0),'publico-2':lambda:publico(1),'jamon-a':lambda:jamon(0),'jamon-b':lambda:jamon(1),'jamon-c':lambda:jamon(2),'primer':lambda:'<g filter="url(#b)">'+primer()+'</g>'})
for i,(n,g) in enumerate(CAPAS.items()):R=np.random.default_rng(11 if 'publico' in n else 20+i);CID[0]=i*10000;open(f'{n}.svg','w').write(svg(g()))
