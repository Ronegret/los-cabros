# La azotea del bar, escenario de la arena nueva. Usa los trazos de bar.py. Uso: python3 arte/azotea.py <carpeta> y después node arte/azotea.mjs <carpeta>
import os,sys
s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'bar.py')).read();exec(s[:s.index('import sys\nCAPAS')])
OUT=sys.argv[1]
E=2;AX,AY=560,330 # capa «azotea»: 2 px por unidad; el (0,0) del mundo cae en (AX,AY) unidades
X=lambda x:(x+AX)*E
Y=lambda y:(AY-y)*E   # y del mundo hacia arriba
LAD=['#7d5a55','#6d4c4b','#86635b','#74524f']
def ladrillos(x,y,w,h,n,cols=LAD):
    o=''
    for _ in range(n):
        a,b=x+R.uniform(0,max(1,w-90)),y+R.uniform(0,h-50);b-=(b-y)%22
        for k in range(R.integers(2,6)):o+=forma(rec(a+k%2*22+(k//2)*46,b+(k%2)*22,42,18),cols[R.integers(len(cols))],1.8)
    return o
def bombillas(P,n,cae):
    o='';P=np.array(P,float)
    for a,b in zip(P[:-1],P[1:]):
        t=np.linspace(0,1,24);C=np.c_[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+np.sin(t*np.pi)*cae];o+=tinta(C,3.4,pu=.01)
        for i in range(1,n):
            x,y=C[int(i*23/n)];o+=f'<circle cx="{x}" cy="{y+15}" r="34" fill="url(#halo)"/>'+caja(x-4,y,8,9,'#3a2a2e',1.8)+forma(elipse(x,y+17,8,10,12),['#ffe9a8','#ffc46b','#ffe9a8','#ff9e7a'][i%4],2.2)
    return o
def ventanita(x,y,w,h,luz):
    c='#e9c27c' if luz else '#4a4358';s=pol(rec(x,y+h*.62,w,h*.4),'#cf9f5c' if luz else '#3c364a')
    if luz and R.random()<.7:s+=forma(elipse(x+w*R.uniform(.3,.7),y+h*.62,w*.13,w*.15,12),'#5a4038',0)+pol([(x+w*.25,y+h),(x+w*.35,y+h*.76),(x+w*.7,y+h*.76),(x+w*.8,y+h)],'#5a4038')
    s+=pol([(x,y+h*.5),(x+w*.55,y),(x+w*.8,y),(x,y+h*.75)],'#fff',.13)
    return caja(x-9,y-9,w+18,h+18,MAD,3)+caja(x,y,w,h,c,2.6,clip(rec(x,y,w,h),s))+caja(x+w/2-4,y,8,h,MAD,2.2)+caja(x,y+h*.42,w,7,MAD,2.2)+caja(x-18,y+h+8,w+36,14,'#a98f80',3)
def toldo(x0,x1,y,h,n):
    o='';w=(x1-x0)/n
    for i in range(n):
        a=x0+i*w;P=[(a,y),(a+w,y),(a+w,y+h*.7)]+[(a+w/2+math.cos(t)*w/2,y+h*.7+math.sin(t)*h*.3) for t in np.linspace(0,math.pi,9)]+[(a,y+h*.7)];o+=forma(P,'#a8403a' if i%2 else '#dccbab',2.8)
    return o+pol(rec(x0,y,x1-x0,h*.2),INK,.28)
def tabla(x0,x1,y):
    a,b,t=X(x0),X(x1),Y(y);return forma([(a+10,t-9),(b-10,t-9),(b+4,t+9),(a-4,t+9)],MADL,3.4,s=veta(a+14,t-7,b-a-28,13,7,op=.4))+caja(a-4,t+9,b-a+8,17,MAD,3.4,pol(rec(a-4,t+18,b-a+8,8),MAD2))
def azotea():
    x0,x1=X(-470),X(470);y0=Y(0);o=''
    # --- cosas detrás, sobre el tejado
    cx=X(-398);o+=''.join(caja(cx+d-7,y0-150,14,150,MAD2,3) for d in(-62,62))+lin(cx-62,y0-20,cx+62,y0-140,6,MAD2)+lin(cx+62,y0-20,cx-62,y0-140,6,MAD2)
    o+=caja(cx-84,y0-164,168,18,MAD,3.4);P=cr([(cx-68,y0-164),(cx-82,y0-250),(cx-68,y0-340),(cx+68,y0-340),(cx+82,y0-250),(cx+68,y0-164)],8);o+=forma(P[::3],'#76503f',4,s=clip(P,pol(rec(cx+22,y0-350,90,200),MAD2)+''.join(lin(cx+q,y0-340,cx+q*1.12,y0-166,2.2) for q in(-44,-18,8,34,56))))
    for d in(190,250,316):o+=tinta(cr([(cx-80,y0-d),(cx,y0-d+8),(cx+80,y0-d)]),9,'#4a4a4c',pu=.02)
    o+=forma([(cx-76,y0-340),(cx,y0-396),(cx+76,y0-340)],'#5d4a50',3.6);o+=jarra(cx-4,y0-214,62)
    cx=X(402);o+=caja(cx-44,y0-176,88,176,'#74524f',3.6,pol(rec(cx+12,y0-176,32,176),'#5b4042'));o+="".join(lin(cx-42,y0-150+k*24,cx+42,y0-150+k*24,2,op=.5) for k in range(6))
    o+=caja(cx-54,y0-196,108,24,'#8c7a74',3.4)+caja(cx-26,y0-232,20,38,'#8d5a45',3)+caja(cx+10,y0-222,20,28,'#8d5a45',3)
    ax=X(300);o+=lin(ax,y0,ax,y0-206,6,'#3a3236')+''.join(lin(ax-w,y0-h,ax+w,y0-h,4,'#3a3236') for w,h in((46,196),(34,172),(24,150)))
    # --- cartel del bar: su canto de arriba es la tabla alta
    a,b,t=X(-95),X(95),Y(216)
    for x in(a+34,b-34):o+=caja(x-7,t+20,14,y0-t-20,'#54433f',3.2,pol(rec(x+1,t,6,y0-t),'#3f3231'))
    o+=lin(a+34,y0-60,b-34,t+190,5,'#4a3a39')+lin(b-34,y0-60,a+34,t+190,5,'#4a3a39')
    o+=caja(a+4,t+26,b-a-8,150,'#8f332f',4,pol(rec(a+4,t+140,b-a-8,36),'#742826'))+tinta(seg(rec(a+18,t+40,b-a-36,122),True),3.4,'#e4c78c',True)
    o+=f'<text x="{(a+b)/2}" y="{t+91}" class="r" font-size="46" fill="#ffe3a6" stroke="{INK}" stroke-width="9">BAR</text><text x="{(a+b)/2}" y="{t+151}" class="r" font-size="60" fill="#ffc452" stroke="{INK}" stroke-width="10">LOS CABROS</text>'
    for i in range(13):
        q=a+18+i*(b-a-36)/12
        for yy in(t+40,t+162):o+=forma(elipse(q,yy,6.5,6.5,10),'#ffeeb8' if i%2 else '#ffc86a',2)
    o+=tabla(-95,95,216)
    # --- andamios con toldo de los lados
    for p,q in((-330,-150),(150,330)):
        a,b,t=X(p),X(q),Y(112)
        for x in(a+20,b-20):o+=caja(x-7,t+20,14,y0-t-20,MAD2,3.2,pol(rec(x+1,t,6,y0-t),'#40282a'))
        o+=toldo(a+2,b-2,t+24,44,9)+tabla(p,q,112)
    o+=bombillas([(X(-398),y0-392),(X(-240),Y(170)),(X(-95),Y(222))],6,34)+bombillas([(X(95),Y(222)),(X(240),Y(170)),(X(402),y0-226)],6,34)
    # --- fachada
    o+=pol(rec(x0+8,y0,x1-x0-16,H-y0+10),'#765450')+pol(rec(x0+8,y0,x1-x0-16,120),INK,.2)+pol(rec(x1-150,y0,142,H),INK,.16)
    o+=ladrillos(x0+20,y0+90,x1-x0-60,H-y0-60,58)
    for i,xx in enumerate((-400,-265,-130,130,265,400)):
        for j,yy in enumerate((90,265)):o+=ventanita(X(xx)-46,Y(-yy),92,128,(i*3+j*2)%5 not in(1,4))
    # vertical: rótulo de neón
    o+=caja(X(0)-62,Y(-62),124,H-Y(-62)+20,'#3d2b33',4,pol(rec(X(0)+30,Y(-62),32,H),'#2e2028'))+''.join(f'<text x="{X(0)}" y="{Y(-62)+110+i*106}" class="r" font-size="104" fill="#ffd2a0" stroke="#d8432f" stroke-width="13">{c}</text>' for i,c in enumerate('BIRRAS'))
    # --- pretil y suelo del tejado
    o+=forma([(x0+16,y0-15),(x1-16,y0-15),(x1+4,y0+13),(x0-4,y0+13)],'#9a8a80',3.6,s=''.join(lin(x0+q,y0-13,x0+(q-470*E)*1.018+470*E,y0+12,2,op=.45) for q in range(90,940*E,118))+pol([(x0+16,y0-15),(x1-16,y0-15),(x1-14,y0-9),(x0+14,y0-9)],'#fff',.12))
    o+=caja(x0-4,y0+13,x1-x0+8,30,'#8a746c',3.8,pol(rec(x0-4,y0+31,x1-x0+8,12),'#6b5753'))+caja(x0+6,y0+43,x1-x0-12,16,'#5f4a4a',3)
    for q in range(40,940*E,74):o+=caja(x0+q,y0+59,30,20,'#7a625c',2.6)
    return o
def cielo():
    o=f'<rect width="{W}" height="{H}" fill="url(#cielo)"/>'
    for _ in range(90):x,y=R.uniform(0,W),R.uniform(0,H*.5);o+=pol(elipse(x,y,*(R.uniform(1.2,3),)*2,6),'#f4e8d0',R.uniform(.35,.9))
    x,y=W*.72,H*.24;o+=f'<circle cx="{x}" cy="{y}" r="210" fill="url(#halo)" opacity=".55"/>'+forma(elipse(x,y,74,74,30),'#efe4c6',3.2,s=pol(elipse(x+22,y-16,14,12),'#d6c9a8')+pol(elipse(x-24,y+18,18,15),'#d6c9a8')+pol(elipse(x+12,y+36,9,8),'#d6c9a8'))
    for x,y,e in((250,300,1.2),(820,190,.9),(1180,420,1.3),(1700,330,1),(520,520,1)):
        o+=forma(cr([(x-120*e,y),(x-90*e,y-26*e),(x-40*e,y-24*e),(x-10*e,y-52*e),(x+40*e,y-44*e),(x+64*e,y-20*e),(x+110*e,y-18*e),(x+130*e,y),(x,y+8*e)],6,True)[::3],'#8f7f97',2.4)
    return o
def fila(base,a0,a1,h0,h1,col,som,luz,g):
    o='';x=-40
    while x<W:
        b=R.uniform(a0,a1);t=base-R.uniform(h0,h1);k=R.integers(4);P=[(x,H+20),(x,t)]+([(x+b/2,t-R.uniform(26,60))] if k==0 else [(x+b*.3,t),(x+b*.3,t-26),(x+b*.7,t-26),(x+b*.7,t)] if k==1 else [])+[(x+b,t),(x+b,H+20)]
        o+=forma(P,col,g,s=pol(rec(x+b*.7,t,b*.3,H),som,.6))
        if k==2:o+=lin(x+b*.4,t,x+b*.4,t-60,3)+lin(x+b*.4-14,t-50,x+b*.4+14,t-50,2.4)
        if k==3:o+=barril(x+b*.5,t-24,24)
        for yy in np.arange(t+30,H-20,46):
            for xx in np.arange(x+18,x+b-26,36):
                if R.random()<.36:o+=pol(rec(xx,yy,15,22),luz,R.uniform(.55,.95))
        x+=b
    return o
def ciudad():return fila(H*.6,90,170,120,420,'#675a73','#554a62','#d9b27a',2.4)+pol(rec(0,0,W,0),INK)+fila(H*.86,130,240,90,330,'#544a5e','#453c4f','#e6bb74',3)
D='<radialGradient id="halo"><stop offset="0" stop-color="#ffdf9a" stop-opacity=".5"/><stop offset="1" stop-color="#ffdf9a" stop-opacity="0"/></radialGradient><linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f3a5c"/><stop offset=".45" stop-color="#75688a"/><stop offset=".75" stop-color="#b08d86"/><stop offset="1" stop-color="#cfa67e"/></linearGradient>'
for i,(n,g,w,h) in enumerate((('cielo',cielo,1920,1080),('ciudad',ciudad,2400,900),('azotea',azotea,AX*2*E,1500))):
    R=np.random.default_rng(40+i);CID[0]=i*10000;W,H=w,h;c=g()
    open(f'{OUT}/{n}.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}"><defs>{D}</defs><style>.r{{font-family:Anton;text-anchor:middle;paint-order:stroke;stroke-linejoin:round;letter-spacing:2px}}</style>{c}</svg>')
