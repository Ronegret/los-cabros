# Decorado de la torre del banco: puerta, vestíbulo, cajeros, cámara acorazada, hueco de ascensores, montacargas, oficinas y el ático de La Dolorosa. Detrás, la ciudad de noche desde arriba.
from aventura_calle import *
import aventura_calle as A,math
C={};A.C=C;_f=forma
def forma(P,c,w=3,*a,s='',**k):return _f(P,c,w,*a,**k)+(clip(P,s)+_f(P,'none',w,*a,**k) if s else '')
RJ,AM,AZ,VE,CR='#e23a4a','#ffcd46','#2a7ad0','#2ab8a0','#f2efe0'
OR,MA,MA2,PI,PI2='#e0a83a','#7a4a34','#5a3426','#e8ddd0','#cfc0b4'
zoc=lambda w,c=MA2:caja(0,H-46,w,46,c,3.6)+pol(rec(0,H-44,w,8),OR)+''.join(lin(x,H-34,x,H-4,2,op=.4) for x in range(60,int(w),120))
def marmol(x,y,w,h,c=PI,c2=PI2,paso=170): # losas grandes con sus vetas
    s=''.join(lin(q,y,q,y+h,2.2,op=.35) for q in np.arange(x+paso,x+w,paso))+''.join(lin(x,q,x+w,q,2.2,op=.3) for q in np.arange(y+paso,y+h,paso))
    for _ in range(int(w*h/42000)):
        a,b=x+R.uniform(0,w-120),y+R.uniform(20,h-90);s+=f'<path d="M{a:.0f} {b:.0f} q{R.uniform(20,60):.0f} {R.uniform(10,50):.0f} {R.uniform(50,110):.0f} {R.uniform(20,80):.0f}" fill="none" stroke="{c2}" stroke-width="{R.uniform(4,9):.1f}"/>'
    return caja(x,y,w,h,c,4.6,clip(rec(x,y,w,h),s+pol(rec(x+w*.9,y,w*.1,h),INK,.1)))
def columna(x,y,h,w=74,c='#d8c8bc'):return caja(x,y,w,h,c,4.4,pol(rec(x+w*.68,y,w*.32,h),INK,.18)+''.join(lin(q,y+10,q,y+h-10,2.4,op=.35) for q in(x+w*.26,x+w*.5,x+w*.74)))+caja(x-14,y-26,w+28,30,OR,4)+caja(x-8,y+h-26,w+16,26,OR,3.6)
def lampara(x,y,r=60):return lin(x,y-90,x,y,5)+halo(x,y+30,r*4,'#ffe6a0',.5)+forma([(x-r,y+36),(x-r*.6,y),(x+r*.6,y),(x+r,y+36)],OR,4)+pol(elipse(x,y+38,r*.8,8,14),'#fff6d8')
def panel(x,y,w,h,s,t,c='#fff',b='#1c2a4a',sub=''):return caja(x,y,w,h,b,4.6)+pol(rec(x+8,y+8,w-16,8),'#fff',.14)+txt(x+w/2,y+(h*.6 if sub else h*.5+t*.36),s,t,c)+(txt(x+w/2,y+h*.88,sub,t*.36,AM) if sub else '')
def cartel(x,y,w,h,c,L):return caja(x-9,y-9,w+18,h+18,OR,4)+caja(x,y,w,h,c,3,clip(rec(x,y,w,h),pol([(x,y),(x+w*.3,y),(x+w*.05,y+h),(x-w*.25,y+h)],'#fff',.12)))+''.join(txt(x+w/2,y+h*py,a,t,k) for a,t,py,k in L)
def cristal(x,y,w,h,n=3,noche=1): # ventanal a la ciudad
    s=pol(rec(x,y,w,h),'#1a2450')+pol(rec(x,y+h*.55,w,h*.45),'#3a3a78')+''.join((lambda a,b,c:pol(rec(a,y+h-b,c,b),'#101632')+''.join(pol(rec(a+8+i*16,y+h-b+12+j*20,8,10),('#ffd98a','#ffb060','#8fdcff')[int(R.integers(3))]) for i in range(int((c-10)/16)) for j in range(int((b-14)/20)) if R.random()<.45))(q,R.uniform(h*.22,h*.62),R.uniform(56,96)) for q in np.arange(x-10,x+w,86))
    s+=pol([(x+w*.1,y),(x+w*.26,y),(x+w*.06,y+h),(x-w*.1,y+h)],'#fff',.12)+pol([(x+w*.6,y),(x+w*.68,y),(x+w*.48,y+h),(x+w*.4,y+h)],'#fff',.1)
    return caja(x-10,y-10,w+20,h+20,'#59607a',4.4)+caja(x,y,w,h,'#1a2450',3.4,clip(rec(x,y,w,h),s))+''.join(caja(x+w*i/n-6,y,12,h,'#59607a',3) for i in range(1,n))
euro=lambda x,y,r:_f(elipse(x,y,r,r,30),'#c07c12',5)+_f(elipse(x,y,r*.86,r*.86,30),'#ffcd46',3.4)+txt(x,y+r*.42,'€',r*1.2,'#8a5208','#ffe08a',bw=1)
def banco():
    w=1600;s=marmol(30,300,1540,710)+forma([(10,300),(800,70),(1590,300)],PI,5.4)+forma([(170,272),(800,106),(1430,272)],'#c8b4a8',4)+euro(800,206,60)
    s+=caja(0,296,1600,70,MA,5)+txt(800,352,'BANCO LA PENÚLTIMA',58,AM)+''.join(columna(x,392,618) for x in(80,330,1196,1446))
    s+=forma([(480,1010),(480,470),(1120,470),(1120,1010)],'#2a1a24',5,s=halo(800,800,420,'#ffd98a',.8))+''.join(caja(x,520,140,490,'#ffe0a0',4.4,clip(rec(x,520,140,490),pol([(x+20,520),(x+60,520),(x+10,1010),(x-30,1010)],'#fff',.4)))+caja(x+(112 if i%2==0 else 12),740,16,100,OR,3) for i,x in enumerate((500,650,800,950)))+caja(470,440,660,66,'#12161f',4)+txt(800,492,'ABIERTO PARA COBRAR. PARA DAR, NO',38,'#ff9a2e','#12161f')
    s+=cartel(178,520,130,250,RJ,[('HIPOTECA',30,.2,'#fff'),('A 80',44,.46,AM),('AÑOS',40,.66,AM),('O MÁS',26,.86,'#fff')])+cartel(1294,520,130,250,AZ,[('TU DINERO',27,.2,'#fff'),('ES',34,.42,'#fff'),('NUESTRO',33,.62,AM),('AMIGO',30,.84,'#fff')]);return w,s+zoc(w)
def hall():
    w=1440;s=marmol(20,60,1400,950)+caja(20,60,1400,54,MA,4)+pol(rec(24,104,1392,8),OR)+columna(70,150,860)+columna(1296,150,860)+''.join(lampara(x,150) for x in(420,1020))
    s+=panel(400,270,640,130,'INFORMACIÓN',84,'#fff',MA2)+euro(720,520,84)+cartel(190,330,150,300,VE,[('SONRÍA',34,.22,'#fff'),('LE',30,.4,'#fff'),('ESTAMOS',30,.58,AM),('COBRANDO',28,.76,AM)])+cartel(1100,330,150,300,'#8a5ad0',[('COMISIÓN',29,.22,'#fff'),('POR LEER',28,.42,'#fff'),('ESTO',34,.6,'#fff'),('2,50 €',38,.82,AM)])
    s+=caja(330,740,780,270,MA,5,pol(rec(330,740,780,24),'#fff',.14))+caja(310,716,820,34,PI,4.4)+''.join(caja(x,790,220,170,MA2,3.6) for x in(360,610,860))+caja(420,640,150,80,'#2b3040',4)+caja(432,650,126,56,'#8fdcff',2.6)+forma([(690,716),(700,690),(740,690),(750,716)],OR,3.4)+_f(elipse(720,686,8,8,10),RJ,2.6)+caja(840,650,200,66,'#12161f',3.4)+txt(940,696,'VUELVO YA',36,'#ff9a2e','#12161f');return w,s+zoc(w)
def cajeros():
    w=1440;s=marmol(20,60,1400,950,'#dfe4ea','#b8c2ce')+caja(20,60,1400,54,AZ,4)+panel(300,140,840,120,'CAJEROS (CASI) AUTOMÁTICOS',66)
    for i,(x,c,t,b) in enumerate(((90,VE,'SACAR','SI LE DEJAMOS'),(420,AZ,'METER','ESO SIEMPRE'),(750,RJ,'LLORAR','VENTANILLA 24 H'),(1080,'#8f97a4','AVERIADO','PRUEBE MAÑANA'))):
        s+=caja(x,340,270,670,c,4.8,pol(rec(x+226,340,44,670),INK,.2))+caja(x+20,362,230,66,'#12161f',3.4)+txt(x+135,412,t,46,'#ffcd46','#12161f')+halo(x+135,540,150,'#8fdcff' if i<3 else '#ff5a4a',.5)+caja(x+36,456,198,150,('#bfe8ff','#bfe8ff','#ffd8e0','#2a1a24')[i],3.6)
        s+=(txt(x+135,536,('SALDO: 3 €','GRACIAS','BUAAA')[i],36,'#1c2a4a','#fff')+txt(x+135,580,('COMISIÓN: 4 €','NO HAY RECIBO','PAÑUELO: 1 €')[i],25,RJ,'#fff') if i<3 else txt(x+135,560,'X_X',80,'#ff5a4a','#2a1a24'))+''.join(caja(x+44+(j%3)*30,640+(j//3)*28,24,20,CR,2) for j in range(9))+caja(x+156,642,76,26,'#12161f',3)+(caja(x+162,650,64,60,'#fff6e2',2.6) if i<2 else '')+caja(x+40,770,190,76,'#1c1626',3.4)+txt(x+135,906,b,27,'#fff')
    return w,s+zoc(w,'#3c4458')
def boveda():
    w=1230;s=caja(20,50,1190,960,'#6a7690',5.4,clip(rec(20,50,1190,960),''.join(pol(rec(x,50,5,960),'#4a5470') for x in range(110,1200,90))+''.join(pol(rec(20,y,1190,5),'#4a5470') for y in range(110,1000,60))))
    s+=''.join(caja(28+i*90,58+j*60,74,44,('#8492b0','#76849f','#9aa8c4')[(i*5+j*3)%3],2.4)+_f(elipse(65+i*90,84+j*60,5,5,8),OR,1.6)+lin(42+i*90,70+j*60,60+i*90,70+j*60,2.4) for i in range(13) for j in range(15) if not(280<28+i*90+37<960 and j>3))
    s+=_f(elipse(620,660,336,336,40),'#4a5470',6)+_f(elipse(620,660,300,300,40),'#aab8d2',5)+clip(elipse(620,660,300,300,40),pol([(300,960),(560,340),(660,340),(400,1000)],'#fff',.22))+_f(elipse(620,660,226,226,36),'#8492b0',4.4)+''.join(_f(elipse(620+math.cos(a)*264,660+math.sin(a)*264,17,17,12),OR,3.4) for a in np.arange(0,6.28,.5236))
    s+=''.join(lin(620,660,620+math.cos(a)*160,660+math.sin(a)*160,26)+lin(620,660,620+math.cos(a)*158,660+math.sin(a)*158,16,'#dfe6f0')+_f(elipse(620+math.cos(a)*166,660+math.sin(a)*166,24,24,14),RJ,4) for a in np.arange(.3,6.28,1.2566))+_f(elipse(620,660,60,60,22),OR,4.6)+txt(620,682,'€',62,'#8a5208','#ffe08a',bw=1)
    s+=caja(330,90,580,120,'#12161f',4.6)+txt(620,146,'CÁMARA ACORAZADA',56,'#ff9a2e','#12161f')+txt(620,190,'AQUÍ ESTÁ LO DE USTED. NO LO VERÁ MÁS',28,'#8dff7a','#12161f')+pol(rec(20,964,1190,6),INK);return w,s+zoc(w,'#3c4458')
def viga_(x,y,w):return caja(x,y,w,36,'#59647c',4)+''.join(forma([(q,y+5),(q+44,y+5),(q+22,y+31)],'#7a86a0',2.2) for q in np.arange(x+16,x+w-40,56))
def hueco(): # donde suben y bajan los ascensores: al aire, con la ciudad detrás
    w=1440;s=cristal(60,90,1320,900,5)+''.join(viga_(20,y,1400) for y in(60,400,760))
    for x in(210,690,1170):s+=caja(x,20,60,990,'#3c4458',4.4,pol(rec(x+42,20,18,990),INK,.24))+lin(x+16,20,x+16,1006,4)+lin(x+40,20,x+40,1006,4)+''.join(caja(x-8,y,76,18,OR,3) for y in range(140,980,210))
    s+=f'<g transform="rotate(-4 720 560)">'+caja(540,500,360,130,AM,4.4)+txt(720,556,'ESCALERAS',50,INK,AM)+txt(720,606,'SOLO CLIENTES PLATINO',30,INK,AM)+'</g>';return w,s+zoc(w,'#3c4458')
def montacargas(): # la caja del montacargas: el fondo queda abierto y por detrás pasan las plantas (mundo.js)
    w=2340;L=[(20,40),(2320,40),(2320,1006),(20,1006)];s=f'<path fill-rule="evenodd" d="M20 40 H2320 V1006 H20Z M110 170 V900 H2230 V170Z" fill="#c8932a" stroke="{INK}" stroke-width="5.4"/>'
    s+=''.join(pol([(x,46),(x+44,46),(x+4,164),(x-40,164)],INK) for x in range(70,2300,96))
    s+=''.join(caja(x,170,34,734,'#8a621a',4.4,pol(rec(x+22,170,12,734),INK,.25)) for x in(94,620,1160,1690,2212))+caja(100,560,2140,24,'#8a621a',4)+''.join(f'<path d="M{a} 584 L{b} 900" stroke="{INK}" stroke-width="13"/><path d="M{a} 584 L{b} 900" stroke="#c8932a" stroke-width="7"/>' for a,b in((130,618),(618,130),(1196,1688),(1688,1196)))
    s+=caja(20,896,2300,74,'#59647c',4.6)+''.join(_f(elipse(x,932,8,8,10),OR,2.6) for x in range(60,2310,90))+caja(1940,360,150,250,'#8f97a4',4.4)+''.join(_f(elipse(1985+(i%2)*60,410+(i//2)*58,20,20,14),(VE,RJ,CR,AM,CR,CR)[i],3.4) for i in range(6));return w,s+zoc(w,'#3c4458')
def oficina():
    w=1600;s=caja(20,60,1560,950,'#c8d0dc',5,pol(rec(20,60,1560,50),'#8f9cb0'))+''.join(caja(x,84,240,20,'#f4fbff',3)+halo(x+120,110,190,'#e8f4ff',.35) for x in(160,680,1200))+cristal(90,190,640,380,3)+cristal(900,190,610,380,3)
    for x,c in((70,VE),(590,'#8a5ad0'),(1110,RJ)):s+=caja(x,720,430,290,'#9aa6ba',4.4,pol(rec(x+350,720,80,290),INK,.14))+caja(x-12,700,454,30,'#59647c',4)+caja(x+40,590,150,112,'#2b3040',4)+halo(x+115,640,110,'#8fdcff',.5)+caja(x+52,602,126,84,'#bfe8ff',2.6)+f'<path d="M{x+62} {670} l24 -16 l22 10 l26 -34 l30 20" fill="none" stroke="{RJ}" stroke-width="6"/>'+caja(x+240,650,120,52,'#fff6e2',3)+caja(x+250,632,104,22,c,2.6)+f'<rect x="{x+380}" y="664" width="26" height="36" fill="{AM}" stroke="{INK}" stroke-width="3"/>'+caja(x+40,770,120,90,CR,2.6)+''.join(lin(x+52,790+j*18,x+146,790+j*18,3,op=.5) for j in range(4))+caja(x+190,780,80,80,AM,2.4)
    return w,s+zoc(w,'#3c4458')
def reunion():
    w=1370;s=caja(20,60,1330,950,'#b8a89c',5,pol(rec(20,60,1330,50),MA))+cristal(80,180,420,430,2)+caja(560,170,720,440,'#59607a',5)+caja(580,190,680,400,'#fbf8ee',3.4)+txt(920,250,'PLAN DE ESTE AÑO',50,'#1c2a4a','#fbf8ee')
    s+=lin(640,550,1210,550,6)+lin(640,290,640,550,6)+''.join(caja(690+i*96,550-h,62,h,c,3.4) for i,(h,c) in enumerate(((50,VE),(80,VE),(120,AM),(170,'#ff9a2e'),(236,RJ))))+txt(740,430,'COBRAR',38,'#1c2a4a','#fbf8ee')+txt(820,372,'MÁS',44,RJ,'#fbf8ee')
    s+=caja(150,760,1070,44,MA,4.6)+caja(620,804,130,206,MA2,4)+''.join(forma([(x,690),(x+90,690),(x+96,830),(x-6,830)],'#2b3040',4)+caja(x+36,830,18,150,'#59647c',3)+caja(x-4,972,98,20,'#2b2632',3) for x in(180,370,900,1090))+caja(600,712,110,48,'#fff6e2',3)+_f(elipse(820,742,24,16,14),RJ,3)+caja(480,726,60,34,'#8fdcff',3);return w,s+zoc(w,MA2)
def cafe():
    w=1520;s=caja(20,60,1480,950,'#e8c8a0',5,pol(rec(20,60,1480,560),'#f2dcb8')+pol(rec(20,612,1480,14),MA))+panel(420,110,680,120,'EL DESCANSITO',78,'#fff','#1f7a4a')+''.join(lampara(x,190,46) for x in(220,1300))
    s+=caja(90,330,330,680,'#d81c4a',4.8,pol(rec(370,330,50,680),INK,.2))+txt(255,392,'CAFÉ',60,'#fff')+caja(120,420,220,200,'#2a1a24',4)+txt(230,500,'SOLO: 3 €',34,AM,'#2a1a24')+txt(230,556,'CON VASO: 5 €',30,'#8dff7a','#2a1a24')+caja(150,680,170,130,'#12161f',4)+forma([(208,806),(200,750),(270,750),(262,806)],'#fff',3.4)+caja(200,860,120,60,'#2b2830',3)
    s+=cristal(500,300,460,300,2)+cartel(1040,300,380,280,'#1c4a7a',[('EMPLEADO DEL MES',42,.2,AM),('NADIE',90,.62,'#fff'),('(OTRA VEZ)',34,.86,'#ff8a9a')])
    s+=caja(480,800,1000,210,'#a8602c',4.8)+caja(460,770,1040,40,CR,4.4)+''.join(caja(510+i*160,840,130,140,MA,3.4) for i in range(6))+caja(560,690,120,82,'#8f97a4',3.6)+forma([(760,770),(752,716),(812,716),(804,770)],AM,3.4)+_f(elipse(960,752,70,18,20),'#fff',3.4)+''.join(_f(elipse(930+i*30,738,17,12,12),'#e0a04a',3) for i in range(3))+caja(1180,640,150,130,'#c8ced8',4)+caja(1196,656,90,96,'#2a1a24',3);return w,s+zoc(w)
def atico():
    w=2280;s=caja(20,60,w-40,950,'#5a2430',5.4,clip(rec(20,60,w-40,950),''.join(pol(rec(x,60,34,950),'#6e3040') for x in range(40,w,92))+halo(1140,560,900,'#ffb060',.4)))+caja(20,60,w-40,60,MA2,4.6)+pol(rec(24,108,w-48,10),OR)
    s+=cristal(90,210,520,600,3)+cristal(1670,210,520,600,3)+''.join(columna(x,150,860,84,'#c88a4a') for x in(640,1556))+''.join(lampara(x,170,70) for x in(350,1930))
    s+=halo(1140,330,600,RJ,.4)+panel(790,200,700,170,'LA CUENTA',120,'#fff',RJ)+caja(930,400,420,610,'#fff6e2',4.6,clip(rec(930,400,420,610),pol(rec(1270,400,80,610),'#dcc8a4')))+forma([(930,404)]+[(930+i*35,(388,410)[i%2]) for i in range(13)]+[(1350,404)],'#fff6e2',3.4)
    for i,(a,b) in enumerate((('CAÑAS X 214','856,00'),('PAN','96,00'),('NO COMER PAN','96,00'),('SENTARSE','120,00'),('LEVANTARSE','120,00'),('MIRAR','75,00'),('AIRE','210,00'))):s+=txt(956,468+i*46,a,32,INK,'#fff6e2',an='start')+txt(1326,468+i*46,b,32,INK,'#fff6e2',an='end')
    s+=lin(950,772,1330,772,6)+txt(956,838,'TOTAL',56,RJ,'#fff6e2',an='start')+txt(1326,838,'UF',64,RJ,'#fff6e2',an='end')+txt(1140,904,'PROPINA NO INCLUIDA',32,INK,'#fff6e2')
    for x in(720,1400):s+=''.join(_f(elipse(x+90+(i-(4-j)/2)*44,1000-j*24,30,14,14),('#ffcd46','#f2b52a')[(i+j)%2],3) for j in range(4) for i in range(5-j))
    return w,s+zoc(w)
def torre(): # solo para el mapa: el edificio entero visto desde la calle
    w=760;s=caja(60,60,640,950,'#3a4a78',5.4,pol(rec(560,60,140,950),INK,.22))+''.join(caja(96+i*102,210+j*84,74,54,('#ffd98a','#8fdcff','#26345a','#ffb060')[(i*3+j*5)%4],3) for i in range(6) for j in range(8))+forma([(120,60),(200,-30+40),(560,10),(640,60)],'#2a3860',4.6)+euro(380,110,74)+caja(200,890,360,120,MA,4)+txt(380,962,'BANCO',70,AM);return w,s
for n,q in dict(banco=banco,hall=hall,cajeros=cajeros,boveda=boveda,hueco=hueco,montacargas=montacargas,oficina=oficina,reunion=reunion,cafe=cafe,atico=atico,torre=torre).items():pon('casa_'+n,q())
# ---------- Suelo y borde: mármol a cuadros con alfombra ----------
w,h=1200,480;s=pol(rec(0,0,w,h),'#4a2c34')+pol(rec(0,0,w,84),'#d8ccc2')+pol(rec(0,0,w,11),'#f2ebe2')
for i,x in enumerate(range(0,w,100)):s+=lin(x+50,11,x+34,82,2.2,op=.4)+(pol([(x+50,11),(x+150,11),(x+134,84),(x+34,84)],'#a8949a') if i%2 else '')
s+=pol(rec(0,84,w,30),'#8a6a60')+pol(rec(0,84,w,9),OR)+f'<path d="M0 2H{w}" stroke="{INK}" stroke-width="5"/><path d="M0 84H{w}" stroke="{INK}" stroke-width="3.6"/><path d="M0 114H{w}" stroke="{INK}" stroke-width="3"/>'
for i,x in enumerate(range(0,w,120)):s+=pol([(x+60,170),(x+100,220),(x+60,270),(x+20,220)],'#5e3a42')+pol([(x,320),(x+40,370),(x,420),(x-40,370)],'#5e3a42')+(pol([(x+w-0,320),(x+w+40,370),(x+w,420),(x+w-40,370)],'#5e3a42') if not i else '')
svg('suelo6',w,h,s)
svg('borde6',120,480,_f([(0,0),(98,0),(102,60),(98,480),(0,480)],'#6a5a68',4)+pol(rec(0,0,98,26),'#f2ebe2')+pol(rec(0,26,98,12),OR)+f'<path d="M0 2H98M0 26H98M0 38H99" stroke="{INK}" stroke-width="3.6"/>'+clip(rec(0,42,97,430),''.join(pol(rec(0,y,98,8),'#4a3c4a') for y in range(110,480,74))))
# ---------- Lo que se pisa (en y=30) ----------
def lingotes_(): # 150 de largo por 150 de alto
    s='';L=450
    for j in range(8):
        y=30+j*56.5;n=5 if j%2==0 else 4;a=L/5;x0=20 if j%2==0 else 20+a/2
        for i in range(n):x=x0+i*a;s+=forma([(x+10,y),(x+a-10,y),(x+a,y+56),(x,y+56)],('#ffcd46','#f2b52a','#ffd868')[(i*2+j)%3],3.8,s=pol([(x+16,y+3),(x+a-16,y+3),(x+a-13,y+14),(x+13,y+14)],'#fff0b0')+pol(rec(x,y+42,a,16),'#b87a14',.5))+txt(x+a/2,y+42,'999',20,'#a86a10','#ffe08a',bw=1)
        if j%2:s+=forma([(20+6,y),(20+a/2-3,y),(20+a/2-3,y+56),(20,y+56)],'#e0a42a',3.6)+forma([(20+L-a/2+3,y),(20+L-6,y),(20+L,y+56),(20+L-a/2+3,y+56)],'#e0a42a',3.6)
    return L+40,490,s
svg('lingotes',*lingotes_())
def altillo_(): # 380 de largo por 150: mesas de oficina a lo alto, sobre archivadores
    L=1140;s=''.join(caja(x,86,150,394,'#7a8aa8',4.6,pol(rec(x+118,86,32,394),INK,.2))+''.join(caja(x+14,102+j*92,122,78,'#9aaac8',3.6)+caja(x+52,136+j*92,46,12,'#2b2632',2) for j in range(4)) for x in(60,520,990))+''.join(lin(a,100,b,470,9)+lin(a,100,b,470,5,'#59647c') for a,b in((230,500),(500,230),(690,970),(970,690)))
    return L+40,490,s+caja(20,30,L,30,'#e8d0a8',4.8)+caja(20,60,L,30,MA,4.4)+''.join(lin(x,33,x+16,58,2,op=.4) for x in range(80,L,90))+txt(590,83,'PISAR LAS MESAS: 15 €',26,AM)
svg('altillo',*altillo_())
svg('ascensor',400,330,caja(20,30,360,30,'#c8ced8',4.6)+''.join(pol([(x,32),(x+22,32),(x+6,58),(x-16,58)],AM) for x in range(40,370,44))+caja(40,60,320,150,'#59647c',4.6,pol(rec(290,60,70,150),INK,.22))+caja(66,82,268,104,'#ffe6a0',3.6)+caja(150,100,100,56,'#12161f',3.4)+txt(200,144,'SUBE',36,'#ff9a2e','#12161f')+caja(60,210,280,26,'#3c4458',4)+''.join(_f(elipse(x,222,7,7,10),OR,2.4) for x in range(84,340,58))+forma([(170,236),(230,236),(216,300),(184,300)],'#8f97a4',4)+''.join(lin(172+i*2,250+i*18,228-i*2,250+i*18,4) for i in range(3)))
# Dos plantas de oficina que pasan por detrás del montacargas (se repite cada mitad)
def plantas_():
    w,p=2120,620;s=''
    for j in(0,1,2):
        y=j*p;s+=pol(rec(0,y,w,p),'#2a3154')+''.join(pol(rec(x+20,y+110,w/5-40,330),('#ffcf7a','#3c4880','#8fb8e8','#3c4880','#ffb060')[i],.85)+pol(rec(x+20,y+270,w/5-40,14),'#1c2240')+pol(rec(x+w/10-7,y+110,14,330),'#1c2240') for i,x in enumerate(np.arange(0,w-5,w/5)))+pol(rec(0,y+520,w,100),'#59647c')+pol(rec(0,y+520,w,14),'#8f9cb0')+pol(rec(0,y+604,w,16),'#1c2240')+''.join(pol(rec(x,y+550,60,34),AM) for x in range(40,w,180))
    return w,3*p,s
svg('plantas',*plantas_())
# ---------- Mobiliario ----------
svg('ficus',400,560,'<g transform="translate(80 0)">'+''.join(_f(cr([(120,390),(120+math.cos(a)*60-12,360-math.sin(a)*90),(120+math.cos(a)*r,380-math.sin(a)*r*1.1),(120+math.cos(a)*60+14,390-math.sin(a)*70)],8,True),c,3.4)+lin(120,390,120+math.cos(a)*r*.9,382-math.sin(a)*r,2.4,op=.6) for a,r,c in((.35,100,'#2f8a4a'),(2.8,104,'#2f8a4a'),(.8,190,'#3fa85a'),(2.35,196,'#3fa85a'),(1.2,270,'#2f8a4a'),(1.95,266,'#4fc06a'),(1.57,330,'#3fa85a')))+forma([(50,390),(190,390),(168,552),(72,552)],OR,4.6,s=pol(rec(140,380,60,180),INK,.2))+caja(40,374,160,30,'#f2c45a',4)+'</g>')
svg('catenaria',440,300,''.join(caja(x-9,70,18,200,OR,3.8)+caja(x-34,264,68,22,'#8a621a',3.8)+_f(elipse(x,58,17,17,14),'#ffe08a',3.8) for x in(40,220,400))+''.join(f'<path d="M{a} 84 Q{a+90} 200 {a+180} 84" fill="none" stroke="{INK}" stroke-width="21"/><path d="M{a} 84 Q{a+90} 200 {a+180} 84" fill="none" stroke="{RJ}" stroke-width="13"/>' for a in(40,220)))
svg('fotocopia',380,430,caja(30,150,320,270,'#dfe5ee',4.8,pol(rec(280,150,70,270),INK,.16))+caja(20,120,340,36,'#8f9cb0',4.4)+forma([(40,120),(60,50),(330,30),(340,120)],'#c8ced8',4.4)+caja(60,190,190,46,'#2b3040',3.6)+halo(150,130,120,'#8dffb0',.5)+caja(60,260,250,56,'#9aa6ba',3.6)+caja(60,334,250,56,'#9aa6ba',3.6)+forma([(250,196),(346,214),(336,250),(244,232)],'#fff6e2',3)+caja(270,166,60,26,'#12161f',3)+txt(300,186,'PC',18,'#ff5a4a','#12161f'))
svg('fuente',220,560,caja(40,250,140,300,'#dfe5ee',4.6,pol(rec(146,250,34,300),INK,.16))+forma([(70,250),(66,216),(36,190),(36,50),(54,24),(166,24),(184,50),(184,190),(154,216),(150,250)],'#8fd0ff',4.4,op=.9,s=pol([(56,30),(80,30),(72,200),(48,190)],'#fff',.6)+pol(rec(30,90,160,150),'#4a9ae8',.5))+''.join(_f(elipse(x,y,r,r,10),'#dff5ff',2.2) for x,y,r in((110,130,9),(132,90,6),(96,170,7)))+caja(66,300,88,60,'#2b3040',3.4)+caja(78,312,22,14,AZ,2)+caja(118,312,22,14,RJ,2)+txt(110,430,'1 €',44,RJ,'#fff')+txt(110,466,'EL TRAGO',22,'#1c2a4a','#fff'))
# ---------- Horizonte y cielo: la ciudad de noche desde lo alto ----------
def lejos_():
    w,h=2400,560;s='';q=np.random.default_rng(66)
    for c,a,b,lo,hi in(('#3a3f78',90,150,250,470),('#262c5c',110,190,130,330)):
        x=-40
        while x<w:
            b_=q.uniform(a,b);t=q.uniform(lo,hi);y=h-t;x1=min(x+b_,w+6);s+=caja(x,y,x1-x,t+10,c,3)
            for i in range(int((x1-x-18)/22)):
                for j in range(int((t-20)/30)):
                    if q.random()<.42:s+=pol(rec(x+12+i*22,y+16+j*30,11,15),('#ffd98a','#ffb060','#8fdcff','#ff8ad0')[int(q.integers(4))],.8)
            if q.random()<.35 and x1-x>90:s+=lin((x+x1)/2,y-46,(x+x1)/2,y,5)+_f(elipse((x+x1)/2,y-48,6,6,8),'#ff4a3a',2)
            x=x1
    s+=pol(rec(0,h-60,w,60),'#1a1f48',.6);svg('lejos6',w,h,s)
lejos_()
def cielo_():
    w,h=1920,1080;q=np.random.default_rng(9);s='<defs><linearGradient id="n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0e1236"/><stop offset=".5" stop-color="#3a2a78"/><stop offset=".78" stop-color="#b04a88"/><stop offset="1" stop-color="#ffa060"/></linearGradient></defs>'+f'<rect width="{w}" height="{h}" fill="url(#n)"/>'
    s+=''.join(f'<circle cx="{q.uniform(0,w):.0f}" cy="{q.uniform(0,520):.0f}" r="{q.uniform(1,3.2):.1f}" fill="#fff" opacity="{q.uniform(.3,.9):.2f}"/>' for _ in range(120))+halo(1400,250,330,'#ffe6b0',.55)+_f(elipse(1400,250,104,104,40),'#fff0c8',5)+pol(elipse(1370,220,18,14,12),'#e8cf9a')+pol(elipse(1432,280,26,20,12),'#e8cf9a')+pol(elipse(1440,214,11,9,10),'#e8cf9a')
    for x,y,k,c in((280,640,1.3,'#6a3f8a'),(980,720,1.6,'#8a4a90'),(1640,660,1.1,'#6a3f8a'),(560,470,.8,'#4a3480')):s+=pol(cr([(x-190*k,y),(x-150*k,y-40*k),(x-70*k,y-52*k),(x-20*k,y-84*k),(x+60*k,y-60*k),(x+130*k,y-54*k),(x+200*k,y)],8,True),c,.75)
    svg('cielo6',w,h,s)
cielo_()
