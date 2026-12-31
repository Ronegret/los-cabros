# La noria de la feria y la bodega del vino, escenarios de la arena. Usa los trazos de azotea.py y bar.py.
# Uso: python3 arte/escenarios.py <carpeta> y después node arte/azotea.mjs <carpeta> noria|bodega
import os,sys
AQUI=os.path.dirname(os.path.abspath(__file__))
s=open(os.path.join(AQUI,'azotea.py')).read().replace('os.path.abspath(__file__)','AQUI+"/x"');exec(s[:s.index("for i,(n,g,w,h)")])
def farol(x,y0,y1,r=9):return lin(x,y0,x,y1,4)+f'<circle cx="{x}" cy="{y1}" r="{r*6}" fill="url(#halo)"/>'+forma(elipse(x,y1,r,r*1.2,12),'#ffe9a8',2.4)
def bombillitas(P,cols,r=6):return ''.join(forma(elipse(x,y,r,r,10),cols[i%len(cols)],1.8) for i,(x,y) in enumerate(P))
def trazo(P,w,c):return '<path d="M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in P)+f'" fill="none" stroke="{c}" stroke-width="{w}" stroke-linejoin="round"/>' # grueso igual en todo el recorrido: para los arcos
LUZ=['#ffeeb8','#ff9e7a','#ffd45a']
# ---------- Feria ----------
def f_cielo():
    o=f'<rect width="{W}" height="{H}" fill="url(#ocaso)"/>'
    for _ in range(70):x,y=R.uniform(0,W),R.uniform(0,H*.4);o+=pol(elipse(x,y,*(R.uniform(1.2,2.8),)*2,6),'#f4e8d0',R.uniform(.3,.8))
    for x,y,e in((300,360,1.5),(900,240,1.1),(1500,430,1.6),(1780,210,.9),(620,560,1.2)):
        o+=forma(cr([(x-120*e,y),(x-90*e,y-26*e),(x-40*e,y-24*e),(x-10*e,y-52*e),(x+40*e,y-44*e),(x+64*e,y-20*e),(x+110*e,y-18*e),(x+130*e,y),(x,y+8*e)],6,True)[::3],'#a98a9c',2.4)
    for x,y,c,r in((420,250,'#b8504a',46),(1330,170,'#c79a4c',38),(1640,330,'#4f7f7c',42)): # globos aerostáticos
        P=cr([(x,y-r*1.15),(x+r,y-r*.3),(x+r*.3,y+r),(x-r*.3,y+r),(x-r,y-r*.3)],8,True)
        o+=lin(x-r*.25,y+r,x-r*.18,y+r*1.5,2)+lin(x+r*.25,y+r,x+r*.18,y+r*1.5,2)+forma(P[::2],c,2.8,s=clip(P,pol(rec(x-r*.3,y-r*2,r*.6,r*4),'#e4d2ae')+pol(rec(x+r*.62,y-r*2,r,r*4),INK,.22)))+caja(x-r*.22,y+r*1.5,r*.44,r*.36,MAD,2.4)
    return o
def carpa(x,b,w,h,c1,c2='#dccbab'):
    n=7;o='';t=b-h
    o+=caja(x-w*.42,b-h*.5,w*.84,h*.5+400,c1,3,''.join(pol(rec(x-w*.42+(i*2+1)*w*.84/n/1,b-h*.5,w*.84/n,h*.5+400),c2) for i in range(n//2))+pol(rec(x+w*.2,b-h*.5,w*.3,h*.5+400),INK,.2))
    o+=forma([(x-w*.1,b+400),(x-w*.08,b-h*.24),(x,b-h*.36),(x+w*.08,b-h*.24),(x+w*.1,b+400)],'#ffcf7a',2.6)
    for i in range(n):
        a,q=x-w/2+i*w/n,x-w/2+(i+1)*w/n;o+=forma([(x,t),(q,b-h*.52),((a+q)/2,b-h*.42),(a,b-h*.52)],c1 if i%2==0 else c2,2.6)
    return o+pol([(x,t),(x+w/2,b-h*.52),(x+w*.2,b-h*.46)],INK,.2)+lin(x,t,x,t-34,3)+forma([(x,t-34),(x+34,t-24),(x,t-14)],'#d8a13c',2.4)
def f_fondo():
    o='' # montaña rusa al fondo
    q=np.linspace(-60,W+60,90);yy=H*.46+np.sin(q/210)*120+np.sin(q/97+1)*44;V=np.c_[q,yy]
    for x,y in V[::2]:o+=lin(x,y,x,H,2.6,'#54415c')
    for i in range(0,86,4):o+=lin(*V[i],V[i+2][0],V[i+2][1]+130,1.8,'#54415c')
    o+=tinta(V,12,'#5e4560',pu=.01)+tinta(V-[0,9],4,'#d59a6a',pu=.01)+bombillitas(V[::2]-[0,20],LUZ,5)
    for i in range(4):x=W*.36+i*50;y=float(np.interp(x,q,yy));o+=caja(x-20,y-42,42,30,['#a8403a','#c79a4c'][i%2],2.8)+forma(elipse(x,y-50,10,11,12),'#5a4048',2)
    # caída libre
    x=W*.82;o+=caja(x-15,90,30,H,'#6b4a5e',3.2)+''.join(lin(x-14,y,x+14,y+30,2,'#3f2c40') for y in range(100,860,34))+caja(x-52,300,104,42,'#c79a4c',3.2)+forma([(x-30,92),(x,46),(x+30,92)],'#a8403a',3)+bombillitas([(x-24,120+i*44) for i in range(18)]+[(x+24,120+i*44) for i in range(18)],LUZ,5)
    for x,b,w,h,c in((250,H*.86,430,330,'#8f3a3a'),(760,H*.9,340,260,'#3f6a68'),(1220,H*.88,470,350,'#a87a35'),(1700,H*.9,360,270,'#8f3a3a'),(2190,H*.87,430,320,'#3f6a68')):o+=carpa(x,b,w,h,c)
    for a,b in((40,520),(520,980),(980,1480),(1480,1940),(1940,2380)):o+=bombillas([(a,H*.6),(b,H*.62)],9,56)
    # público en sombra
    for x in range(-10,W+20,46):y=H*.93+R.uniform(-16,14);o+=forma(elipse(x,y,17,19,14),'#2f2230',0)+pol([(x-30,H),(x-24,y+24),(x,y+14),(x+24,y+24),(x+30,H)],'#2f2230')
    return o
def f_casa():
    L=410;x0,x1,y0=X(-L),X(L),Y(0);o=''
    # patas de la noria y taquilla
    hx,hy=X(0),Y(268)
    for d in(-1,1):
        o+=forma([(hx+d*4,hy),(hx+d*22,hy),(hx+d*330,y0),(hx+d*296,y0)],'#9b3f3a',4,s=pol([(hx+d*13,hy),(hx+d*22,hy),(hx+d*330,y0),(hx+d*313,y0)],INK,.25))
        o+=bombillitas([(hx+d*(30+k*31),hy+20+k*(y0-hy)/9.6) for k in range(1,9)],LUZ,6)
    o+=lin(hx-196,y0-200,hx+196,y0-200,9,'#7d3834')
    cx=X(-352);o+=caja(cx-62,y0-150,124,150,'#3f6a68',3.8,pol(rec(cx+26,y0-150,40,150),'#2f5150')+caja(cx-44,y0-128,88,62,'#ffd98a',2.8)+forma(elipse(cx,y0-84,16,18,14),'#5a4038',0)+pol([(cx-30,y0-66),(cx-20,y0-76),(cx+20,y0-76),(cx+30,y0-66)],'#5a4038'))+toldo(cx-74,cx+74,y0-176,38,6)+f'<text x="{cx}" y="{y0-22}" class="r" font-size="27" fill="#ffe3a6" stroke="{INK}" stroke-width="7">TAQUILLA</text>'
    cx=X(350);o+=caja(cx-56,y0-96,112,96,'#a87a35',3.8,pol(rec(cx+20,y0-96,40,96),'#7f5a26'))+toldo(cx-70,cx+70,y0-186,40,6)+lin(cx-54,y0-150,cx-54,y0-92,5)+lin(cx+54,y0-150,cx+54,y0-92,5)+''.join(jarra(cx-34+i*34,y0-98,30) for i in range(3))+f'<text x="{cx}" y="{y0-34}" class="r" font-size="30" fill="#ffe3a6" stroke="{INK}" stroke-width="7">BIRRAS</text>'
    o+=bombillas([(X(-404),Y(150)),(X(-255),Y(116))],4,24)+bombillas([(X(255),Y(116)),(X(404),Y(150))],4,24)
    for x in(-404,-255,255,404):o+=caja(X(x)-5,Y(150 if abs(x)>300 else 116),10,y0-Y(150 if abs(x)>300 else 116),MAD2,3)
    # escenario de tablones con faldón de rayas
    o+=pol(rec(x0+30,y0+40,x1-x0-60,H),'#3a2836')
    for i in range(9):a=x0+50+i*(x1-x0-100)/8;o+=caja(a-9,y0+60,18,H,'#5b4034',3.4,pol(rec(a+2,y0,8,H),'#432d26'))
    for i in range(8):a=x0+50+i*(x1-x0-100)/8;b=a+(x1-x0-100)/8;o+=''.join(lin(a,y0+170+k*330,b,y0+440+k*330,7,'#4b342b')+lin(b,y0+170+k*330,a,y0+440+k*330,7,'#4b342b') for k in range(3))
    o+=toldo(x0+6,x1-6,y0+44,120,18)
    o+=forma([(x0+16,y0-15),(x1-16,y0-15),(x1+4,y0+13),(x0-4,y0+13)],'#a87a52',3.8,s=''.join(lin(x0+q,y0-13,x0+(q-L*E)*1.02+L*E,y0+12,2.2,op=.6) for q in range(60,2*L*E,62))+pol([(x0+16,y0-15),(x1-16,y0-15),(x1-14,y0-9),(x0+14,y0-9)],'#fff',.16))
    o+=caja(x0-4,y0+13,x1-x0+8,34,'#9b3f3a',3.8,pol(rec(x0-4,y0+34,x1-x0+8,14),'#742826'))+bombillitas([(x0+18+i*41,y0+30) for i in range(int((x1-x0)/41))],LUZ,7)
    return o
def f_rueda(): # 2 px por unidad, radio 168
    c=W/2;r=168*E;o=''
    for i in range(16):
        t=i*math.pi/8;g=i%4==0;o+=lin(c+math.cos(t)*30,c+math.sin(t)*30,c+math.cos(t)*r,c+math.sin(t)*r,11 if g else 5,'#c9a24a' if g else '#8a5a48')
    n=16;Q=[(c+math.cos(i*math.pi/8)*r*.62,c+math.sin(i*math.pi/8)*r*.62) for i in range(n)]
    for i in range(n):a=Q[i];b=(c+math.cos((i+1)*math.pi/8)*r*.96,c+math.sin((i+1)*math.pi/8)*r*.96);o+=lin(*a,*b,3.4,'#8a5a48')
    for k,w,col in((1,20,INK),(1,13,'#b8504a'),(.62,13,INK),(.62,7,'#c9a24a')):o+=f'<circle cx="{c}" cy="{c}" r="{r*k}" fill="none" stroke="{col}" stroke-width="{w}"/>'
    o+=bombillitas([(c+math.cos(i*math.pi/24)*r,c+math.sin(i*math.pi/24)*r) for i in range(48)],LUZ,7)+bombillitas([(c+math.cos(i*math.pi/12)*r*.62,c+math.sin(i*math.pi/12)*r*.62) for i in range(24)],LUZ,5)
    return o+forma(elipse(c,c,46,46,30),'#9b3f3a',4)+tinta(elipse(c,c,36,36,30),4,'#ffd98a',True)+f'<text x="{c}" y="{c+14}" class="r" font-size="40" fill="#ffe3a6" stroke="{INK}" stroke-width="7">LC</text>'
def f_cabina(): # el techo, a 24 px del borde de arriba, es donde se pisa
    c=W/2;a=58*E;t=24;o=lin(c-a+14,t+10,c-a+26,t+66,7,'#5b3b34')+lin(c+a-14,t+10,c+a-26,t+66,7,'#5b3b34')+pol(rec(c-a+24,t+20,2*a-48,52),'#2e2030',.75)
    P=[(c-a+10,t+66),(c+a-10,t+66),(c+a-30,t+132),(c-a+30,t+132)];o+=forma(P,'#3f7a78',4,s=clip(P,pol([(c+a*.4,t+66),(c+a,t+66),(c+a,t+140),(c+a*.36,t+140)],'#2c5857')+pol([(c-a,t+92),(c+a,t+92),(c+a,t+104),(c-a,t+104)],'#dccbab')))+caja(c-a+4,t+60,2*a-8,13,'#c9a24a',3)
    o+=forma([(c-a+8,t-9),(c+a-8,t-9),(c+a+2,t+9),(c-a-2,t+9)],MADL,3.6,s=veta(c-a+14,t-7,2*a-28,13,8,op=.4)+pol([(c-a+8,t-9),(c+a-8,t-9),(c+a-6,t-4),(c-a+6,t-4)],'#fff',.25));n=8;w=(2*a+4)/n
    for i in range(n):q=c-a-2+i*w;o+=forma([(q,t+9),(q+w,t+9),(q+w,t+20)]+[(q+w/2+math.cos(k)*w/2,t+20+math.sin(k)*8) for k in np.linspace(0,math.pi,7)]+[(q,t+20)],'#b8433c' if i%2 else '#ecdcb8',2.6)
    return o
# ---------- Bodega ----------
PIE=['#6a5a62','#5d4e58','#75646a','#64555c']
def b_cielo():
    o=f'<rect width="{W}" height="{H}" fill="url(#cueva)"/>'
    for y in range(-10,H,58):
        x=-R.uniform(0,120)
        while x<W:
            b=R.uniform(90,170)
            if R.random()<.5:o+=forma(rec(x+3,y+3,b-6,52),['#3d3240','#443844','#382d3a'][R.integers(3)],1.8,op=.8)
            x+=b
    return o
def tonel(x,y,r): # de frente, sobre su cuna
    return caja(x-r*.9,y+r*.86,r*1.8,r*.3,MAD2,3.2)+barril(x,y,r)
def b_fondo():
    o=''
    for cx in(220,700,1200,1700,2180): # arcos de piedra con toneles dentro
        w=400;t=150;P=[(cx-w/2,H+10),(cx-w/2,t+190)]+[(cx-math.cos(a)*w/2,t+190-math.sin(a)*190) for a in np.linspace(0,math.pi,18)]+[(cx+w/2,H+10)]
        s=pol(rec(cx-w/2,0,w,H),'#2a1e2a');s+=f'<circle cx="{cx}" cy="{t+190}" r="250" fill="url(#halo)" opacity=".8"/>'
        s+=caja(cx-w/2-10,470,w+20,22,MAD,3)+tonel(cx-92,384,78)+tonel(cx+92,384,78)+tonel(cx,690,150)+caja(cx-w/2-10,868,w+20,40,MAD2,3)
        s+=farol(cx,t,t+110,12)+pol(P,INK,.16);o+=clip(P,s)
        o+=trazo(P,44,INK)+trazo(P,36,'#7a6870')
        for a in np.linspace(0,math.pi,11):o+=lin(cx-math.cos(a)*(w/2-17),t+190-math.sin(a)*173,cx-math.cos(a)*(w/2+17),t+190-math.sin(a)*207,2.4)
        for y in range(380,880,70):o+=lin(cx-w/2-17,y,cx-w/2+17,y,2.4)+lin(cx+w/2-17,y+20,cx+w/2+17,y+20,2.4)
    o+=caja(-20,60,W+40,34,MAD,4,pol(rec(-20,80,W+40,16),MAD2)+veta(0,64,W,26,30))
    for x in range(90,W,240):o+=caja(x-15,-10,30,74,MAD2,3.4)
    return o
VIGA=56 # de esta viga cuelgan las cadenas y las rampas; la sujetan dos pilares: nada queda cortado en el aire al subir la vista
def caida(d): # rampa por la que salen los barriles, a la altura 175
    o='';q=lambda x,y:(X(d*x),Y(y));o+=forma([q(468,172),q(462,184),q(606,262),q(606,240)],MAD,4,s=''.join(lin(*q(480+i*20,180+i*10.8),*q(484+i*20,168+i*10.8),2.4) for i in range(7)))
    for x in(500,570):a,b=q(x,190+(x-500)*.54);o+=caja(a-7,VIGA,14,b-VIGA,'#4a4a4c',3)
    a,b=q(548,248);o+=barril(a,b,38);a,b=q(596,276);o+=barril(a,b,38);a,b=q(520,310);return o+caja(a-74,b-32,148,58,'#8f332f',3.6)+f'<text x="{a}" y="{b+13}" class="r" font-size="36" fill="#ffc452" stroke="{INK}" stroke-width="8">¡OJO!</text>'
def b_casa():
    L=520;x0,x1,y0=X(-L),X(L),Y(0);o=''
    for x in(-452,452):
        c=X(x);o+=caja(c-17,VIGA,34,y0-VIGA,MAD2,4,pol(rec(c+5,VIGA,12,y0-VIGA),'#40282a'))+caja(c-26,y0-52,52,40,'#5d4e58',3.6)
        for d in(-1,1):o+=forma([(c+d*15,VIGA+104),(c+d*15,VIGA+136),(c+d*122,VIGA+26),(c+d*92,VIGA+26)],MAD2,3.6)
    o+=caja(X(-602),VIGA-18,X(602)-X(-602),38,MAD,4.4,pol(rec(X(-602),VIGA+6,X(602)-X(-602),14),MAD2)+veta(X(-600),VIGA-14,X(600)-X(-600),30,26))
    for x in(-602,602):o+=caja(X(x)-14,VIGA-25,28,52,MAD2,4)
    o+=caida(-1)+caida(1)
    # tabla alta colgada de cadenas con lámpara
    for x in(-112,112):
        for y in range(VIGA+16,int(Y(168)),26):o+=tinta(elipse(X(x),y+13,7,15,14),4.4,'#4a4a4c',True)
    a,b,t=X(-130),X(130),Y(168);o+=tabla(-130,130,168)
    o+=caja(a+70,t+34,b-a-140,92,'#5a2440',4,pol(rec(a+70,t+104,b-a-140,24),'#40182e'))+tinta(seg(rec(a+82,t+45,b-a-164,70),True),3,'#e4c78c',True)+f'<text x="{(a+b)/2}" y="{t+98}" class="r" font-size="50" fill="#ffc452" stroke="{INK}" stroke-width="9">LA BODEGA</text>'+lin(a+96,t+18,a+96,t+36,4)+lin(b-96,t+18,b-96,t+36,4)
    # estanterías de botellas de los lados: su tapa es la tabla
    for p,q in((-420,-230),(230,420)):
        a,b,t=X(p),X(q),Y(118);o+=pol(rec(a+18,t+20,b-a-36,y0-t-20),'#2e1e26')
        o+=estante(a+30,t+118,b-a-60,9,74)+estante(a+30,y0-14,b-a-60,9,74)
        for x in(a+18,b-18):o+=caja(x-9,t+20,18,y0-t-20,MAD2,3.4,pol(rec(x+2,t,8,y0-t),'#40282a'))
        o+=tabla(p,q,118)
    for x in(-480,-455,480):o+=barril(X(x),y0-44,40)
    for x in(-190,190):o+=farol(X(x),Y(60),Y(52),10)+lin(X(x),y0,X(x),Y(60),5,'#3a3236')
    # suelo de losas sobre arcos
    o+=pol(rec(x0+8,y0,x1-x0-16,H),'#5d4e58')+ladrillos(x0+20,y0+80,x1-x0-60,H-y0-60,70,PIE)
    for i in range(5):
        cx=X(-400+i*200);w=250;t=y0+110;P=[(cx-w/2,H+20),(cx-w/2,t+120)]+[(cx-math.cos(a)*w/2,t+120-math.sin(a)*110) for a in np.linspace(0,math.pi,14)]+[(cx+w/2,H+20)]
        o+=pol(P,'#241824')+clip(P,tonel(cx,t+270,96)+tonel(cx,t+530,96)+pol(P,INK,.3))+trazo(P,24,INK)+trazo(P,16,'#857278')
    o+=forma([(x0+16,y0-15),(x1-16,y0-15),(x1+4,y0+13),(x0-4,y0+13)],'#9a8580',3.8,s=''.join(lin(x0+q,y0-13,x0+(q-L*E)*1.018+L*E,y0+12,2.2,op=.5) for q in range(70,2*L*E,96))+pol([(x0+16,y0-15),(x1-16,y0-15),(x1-14,y0-9),(x0+14,y0-9)],'#fff',.16))
    return o+caja(x0-4,y0+13,x1-x0+8,30,'#7d6a6c',3.8,pol(rec(x0-4,y0+31,x1-x0+8,12),'#5d4c52'))+caja(x0+6,y0+43,x1-x0-12,16,'#4f3f48',3)
G=lambda n,L:f'<linearGradient id="{n}" x1="0" y1="0" x2="0" y2="1">'+''.join(f'<stop offset="{a}" stop-color="{c}"/>' for a,c in L)+'</linearGradient>'
D+=G('ocaso',((0,'#3b3560'),(.4,'#7a5580'),(.7,'#c07a78'),(1,'#e6ad7c')))+G('cueva',((0,'#2a2030'),(.6,'#4a3a48'),(1,'#6a5258')))
CAPAS2={'noria':(500,(('cielo',f_cielo,1920,1080),('fondo',f_fondo,2400,900),('casa',f_casa,2000,1500),('rueda',f_rueda,712,712),('cabina',f_cabina,260,170))),'bodega':(620,(('cielo',b_cielo,1920,1080),('fondo',b_fondo,2400,900),('casa',b_casa,2480,1500)))}
for j,(esc,(ax,L)) in enumerate(CAPAS2.items()):
    AX,AY=ax,330
    for i,(n,g,w,h) in enumerate(L):
        R=np.random.default_rng(70+j*10+i);CID[0]=(j+1)*100000+i*10000;W,H=w,h;c=g();os.makedirs(f'{OUT}/{esc}',exist_ok=True)
        open(f'{OUT}/{esc}/{n}.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}"><defs>{D}</defs><style>.r{{font-family:Anton;text-anchor:middle;paint-order:stroke;stroke-linejoin:round;letter-spacing:2px}}</style>{c}</svg>')
