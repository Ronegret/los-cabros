# Decorado del metro: boca, tornos, máquinas, quiosco, plano, andén, tren parado, túnel y las cocheras del Revisor.
from aventura_calle import *
import aventura_calle as A,math
C={};A.C=C;_f=forma
def forma(P,c,w=3,*a,s='',**k):return _f(P,c,w,*a,**k)+(clip(P,s)+_f(P,'none',w,*a,**k) if s else '')
RJ,AM,AZ,VE,CR='#e23a4a','#ffcd46','#2a7ad0','#2ab8a0','#f2efe0'
zoc=lambda w,c='#3c4458':caja(0,H-46,w,46,c,3.6)+''.join(lin(x,H-44,x,H-4,2,op=.4) for x in range(60,int(w),80))
def azulejo(x,y,w,h,c='#dfe4ea',c2='#c2cad6',fr=RJ,paso=46): # pared de azulejo biselado con su cenefa
    s=''.join(pol(rec(x,q,w,3),c2) for q in np.arange(y+paso/2,y+h,paso/2))+''.join(pol(rec(q+(paso/2 if i%2 else 0),r,3,paso/2),c2) for i,r in enumerate(np.arange(y,y+h,paso/2)) for q in np.arange(x,x+w,paso))
    s+=''.join(pol(rec(x+int(R.integers(int(w/paso)))*paso+3,y+int(R.integers(int(h/paso*2)))*paso/2+3,paso-3,paso/2-3),('#fff','#b4bece','#e8dcc8')[int(R.integers(3))],.6) for _ in range(int(w*h/16000)))
    return caja(x,y,w,h,c,4.6,clip(rec(x,y,w,h),s+pol(rec(x+w*.9,y,w*.1,h),INK,.12)))+(caja(x,y+h*.62,w,26,fr,3) if fr else '')
def tubo(x,y,w):return halo(x+w/2,y+14,w*.62,'#e8f4ff',.5)+caja(x,y,w,18,'#f4fbff',3.4)+caja(x-10,y-8,14,32,'#59607a',2.6)+caja(x+w-4,y-8,14,32,'#59607a',2.6)
def rombo(x,y,r,s='M'):return forma([(x-r*1.1,y),(x-r*.55,y-r*.8),(x+r*.55,y-r*.8),(x+r*1.1,y),(x+r*.55,y+r*.8),(x-r*.55,y+r*.8)],AM,4.6)+forma([(x-r*.9,y),(x-r*.45,y-r*.62),(x+r*.45,y-r*.62),(x+r*.9,y),(x+r*.45,y+r*.62),(x-r*.45,y+r*.62)],RJ,3)+txt(x,y+r*.36,s,r*1.0,'#fff')
def panel(x,y,w,h,s,t,c='#fff',b='#1c2a4a',sub=''):return caja(x,y,w,h,b,4.6)+pol(rec(x+8,y+8,w-16,8),'#fff',.14)+txt(x+w/2,y+h*(.52 if sub else .5)+t*.36*(1 if not sub else .1),s,t,c)+(txt(x+w/2,y+h*.86,sub,t*.4,AM) if sub else '')
def anuncio(x,y,w,h,c,L,dib=''):return caja(x-10,y-10,w+20,h+20,'#59607a',4)+caja(x,y,w,h,c,3,clip(rec(x,y,w,h),dib+pol([(x,y),(x+w*.3,y),(x+w*.05,y+h),(x-w*.25,y+h)],'#fff',.12)))+''.join(txt(x+w/2,y+h*py,a,t,k) for a,t,py,k in L)
def letrero(x,y,w,a,b):return caja(x,y,w,86,'#12161f',4.4)+txt(x+24,y+56,a,42,'#ff9a2e','#12161f',an='start')+txt(x+w-24,y+56,b,42,'#ff9a2e','#12161f',an='end')+lin(x+60,y-46,x+60,y,6)+lin(x+w-60,y-46,x+w-60,y,6)
def puertas(x,y,w,h):return caja(x,y,w,h,'#c8ced8',4)+caja(x+12,y+24,w/2-20,h*.5,'#ffe6a0',3)+caja(x+w/2+8,y+24,w/2-20,h*.5,'#ffe6a0',3)+lin(x+w/2,y,x+w/2,y+h,5)
def gente(x,y,k,c,p):return forma([(x-34*k,y+90*k),(x-28*k,y+30*k),(x+28*k,y+30*k),(x+34*k,y+90*k)],c,3)+_f(elipse(x,y,24*k,27*k,14),p,3)+pol(elipse(x-8*k,y-2*k,3,4,6),INK)+pol(elipse(x+8*k,y-2*k,3,4,6),INK)+lin(x-7*k,y+12*k,x+7*k,y+11*k,2.6)
def boca_():
    w=1500;s=''
    s+=caja(60,430,1380,580,'#5c6478',4.8,clip(rec(60,430,1380,580),ladrillo(70,440,1360,560,20)))+forma([(360,1010),(360,640),(480,540),(1020,540),(1140,640),(1140,1010)],'#141a2a',5,s=halo(750,900,420,'#ffd98a',.7)+''.join(caja(400+i*16,1000-i*44,700-i*32,30,('#8f97a4','#7a8292')[i%2],3) for i in range(9)))
    s+=''.join(lin(x,640,x+(750-x)*.55,960,9,'#ffcd46') for x in(390,1110))+caja(300,420,900,120,RJ,5)+txt(750,508,'METRO DE LOS CABROS',78,'#fff')+rombo(750,250,150)+caja(738,370,24,60,'#59607a',4)
    s+=anuncio(110,560,180,300,'#1c4a7a',[('ÚLTIMO',40,.3,AM),('TREN',58,.52,'#fff'),('01:30',50,.78,'#ff8a6a')])+anuncio(1210,560,180,300,'#5a2a7a',[('CUIDADO',38,.24,AM),('CON EL',34,.42,'#fff'),('REVISOR',42,.62,'#fff'),('MUERDE',30,.82,'#ff8a6a')])
    for x in(90,1400):s+=caja(x-6,250,14,180,'#2b2830',3)+halo(x,236,120,'#fff2c0',.6)+_f(elipse(x,232,30,30,16),'#fff6d8',3.6)
    return w,s+zoc(w)
def tornos():
    w=1440;s=azulejo(20,60,1400,950,'#e6e2d4','#cfc8b4',VE)+tubo(140,110,420)+tubo(860,110,420)+panel(330,190,780,150,'ENTRADA',104,'#fff','#1f7a4a','PASEN DE UNO EN UNO, QUE OS VEO')
    s+=anuncio(80,430,210,320,'#e8542a',[('¿SIN',52,.26,'#fff'),('BILLETE?',46,.46,'#fff'),('CORRE',66,.76,AM)])+anuncio(1150,430,210,320,'#2a3a6a',[('PROHIBIDO',38,.2,AM),('PERROS',34,.4,'#fff'),('BICIS',34,.55,'#fff'),('Y ALEGRÍA',36,.74,'#ff8a9a')])
    for i in range(4):
        x=360+i*190;s+=caja(x,740,70,270,'#8f9cb0',4.4,pol(rec(x+48,740,22,270),INK,.2))+caja(x+10,756,50,50,'#12161f',3)+(_f([(x+22,782),(x+38,768),(x+38,776),(x+50,776),(x+50,788),(x+38,788),(x+38,796)],'#8dff7a',0) if i%2 else lin(x+22,768,x+48,794,6,'#ff5a4a')+lin(x+48,768,x+22,794,6,'#ff5a4a'))+(lin(x+72,850,x+180,850,13)+lin(x+72,850,x+180,850,7,'#dfe6f0')+lin(x+76,850,x+140,920,12)+lin(x+76,850,x+140,920,6,'#dfe6f0') if i<3 else '')
    return w,s+zoc(w)
def maquinas():
    w=1300;s=azulejo(20,90,1260,920,'#dfe4ea','#c2cad6',AZ)+tubo(420,130,460)
    for i,(x,c,t,b) in enumerate(((110,RJ,'BILLETES','SOLO MONEDAS'),(420,AZ,'RECARGA','NO DA CAMBIO'),(730,'#8f97a4','AVERIADA','LLEVA ASÍ UN AÑO'))):
        s+=caja(x,340,260,670,c,4.8,pol(rec(x+216,340,44,670),INK,.2))+caja(x+24,366,212,66,'#12161f',3.4)+txt(x+130,416,t,44,'#ffcd46','#12161f')+halo(x+130,540,150,'#8fdcff' if i<2 else '#ff5a4a',.5)+caja(x+34,456,192,170,'#bfe8ff' if i<2 else '#2a1a24',3.6)
        s+=(''.join(caja(x+48+(j%3)*58,470+(j//3)*50,48,38,(AM,'#8dff7a','#ff8ad0')[j%3],2) for j in range(9)) if i<2 else txt(x+130,560,':(',84,'#ff5a4a','#2a1a24'))+caja(x+34,650,90,60,'#2b2830',3)+lin(x+54,680,x+104,680,5,'#b9c4cf')+caja(x+150,650,76,60,'#2b2830',3)+caja(x+40,760,180,70,'#1c1626',3.4)+txt(x+130,890,b,30,'#fff')
    s+=f'<g transform="rotate(-8 860 640)">'+caja(760,610,210,60,AM,3.4)+txt(865,654,'NO TOCAR',42,INK,AM)+'</g>'+anuncio(1040,380,190,420,'#3f7a4a',[('EVITE',42,.2,'#fff'),('CARTERISTAS',32,.34,AM),('Y A SU',34,.52,'#fff'),('EX',90,.8,'#ff8a9a')])
    return w,s+zoc(w)
def quiosco():
    w=1300;s=azulejo(20,60,1260,950,'#ece4d4','#d4c8b0',RJ)+tubo(120,100,360)+tubo(820,100,360)
    s+=caja(230,330,840,680,'#2f7a6a',5)+forma([(200,340),(270,230),(1030,230),(1100,340)],'#1f5a50',4.8)+caja(330,250,640,76,'#12161f',4)+txt(650,308,'PRENSA Y CHICLES',56,AM,'#12161f')+halo(650,560,400,a=.45)+caja(290,390,720,270,'#ffcf7a',4.4,clip(rec(290,390,720,270),pol(rec(290,390,720,60),'#ff9a5a',.4)+gente(650,520,1.7,'#8a4a9a','#e9b48a')))
    s+=''.join(caja(310+i*66,404,54,74,(RJ,AZ,AM,'#fff',VE)[(i*3)%5],2.4)+lin(318+i*66,424,354+i*66,424,4) for i in range(10) if not 3<i<6)+caja(270,656,760,34,'#a8743f',4)
    s+=''.join(caja(290+i*122,716,106,132,(CR,'#ffe08a','#bfe3f6')[i%3],3)+txt(343+i*122,752,a,24,RJ,'#fff')+''.join(lin(302+i*122,770+j*14,384+i*122,770+j*14,3,op=.6) for j in range(5)) for i,a in enumerate(('EL CABRO','LA CAÑA','ABC-ERO','MARCHA','EL HUECO','¡HOLA QUÉ!')))
    s+=caja(290,870,720,100,'#1f5a50',3.6)+txt(650,938,'NO SE FÍA. NI SE INFORMA',54,'#fff')
    return w,s+zoc(w)
def plano():
    w=1560;s=azulejo(20,40,1520,970,'#dfe4ea','#c2cad6',None)+tubo(300,70,960)+caja(130,150,1300,700,'#8f97a4',5)+caja(154,174,1252,652,'#fbf8ee',3.4)+txt(780,232,'PLANO DE LA RED (MÁS O MENOS)',50,'#1c2a4a','#fbf8ee')
    L=[(RJ,[(200,330),(420,330),(560,450),(900,450),(1050,330),(1350,330)]),(AZ,[(200,720),(420,720),(620,540),(860,540),(1080,720),(1350,720)]),(VE,[(320,270),(320,600),(500,780),(980,780),(1200,560),(1200,280)]),('#8a5ad0',[(700,270),(700,640),(880,780)]),('#ff9a2e',[(200,520),(480,520),(700,380),(1000,600),(1350,520)])]
    for c,P in L:s+=f'<path d="M'+' L'.join(f'{x} {y}' for x,y in P)+f'" fill="none" stroke="{INK}" stroke-width="21" stroke-linejoin="round" stroke-linecap="round"/><path d="M'+' L'.join(f'{x} {y}' for x,y in P)+f'" fill="none" stroke="{c}" stroke-width="13" stroke-linejoin="round" stroke-linecap="round"/>'
    for x,y,t in((420,330,'LA PENÚLTIMA'),(900,450,'RESACA'),(1050,330,'SOBACO NORTE'),(320,600,'POLÍGONO'),(620,540,'BRAVAS'),(1200,560,'LA CUENTA'),(1080,720,'FERIA'),(500,780,'PLAYA (NO HAY)'),(700,380,'OBRAS'),(1350,520,'TU EX')):s+=_f(elipse(x,y,17,17,14),'#fff',4.4)+txt(x,y-26,t,28,INK,'#fbf8ee')
    s+=forma([(690,660),(780,640),(790,560),(840,600),(900,560)],'none',0)+caja(1240,610,150,90,AM,3)+txt(1315,650,'USTED',28,INK,AM)+txt(1315,684,'ESTÁ MAL',28,INK,AM)+caja(400,880,760,60,'#1c2a4a',4)+txt(780,926,'SI SE PIERDE, YA ES TARDE',42,'#fff')
    return w,s+zoc(w)
def anden():
    w=1500;s=azulejo(20,40,1460,970,'#efece0','#d8d2c0',RJ)
    for x in(60,1080):s+=forma([(x,1000),(x,420)]+[(x+180-math.cos(t)*180,420-math.sin(t)*150) for t in np.linspace(0,3.14,12)]+[(x+360,1000)],'#c8ccd8',4.6)+anuncio(x+60,430,240,360,('#d81c7a','#1c4a7a')[x>500],[(('PERFUME',50,.26,'#fff'),('SOBACO',62,.5,AM),('PARA ELLOS',36,.8,'#fff')) if x<500 else (('CROQUETAS',44,.24,AM),('DE LATA',46,.46,'#fff'),('¿POR QUÉ?',48,.78,'#ff8a9a'))][0])
    s+=tubo(480,80,540)+letrero(500,170,500,'COCHERAS','2 min')+panel(470,360,560,150,'LA PENÚLTIMA',62)+rombo(470,435,70)+rombo(1030,435,70)
    s+=caja(520,800,460,30,'#a8743f',4)+caja(520,700,460,24,'#a8743f',3.6)+caja(520,745,460,24,'#a8743f',3.6)+''.join(caja(x,700,16,310,'#3a2f3c',3.4) for x in(550,740,934));return w,s+zoc(w)
def vagon_(x,w,y,h,c,n,fr=1):
    s=caja(x,y,w,h,c,5.4,clip(rec(x,y,w,h),pol(rec(x,y+h*.62,w,h*.12),CR)+pol(rec(x,y+h*.86,w,h*.14),INK,.3)+pol(rec(x,y,w,h*.1),'#fff',.18)))
    q=w/n
    for i in range(n):
        a=x+i*q
        if i%3==1:s+=puertas(a+16,y+h*.16,q-32,h*.72)
        else:s+=caja(a+14,y+h*.18,q-28,h*.36,'#ffe6a0',4.2,clip(rec(a+14,y+h*.18,q-28,h*.36),gente(a+q*.35,y+h*.36,1.25,('#5a6ab0','#a83a78','#3f7a4a')[i%3],('#e9b48a','#c98660')[i%2])+gente(a+q*.72,y+h*.4,1.1,('#e07a2a','#2a3a6a')[i%2],'#efc09a')+pol([(a+20,y+h*.18),(a+60,y+h*.18),(a+24,y+h*.54),(a-10,y+h*.54)],'#fff',.3)))
    return s
def parado():
    w=1680;s=azulejo(0,40,1680,970,'#b8c0ce','#a4adbd',None)+tubo(200,70,420)+tubo(1060,70,420)+letrero(560,120,560,'NO PRESTA SERVICIO','ZZZ')+vagon_(40,1600,330,600,AZ,9)+txt(840,820,'LÍNEA 5: LLEGA CUANDO QUIERE',62,'#fff','#1c2a4a')
    s+=caja(0,930,w,80,'#2b3040',4)+''.join(pol([(x,934),(x+40,934),(x+20,962),(x-20,962)],AM) for x in range(0,w,80));return w,s
def tunel():
    w=1620;s=caja(0,30,w,980,'#232a3e',5,clip(rec(0,30,w,980),ladrillo(0,40,w,940,46,'#5a6684',.5)+''.join(pol(rec(0,y,w,8),'#12182a',.6) for y in(330,660))))
    for x in(60,840):s+=forma([(x,1010),(x,480)]+[(x+360-math.cos(t)*360,480-math.sin(t)*330) for t in np.linspace(0,3.14,16)]+[(x+720,1010)],'#0c101c',6,s=halo(x+360,820,420,'#ffb060',.42)+''.join(f'<path d="M{x+360-r} 1010 V{480+(360-r)*.3} A{r} {r*.9} 0 0 1 {x+360+r} {480+(360-r)*.3} V1010" fill="none" stroke="#39425e" stroke-width="10"/>' for r in(300,230,160)))+''.join(halo(q,470,70,c,.8)+_f(elipse(q,470,15,15,12),c,3.4) for q,c in((x+20,'#ff4a3a'),(x+700,'#ffcd46')))
    for i,y in enumerate((90,112,134)):s+=f'<path d="M0 {y} Q{w*.25} {y+26} {w*.5} {y} T{w} {y}" fill="none" stroke="{INK}" stroke-width="13"/><path d="M0 {y} Q{w*.25} {y+26} {w*.5} {y} T{w} {y}" fill="none" stroke="{(RJ,AZ,"#8f97a4")[i]}" stroke-width="7"/>'
    s+=caja(730,560,160,120,AM,4.4)+txt(810,612,'NO',50,INK,AM)+txt(810,662,'PASAR',42,INK,AM);return w,s
def cocheras():
    w=2280;s=caja(20,60,w-40,950,'#39425a',5.4,clip(rec(20,60,w-40,950),ladrillo(30,70,w-60,900,40,'#6a7694',.5)+halo(1140,620,900,'#ffb060',.4)))
    s+=''.join(f'<path d="M{x} 60 L{x+190} 190 L{x+380} 60" fill="none" stroke="{INK}" stroke-width="22"/><path d="M{x} 60 L{x+190} 190 L{x+380} 60" fill="none" stroke="#8f9cb0" stroke-width="13"/>' for x in range(0,w,380))+caja(0,186,w,24,'#8f9cb0',4.4)
    for x,c in((70,RJ),(1690,VE)):s+=forma([(x,1010),(x,560)]+[(x+260-math.cos(t)*260,560-math.sin(t)*190) for t in np.linspace(0,3.14,14)]+[(x+520,1010)],'#0f1422',6,s=halo(x+260,760,320,'#ffcf7a',.45))+forma([(x+50,980),(x+50,560),(x+100,470),(x+420,470),(x+470,560),(x+470,980)],c,5)+caja(x+110,540,140,170,'#8fdcff',4)+caja(x+270,540,140,170,'#8fdcff',4)+caja(x+150,486,220,44,'#12161f',3.4)+txt(x+260,522,'A DORMIR',32,'#ff9a2e','#12161f')+caja(x+50,780,420,60,CR,3.4)+''.join(halo(q,890,90,'#fff6c8',.8)+_f(elipse(q,890,26,26,16),'#fff6c8',4) for q in(x+110,x+410))
    s+=halo(1140,330,560,RJ,.4)+panel(640,200,1000,210,'FIN DE TRAYECTO',128,'#fff',RJ,'TODOS LOS VIAJEROS ABAJO. ALGUNOS, DE CABEZA')+rombo(1140,590,96)
    s+=caja(720,730,840,280,'#5a6684',4.8)+caja(750,760,340,250,'#c8ced8',4,''.join(pol([(x,762),(x+22,762),(x-20,1008),(x-42,1008)],'#aab4c4') for x in range(770,1120,50)))+txt(920,900,'OBJETOS PERDIDOS',38,'#1c2a4a',CR)+caja(1130,760,400,170,'#ffe6a0',4,clip(rec(1130,760,400,170),''.join(caja(1140+i*66,800+(i%2)*30,56,130-(i%2)*30,(RJ,VE,AZ,'#e07a2a','#8a5ad0','#8f97a4')[i],3)+caja(1158+i*66,786+(i%2)*30,20,14,'#59607a',2) for i in range(6))))+caja(1130,936,400,32,'#12161f',3)+txt(1330,961,'Y ENCONTRADOS: 0',32,AM,'#12161f')
    return w,s+zoc(w)
for n,q in dict(boca=boca_,tornos=tornos,maquinas=maquinas,quiosco=quiosco,plano=plano,anden=anden,parado=parado,tunel=tunel,cocheras=cocheras).items():pon('casa_'+n,q())
# ---------- Suelo y borde: andén con su línea amarilla ----------
w,h=1200,480;s=pol(rec(0,0,w,h),'#3c4458')+pol(rec(0,0,w,84),'#a8aebc')+pol(rec(0,0,w,11),'#ccd2de')
for x in range(0,w,120):s+=lin(x+60,11,x+40,82,2.2,op=.4)+(pol([(x+60,11),(x+180,11),(x+160,84),(x+40,84)],'#989fb0') if x%240 else '')
s+=pol(rec(0,56,w,18),AM)+''.join(pol(elipse(x,65,3.4,3.4,8),'#c8901c') for x in range(12,w,24))+pol(rec(0,84,w,30),'#565e72')+f'<path d="M0 2H{w}" stroke="{INK}" stroke-width="5"/><path d="M0 84H{w}" stroke="{INK}" stroke-width="3.6"/><path d="M0 114H{w}" stroke="{INK}" stroke-width="3"/>'
for _ in range(26):x,y=R.uniform(20,w-60),R.uniform(140,h-20);s+=lin(x,y,x+R.uniform(16,50),y+R.normal(0,3),2,op=.4)
for _ in range(16):x,y=R.uniform(20,w-20),R.uniform(16,50);s+=pol([(x,y),(x+12,y+2),(x+10,y+8),(x-1,y+6)],('#fff6e2','#e8c8a0')[int(R.integers(2))],.8)
svg('suelo5',w,h,s)
svg('borde5',120,480,_f([(0,0),(98,0),(102,60),(98,480),(0,480)],'#4a5268',4)+pol(rec(0,0,98,20),'#ccd2de')+pol(rec(0,20,98,30),AM)+f'<path d="M0 2H98M0 20H98M0 50H99" stroke="{INK}" stroke-width="3.6"/>'+clip(rec(0,54,97,420),''.join(pol([(0,y),(98,y-60),(98,y-24),(0,y+36)],'#5c6680') for y in range(90,560,84))))
# ---------- Vía, tren, vagón, peldaño y pasarela: se pisa en y=30 ----------
def tren_(): # 420 de largo por 92 de alto
    L=1260;s=caja(40,30,L-40,16,'#8f97a4',3.6)+forma([(20,276),(20,60),(40,40),(L-110,40),(L-20,96),(L+16,220),(L+16,276)],AZ,5.2,s=pol(rec(0,196,L+40,34),CR)+pol(rec(0,250,L+40,40),INK,.3)+pol(rec(0,40,L+40,16),'#fff',.2))
    for i in range(6):x=60+i*178;s+=(puertas(x+12,72,140,196) if i%2 else caja(x,80,156,96,'#ffe6a0',4.2,clip(rec(x,80,156,96),gente(x+46,128,.95,('#5a6ab0','#a83a78','#3f7a4a')[i//2],'#e9b48a')+gente(x+112,132,.85,'#e07a2a','#c98660'))))
    s+=forma([(L-150,72),(L-96,72),(L-46,110),(L-22,176),(L-150,176)],'#8fdcff',4.6,s=pol([(L-130,72),(L-104,72),(L-134,176),(L-160,176)],'#fff',.5))+halo(L-10,236,60,'#fff6c8',.9)+forma(elipse(L-14,236,17,17,14),'#fff6c8',3.6)+caja(L-150,46,90,22,'#12161f',2.6)
    return s+''.join(forma(elipse(x,288,24,24,18),'#2b2632',4)+forma(elipse(x,288,9,9,12),'#b9b4c4',2.6) for x in(110,190,560,640,1010,1090))
svg('tren',1300,316,tren_())
def abierto():
    L=900;s=caja(20,30,L,26,'#c08a54',4.4)+''.join(lin(x,32,x,54,2.6) for x in range(80,L,62))+forma([(34,56),(L+6,56),(L-10,112),(50,112)],'#c2702a',4.6)+pol(rec(50,84,L-60,28),INK,.22)+''.join(pol([(x,60),(x+34,60),(x+14,84),(x-20,84)],AM) for x in range(90,L-30,90))
    return s+''.join(forma(elipse(x,118,30,30,20),'#2b2632',4.4)+forma(elipse(x,118,12,12,14),'#b9b4c4',3) for x in(150,240,700,790))
svg('vagon',940,156,abierto())
svg('peldano',178,80,caja(20,30,138,20,'#c8ced8',4)+pol(rec(22,31,134,7),AM)+caja(20,50,138,26,'#6a7488',3.6)+''.join(lin(x,52,x,74,2.4) for x in range(34,156,13)))
def mecanica_(): # 250 de ancho por 192 de subida, más los rellanos
    W_,H_=1080,900;a,b=(120,H_-20),(870,H_-20-576);s=forma([(40,H_),(a[0],a[1]-10),(b[0],b[1]-10),(1040,b[1]-10),(1040,b[1]+90),(b[0]+50,b[1]+90),(a[0]+230,H_)],'#59647c',5)+forma([(40,a[1]-150),(a[0],a[1]-150),(b[0],b[1]-150),(1030,b[1]-150),(1030,b[1]+10),(b[0],b[1]+10),(a[0],a[1]+10),(40,a[1]+10)],'#bfe3f6',4,op=.45)
    P=[(30,a[1]-20),(30,a[1]-150),(a[0],a[1]-160),(b[0],b[1]-160),(1040,b[1]-160),(1040,b[1])];d='M'+' L'.join(f'{x} {y}' for x,y in P);return W_,H_,s+f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="30" stroke-linejoin="round" stroke-linecap="round"/><path d="{d}" fill="none" stroke="{RJ}" stroke-width="20" stroke-linejoin="round" stroke-linecap="round"/>'
svg('mecanica',*mecanica_())
w=1140;svg('pasarela',w+40,716,''.join(caja(x,80,26,634,'#8f97a4',4)+''.join(pol([(x,y),(x+26,y-16),(x+26,y+6),(x,y+22)],AM) for y in range(130,690,120)) for x in(60,w-46))+caja(20,30,w,30,'#c8ced8',4.6)+caja(20,60,w,34,'#4a5268',4)+''.join(forma([(x,64),(x+44,64),(x+22,92)],'#6a7488',2.4) for x in range(40,w-20,56))+txt(w/2+20,150,'PASARELA. NO CORRER',46,'#fff','#1c2a4a'))
svg('portal5',330,560,forma([(20,556),(20,150),(70,60),(160,20),(250,60),(310,150),(310,556)],'#59647c',5.4,s=''.join(pol([(0,y),(330,y-90),(330,y-50),(0,y+40)],'#6a7690') for y in range(80,700,110)))+forma([(80,556),(80,200),(165,120),(250,200),(250,556)],'#0c101c',4.6)+caja(100,24,130,56,'#12161f',4)+txt(165,66,'VÍA',42,AM,'#12161f'))
svg('viga',130,1000,''.join(caja(x,0,16,890,'#8f97a4',3.6) for x in(20,94))+caja(4,880,122,112,AM,4.8,clip(rec(4,880,122,112),''.join(pol([(x,880),(x+24,880),(x-30,992),(x-54,992)],INK) for x in range(20,220,48))))+caja(22,906,86,58,RJ,3.6)+txt(65,950,'¡COCO!',30,'#fff'))
# ---------- Mobiliario ----------
svg('relojp',260,900,caja(120,170,20,700,'#59647c',3.8)+caja(92,860,76,36,'#3c4458',3.6)+halo(130,100,150,'#fff6d8',.5)+forma(elipse(130,100,86,86,28),RJ,4.8)+forma(elipse(130,100,68,68,26),'#fff',3.4)+''.join(lin(130+math.cos(t)*54,100+math.sin(t)*54,130+math.cos(t)*62,100+math.sin(t)*62,4) for t in np.arange(0,6.2,.5236))+lin(130,100,130,54,6)+lin(130,100,164,118,6)+forma(elipse(130,100,8,8,10),RJ,2.4)+caja(60,250,140,56,'#12161f',3.8)+txt(130,292,'01:29',40,'#ff9a2e','#12161f'))
svg('banco',480,240,caja(20,110,440,26,VE,4)+caja(20,20,440,22,VE,3.8)+caja(20,60,440,22,VE,3.8)+''.join(caja(x,16,18,220,'#3c4458',3.6) for x in(50,231,412))+forma([(330,108),(338,70),(372,66),(384,108)],'#fff6e2',3)+lin(342,84,376,82,2.4)+lin(342,94,378,92,2.4))
svg('vending',340,640,caja(20,20,300,610,'#8a2a5a',4.8,pol(rec(270,20,50,610),INK,.22))+halo(150,250,220,'#bfe8ff',.4)+caja(44,96,190,350,'#dff5ff',4)+''.join(caja(56+(i%4)*44,112+(i//4)*66,32,44,(RJ,AM,AZ,VE,'#ff8ad0')[(i*2+i//4)%5],2.6) for i in range(20))+''.join(lin(46,162+i*66,232,162+i*66,4) for i in range(5))+caja(250,120,52,90,'#12161f',3)+txt(170,76,'SE LO TRAGA',42,'#fff')+caja(60,490,170,80,'#1c1626',4)+caja(250,240,52,60,'#2b2830',3))
svg('conos',360,220,''.join(forma([(x,206),(x+44,206),(x+26,60),(x+16,60)],'#ff7a2a',4,s=pol(rec(x-10,104,70,24),'#fff')+pol(rec(x-10,150,70,20),'#fff'))+caja(x-14,200,72,14,'#c2501c',3.4) for x in(36,150,262))+lin(72,84,186,92,6)+lin(186,92,298,84,6))
# ---------- Horizonte y cielo: la nave del metro ----------
def lejos_():
    w,h=2400,560;s=caja(-6,40,w+12,h,'#4a5a80',3)+''.join(pol(rec(0,y,w,3),'#5a6a92') for y in range(60,h,24))
    for x in range(0,w,600):
        s+=forma([(x+40,h),(x+40,230)]+[(x+160-math.cos(t)*120,230-math.sin(t)*110) for t in np.linspace(0,3.14,12)]+[(x+280,h)],'#26304c',3.6,s=halo(x+160,460,190,'#ffcf7a',.4))+caja(x+330,130,240,70,'#1c2a4a',3)+txt(x+450,182,('RESACA','BRAVAS','OBRAS','SOBACO N.')[x//600],44,'#c8d4f0','#1c2a4a')+caja(x+350,250,200,140,('#8a4a6a','#4a7a8a','#8a7a4a','#5a4a8a')[x//600],3)+halo(x+450,96,170,'#dff0ff',.5)+caja(x+350,80,200,12,'#eaf6ff',2.4)
    s+=caja(-6,430,w+12,24,'#c8a83a',2.6)+caja(-6,454,w+12,120,'#2a3450',3);svg('lejos5',w,h,s)
lejos_()
def cielo_():
    w,h=1920,1080;s='<defs><linearGradient id="n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#10162a"/><stop offset=".6" stop-color="#26345a"/><stop offset="1" stop-color="#5a7098"/></linearGradient></defs>'+f'<rect width="{w}" height="{h}" fill="url(#n)"/>'
    for i in range(6):x=i*384-80;s+=f'<path d="M{x} 1080 V520 Q{x+232} 60 {x+464} 520 V1080" fill="none" stroke="#0c1122" stroke-width="62" opacity=".7"/><path d="M{x} 1080 V520 Q{x+232} 60 {x+464} 520 V1080" fill="none" stroke="#33446e" stroke-width="34"/>'
    for y,c,g in((250,'#a83a4a',20),(286,'#3a6aa8',14),(316,'#59647c',18)):s+=f'<path d="M0 {y} H{w}" stroke="#0c1122" stroke-width="{g+9}"/><path d="M0 {y} H{w}" stroke="{c}" stroke-width="{g}"/>'
    for x in range(110,w,384):s+=halo(x+80,420,300,'#dff0ff',.5)+caja(x,404,160,18,'#f4fbff',3)+lin(x+30,330,x+30,404,4)+lin(x+130,330,x+130,404,4)
    svg('cielo5',w,h,s)
cielo_()
