# Mapa de la aventura: la ciudad de noche con un lugar por etapa. Los edificios son los mismos dibujos de las etapas, en pequeño.
from aventura_calle import *
import pathlib
from PIL import Image,ImageFilter
SAL=pathlib.Path(__file__).resolve().parent.parent/'client/assets/aventura';W,H=1920,1080;R=np.random.default_rng(21)
# Desde el 31-12-2026 el mapa del juego es una lamina pintada: este guion ya no debe volver a escribir mapa.webp encima.
# Pie de cada lugar, en tanto por ciento del mapa. Es la misma lista que SITIOS en client/src/aventura/mapa.js
SITIOS=[(11,77),(29,85),(45,63),(62,84),(78,68),(90,86)]
P=[(x*W/100,y*H/100) for x,y in SITIOS]
def mancha(x,y,a,b,c,c2,n=14):
    Q=[(x+math.cos(t)*a*k,y+math.sin(t)*b*k) for t,k in zip(np.linspace(0,6.283,n,endpoint=False),R.uniform(.88,1.1,n))];S=[(q[0],q[1]+26) for q in Q]
    return pol(cr(S,8,True),INK,.55)+forma(S,c2,4,True)+forma(Q,c,4,True)
import math
def casita(x,y,k,c,t):
    w,h=R.uniform(44,74)*k,R.uniform(50,120)*k;s=caja(x,y-h,w,h,c,2.6,pol(rec(x+w*.7,y-h,w*.3,h),INK,.22)+''.join(pol(rec(x+w*(.14+.3*(i%2)),y-h+12*k+(i//2)*24*k,9*k,13*k),'#ffd27a' if R.random()<.6 else '#1c1a38') for i in range(2*max(1,int((h-14*k)//(24*k))))))
    return s+(forma([(x-5*k,y-h),(x+w/2,y-h-26*k),(x+w+5*k,y-h)],t,2.6) if R.random()<.6 else caja(x-3,y-h-6*k,w+6,7*k,t,2.4))
def fondo():
    s=f'<linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#171a45"/><stop offset=".55" stop-color="#5a3a86"/><stop offset="1" stop-color="#f07a5a"/></linearGradient><rect width="{W}" height="{H}" fill="url(#cielo)"/>'
    s+=halo(1500,150,300,'#fff0c0',.5)+forma(elipse(1500,130,62,62,26),'#fff3cf',3.4)+''.join(pol(elipse(R.uniform(0,W),R.uniform(0,210),r,r,6),'#fff',.8) for r in R.uniform(1.2,3,90))
    for c,y,a in(('#3a2f6a',250,60),('#2f2858',292,44)):s+=forma([(-40,560),(-40,y)]+[(x,y+R.uniform(-a,a)) for x in range(60,W,120)]+[(W+40,y),(W+40,560)],c,3.6)
    s+=''.join(casita(x,350+R.uniform(-8,8),R.uniform(.7,1.1),('#4a3f78','#43386e','#574a86')[i%3],'#2f2858') for i,x in enumerate(range(-10,W,44)))
    s+=pol(rec(0,335,W,H),'#35506a')+''.join(pol([(x,335),(x+26,335),(x+26+(x-960)*.5,H),(x-14+(x-960)*.5,H)],'#40607a',.5) for x in range(-700,2700,150))+''.join(pol(rec(0,y,W,h),'#40607a',.5) for y,h in((400,12),(500,16),(640,20),(810,24),(1000,28)))+tinta(cr([(x,335+R.uniform(-5,5)) for x in range(-20,W+60,80)],6),4)
    s+=''.join(pol(elipse(R.uniform(0,W),R.uniform(360,H),R.uniform(20,90),R.uniform(4,10),14),'#416a6a',.6) for _ in range(120))
    # el mar entra por abajo, con su playa
    s+=forma([(470,H+30),(520,985),(640,930),(840,915),(1040,930),(1160,990),(1210,H+30)],'#ecd29a',4.4,True)+forma([(540,H+30),(600,1010),(720,985),(860,994),(1000,982),(1090,1015),(1150,H+30)],'#2f9ccc',4,True)+''.join(tinta(cr([(x,y),(x+22,y-8),(x+44,y),(x+66,y-8),(x+88,y)],6),4,'#dff5ff') for x,y in((660,1040),(810,1022),(950,1050),(760,1066)))
    # la calle que une los lugares
    C=[(-60,900)];
    for i,(x,y) in enumerate(P):C.append((x,y+34));C+= [((x+P[i+1][0])/2+(-1)**i*26,(y+P[i+1][1])/2+34)] if i<len(P)-1 else [(W+80,420)]
    Q=f(cr(C,16));s+=f'<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="{Q}" stroke="{INK}" stroke-width="66"/><path d="{Q}" stroke="#6a6488" stroke-width="57"/><path d="{Q}" stroke="#554f74" stroke-width="45"/><path d="{Q}" stroke="#ffcd46" stroke-width="5" stroke-dasharray="26 24"/></g>'
    for (x,y),(c,d) in zip(P,(('#8a6a8c','#5c4468'),('#6f7a94','#474f68'),('#ecd29a','#b8935a'),('#8a4f9c','#573070'),('#5f8a7a','#3c5c54'),('#9a5a62','#643844'))):s+=mancha(x,y+16,190,64,c,d)
    for i,yy in enumerate(sorted(R.uniform(390,1050,190))):
        x,y=R.uniform(10,W-70),yy
        if all(math.hypot((x+30-a)/1.5,y-b-10)>150 for a,b in P) and not(440<x<1220 and y>880) and min(math.hypot(x+30-q[0],y-q[1]) for q in cr(C,16))>72:s+=casita(x,y,.8,('#54609a','#7a5590','#5d6ea2','#8a5a78')[i%4],('#3a3068','#7a3a4a','#40356e')[i%3])
    for i in range(60):
        x,y=R.uniform(10,W),R.uniform(390,1060)
        if all(math.hypot((x-a)/1.5,y-b-10)>140 for a,b in P) and not(440<x<1230 and y>880) and min(math.hypot(x-q[0],y-q[1]) for q in cr(C,16))>52:s+=pol(elipse(x,y+3,17,6,10),INK,.35)+forma(elipse(x,y-13,15,17,9),('#3f8a68','#2f7058','#5aa070')[i%3],2.6,True)
    return s
C={'mapa_fondo':(W,H,f'<svg xmlns="http://www.w3.org/2000/svg" style="display:block" width="{W}" height="{H}">{fondo()}</svg>')}
# Qué edificios se ponen en cada lugar: [dibujo, x respecto al centro, escala]
EDIFICIOS=[[('casa_portal',-150,.17),('casa_carnes',30,.15),('casa_bar',-80,.2)],[('casa_nave',-170,.17),('casa_after',20,.16),('casa_fabrica',-120,.2)],[('casa_hotel',-170,.19),('casa_heladeria',10,.16),('casa_chiringuito',-90,.17),('palmera',120,.26)],[('casa_bruja',-190,.15),('casa_noria',-120,.24),('casa_taquilla',20,.15)],[('casa_anden',-170,.16),('casa_boca',-110,.21)],[('casa_banco',-170,.17),('casa_torre',-110,.24)]]
def monta(I):
    im=I['mapa_fondo'].convert('RGBA')
    # luz de cada lugar sobre la ciudad, bruma en el horizonte y esquinas más oscuras
    yy,xx=np.mgrid[:im.height,:im.width].astype(np.float32);F=np.asarray(im).astype(np.float32)[...,:3];n=.72+.16*np.exp(-((yy-330)/120)**2);L=np.zeros_like(F)
    for i,((x,y),c) in enumerate(zip(P,((255,176,84),(120,190,255),(255,220,150),(255,110,220),(140,255,190),(255,130,120)))):L+=np.exp(-(((xx-x)/330)**2+((yy-y-10)/170)**2))[...,None]*np.array(c,np.float32)/255*(1 if i<len(EDIFICIOS) and EDIFICIOS[i] else .12)
    n=n-.26*np.clip(np.hypot((xx-960)/1100,(yy-560)/700)-.55,0,1);n=np.where((yy<230)&(F.min(2)>150),1,n);F=F*(n[...,None]+L*.24)+L*12+np.exp(-((yy-345)/60)**2)[...,None]*np.array([70,34,60],np.float32)*.55
    im=Image.fromarray(F.clip(0,255).astype(np.uint8)).convert('RGBA')
    for (x,y),L in zip(P,EDIFICIOS):
        for n,dx,k in L:
            F=SAL/f'{n}.webp'
            if not F.exists():continue
            q=Image.open(F).convert('RGBA');q=q.resize((int(q.width*k),int(q.height*k)),Image.LANCZOS);a=q.split()[3];b=Image.new('L',(q.width+12,q.height+12));b.paste(a,(6,6));b=b.filter(ImageFilter.MaxFilter(7));t=Image.new('RGBA',b.size,'#1c0d10');px,py=int(x+dx),int(y+14-q.height)
            im.paste(t,(px-6,py-6),b);im.paste(q,(px,py),q)
    im.convert('RGB').resize((1600,900),Image.LANCZOS).save(SAL/'mapa.webp',quality=88,method=6);print('mapa')
