# Decorado de la feria de noche: taquilla, tómbola, churrería, tiro, noria, tren de la bruja y el escenario de DJ Batidora.
from aventura_calle import *
import aventura_calle as A,math
C={};A.C=C;_f=forma
def forma(P,c,w=3,*a,s='',**k):return _f(P,c,w,*a,**k)+(clip(P,s)+_f(P,'none',w,*a,**k) if s else '') # lo de dentro, recortado por la silueta
RS,AZ,AM,VE,MO='#ff3a9a','#2ad8ff','#ffcd46','#8dff7a','#5a34a0'
def zoc(w):return caja(0,H-46,w,46,'#3a2f4c',3.6)+''.join(lin(x,H-44,x,H-4,2,op=.4) for x in range(60,int(w),80))
def rayas(x,y,w,h,a,b,paso=60):return caja(x,y,w,h,a,4,clip(rec(x,y,w,h),''.join(pol(rec(q,y,paso/2,h),b) for q in np.arange(x+paso/2,x+w,paso))+pol(rec(x+w*.88,y,w,h),INK,.18)))
def bombis(P,r=7,c=('#fff6c8','#ffcd46')):return ''.join(pol(elipse(x,y,r*2.1,r*2.1,10),'#ffe08a',.25)+forma(elipse(x,y,r,r,9),c[i%2],1.8) for i,(x,y) in enumerate(P))
def fila(x0,y0,x1,y1,paso=38):n=max(2,int(math.hypot(x1-x0,y1-y0)/paso));return [(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n) for i in range(n+1)]
def neon(x,y,s,t,c,g=0):return halo(x,y-t*.35,t*len(s)*.34,c,.45)+txt(x,y,s,t,'#fff8f0',c,g,t*.17)+txt(x,y,s,t,'none','#1c0d10',g,1.6)
def rotulo(x,y,w,h,s,t,c,b,sub='',tb=INK):return caja(x,y,w,h,b,5)+bombis(fila(x+16,y+14,x+w-16,y+14)+fila(x+16,y+h-14,x+w-16,y+h-14))+txt(x+w/2,y+h*(.58 if sub else .68),s,t,c,tb)+(txt(x+w/2,y+h*.82,sub,t*.34,'#fff',tb) if sub else '')
def volante(x,y,w,h,a,b,n=12): # faldón con ondas
    q=w/n;return ''.join(_f([(x+i*q,y),(x+(i+1)*q,y),(x+(i+1)*q,y+h),(x+(i+.8)*q,y+h+14),(x+(i+.5)*q,y+h+20),(x+(i+.2)*q,y+h+14),(x+i*q,y+h)],(a,b)[i%2],2.8) for i in range(n))
def oso(x,y,k,c):return f'<g transform="translate({x} {y}) scale({k})">'+''.join(_f(elipse(a,b,q,z,12),c,2.6) for a,b,q,z in((-13,-58,8,8),(13,-58,8,8),(-16,-4,8,7),(16,-4,8,7),(0,-18,19,20),(0,-46,18,16)))+pol(elipse(0,-40,7,5,10),'#fff',.8)+pol(elipse(0,-16,10,11,10),'#fff',.55)+''.join(pol(elipse(a,-49,2.4,2.8,6),INK) for a in(-7,7))+'</g>'
COL=('#f2a6c8','#8fb8f2','#ffcd6a','#9ae0a8','#c8a0f0')
def taquilla():
    w=1360;s=rayas(360,330,640,680,'#fff0d4','#e23a5a',92)+forma([(310,340),(680,60),(1050,340)],MO,4.8,s=''.join(pol([(680,60),(310+i*123,340),(371+i*123,340)],AM,.9) for i in range(6)))+volante(330,336,700,40,RS,'#fff0d4',10)
    s+=caja(676,0,8,64,'#d9b24a',2)+forma([(684,2),(760,22),(684,44)],RS,3)+halo(680,620,330,a=.45)+caja(500,480,360,250,'#2a1a3a',4.4,pol(rec(500,480,360,250),'#ffcf7a',.55))+''.join(lin(x,480,x,730,3.4) for x in range(545,860,45))+caja(470,730,420,26,'#d9b24a',3.6)+forma(elipse(680,610,46,52,18),'#e9b48a',3)+_f([(630,590),(640,556),(720,556),(730,590)],'#3a2f4c',3)+lin(662,606,674,612,3)+lin(690,612,702,606,3)+lin(664,640,698,640,3)
    s+=caja(520,790,320,150,'#1c0d10',4)+txt(680,846,'ENTRADA: GRATIS',40,AM)+txt(680,904,'SALIDA: 40 €',44,'#ff8a9a')
    for x,t,c in((40,'NO HAY','#2ab8b0'),(1060,'DEVOLUCIONES','#8a5ad0')):s+=caja(x,560,260,450,c,4,pol(rec(x,560,60,450),INK,.18))+volante(x-14,540,288,34,'#fff0d4',c,6)+txt(x+130,700,t,min(54,260/len(t)*2.0),'#fff')+''.join(oso(x+50+i*80,990,1,COL[(i+(x>500)*2)%5]) for i in range(3))
    s+=rotulo(330,150,700,130,'FERIA DE LOS CABROS',74,'#fff','#b8246a');return w,s+zoc(w)
def tombola():
    w=1500;s=rayas(40,300,1420,710,'#5a2a7a','#6a3a90',110)+caja(110,430,1280,330,'#ffcf7a',4.6,clip(rec(110,430,1280,330),pol(rec(110,430,1280,330),'#ff9a5a',.35)+''.join(oso(170+i*92,560,1.05,COL[i%5])+oso(210+i*92,745,1.25,COL[(i+2)%5]) for i in range(13))+pol(rec(110,560,1280,14),'#7a3a4a')+pol(rec(110,746,1280,14),'#7a3a4a')))
    s+=volante(20,372,1460,54,AM,RS,20)+caja(80,770,1340,34,'#fff0d4',4)+rayas(110,804,1280,206,RS,'#d81c7a',80)+txt(750,920,'SIEMPRE TOCA. OTRO DÍA',78,'#fff')
    s+=forma([(20,300),(120,120),(1380,120),(1480,300)],MO,4.8)+rotulo(260,80,980,200,'TÓMBOLA LA CABRA',128,AM,'#d81c4a','UN PELUCHE Y A CASA. O NO')
    s+=halo(750,600,560,a=.28);return w,s+zoc(w)
def churreria():
    w=1470;s=caja(60,330,1350,600,'#ffcd46',4.8,pol(rec(60,330,1350,600),'#ff9a3a',.18)+pol(rec(60,820,1350,110),'#e8542a'))+forma([(30,330),(110,200),(1360,200),(1440,330)],'#e8542a',4.8)
    s+=halo(560,600,460,a=.4)+caja(150,460,820,270,'#3a2030',4.4,clip(rec(150,460,820,270),pol(rec(150,460,820,270),'#ffcf7a',.6)+''.join(caja(190+i*110,480,8,70,'#8f97a4',2)+''.join(_f(elipse(194+i*110,570+j*26,34,14,14),'#d8943c',3)+_f(elipse(194+i*110,570+j*26,20,5,12),'#3a2030',2) for j in range(4)) for i in range(7))))+caja(120,730,880,34,'#fff0d4',4)+volante(130,420,860,40,'#fff','#e8542a',14)
    s+=caja(1040,440,310,360,'#1c0d10',4.4)+''.join(txt(1066,500+i*62,a,34,'#fff',an='start')+txt(1334,500+i*62,b,34,AM,an='end') for i,(a,b) in enumerate((('CHURRO','2 €'),('PORRA','3 €'),('PORRAZO','GRATIS'),('CHOCOLATE','ESPESO'),('SERVILLETA','5 €'))))
    s+=rotulo(330,120,800,190,'EL CHURRO CHULO',112,'#fff','#8f2a1a','NO LE MIRES A LAS GAFAS')+_f([(250,180),(280,160),(300,20),(276,0),(250,14),(236,150)],'#d8943c',4)+_f([(1200,170),(1230,180),(1262,30),(1238,6),(1212,20)],'#d8943c',4)
    s+=''.join(forma(elipse(x,960,58,58,24),'#2b2830',5)+forma(elipse(x,960,26,26,16),'#b9c4cf',3.4) for x in(270,1190))+lin(1410,900,1470,940,12,'#59607a');return w,s+zoc(w)
def tiro():
    w=1540;s=rayas(40,290,1460,720,'#1f6a6a','#2a8080',120)+caja(110,400,1320,330,'#1a1430',4.6,clip(rec(110,400,1320,330),''.join(_f(elipse(x,y,2.4,2.4,5),'#fff',0) for x,y in zip(R.uniform(120,1420,50),R.uniform(410,560,50)))+forma(elipse(1240,480,40,40,20),'#f2efe0',3)+_f([(90,740),(90,640),(300,600),(560,650),(820,590),(1100,640),(1450,600),(1450,740)],'#2f8a4a',4)))
    for i in range(6):
        x=210+i*220;y=600-(i%2)*70;s+=caja(x-5,y,10,140,'#a8743f',2.4)+(forma(elipse(x,y-10,50,50,22),'#fff',3.4)+forma(elipse(x,y-10,34,34,18),'#e23a4a',2.6)+forma(elipse(x,y-10,16,16,14),AM,2.4) if i%2 else _f([(x-54,y+10),(x-40,y-24),(x-10,y-20),(x+6,y-58),(x+34,y-62),(x+58,y-44),(x+34,y-36),(x+36,y+4),(x+8,y+26),(x-30,y+26)],AM,3.4)+pol(elipse(x+30,y-50,4,4,7),INK))
    s+=volante(20,346,1500,50,'#e23a4a','#fff0d4',22)+caja(80,740,1380,34,'#c08a54',4)+rayas(110,774,1320,236,'#e23a4a','#c42a3a',90)+txt(770,890,'3 TIROS, 5 €. LA MIRA ESTÁ TORCIDA',66,'#fff')+txt(770,948,'(LO SABEMOS)',38,AM)
    for x in(420,980):s+=lin(x,738,x+130,706,10,'#5a3a2a')+lin(x+110,711,x+210,686,6,'#59607a')
    s+=rotulo(330,90,880,190,'TIRO AL PATO',134,'#fff','#1c4a7a','EL PATO TAMBIÉN TIRA');return w,s+zoc(w)
def noria():
    w=2010;cx,cy,r=1005,470,430;s='';
    for a in(-300,300):s+=_f([(cx-26,cy),(cx+26,cy),(cx+a+30,H),(cx+a-30,H)],'#8a5ad0',5)
    s+=lin(cx-200,800,cx+200,800,14,'#8a5ad0')
    for i in range(12):
        t=i*math.pi/6+.2;s+=lin(cx,cy,cx+math.cos(t)*r,cy+math.sin(t)*r,8,(RS,AZ,AM)[i%3])
    s+=''.join(f'<circle cx="{cx}" cy="{cy}" r="{q}" fill="none" stroke="{c}" stroke-width="{g}"/>' for q,g,c in((r,24,INK),(r,16,'#ffcd46'),(r*.62,16,INK),(r*.62,9,'#2ad8ff')))+bombis([(cx+math.cos(t)*r,cy+math.sin(t)*r) for t in np.linspace(0,6.283,49)[:-1]],7)+halo(cx,cy,520,RS,.22)
    for i in range(12):
        t=i*math.pi/6+.2;x,y=cx+math.cos(t)*r,cy+math.sin(t)*r;c=('#ff5a8a','#2ab8d8','#ffb03a','#6ad07a')[i%4];s+=lin(x,y,x,y+22,5)+forma([(x-40,y+30),(x,y+8),(x+40,y+30)],c,3)+_f([(x-34,y+52),(x+34,y+52),(x+26,y+88),(x-26,y+88)],c,3)+lin(x-32,y+30,x-32,y+54,3)+lin(x+32,y+30,x+32,y+54,3)
    s+=forma(elipse(cx,cy,70,70,26),'#d81c7a',5)+forma(elipse(cx,cy,34,34,18),AM,4);return w,s
def bruja():
    w=2160;s=caja(40,300,2080,710,'#2a1f44',4.8,clip(rec(40,300,2080,710),''.join(ladrillo(60,330,2040,660,34,'#8a6ac0',.5) for _ in range(1))))+''.join(caja(x,250,70,60,'#2a1f44',4) for x in range(50,2100,128))
    for x,y in((330,60),(1700,90)):s+=caja(x,y+140,180,810-y,'#3a2c5c',4.6)+forma([(x-30,y+146),(x+90,y-50),(x+210,y+146)],'#5a34a0',4.6)+forma(rec(x+60,y+210,60,90),'#ffcf5a',3.6)+halo(x+90,y+255,110,'#ffcf5a',.5)
    s+=clip(rec(40,300,2080,700),halo(1080,378,700,'#8a4aff',.45))+txt(1080,430,'EL TREN DE LA BRUJA',150,'#fff8f0','#8a4aff',-2,26)+txt(1080,430,'EL TREN DE LA BRUJA',150,'none','#1c0d10',-2,1.6)+txt(1080,500,'LA ESCOBA PEGA DE VERDAD',46,VE)
    for x,c in((220,'#8dff7a'),(1500,'#ff7a4a')):s+=halo(x+220,820,320,c,.4)+_f([(x,1010),(x,720),(x+60,610),(x+220,560),(x+380,610),(x+440,720),(x+440,1010)],'#120a1e',5)+''.join(_f([(x+30+i*76,(690,630,600,600,630)[i]),(x+88+i*76,(650,612,598,612,650)[i]),(x+62+i*76,(760,720,700,720,760)[i])],'#fff6e2',3) for i in range(5))+''.join(_f(elipse(x+q,820,30,34,14),c,3)+pol(elipse(x+q+6,826,9,14,8),INK) for q in(140,300))
    # la bruja y su escoba
    s+='<g transform="translate(130 170) scale(.86)">'+lin(860,850,1340,700,14,'#a8743f')+_f([(1320,720),(1420,640),(1440,690),(1420,740),(1330,730)],'#d8a84a',4)+_f([(1000,820),(1040,640),(1130,640),(1200,800),(1120,850)],'#241a30',4.4)+forma(elipse(1090,620,58,56,20),'#8ac06a',4)+_f([(1140,610),(1190,640),(1136,644)],'#8ac06a',3.4)+_f([(1000,590),(1190,572),(1130,540),(1100,430),(1052,548)],'#241a30',4.4)+pol(elipse(1108,606,7,8,8),INK)+lin(1092,590,1122,598,4)+_f([(1090,650),(1132,646),(1112,668)],'#fff',2.6)+'</g>'
    s+=caja(0,962,w,16,'#8f97a4',3.4)+''.join(caja(x,978,40,32,'#6a4226',2.8) for x in range(10,w,90));return w,s
def escenario():
    w=2280;s=caja(60,120,w-120,H-120,'#1a1230',5,clip(rec(60,120,w-120,H-120),halo(1140,620,900,'#8a2ab8',.6)+''.join(pol([(x,120),(x+30,120),(x+q+150,1010),(x+q-150,1010)],c,.16) for x,q,c in((300,300,RS),(700,-260,AZ),(1100,40,AM),(1560,280,VE),(1940,-320,RS)))))
    s+=caja(20,90,w-40,50,'#59607a',4.4,clip(rec(20,90,w-40,50),''.join(lin(x,92,x+40,138,3)+lin(x+40,92,x,138,3) for x in range(20,w,40))))+''.join(caja(x,90,46,H-90,'#59607a',4.4,clip(rec(x,90,46,H-90),''.join(lin(x,y,x+46,y+40,3)+lin(x+46,y,x,y+40,3) for y in range(90,H,40)))) for x in(20,w-66))
    for x,c in((300,RS),(700,AZ),(1100,AM),(1560,VE),(1940,RS)):s+=forma([(x-22,140),(x+52,140),(x+40,196),(x-10,196)],'#2b2830',3.6)+forma(elipse(x+15,196,26,10,14),c,3)+halo(x+15,204,90,c,.7)
    s+=clip(rec(60,140,w-120,800),halo(1140,300,700,RS,.45))+txt(1140,360,'DJ BATIDORA',190,'#fff8f0',RS,0,32)+txt(1140,360,'DJ BATIDORA',190,'none','#1c0d10',0,1.6)+txt(1140,430,'TERCER DÍA SEGUIDO. SIN DEVOLUCIONES',50,AZ)
    # torres de altavoces
    for x in(130,1810):
        for i,y in enumerate((470,730)):s+=caja(x,y,340,250,'#241c38',4.6)+''.join(forma(elipse(x+q,y+125,r,r,24),'#120a1e',4)+forma(elipse(x+q,y+125,r*.72,r*.72,20),'#3d4468',3)+forma(elipse(x+q,y+125,r*.3,r*.3,14),(RS,AZ)[i],3) for q,r in((100,78),(250,66)))
    # mesa de mezclas
    s+=halo(1140,800,460,AZ,.35)+forma([(700,760),(1580,760),(1640,1010),(640,1010)],'#3a1a6a',5,s=''.join(pol(rec(660+i*82,780+(4-int(abs(i-5.5)))*26,56,240),(RS,AZ,AM,VE)[i%4],.85) for i in range(12)))+caja(680,720,920,44,'#fff0d4',4.4)
    for x in(850,1430):s+=forma(elipse(x,712,110,22,24),'#1a1626',4)+forma(elipse(x,710,34,8,14),RS,3)+lin(x+90,690,x+20,706,6,'#b9c4cf')
    s+=caja(1010,660,260,60,'#241c38',4)+''.join(caja(1026+i*40,672,26,14,(RS,AZ,AM,VE)[i%4],2)+lin(1039+i*40,694,1039+i*40,714,4,'#b9c4cf') for i in range(6))
    s+=lin(1140,446,1140,470,4)+halo(1140,540,190,'#fff',.4)+forma(elipse(1140,540,76,76,26),'#c8d4e8',4.4,s=''.join(pol(rec(1064+a*26,464+b*26,24,24),('#fff','#8fb8e8','#ff9ad0','#a8f0ff')[int(R.integers(4))],.9) for a in range(6) for b in range(6)));return w,s+zoc(w)
for n,q in dict(taquilla=taquilla,tombola=tombola,churreria=churreria,tiro=tiro,noria=noria,bruja=bruja,escenario=escenario).items():pon('casa_'+n,q())
# ---------- Suelo y borde ----------
def suelo_():
    w,h=1200,480;s=pol(rec(0,0,w,h),'#3a2f4c')+pol(rec(0,0,w,84),'#7a5a7a')+pol(rec(0,0,w,11),'#a07a9a')
    for x in range(0,w,100):s+=lin(x+50,11,x+36,82,2.2,op=.5)+(pol([(x+50,11),(x+150,11),(x+136,84),(x+36,84)],'#6a4c6c') if x%200 else '')
    s+=pol(rec(0,84,w,30),'#2a2038')+f'<path d="M0 2H{w}" stroke="{INK}" stroke-width="5"/><path d="M0 84H{w}" stroke="{INK}" stroke-width="3.6"/><path d="M0 114H{w}" stroke="{INK}" stroke-width="3"/>'+bombis([(x,99) for x in range(20,w,40)],6)
    for _ in range(30):x,y=R.uniform(20,w-60),R.uniform(140,h-20);s+=lin(x,y,x+R.uniform(16,50),y+R.normal(0,3),2,op=.4)
    for _ in range(44):x,y=R.uniform(20,w-20),R.uniform(16,300);s+=pol([(x,y),(x+9,y+2),(x+7,y+8),(x-1,y+6)],(RS,AZ,AM,VE)[int(R.integers(4))],.8)
    svg('suelo4',w,h,s)
suelo_()
svg('borde4',120,480,_f([(0,0),(98,0),(102,60),(98,480),(0,480)],'#4a3a5c',4)+pol(rec(0,0,98,20),'#a07a9a')+pol(rec(0,20,98,30),'#2a2038')+f'<path d="M0 2H98M0 20H98M0 50H99" stroke="{INK}" stroke-width="3.6"/>'+bombis([(18,35),(50,35),(82,35)],7)+clip(rec(0,54,97,420),''.join(pol([(0,y),(98,y-60),(98,y-24),(0,y+36)],'#5a4870') for y in range(90,560,84))))
# ---------- Plataformas: se pisa en y=30 ----------
w=360;svg('tramp',w+40,150,_f([(30,46),(w+10,46),(w-6,132),(46,132)],'#241c38',4)+''.join(lin(50+i*52,54,64+i*49,128,4,'#8f97a4') for i in range(6))+caja(20,30,w,20,AZ,4.4,clip(rec(20,30,w,20),''.join(pol([(x,30),(x+24,30),(x+12,50),(x-12,50)],'#fff',.8) for x in range(20,w+40,48))))+''.join(caja(x,52,20,96,'#59607a',3.4) for x in(30,w-10))+txt(w/2+20,108,'¡BOING!',44,AM))
def carpa():
    w=1140;s=''.join(rayas(x,90,34,620,'#fff0d4',RS,0.0001+34) if 0 else caja(x,90,30,624,'#d8c8f0',3.8)+''.join(pol([(x,y),(x+30,y-18),(x+30,y),(x,y+18)],RS) for y in range(120,700,52)) for x in(60,w-50))
    s+=caja(20,30,w,46,MO,4.6)+bombis(fila(44,54,w-4,54,46),7)+volante(20,78,w,44,'#fff0d4',RS,16);svg('carpa',w+40,716,s)
carpa()
def gond():
    w=360;s=_f([(20,30),(w+20,30),(w-20,64),(60,64)],RS,4.4,s='')+pol([(24,52),(w+16,52),(w-20,64),(60,64)],'#a81c64')+bombis([(48+i*38,45) for i in range(9)],6)
    s+=lin(76,64,76,130,7,'#d8c8f0')+lin(w-36,64,w-36,130,7,'#d8c8f0')+_f([(50,128),(w-10,128),(w-40,212),(80,212)],AM,4.4)+pol([(54,138),(w-14,138),(w-18,152),(58,152)],'#e08a1c')+txt(w/2+20,194,('CABINA 13'),38,'#fff');svg('gondola',w+40,220,s)
gond()
# ---------- Mobiliario ----------
svg('poste',300,900,halo(150,86,150,RS,.55)+caja(141,120,18,772,'#6a5a9a',3.6)+''.join(pol([(141,y),(159,y-14),(159,y+4),(141,y+18)],'#fff0d4') for y in range(150,860,54))+caja(120,860,60,34,'#3a2f4c',3.4)+_f([(150+math.cos(i*math.pi/5-1.57)*(74 if i%2==0 else 32),86+math.sin(i*math.pi/5-1.57)*(74 if i%2==0 else 32)) for i in range(10)],AM,4.4)+bombis([(150+math.cos(i*1.2566-1.57)*50,86+math.sin(i*1.2566-1.57)*50) for i in range(5)],6))
svg('globos',300,640,''.join(lin(150,560,x,y+50,2.4) for x,y in((70,150),(150,80),(230,150),(110,250),(195,250)))+''.join(forma(elipse(x,y,46,54,20),c,3.8)+pol(elipse(x-15,y-20,9,14,8),'#fff',.7)+_f([(x-7,y+62),(x+7,y+62),(x,y+50)],c,2.4) for x,y,c in((70,150,'#ff5a8a'),(230,150,'#2ab8d8'),(150,80,AM),(110,250,'#8a5ad0'),(195,250,'#6ad07a')))+_f([(110,560),(190,560),(200,632),(100,632)],'#8f97a4',3.8)+txt(150,612,'5 €',36,'#fff'))
def cab():
    s=caja(192,0,16,560,AM,3.4)+''.join(pol([(192,y),(208,y-12),(208,y+2),(192,y+14)],'#e08a1c') for y in range(20,540,44))+_f([(90,250),(130,226),(236,230),(270,180),(292,120),(330,104),(372,130),(384,166),(350,176),(330,170),(316,230),(300,300),(240,330),(140,330),(96,300)],'#fff0f6',4.6)+_f([(262,190),(284,110),(318,92),(300,150),(290,220)],RS,3.4)+_f([(90,250),(50,270),(40,340),(70,320),(100,290)],RS,3.4)+_f([(150,226),(232,228),(226,290),(156,290)],'#2ab8d8',3.6)+pol(elipse(340,136,6,7,8),INK)
    for P in([(110,310),(80,380),(120,420)],[(140,326),(130,400),(90,440)],[(250,326),(300,380),(280,440)],[(286,306),(350,340),(360,400)]):s+=lin(*P[0],*P[1],17)+lin(*P[1],*P[2],15)+lin(*P[0],*P[1],10,'#fff0f6')+lin(*P[1],*P[2],8,'#fff0f6')
    svg('caballito',420,590,s+forma(elipse(200,570,130,18,20),'#8a5ad0',4))
cab()
svg('vallaf',620,330,''.join(caja(x,40,22,286,'#8a5ad0',3.6)+forma(elipse(x+11,34,17,17,12),AM,3) for x in(6,300,592))+caja(6,100,608,22,'#d8c8f0',3.4)+caja(6,250,608,22,'#d8c8f0',3.4)+''.join(caja(x,122,10,128,'#d8c8f0',2.4) for x in range(60,590,44))+caja(150,140,320,90,'#1c0d10',4)+txt(310,180,'ESTATURA MÍNIMA:',30,'#fff')+txt(310,218,'DOS CERVEZAS',34,AM))
# ---------- Horizonte y cielo ----------
def lejos_():
    w,h=2400,560;r=np.random.default_rng(8);s=''
    pts=[(20,470),(200,470),(260,300),(330,220),(420,300),(500,440),(620,470),(700,360),(790,300),(880,380),(960,470),(1100,470)];s+=''.join(caja(x,y,9,h-y,'#4a3a7a',2) for x,y in((260,300),(330,220),(420,300),(500,440),(700,360),(790,300),(880,380)))+f'<path d="M'+' L'.join(f'{x} {y}' for x,y in pts)+f'" fill="none" stroke="{INK}" stroke-width="17" stroke-linejoin="round"/><path d="M'+' L'.join(f'{x} {y}' for x,y in pts)+'" fill="none" stroke="#ff5aa8" stroke-width="10" stroke-linejoin="round"/>'
    for cx,cy,q,c in((1420,290,190,'#2ad8ff'),(2080,350,130,'#ffcd46')):
        s+=_f([(cx-14,cy),(cx+14,cy),(cx+110,h),(cx+80,h),(cx,cy+60),(cx-80,h),(cx-110,h)],'#4a3a7a',3)+''.join(lin(cx,cy,cx+math.cos(t)*q,cy+math.sin(t)*q,4,c) for t in np.arange(0,6.2,.5236))+f'<circle cx="{cx}" cy="{cy}" r="{q}" fill="none" stroke="{INK}" stroke-width="13"/><circle cx="{cx}" cy="{cy}" r="{q}" fill="none" stroke="{c}" stroke-width="7"/>'+bombis([(cx+math.cos(t)*q,cy+math.sin(t)*q) for t in np.arange(0,6.2,.2618)],6)
    for x,a,b,c,c2 in((20,240,180,'#8a3a7a','#d8a0d0'),(560,260,150,'#3a5a9a','#a0c0f0'),(980,250,210,'#8a4a4a','#f0c0a0'),(1640,280,170,'#5a3a9a','#c0a0f0'),(2150,230,150,'#8a3a7a','#d8a0d0')):
        y=h-b;s+=caja(x+20,y+50,a-40,b,c2,3,clip(rec(x+20,y+50,a-40,b),''.join(pol(rec(q,y+50,20,b),c) for q in np.arange(x+20,x+a,40))))+forma([(x,y+56),(x+a/2,y-60),(x+a,y+56)],c,3.4,s=''.join(pol([(x+a/2,y-60),(x+i*a/3,y+56),(x+i*a/3+a/6,y+56)],c2) for i in range(3)))+caja(x+a/2-2,y-96,4,38,INK,1)+_f([(x+a/2+2,y-96),(x+a/2+34,y-86),(x+a/2+2,y-76)],AM,2)
    s+=caja(-4,h-40,w+8,48,'#2a1f4c',3);svg('lejos4',w,h,s)
lejos_()
def cielo_():
    w,h=1920,1080;r=np.random.default_rng(6)
    s='<defs><linearGradient id="n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#160f34"/><stop offset=".5" stop-color="#3a2270"/><stop offset=".8" stop-color="#a03a90"/><stop offset="1" stop-color="#ff7a8a"/></linearGradient></defs>'+f'<rect width="{w}" height="{h}" fill="url(#n)"/>'
    s+=''.join(pol([(x-12,1080),(x+12,1080),(x+q+90,0),(x+q-90,0)],c,.13) for x,q,c in((300,260,'#ff9ad0'),(760,-300,'#8fdcff'),(1240,340,'#ffe08a'),(1650,-240,'#c8a0ff')))
    s+=''.join(f'<circle cx="{r.uniform(0,w):.0f}" cy="{r.uniform(0,640):.0f}" r="{r.uniform(1,3.2):.1f}" fill="#fff6e0" opacity="{r.uniform(.4,1):.2f}"/>' for _ in range(140))
    for x,y,k,c in((420,360,120,'#ffcd46'),(1010,250,150,'#ff5aa8'),(1560,400,130,'#2ad8ff')):s+=halo(x,y,k*1.5,c,.3)+''.join(f'<path d="M{x+math.cos(t)*k*.35:.0f} {y+math.sin(t)*k*.35:.0f}L{x+math.cos(t)*k:.0f} {y+math.sin(t)*k:.0f}" stroke="{c}" stroke-width="6" stroke-linecap="round" opacity=".85"/><circle cx="{x+math.cos(t)*k*1.12:.0f}" cy="{y+math.sin(t)*k*1.12:.0f}" r="5" fill="#fff6e0"/>' for t in np.arange(0,6.2,.449))
    svg('cielo4',w,h,s)
cielo_()
