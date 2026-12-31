# Decorado del polígono: naves, contenedores, cintas, camión y la cámara frigorífica. Usa las herramientas de aventura_calle.py.
from aventura_calle import *
import aventura_calle as A
C={};A.C=C;AZ,AZ2='#4c5672','#3b445e'
def chapa_(x,y,w,h,c,c2,paso=26):return caja(x,y,w,h,c,4.2,clip(rec(x,y,w,h),''.join(pol(rec(q,y,paso*.42,h),c2,.75)+lin(q,y,q+R.normal(0,1.5),y+h,1.7,op=.45) for q in np.arange(x+6,x+w,paso))+''.join(pol([(q,y),(q+R.uniform(10,26),y),(q+R.uniform(4,18),y+R.uniform(50,170))],'#8a4f38',.35) for q in R.uniform(x+20,x+w-30,max(2,int(w/190))))))
def zoc(w):return caja(0,H-58,w,58,'#5a5866',3.6)+''.join(pol([(x,H-22),(x+34,H-22),(x+14,H),(x-20,H)],'#d8a23a',.8) for x in range(20,int(w),68))
def neon(x,y,s,t,c,g=0):return halo(x,y-t*.35,t*len(s)*.36,c,.42)+txt(x,y,s,t,'#fff8f0',c,g,t*.17)+txt(x,y,s,t,'none','#1c0d10',g,1.6)
def aplique(x,y,c='#ffe6a8'):return halo(x,y+30,170,c,.5)+pol([(x-14,y+14),(x+14,y+14),(x+120,y+330),(x-120,y+330)],c,.10)+forma([(x-20,y+14),(x-12,y-6),(x+12,y-6),(x+20,y+14)],'#2b2830',3)+caja(x-12,y+12,24,7,'#fff6c8',2.2)
def portonr(x,y,w,h,c,pin=''):return caja(x-16,y-16,w+32,h+16,'#3a3a48',3.6)+persiana(x,y,w,h,c,pin)+''.join(pol(rec(x-14,q,12,22),'#ffcd46') +pol(rec(x+w+2,q,12,22),'#ffcd46') for q in np.arange(y,y+h-20,44))
def ventanas(x,y,n,w,h,luz=()):
    o=''
    for i in range(n):
        q=x+i*(w+12);l=i in luz;o+=(halo(q+w/2,y+h/2,w*1.3,a=.3) if l else '')+caja(q,y,w,h,LUZ if l else OSC,3,clip(rec(q,y,w,h),pol([(q,y),(q+w*.4,y),(q+w*.1,y+h),(q-w*.2,y+h)],'#fff',.12)))+lin(q+w/2,y,q+w/2,y+h,3)+lin(q,y+h/2,q+w,y+h/2,3)
    return o
def tejado(w,c='#39405a'):return forma([(-14,140),(w*.5,30),(w+14,140)],c,4.4)+lin(w*.1,128,w*.5,46,2.4,op=.4)+caja(-14,136,w+28,22,'#6a7290',3.6)
def ventilador(x,y,r):return forma(elipse(x,y,r,r,18),'#2b2e42',3.6)+''.join(forma([(x,y),(x+math.cos(a-.35)*r*.8,y+math.sin(a-.35)*r*.8),(x+math.cos(a+.35)*r*.8,y+math.sin(a+.35)*r*.8)],'#8f97a4',2.4) for a in np.arange(.3,6.2,1.57))+forma(elipse(x,y,r*.18,r*.18,8),'#d8a23a',2)
import math
def nave():
    w=1500;s=tejado(w)+chapa_(0,156,w,H-156,AZ,AZ2)+ventilador(w/2,104,34)+ventanas(80,210,11,110,70,(2,3,8))
    s+=caja(150,330,1200,170,'#dff1fa',4.6,pol(rec(150,450,1200,50),'#8fc6e0',.7))+txt(750,436,'CONGELADOS FRIGOTRÓN',92,'#1c5f8a','#fff',bw=6)+txt(750,486,'MÁS FRÍO QUE TU EX',34,'#1c0d10','#dff1fa',bw=2)+''.join(forma([(x,500),(x+20,500),(x+9,500+q)],'#dff5ff',2.2) for x,q in zip(range(160,1340,34),R.uniform(16,54,40)))
    s+=portonr(130,620,430,390,'#7a869c',grafiti(345,850,'AQUÍ HACE RASCA','#8fdcff',-5,54))+portonr(940,620,430,390,'#7a869c',grafiti(1155,840,'CABROS','#ff9a2e',-6,86))+puerta(670,720,150,290,'#8a3a3a',1)+aplique(745,640)+aplique(345,556)+aplique(1155,556)+zoc(w);return w,s
def after():
    w=1410;s=chapa_(0,120,w,H-120,'#3c3150','#2e2540')+caja(-10,96,w+20,34,'#59506e',3.8)
    s+=caja(180,190,1050,240,'#1a1424',5)+neon(700,372,'EL AFTER',170,'#ff2a8a',-2)+neon(1090,250,'24/7',56,'#2ad8ff',6)+''.join(forma(elipse(x,y,7,7,8),'#fff6c8',1.8) for x in range(196,1230,38) for y in(204,416))
    s+=caja(520,520,370,490,'#120d1a',5)+forma([(480,560),(700,500),(930,560),(930,590),(480,590)],'#ff2a8a',4)+caja(560,620,290,390,'#5a1a3a',4)+lin(705,620,705,1010,4)+''.join(forma(elipse(x,820,26,38,14),'#ffcf7a',3) for x in(640,770))+halo(705,800,300,'#ff2a8a',.35)
    s+=caja(110,560,300,380,'#241a34',4)+txt(260,640,'HOY:',52,'#fff')+txt(260,716,'DJ BATIDORA',52,'#ffcd46')+txt(260,790,'ENTRADA 10 €',42,'#8fdcff')+txt(260,850,'CON ZAPATILLAS NO',32,'#ff9a7a')+txt(260,900,'(CON CABROS TAMPOCO)',28,'#fff')
    s+=caja(1010,560,290,380,'#241a34',4)+forma(elipse(1155,720,84,84,22),'#b9c4cf',3.6,s=''.join(lin(1070,y,1240,y,1.8,op=.6) for y in range(640,810,22))+''.join(lin(x,636,x,806,1.8,op=.6) for x in range(1072,1240,22))+pol(rec(1100,664,40,22),'#fff')+pol(rec(1162,708,22,22),'#ff9ad0')+pol(rec(1118,752,22,22),'#8fdcff'))+txt(1155,900,'PROHIBIDO DORMIR',34,'#fff06a')
    for x in(440,970):s+=caja(x-6,900,12,100,'#d9b24a',2.6)+forma(elipse(x,896,11,11,9),'#d9b24a',2.4)
    return w,s+zoc(w)
CONT=[('#b8472e','#8f3420','CABRÓN E HIJOS'),('#2f7a8a','#235c69','MAR DE COPAS'),('#c08a2e','#96691f','FRÁGIL (COMO TÚ)'),('#4f7a45','#3b5e33','EL VEGANO E HIJOS'),('#6a5a9a','#4f4278','DEVUELTO DOS VECES')]
def cont(x,y,w,h,i,t=1):
    c,c2,n=CONT[i%5];return chapa_(x,y,w,h,c,c2,24)+caja(x,y,w,14,c2,3)+caja(x,y+h-14,w,14,c2,3)+''.join(caja(x+q,y,14,h,c2,3) for q in(0,w-14))+(txt(x+w/2,y+h*.62,n,min(h*.3,w/len(n)*1.75),'#fff0d4',bw=4) if t else '')
def contenedores():
    w=1680;s=''
    for y,L in((760,((0,560,0),(570,560,3),(1140,540,2))),(510,((60,560,1),(640,560,4),(1220,440,0))),(260,((130,560,2),(980,560,1)))):
        for x,a,i in L:s+=cont(x,y,a,250,i)
    return w,s+grafiti(860,300,'','#fff')
def taller():
    w=1620;s=chapa_(0,150,w,H-150,'#7a5a4a','#614638')+caja(-12,126,w+24,34,'#a08c84',3.8)+ventanas(90,200,9,150,80,(1,5,6))
    s+=caja(180,340,1260,150,'#ffcd46',4.6)+txt(810,452,'PATINETES EL CALAMBRE',98,'#1c0d10','#ffcd46',bw=3)
    s+=caja(130,590,820,420,'#2a2430',4,clip(rec(130,590,820,420),pol(rec(130,590,820,420),'#e0a24a',.55)+pol(rec(130,900,820,110),'#7a4a34')+''.join(lin(x,590,x,640,3)+forma(elipse(x,690,46,46,18),'#2b2830',4)+forma(elipse(x,690,24,24,12),'#b9c4cf',3) for x in(230,350,470))+caja(560,780,340,24,'#a8763c',3)+caja(590,804,20,200,'#7a4a34',3)+caja(850,804,20,200,'#7a4a34',3)+''.join(caja(x,q,46,780-q,c,2.8) for x,q,c in((580,720,'#e8542a'),(640,740,'#2f7a8a'),(700,700,'#b9c4cf'),(820,730,'#4f7a45')))+forma([(600,660),(860,660),(860,640),(600,640)],'#8f97a4',3)))+halo(540,780,460,'#ffb04a',.25)
    s+=puerta(1040,710,170,300,'#3f5a7a',1)+caja(1270,640,270,230,'#fff0d4',4)+txt(1405,700,'SE ARREGLAN',40,'#1c0d10','#fff0d4',bw=1)+txt(1405,756,'FRENOS',58,'#b3223a','#fff0d4',bw=1)+txt(1405,812,'(MAÑANA)',40,'#1c0d10','#fff0d4',bw=1)+aplique(1125,620)+aplique(540,520)
    for i in range(4):s+=forma(elipse(1500,990-i*38,62,22,18),'#2b2830',3.6)+forma(elipse(1500,985-i*38,28,8,12),'#59506e',2.4)
    return w,s+zoc(w)
def desguace():
    w=1860;s=''
    def coche(x,y,c,k=1,g=0):return f'<g transform="translate({x} {y}) rotate({g}) scale({k})">'+forma([(0,-40),(50,-52),(110,-104),(250,-104),(310,-54),(372,-44),(380,0),(0,0)],c,4)+forma([(118,-58),(136,-92),(178,-92),(178,-58)],OSC,3)+forma([(192,-58),(192,-92),(240,-92),(276,-58)],OSC,3)+pol(rec(4,-18,372,18),INK,.25)+lin(185,-56,185,-4,2.4)+''.join(forma(elipse(q,-2,34,34,16),'#2b2830',4)+forma(elipse(q,-2,15,15,10),'#8f97a4',2.6) for q in(80,300))+forma(elipse(360,-34,12,9,9),'#fff6c8',2.2)+'</g>'
    for x,y,c,q in((40,720,'#8a4a3a',2),(460,730,'#4a6a8a',-3),(900,720,'#8a7a3a',3),(1340,726,'#5a7a4a',-2),(240,600,'#6a5a8a',-4),(700,596,'#9a3a3a',4),(1150,602,'#3a6a6a',-3),(480,480,'#8a6a3a',3),(930,476,'#6a6a7a',-5),(700,360,'#a85a2a',5)):s+=coche(x,y,c,1.06,q)
    s+=caja(1690,60,30,700,'#d8a23a',4)+caja(1130,50,600,30,'#d8a23a',4)+''.join(lin(x,52,x+30,78,3) for x in range(1140,1700,40))+lin(1240,80,1240,230,5)+forma([(1190,230),(1290,230),(1310,270),(1170,270)],'#8f97a4',4)+coche(1070,392,'#c23f1c',.9,-8)
    s+=caja(0,740,w,270,'#7d7276',4,clip(rec(0,740,w,270),''.join(lin(x,740,x+R.normal(0,2),1010,2.6,op=.55)+pol(rec(x,740,18,270),INK,.12) for x in range(20,w,56))))+''.join(lin(x,740,x+26,712,3)+lin(x+26,712,x+52,740,3) for x in range(0,w,52))
    s+=caja(560,780,740,160,'#d8a23a',4.4)+txt(930,860,'DESGUACE LA ÚLTIMA ITV',64,'#1c0d10','#f0c860',bw=2)+txt(930,916,'ENTRA ANDANDO, SALE EN CUBO',38,'#1c0d10','#f0c860',bw=1)+grafiti(280,900,'JANO, PAGA','#8dff7a',-6,62)+grafiti(1580,900,'KI O NADA','#ffcd46',5,62);return w,s
def fabrica():
    w=1800;s=''
    for x,h in((1260,0),(1480,60)):s+=forma([(x,h),(x+110,h),(x+130,300),(x-20,300)],'#7a5a54',4)+pol([(x,h+20),(x+110,h+20),(x+114,h+70),(x-4,h+70)],'#b3223a')+caja(x-8,h-6,126,22,'#59506e',3)
    for i in range(6):x=i*200;s+=forma([(x,300),(x,150),(x+200,300)],'#39405a',4)+forma([(x+12,286),(x+12,186),(x+140,286)],LUZ if i%3==1 else OSC,3)
    s+=chapa_(0,296,w,H-296,'#56607a','#454e66')+ventilador(1600,420,70)+ventilador(200,420,70)
    s+=caja(400,350,1000,130,'#1f2a3a',4.6)+txt(900,446,'PRENSAS Y CINTAS S.A.',88,'#8fdcff')
    for y in(560,620):s+=caja(-6,y,w+12,30,('#c08a2e','#8f97a4')[y>600],3.4)+''.join(caja(x,y-8,22,46,'#59506e',3) for x in range(150,w,330))
    s+=portonr(180,720,460,290,'#8f6a4a',grafiti(410,880,'0 DÍAS SIN BRONCA','#ff8a6a',-3,54))+puerta(820,730,160,280,'#3f5a4a',1)+ventanas(1100,730,3,170,130,(0,2))+aplique(900,650)+zoc(w);return w,s
def muelle():
    w=1680;s=chapa_(0,140,w,H-140,'#67708a','#525a74')+caja(-12,116,w+24,36,'#8f97a4',3.8)+ventanas(110,190,7,190,70,(3,))
    s+=txt(840,372,'MUELLE DE CARGA',96,'#fff0d4',bw=8)+txt(840,424,'(Y DE DESCARGARSE)',36,'#ffcd46')
    for i,x in enumerate((100,620,1140)):s+=forma([(x-24,560),(x+444,560),(x+470,600),(x-50,600)],'#d8a23a',4)+portonr(x,630,420,380,('#7a869c','#9a8f8c','#7a869c')[i],txt(x+210,820,str(i+1),170,'#fff0d4',bw=9) if i!=1 else '')+aplique(x+210,480)
    s+=caja(620,630,420,300,'#241a22',4)+''.join(cont(x,y,130,100,i,0) for x,y,i in((640,830,2),(780,830,0),(700,730,1),(900,810,3)));return w,s+zoc(w)
def camara():
    w=2280;ce='#cfe6f0';s=caja(60,60,w-120,H-60,'#9cc3d6',5,clip(rec(60,60,w-120,H-60),''.join(lin(x,60,x,H,2.6,'#5a8aa4',.8) for x in range(200,w,170))+''.join(lin(60,y,w-60,y,2.6,'#5a8aa4',.8) for y in range(200,H,150))+pol(rec(60,60,w-120,150),'#dff5ff',.5)+pol(rec(60,H-190,w-120,190),'#5a8aa4',.35)))
    s+=caja(30,30,w-60,56,'#59607a',4.4)
    for x in(300,1140,1980):s+=halo(x,140,330,'#dff5ff',.7)+caja(x-110,86,220,26,'#eefaff',3)
    s+=caja(740,170,800,200,'#1c3f5a',5)+txt(1140,268,'FRIGOTRÓN',116,'#dff5ff','#1c0d10',bw=9)+txt(1140,338,'CÁMARA 1: -30 °C Y BAJANDO',44,'#8fdcff')
    for x in(130,1720):
        s+=caja(x,430,430,520,'#7f97a8',4.4)
        for y in(560,720,880):
            s+=caja(x-6,y,442,18,'#59607a',3.2)
            for q in range(4):
                k=R.integers(3);a=x+18+q*104
                s+=(caja(a,y-88,88,88,('#c9a06a','#b98a5c')[q%2],3,pol(rec(a+34,y-88,20,88),'#e9d8b0')) if k else ''.join(forma(elipse(a+44,y-14-j*22,44,12,14),'#8fb0cc',2.6)+forma([(a+4,y-14-j*22),(a-12,y-26-j*22),(a-12,y-4-j*22)],'#6f8fae',2.2) for j in range(3)))
    s+=caja(840,470,600,480,'#e4eef4',5)+caja(880,510,520,440,'#b9ccd8',4)+forma(elipse(1140,720,86,86,24),'#59607a',4.4)+forma(elipse(1140,720,54,54,20),'#8f97a4',3.4)+''.join(lin(1140,720,1140+math.cos(a)*84,720+math.sin(a)*84,9) for a in(.5,2.6,4.7))
    s+=''.join(forma([(x,86),(x+q*.34,86),(x+q*.15,86+q)],'#eefaff',2.6) for x,q in zip(range(70,w-90,46),R.uniform(40,130,60)))
    s+=''.join(forma(elipse(x,H-R.uniform(0,10),R.uniform(90,170),R.uniform(26,46),18),'#eefaff',3) for x in range(60,w,170));return w,s
for n,q in dict(nave=nave,after=after,contenedores=contenedores,taller=taller,desguace=desguace,fabrica=fabrica,muelle=muelle,camara=camara).items():pon('casa_'+n,q())
# ---------- Suelo y borde ----------
def suelo_():
    w,h=1200,480;s=pol(rec(0,0,w,h),'#343346')+pol(rec(0,0,w,70),'#6a6a7c')+pol(rec(0,0,w,12),'#8a8a9c')+pol(rec(0,96,w,24),INK,.25)+pol(rec(0,70,w,26),'#1c1a28')
    s+=clip(rec(0,70,w,26),''.join(pol([(x,70),(x+40,70),(x+20,96),(x-20,96)],'#d8a23a') for x in range(0,w+40,80)))
    for x in range(0,w,240):s+=lin(x+120,12,x+104,68,2.4,op=.6)
    s+=f'<path d="M0 2H{w}" stroke="{INK}" stroke-width="5"/><path d="M0 70H{w}M0 96H{w}" stroke="{INK}" stroke-width="3.6"/>'
    for _ in range(26):x,y=R.uniform(40,w-90),R.uniform(135,h-30);s+=lin(x,y,x+R.uniform(16,60),y+R.normal(0,3),2,op=.4)
    for x,y,a in((260,190,120),(820,230,150)):s+=forma(elipse(x,y,a,16,26),'#4c5a80',0)+pol(rec(x-a*.5,y-6,a*.7,4),'#8fa3d8',.5)
    svg('suelo2',w,h,s)
suelo_()
svg('borde2',120,480,forma([(0,0),(96,0),(100,60),(96,480),(0,480)],'#454458',4)+pol(rec(0,0,96,22),'#8a8a9c')+clip(rec(0,22,97,40),pol(rec(0,22,97,40),'#1c1a28')+''.join(pol([(x,22),(x+24,22),(x+4,62),(x-20,62)],'#d8a23a') for x in range(0,130,48)))+f'<path d="M0 2H96M0 62H98" stroke="{INK}" stroke-width="4"/>'+''.join(lin(8,y,88,y+R.normal(0,3),2.4,op=.5) for y in range(110,470,60))+caja(0,200,118,36,'#4f7a45',3.6)+caja(98,192,20,52,'#6a9a5a',3.4))
# ---------- Plataformas: se pisa en y=30 ----------
for i in range(2):svg(f'caja{i+1}',760,320,f'<g transform="translate(20 30)">{cont(0,0,720,276,(1,0)[i])}</g>')
def cinta_():
    w=840;s=''
    for x in(90,w-90):s+=caja(x-10,84,28,300,'#59607a',3.4)+caja(x-26,150,60,14,'#d8a23a',2.8)
    s+=lin(90,250,w-90,120,8,'#59607a')+forma([(30,30),(w+10,30),(w+34,56),(w+10,84),(30,84),(6,56)],'#2b2830',4.4)
    for x in range(56,w+10,56):s+=forma(elipse(x,58,17,17,14),'#8f97a4',3)+forma(elipse(x,58,5,5,8),'#2b2830',2)
    svg('cinta',w+40,390,s)
cinta_()
def camion_():
    w=990;s=chapa_(20,30,w,290,'#e4eef4','#bcd2de',36)+caja(20,30,w,16,'#8fb0cc',3)+txt(520,170,'FRIGOTRÓN',116,'#1c5f8a','#fff',bw=6)+txt(520,240,'REPARTO URGENTE. O NO.',46,'#b3223a','#fff',bw=3)
    s+=caja(20,320,w,24,'#2b2830',3.4)
    for x in(140,250,760,880):s+=forma(elipse(x,362,46,46,20),'#2b2830',4.4)+forma(elipse(x,362,20,20,12),'#b9c4cf',3)
    svg('camion',w+40,412,s)
camion_()
svg('guia',330,960,caja(20,0,26,950,'#59607a',3.6)+caja(284,0,26,950,'#59607a',3.6)+''.join(lin(22,y,44,y+22,2.6)+lin(286,y,308,y+22,2.6) for y in range(10,930,44))+caja(6,0,318,44,'#d8a23a',4,clip(rec(6,0,318,44),''.join(pol([(x,0),(x+26,0),(x+6,44),(x-20,44)],INK) for x in range(10,350,58)))))
# ---------- Mobiliario ----------
svg('foco',300,900,halo(210,96,90,'#dff1ff',.8)+pol([(180,110),(244,110),(300,890),(70,890)],'#dff1ff',.09)+caja(64,40,16,856,'#59607a',3.4)+caja(48,860,48,36,'#454458',3.2)+lin(72,50,200,70,12,'#59607a')+forma([(166,64),(258,72),(250,100),(172,94)],'#2b2830',3.4)+forma([(176,94),(248,100),(240,110),(184,106)],'#f4fbff',2.4))
def bid():
    s=''
    for x,y,c,c2 in((90,120,'#2f7a8a','#235c69'),(20,250,'#b8472e','#8f3420'),(150,250,'#2f7a8a','#235c69')):
        s+=caja(x,y,110,146,c,3.6,pol(rec(x,y,26,146),c2))+''.join(caja(x-4,y+q,118,12,c2,2.6) for q in(44,92))+forma(elipse(x+55,y,55,13,20),c2,3.2)
    svg('bidones',290,400,s+forma([(205,300),(228,340),(182,340)],'#ffcd46',2.8)+txt(205,335,'!',26,INK,'#ffcd46',bw=.1))
bid()
def pal():
    s=''.join(caja(20+(i%2)*150+(20 if j else 0),300-j*110,140,108,('#c9a06a','#b98a5c')[(i+j)%2],3.4,pol(rec(20+(i%2)*150+(20 if j else 0)+54,300-j*110,30,108),'#e9d8b0'))+txt(90+(i%2)*150+(20 if j else 0),370-j*110,('FRÁGIL','LUIS')[j and i],28,'#b3223a','#fff',bw=2) for j in range(2) for i in range(2))+caja(110,82,140,108,'#c9a06a',3.4,pol(rec(164,82,30,108),'#e9d8b0'))
    svg('pale',360,470,s+caja(6,410,330,14,'#8a5a34',3)+''.join(caja(x,424,40,26,'#6a4226',2.8) for x in(10,150,292))+caja(6,450,330,10,'#8a5a34',2.6))
pal()
svg('verja',620,420,''.join(lin(x,60,x+170,410,2,'#b9c4cf',.8)+lin(x+170,60,x,410,2,'#b9c4cf',.8) for x in range(-150,610,34))+caja(4,40,612,14,'#8f97a4',3)+''.join(caja(x,30,14,386,'#8f97a4',3) for x in(4,300,600))+caja(180,150,260,120,'#ffcd46',3.6)+txt(310,204,'CUIDADO CON',36,INK,'#ffcd46',bw=1)+txt(310,250,'EL PERRO (NO HAY)',30,INK,'#ffcd46',bw=1))
# ---------- Horizonte y cielo ----------
def lejos_():
    w,h=2400,560;s='';x=0;r=np.random.default_rng(12)
    while x<w:
        a=r.uniform(130,300);b=r.uniform(120,300);a=min(a,w-x+4);c=('#2b3054','#343a62','#262a4a')[int(r.integers(3))];t=int(r.integers(4))
        if t==0:s+=forma([(x+a*.3,h-b-170),(x+a*.46,h-b-170),(x+a*.5,h-b),(x+a*.26,h-b)],c,3)+pol(rec(x+a*.31,h-b-150,a*.14,18),'#b3223a',.8)
        if t==1:s+=''.join(forma([(x+q*a/3,h-b+2),(x+q*a/3,h-b-60),(x+(q+1)*a/3,h-b+2)],c,3) for q in range(3))
        if t==2:s+=forma(elipse(x+a/2,h-b,a*.42,60,20),c,3)
        s+=caja(x,h-b,a,b+8,c,3)+''.join(pol(rec(q,z,13,9),'#ffcf7a',.75) for q in np.arange(x+18,x+a-20,32) for z in np.arange(h-b+24,h-30,36) if r.random()<.28);x+=a
    svg('lejos2',w,h,s)
lejos_()
def cielo_():
    w,h=1920,1080;r=np.random.default_rng(3)
    s='<defs><linearGradient id="n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141433"/><stop offset=".5" stop-color="#33305e"/><stop offset=".8" stop-color="#8a4a78"/><stop offset="1" stop-color="#e0885a"/></linearGradient></defs>'+f'<rect width="{w}" height="{h}" fill="url(#n)"/>'
    s+=''.join(f'<circle cx="{r.uniform(0,w):.0f}" cy="{r.uniform(0,560):.0f}" r="{r.uniform(1,3):.1f}" fill="#fff6e0" opacity="{r.uniform(.4,1):.2f}"/>' for _ in range(120))
    s+=halo(1400,230,330,'#dfe6ff',.5)+forma(elipse(1400,230,92,92,30),'#f2efe0',4)+''.join(forma(elipse(1400+a,230+b,q,q*.86,12),'#d3cfc4',2) for a,b,q in((-34,-20,20),(26,30,26),(34,-40,11),(-20,44,10)))
    for x,y,k in((200,330,1.3),(820,200,.9),(1240,430,1.5),(1700,340,1),(520,520,1.6)):s+=f'<g opacity=".85">'+forma(np.array([(x-150*k,y),(x-110*k,y-26*k),(x-60*k,y-22*k),(x-20*k,y-50*k),(x+50*k,y-44*k),(x+80*k,y-18*k),(x+140*k,y-20*k),(x+170*k,y)]),'#5a4a80',3,True)+'</g>'
    svg('cielo2',w,h,s)
cielo_()
