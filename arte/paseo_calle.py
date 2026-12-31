# Decorado del paseo marítimo: hotel, heladería, casetas, chiringuito, lonja y la terraza de Gordzilla. Usa las herramientas de aventura_calle.py.
from aventura_calle import *
import aventura_calle as A,math
C={};A.C=C;CIE,CIE2='#8fd0e8','#5fa8cc'
def zoc(w,c='#d9c3a0'):return caja(0,H-50,w,50,c,3.6)+''.join(lin(x,H-48,x,H-4,2,op=.4) for x in range(70,int(w),90))
def cristal(x,y,w,h,m='#f6f1e6',c=CIE2,b=9):return caja(x-b,y-b,w+2*b,h+2*b,m,3.2)+caja(x,y,w,h,c,2.8,clip(rec(x,y,w,h),pol(rec(x,y,w,h*.4),CIE)+pol([(x+w*.12,y),(x+w*.4,y),(x+w*.1,y+h),(x-w*.18,y+h)],'#fff',.4)))+lin(x+w/2,y,x+w/2,y+h,3.4)
def tabla(x,y,w,h,c,c2,paso=34,v=1):return caja(x,y,w,h,c,4,clip(rec(x,y,w,h),''.join((pol(rec(q,y,paso*.5,h),c2,.6)+lin(q,y,q+R.normal(0,1.4),y+h,1.8,op=.5)) if v else (pol(rec(x,q,w,paso*.4),c2,.6)+lin(x,q,x+w,q+R.normal(0,1.4),1.8,op=.5)) for q in np.arange((x if v else y)+paso,(x+w if v else y+h),paso))))
def rotulo(x,y,w,h,s,t,c,b,sub='',tb=INK):return caja(x,y,w,h,b,4.6)+txt(x+w/2,y+h*(.6 if sub else .7),s,t,c,tb)+(txt(x+w/2,y+h*.88,sub,t*.36,'#fff',tb) if sub else '')
_f=forma
def forma(P,c,w=3,*a,s='',**k):return _f(P,c,w,*a,**k)+(clip(P,s)+_f(P,'none',w,*a,**k) if s else '') # lo de dentro, recortado por la silueta
def copa(x,y,r,al,a,b,n=6,w=3.6): # tela de una sombrilla: y es lo más alto
    P=[(x+r*math.cos(t),y+al-al*math.sin(t)**.8) for t in np.linspace(math.pi,0,21)];q=2*r/n;F=[(x+r-q*(i+.5*k),y+al+(9 if k==1 else 0)*r/150) for i in range(n) for k in(0,1)]
    g=''.join(pol([(x+(u-x)*.02,y-2),(x+(v-x)*.02,y-2)]+[(x+(v-x)*math.sin(t),y+(al+14)*(1-math.cos(t))) for t in np.linspace(.1,1.57,9)]+[(x+(u-x)*math.sin(t),y+(al+14)*(1-math.cos(t))) for t in np.linspace(1.57,.1,9)],(a,b)[i%2]) for i,(u,v) in enumerate((x-r+i*q,x-r+(i+1)*q) for i in range(n)))
    return forma(P+F,b,w,s=g)
def parasol(x,y,k,a,b):t=y-250*k;return caja(x-5,t,10,250*k,'#f4ead4',2.8)+copa(x,t-64*k,150*k,84*k,a,b)+forma(elipse(x,t-66*k,8*k,9*k,8),b,2.4)
def palmera(x,y,h,k=1):
    s='';n=int(h/34)
    for i in range(n):q=y-i*h/n;d=math.sin(i/n*1.6)*46*k;s+=forma([(x+d-17*k+i*.4,q),(x+d+17*k-i*.4,q),(x+d+21*k-i*.4,q-h/n-3),(x+d-21*k+i*.4,q-h/n-3)],('#a8743f','#8f5f32')[i%2],2.8)
    X,Y=x+math.sin(1.6)*46*k,y-h
    for a,l,c in((-.2,170,'#2f8f4a'),(3.34,170,'#2f8f4a'),(-.75,175,'#46ae58'),(3.9,175,'#46ae58'),(-1.3,150,'#2f8f4a'),(4.45,150,'#46ae58'),(.35,140,'#46ae58'),(2.8,140,'#2f8f4a')):
        l*=k;P=[(X+math.cos(a)*l*t,Y+math.sin(a)*l*t+90*k*t*t) for t in np.linspace(0,1,7)];up=[(p[0],p[1]-20*k*math.sin(math.pi*min(1,i/6+.12))) for i,p in enumerate(P)];dn=[(p[0],p[1]+(24 if i%2 else 7)*k*(1-i/7)) for i,p in enumerate(P)];s+=forma(up+dn[::-1],c,3)+lin(P[0][0],P[0][1],P[4][0],P[4][1],1.8,op=.5)
    return s+''.join(forma(elipse(X+a*k,Y+b*k,14*k,15*k,10),'#6a4226',2.6) for a,b in((-13,12),(13,14),(0,24)))
def hotel():
    w=1500;s=caja(3,90,w-6,H-90,'#fdf3df',4.4,clip(rec(3,90,w-6,H-90),pol(rec(w*.9,0,w,H),'#e0c9a8',.8)))+caja(-10,66,w+20,34,'#ff8a6a',4)
    s+=rotulo(330,0,840,92,'HOTEL TODO EXCLUIDO',70,'#fff','#1f7f9a')
    for r in range(2):
        y=160+r*230
        for i in range(6):
            x=60+i*236;c=('#ff8a6a','#ffd05a','#5cc0b0')[(i+r)%3];s+=cristal(x+20,y,160,140,'#fff')+caja(x,y+104,200,72,c,3.4,clip(rec(x,y+104,200,72),''.join(pol(rec(q,y+104,16,72),'#fff',.55) for q in np.arange(x+16,x+200,40))))+caja(x-6,y+94,212,14,'#fff',3)
            if (i*3+r)%4==1:s+=forma([(x+40,y+98),(x+100,y+98),(x+106,y+164),(x+70,y+158),(x+34,y+166)],('#ff5a8a','#2f7ac8')[r],2.8)
            if (i*5+r)%7==2:s+=forma(elipse(x+130,y+66,20,22,14),'#ef6a5a',2.8)+forma([(x+100,y+100),(x+106,y+84),(x+154,y+84),(x+160,y+100)],'#ef6a5a',2.8)+caja(x+112,y+58,36,11,INK,1)
    s+=caja(500,640,500,370,'#bfe6f2',4.4,clip(rec(500,640,500,370),pol([(560,640),(680,640),(560,1010),(440,1010)],'#fff',.5)))+lin(750,640,750,1010,4.6)+toldo(470,604,560,50,'#ff8a6a','#fff')+txt(626,800,'EMPUJE',34,'#1f7f9a','#fff',bw=5)+txt(874,800,'TIRE',34,'#1f7f9a','#fff',bw=5)
    s+=caja(110,680,280,230,'#fff',3.8)+txt(250,740,'PISCINA:',44,INK,'#fff',bw=1)+txt(250,800,'EL MAR',56,'#1f7f9a','#fff',bw=1)+txt(250,860,'(COBRAMOS IGUAL)',28,INK,'#fff',bw=1)
    s+=cristal(1110,690,290,200)+''.join(caja(x,900,86,60,'#c8743f',3)+''.join(forma([(x+43,906),(x+43+a,840-b),(x+53+a*.6,850-b)],'#3f9a4a',2.6) for a,b in((-46,0),(-18,30),(18,34),(48,4))) for x in(440,974));return w,s+zoc(w)
def heladeria():
    w=1340;s=caja(3,170,w-6,H-170,'#ffc4d4',4.4,clip(rec(3,170,w-6,H-170),pol(rec(w*.88,0,w,H),'#e893ae',.7)+''.join(pol(rec(x,170,40,H),'#fff',.35) for x in range(30,w,120))))+caja(-10,150,w+20,36,'#fff',4)
    s+=forma([(560,330),(780,330),(670,560)],'#e0a050',4.4,s=''.join(lin(560+i*34,330,640+i*20,540,2.4)+lin(780-i*34,330,700-i*20,540,2.4) for i in range(6)))+forma(elipse(610,270,80,76,22),'#ff7aa0',4.4)+forma(elipse(730,270,80,76,22),'#8fe0c8',4.4)+forma(elipse(670,180,82,78,22),'#fff0c0',4.4)+forma(elipse(690,92,18,18,12),'#e23a4a',3)+lin(692,76,712,48,3.4)
    s+=rotulo(60,230,470,150,'EL CUCURUCHO',74,'#fff','#e2527a','SE DERRITE PRONTO. COMO TÚ')+rotulo(850,230,430,150,'32 SABORES',74,'#e2527a','#fff0c0','QUEDAN DOS',)
    s+=toldo(70,560,1200,64,'#5cc0b0','#fff')+caja(70,640,820,220,'#7a3a5a',4,clip(rec(70,640,820,220),pol(rec(70,640,820,80),'#ffe0b0',.7)+''.join(caja(100+i*130,690,90,110,'#fff',2.6)+forma(elipse(145+i*130,690,44,28,14),c,2.8) for i,c in enumerate(('#ff7aa0','#8fe0c8','#c89058','#fff0c0','#9a6ad0','#ffd05a')))))+caja(50,850,860,34,'#fff',3.6)+tabla(70,884,820,126,'#5cc0b0','#4aa898',44)
    s+=puerta(990,680,190,330,'#fff',1)+txt(1085,660,'CON LECHE',30,'#fff')+txt(480,936,'NO SE FÍA NI EN VERANO',40,'#fff');return w,s+zoc(w)
def casetas():
    w=1560;s='';L=[('#ff6a5a','#fff'),('#2f8fc0','#fff'),('#ffc83a','#fff'),('#46ae7a','#fff'),('#e2527a','#fff')]
    N=['OCUPADO','ELLOS','ELLAS','CABROS','ROTO']
    for i,(c,c2) in enumerate(L):
        x=30+i*304;s+=tabla(x,420,260,560,c,c2,43)+forma([(x-26,430),(x+130,290),(x+286,430)],c,4.4)+forma([(x+20,416),(x+130,320),(x+240,416)],'#fff6e2',3)+forma(elipse(x+130,380,22,22,14),c,3)
        s+=caja(x+46,560,168,420,'#fff6e2',3.8,''.join(lin(x+54,y,x+206,y,2,op=.5) for y in range(600,960,34)))+caja(x+58,600,144,60,c,3)+txt(x+130,642,N[i],34,'#fff')+forma(elipse(x+194,790,8,8,8),'#d9b24a',2.4)
        if i==0:s+=''.join(forma(elipse(x+q,990,20,10,12),'#ef9a7a',2.4) for q in(96,150))
        if i==3:s+=forma([(x+60,690),(x+150,686),(x+156,790),(x+110,776),(x+56,794)],'#5cc0b0',2.8)
    return w,s+tabla(0,972,w,38,'#c9a06a','#b98a5c',60)
def chiringuito():
    w=1500;s=''.join(tabla(x,300,34,700,'#a8743f','#8f5f32',17) for x in(90,480,1000,1380))
    s+=caja(110,560,1280,240,'#3a2a34',4,clip(rec(110,560,1280,240),pol(rec(110,560,1280,120),'#7a4a34',.8)+''.join(caja(150+i*52,600+(i%3)*4,26,76,c,2.4)+caja(157+i*52,582+(i%3)*4,12,22,c,2) for i,c in enumerate(['#4f8a45','#c8502a','#d9a23a','#2f7a8a','#b3223a','#e9dcc0']*4))+caja(110,676,1280,12,'#a8743f',2.6)))
    s+=forma([(-10,330),(130,110),(1370,110),(1510,330),(1480,380),(20,380)],'#d8a84a',4.8,s=''.join(lin(q,120,q+(q-750)*.16+R.normal(0,8),384,2.2,op=.55) for q in np.arange(20,1490,24))+''.join(pol(rec(-20,y,1540,18),'#b98230',.55) for y in(180,250,320)))+''.join(forma([(x,372),(x+36,372),(x+18,420+R.uniform(0,20))],'#d8a84a',2.6) for x in range(20,1470,36))
    s+=rotulo(380,150,740,170,'LA GAMBA TRISTE',98,'#ffcd46','#1f6a7f','DESDE QUE VINO EL LAGARTO')
    s+=caja(70,790,1360,36,'#e0b070',4)+tabla(90,826,1320,184,'#2f9ab0','#247f94',50)
    s+=''.join(caja(x-34,890,68,16,'#fff6e2',3)+lin(x-20,906,x-30,1008,5)+lin(x+20,906,x+30,1008,5) for x in(250,560,900,1230))+caja(610,590,300,180,'#1c0d10',4)+txt(760,634,'HOY',36,'#fff')+txt(760,684,'BRAVAS: AGOTADAS',34,'#ff9a7a')+txt(760,730,'TODO: AGOTADO',34,'#ff9a7a')
    s+=lin(40,420,1460,420,3,cu=.03)+''.join(forma(elipse(80+i*96,446+math.sin(i/14*3.14)*30,13,15,10),('#ffcd46','#ff6a5a','#5cc0b0')[i%3],2.4) for i in range(15));return w,s
def socorro():
    w=440;s=lin(90,560,30,1008,16,'#e0b070')+lin(350,560,410,1008,16,'#e0b070')+lin(70,760,380,900,9,'#e0b070')+lin(370,760,60,900,9,'#e0b070')
    s+=caja(50,300,340,230,'#ff6a5a',4.4)+caja(100,340,240,130,CIE,3.4,clip(rec(100,340,240,130),pol([(140,340),(200,340),(140,470),(80,470)],'#fff',.45)))+forma([(20,310),(220,200),(420,310)],'#fff6e2',4.4)+caja(20,526,400,34,'#fff6e2',4)+caja(212,70,12,140,'#a8743f',2.8)+forma([(224,76),(360,96),(350,120),(362,146),(224,140)],'#e23a4a',3.4)
    s+=forma(elipse(220,420,58,58,22),'#fff',4)+forma(elipse(220,420,30,30,18),'#ff6a5a',3.4)+txt(220,515,'SOCORRISTA: DE BAÑO',29,'#fff');return w,s
def lonja():
    w=1980;s=caja(3,190,w-6,H-190,'#e6eef2',4.4,clip(rec(3,190,w-6,H-190),''.join(lin(0,y,w,y,1.8,'#8fb0c0',.7) for y in range(220,H,46))+''.join(lin(x+(y//46%2)*40,y,x+(y//46%2)*40,y+46,1.8,'#8fb0c0',.7) for y in range(220,H,46) for x in range(0,w,80))+pol(rec(0,820,w,200),'#2f8fc0',.8)))+forma([(-16,210),(180,70),(w-180,70),(w+16,210)],'#2f8fc0',4.6,s=''.join(lin(x,60,x+(x-w/2)*.16,220,2.2,op=.5) for x in range(0,w,38)))
    s+=rotulo(520,110,940,170,'LONJA DEL PUERTO',112,'#fff','#1c4a6a','PESCADO FRESCO. ALGUNO, AÚN CON GANAS DE BRONCA')
    for x in(110,1330):
        s+=caja(x,470,560,430,'#1c3a4c',4.4,clip(rec(x,470,560,430),pol(rec(x,470,560,150),'#ffe0a0',.35)+''.join(forma([(x+30+i*88,620),(x+66+i*88,560),(x+86+i*88,620),(x+66+i*88,690)],('#ff9a7a','#b9c4cf','#8fb0cc')[i%3],2.8)+lin(x+66+i*88,480,x+66+i*88,562,2.4,'#fff') for i in range(6))))
        s+=forma([(x-20,760),(x+580,760),(x+610,850),(x-50,850)],'#dff5ff',4,s=''.join(forma(elipse(x+20+i*66,804+(i%2)*14,38,13,14),('#8fb0cc','#ff8a6a','#b9c4cf')[i%3],2.6)+pol(elipse(x+42+i*66,800+(i%2)*14,3,3,6),INK) for i in range(9)))+toldo(x-10,430,580,52,'#2f8fc0','#fff')+tabla(x-20,850,600,150,'#c9a06a','#b98a5c',70,0)
    s+=portal_(760,520,480,480)+caja(960,330,90,60,'#fff',3)+txt(1005,372,'24 H',36,'#e23a4a','#fff',bw=1);return w,s+zoc(w,'#8fb0c0')
def portal_(x,y,w,h):return caja(x-18,y-18,w+36,h+18,'#1c4a6a',4)+persiana(x,y,w,h,'#c4d4dc',txt(x+w/2,y+190,'CERRADO POR',56,'#e23a4a','#fff')+txt(x+w/2,y+270,'LAGARTO',88,'#e23a4a','#fff'))
def terraza():
    w=2280;s=tabla(60,230,w-120,H-230,'#f2dfb8','#e0c890',60)
    s+=''.join(tabla(x,200,40,H-200,'#fff','#e6e0d4',20) for x in(60,760,1480,w-100))+tabla(30,170,w-60,46,'#fff','#e6e0d4',90)
    s+=''.join(caja(x,216,22,30,'#e0b070',2.6) for x in range(90,w-90,70))+rotulo(700,20,880,170,'LA MAREA',140,'#fff','#e2527a','TAPAS CON VISTAS A GORDZILLA')
    for x,W in((130,600),(1540,600)):s+=caja(x,320,W,330,CIE,4.4,clip(rec(x,320,W,330),pol(rec(x,490,W,170),'#2f9ccc')+''.join(lin(x+R.uniform(0,W-60),y,x+R.uniform(60,W),y,2.4,'#fff',.6) for y in range(510,640,24))+forma([(x+260,500),(x+380,500),(x+360,530),(x+280,530)],'#fff',2.6)+forma([(x+316,496),(x+316,400),(x+376,490)],'#ff8a6a',2.6)))
    s+=caja(840,330,600,420,'#1c0d10',5)+txt(1140,400,'LA CUENTA DEL LAGARTO',48,'#ffcd46')
    for i,(a,b) in enumerate((('212 BRAVAS','S/P'),('96 CAÑAS','S/P'),('1 MESA (COMIDA)','S/P'),('PAN','18 €'))):s+=txt(880,462+i*62,a,44,'#fff',an='start')+txt(1400,462+i*62,b,44,'#ff9a7a',an='end')
    s+=lin(880,680,1400,680,4,'#fff')+txt(1140,732,'PAGA JANO',44,'#8dff7a')
    s+=lin(70,240,w-70,240,3,cu=.02)+''.join(halo(110+i*84,274,60,a=.4)+forma(elipse(110+i*84,272+math.sin(i/25*3.14)*22,11,14,10),'#ffe6a8',2.4) for i in range(25))
    for x in(280,1800,2090):
        for i in range(9):s+=caja(x-60+(i%2)*8,990-i*20,120,9,'#fff',2.4)
        s+=''.join(forma(elipse(x+90+i*36,1000-(i%2)*10,17,9,10),('#c8743f','#ff6a5a')[i%2],2.4) for i in range(2))
    s+=parasol(560,1005,1.25,'#ff6a5a','#fff')+caja(470,860,180,16,'#fff',3.4)+lin(560,876,560,1004,8)
    s+=caja(960,790,360,190,'#5cc0b0',4.4)+caja(940,770,400,30,'#fff',3.6)+txt(1140,884,'BARRA LIBRE*',58,'#fff')+txt(1140,938,'*PARA ÉL',30,'#fff');return w,s+zoc(w)
for n,q in dict(hotel=hotel,heladeria=heladeria,casetas=casetas,chiringuito=chiringuito,socorro=socorro,lonja=lonja,terraza=terraza).items():pon('casa_'+n,q())
# ---------- Suelo y borde ----------
def suelo_():
    w,h=1200,480;s=pol(rec(0,0,w,h),'#e6c98e')+pol(rec(0,0,w,84),'#f2e4c8')+pol(rec(0,0,w,12),'#fffaf0')
    for i in range(6):x=i*200;s+=f'<path d="M{x} 62 Q{x+50} 28 {x+100} 48 Q{x+150} 68 {x+200} 34 L{x+200} 50 Q{x+150} 84 {x+100} 64 Q{x+50} 44 {x} 78Z" fill="#3f9ab8"/>'+lin(x+100,12,x+88,82,2,op=.4)
    s+=pol(rec(0,84,w,34),'#c9a56a')+f'<path d="M0 2H{w}" stroke="{INK}" stroke-width="5"/><path d="M0 84H{w}" stroke="{INK}" stroke-width="3.6"/><path d="M0 118H{w}" stroke="{INK}" stroke-width="2.6"/>'
    for _ in range(60):x,y=R.uniform(10,w-50),R.uniform(135,h-20);s+=pol(elipse(x,y,R.uniform(3,9),R.uniform(2,4),8),('#cfa968','#f6e2b4')[int(R.integers(2))])
    for x,y,a in((180,200,-20),(700,170,15)):s+=forma([(x+math.cos(math.radians(a+i*36))*(26 if i%2==0 else 11),y+math.sin(math.radians(a+i*36))*(17 if i%2==0 else 7)) for i in range(10)],'#ff8a5a',2.6)
    for x,y in((420,230),(980,240)):s+=forma([(x-20,y+8),(x-22,y-8),(x-8,y-18),(x+8,y-18),(x+22,y-8),(x+20,y+8)],'#ffd8d0',2.6)+''.join(lin(x,y+6,x+q,y-15,1.6) for q in(-12,0,12))
    svg('suelo3',w,h,s)
suelo_()
svg('borde3',120,480,forma([(0,0),(98,0),(102,60),(98,480),(0,480)],'#c9b08a',4)+pol(rec(0,0,98,22),'#fffaf0')+pol(rec(0,22,98,30),'#3f9ab8')+f'<path d="M0 2H98M0 22H98M0 52H99" stroke="{INK}" stroke-width="3.6"/>'+''.join(lin(6,y,92,y+R.normal(0,3),2.4,op=.5)+lin(20+(y//54%2)*36,y,20+(y//54%2)*36,y+54,2.2,op=.5) for y in range(106,470,54))+forma(elipse(108,96,16,24,12),INK,2)+caja(80,86,26,14,'#8f97a4',2.8))
# ---------- Plataformas: se pisa en y=30 ----------
def somb():
    w=390;x=w/2+20;s=caja(x-7,40,14,190,'#fff6e2',3.2)
    s+=copa(x,29,w/2,72,'#e2527a','#fff')
    svg('sombrilla',w+40,240,s+forma(elipse(x,24,10,9,10),'#ffcd46',3))
somb()
def perg():
    w=1140;s=''.join(tabla(x,60,30,654,'#fffaf0','#d9d0c0',15)+lin(x+15,150,x+(90 if x<600 else -60),64,12,'#fffaf0') for x in(80,w-70))
    s+=tabla(20,30,w,34,'#fffaf0','#d9d0c0',90)+''.join(caja(x,22,20,56,'#e0b070',2.8) for x in range(40,w,74))
    for x in np.arange(50,w,34):y=74+R.uniform(0,20);s+=forma(elipse(x,y,20,13,9),('#46ae58','#2f8f4a','#5cc070')[int(R.integers(3))],2.2)
    for x in np.arange(70,w,58):y=88+R.uniform(0,26);s+=''.join(forma(elipse(x+a,y+b,8,8,8),('#e2527a','#ff8ab0')[(a+b)%2],1.9) for a,b in((0,0),(11,5),(3,12)))
    svg('pergola',w+40,712,s)
perg()
def barca_():
    w=450;s=forma([(8,58),(24,30),(w+16,30),(w+32,58),(w-6,170),(70,170)],'#fff',4.6,s=pol([(0,96),(w+60,96),(w+20,130),(30,130)],'#e23a4a')+pol([(0,130),(w+60,130),(w,180),(40,180)],'#1f7f9a'))+tabla(16,26,w+8,22,'#e0b070','#c9954f',46)+txt(w/2+20,88,'LA RESACA',38,'#1c4a6a','#fff',bw=1)+''.join(forma(elipse(x,152,17,17,14),'#2b2830',3.4)+pol(elipse(x,152,7,7,10),'#e6c98e') for x in(120,370));svg('barca',w+40,184,s)
barca_()
def boya_():
    w=270;x=w/2+20;s=forma([(x-52,90),(x+52,90),(x+66,560),(x-66,560)],'#5cc8ec',4)+pol([(x-46,92),(x-18,92),(x-26,556),(x-60,556)],'#2f9ccc')+''.join(lin(x+a,y,x+a+R.normal(0,4),y+60,6,'#d8f6ff') for a,y in((8,130),(30,210),(-4,290),(22,370),(4,460)))+''.join(forma(elipse(x+a,104+b,30,17,12),'#eafaff',3) for a,b in((-60,4),(60,4),(-24,12),(26,12)))
    s+=forma(elipse(x,62,w/2,36,26),'#ff8ab8',4.6,s=pol(elipse(x,80,w/2,26,20),'#d85a90',.8)+''.join(pol(rec(x+a,y,20,7),c) for a,y,c in((-96,44,'#fff'),(-50,66,'#ffcd46'),(-10,38,'#5cc0b0'),(40,68,'#fff'),(80,46,'#ffcd46'),(-120,62,'#5cc0b0'))))+forma(elipse(x,46,54,9,18),'#a83a6a',3.2);svg('boya',w+40,566,s)
boya_()
# ---------- Mobiliario ----------
svg('palmera',420,860,palmera(170,852,600,1.05)+forma(elipse(170,850,60,14,14),'#d9b878',3))
def tab():
    s=''
    for i,(x,c,c2,g) in enumerate(((60,'#ff6a5a','#fff',-5),(150,'#2f9ab0','#ffcd46',0),(240,'#ffcd46','#e2527a',5))):s+=f'<g transform="rotate({g} {x} 440)">'+forma([(x,40),(x+36,150),(x+38,320),(x+20,444),(x-20,444),(x-38,320),(x-36,150)],c,4)+pol([(x-6,70),(x+6,70),(x+8,440),(x-8,440)],c2)+f'</g>'
    svg('tablas',320,450,'<g transform="translate(6 0)">'+s+caja(6,360,298,24,'#a8743f',3.4)+'</g>')
tab()
svg('hamaca',440,250,lin(70,240,190,130,15)+lin(70,240,190,130,9,'#e0b070')+lin(200,240,90,150,15)+lin(200,240,90,150,9,'#e0b070')+forma([(20,40),(66,30),(190,160),(400,160),(410,186),(176,190)],'#2f9ab0',4,s=''.join(lin(x,20,x+60,200,10,'#fff',.8) for x in range(0,420,50)))+lin(370,186,390,240,15)+lin(370,186,390,240,9,'#e0b070')+forma([(250,160),(330,150),(352,176),(330,214),(262,206)],'#ffcd46',2.8))
svg('ducha',200,760,caja(84,60,20,680,'#b9c4cf',3.4)+caja(84,52,86,18,'#b9c4cf',3.4)+forma([(142,70),(182,70),(196,100),(128,100)],'#8f97a4',3.4)+''.join(lin(136+i*13,112,132+i*13,150+i%2*20,3,'#5cc8ec') for i in range(5))+caja(74,330,40,30,'#e23a4a',3)+caja(30,735,130,20,'#c9b08a',3.4)+caja(20,400,150,74,'#fff',3.2)+txt(95,432,'AGUA FRÍA',28,'#1f7f9a','#fff',bw=1)+txt(95,464,'SIEMPRE',28,'#1f7f9a','#fff',bw=1))
# ---------- Horizonte y cielo ----------
def lejos_():
    w,h=2400,560;m=250;s=forma([(30,m+6),(150,170),(330,90),(520,160),(760,110),(960,m+6)],'#7fa8c4',3,True)+forma([(1500,m+6),(1660,170),(1820,130),(2060,190),(2230,140),(2370,m+6)],'#7fa8c4',3,True)
    r=np.random.default_rng(4)
    for x in range(180,860,44):b=r.uniform(26,86);s+=caja(x,m-b,36,b+6,('#fff6e2','#ffd8c0','#f4e2c4')[int(r.integers(3))],2.2)+''.join(pol(rec(x+q,m-b+z,6,8),'#5fa8cc') for q in(8,21) for z in np.arange(10,b-8,16))
    s+=pol(rec(0,m,w,h),'#3fa8cc')+pol(rec(0,m+90,w,h),'#2f96c0')+pol(rec(0,m+200,w,h),'#2788b4')+f'<path d="M0 {m}H{w}" stroke="{INK}" stroke-width="3"/>'
    for _ in range(90):x,y=r.uniform(0,w-90),m+14+r.uniform(0,1)**1.3*280;s+=lin(x,y,x+r.uniform(20,80),y,2.6,'#d8f6ff',.7)
    for x,y,k,c in((1140,m+26,1,'#ff8a6a'),(1360,m+60,1.4,'#fff'),(2010,m+36,1.1,'#ffcd46'),(420,m+70,1.5,'#e2527a')):s+=forma([(x-34*k,y),(x+38*k,y),(x+26*k,y+17*k),(x-24*k,y+17*k)],'#fff',2.8)+forma([(x,y-4),(x,y-84*k),(x+44*k,y-8)],c,2.8)+forma([(x-5,y-4),(x-5,y-66*k),(x-30*k,y-8)],'#fff6e2',2.6)
    svg('lejos3',w,h,s)
lejos_()
def cielo_():
    w,h=1920,1080
    s='<defs><linearGradient id="n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3fa0d8"/><stop offset=".5" stop-color="#62bbe4"/><stop offset=".72" stop-color="#b8e4ee"/><stop offset=".86" stop-color="#ffe6b8"/><stop offset="1" stop-color="#ffc08a"/></linearGradient></defs>'+f'<rect width="{w}" height="{h}" fill="url(#n)"/>'
    s+=halo(1380,430,460,'#fff6c8',.95)+forma(elipse(1380,430,84,84,30),'#fff2a8',4)
    for x,y,k in((230,300,1.5),(800,190,1.1),(1130,560,1.2),(1700,250,1.4),(560,540,1.7)):s+='<g opacity=".95">'+forma(np.array([(x-150*k,y),(x-120*k,y-34*k),(x-66*k,y-34*k),(x-26*k,y-72*k),(x+46*k,y-62*k),(x+80*k,y-28*k),(x+136*k,y-30*k),(x+166*k,y)]),'#fff',3.4,True)+'</g>'
    for x,y in((420,420),(480,390),(1560,520),(960,330)):s+=f'<path d="M{x-24} {y} q12 -14 24 0 q12 -14 24 0" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
    svg('cielo3',w,h,s)
cielo_()
