# Santiago: terraza en la azotea al caer la tarde, con la cordillera nevada detrás
import kit as K,numpy as np,math
from kit import *
from comun import *
LU=['#ffe27a','#ffb45c','#fff0c4']
def maceta(x,y,e,tipo=0):
    o=''
    if tipo==0:
        for a in np.linspace(-1.2,1.2,9):
            X=x+math.sin(a)*150*e;Y=y-60*e-math.cos(a)*170*e;m=((x+X)/2+math.sin(a)*24*e,(y+Y)/2-30*e);n=np.array([math.cos(a),math.sin(a)])*13*e;o+=forma(np.r_[cr([(x,y-40*e),m,(X,Y)],6),cr([(X,Y),(m[0]+n[0],m[1]+n[1]*1.6+10*e),(x+8*e,y-36*e)],6)],['#3c7a5c','#2f6650'][int(a*10)%2],2.8)
    else:o+=forma(elipse(x,y-120*e,66*e,86*e,18),'#3f7c58',3.2,True,s=pol(elipse(x+26*e,y-104*e,34*e,66*e),'#2c5f4c'))+''.join(forma(elipse(x+a*e,y-b*e,11*e,11*e,8),'#e85a78',2.2) for a,b in((-34,150),(4,184),(30,142),(-14,104),(28,86),(-44,102)))
    return o+forma([(x-46*e,y-52*e),(x+46*e,y-52*e),(x+34*e,y+30*e),(x-34*e,y+30*e)],'#c4704c',3.4,s=pol([(x+14*e,y-52*e),(x+46*e,y-52*e),(x+34*e,y+30*e),(x+10*e,y+30*e)],'#94503c'))+caja(x-52*e,y-64*e,104*e,18*e,'#d8825a',3.2)
# El fondo va en cuatro láminas, de lejos a cerca, y cada una se mueve a su paso (capas de bar.js)
def cielo_():
    o=cielo([(0,260,'#4a4a9c'),(260,430,'#7a5cac'),(430,580,'#b86eae'),(580,710,'#ea8a9c'),(710,830,'#ffab86'),(830,1130,'#ffd094')])
    for x,y,w,c in((420,520,300,'#ffb4b0'),(1000,430,220,'#d08ac0'),(2300,500,330,'#ffb4b0'),(2860,390,240,'#c884c0'),(1660,330,260,'#a878bc'),(3000,640,220,'#ffd0a8'),(1180,640,260,'#ffc8b0'),(2050,690,230,'#ffc8b0'),(1560,470,190,'#d890b8')):
        for d,q in((0,1),(17,.72),(-15,.5)):o+=pol(cr([(x-w*q+d,y+d),(x-w*q*.3,y+d-13),(x+w*q*.5,y+d-9),(x+w*q,y+d),(x+w*q*.2,y+d+9)],6,True),c,.85)
    return o
def monte_():
    o=''
    # la cordillera, muy alta y rosada de sol
    o+=monte([(-60,1080),(150,985),(330,1070),(560,925),(760,1060),(930,995),(1090,1075),(1340,912),(1540,1050),(1690,985),(1850,1072),(2130,905),(2370,1055),(2590,985),(2790,1072),(3010,925),(3340,1080)],'#a86fa4','#7a5494',('#fff6ee','#e2b4c4'),4.6,nk=.72)
    o+=''.join(pol(rec(0,y,W,1300-y),'#e8a8b4',.13) for y in(1050,1080))
    return o
def fondo():
    o=''
    # el cerro con su teleférico
    P=cr([(150,1300),(300,1120),(520,1030),(700,1000),(860,1036),(1060,1120),(1200,1300)],8);o+=forma(P,'#4f7a64',4,s=clip(P,pol([(720,890),(900,930),(1240,1300),(760,1300)],'#3c6256')+''.join(pol(elipse(K.R.uniform(230,1100),K.R.uniform(980,1240),K.R.uniform(16,34),12),'#3c6256',.8) for _ in range(46))))
    o+=caja(690,955,20,52,'#f4ead8',3)+forma([(684,955),(700,913),(716,955)],'#f4ead8',3)
    o+=tinta(cr([(700,969),(1180,1040),(1480,1110)]),3.6)
    # ciudad: la torre altísima de cristal y sus vecinas
    PA=[('#8a6ab0','#6a4e92'),('#9a74b4','#745698'),('#7a62a8','#5c488a')];o+=ciudad(1112,1150,PA,'#ffe39a',-20,W,.42,(70,140))
    x=2010;Q=[(x-60,1300),(x-56,990),(x-45,900),(x-24,846),(x+24,846),(x+45,900),(x+56,990),(x+60,1300)];o+=forma(Q,'#8fb4d8',4.4,s=clip(Q,pol(rec(x+16,640,70,680),'#5f86b8')+''.join(lin(x-70,y,x+70,y,2.2,'#4a6a9c',.7) for y in range(690,1300,20))+''.join(lin(x+a,650,x+a*1.2,1300,2.4,'#4a6a9c',.8) for a in(-38,-14,16,40))+pol([(x-62,1010),(x-20,640),(x-4,640),(x-44,1300),(x-66,1300)],'#fff0dc',.4)))+lin(x,846,x,800,5)+bomb(x,796,6,'#ff6a5c')
    o+=torre(1790,1085,120,'#a27cbc','#7a5a9c','#ffe39a',pr=.5)+torre(2110,1070,104,'#8f70b4','#6c5294','#ffe39a',pr=.5)+torre(2262,1095,130,'#a27cbc','#7a5a9c','#ffe39a',pr=.45)+torre(2860,1060,128,'#8f70b4','#6c5294','#ffe39a',pr=.45)
    return o
def cerca():
    o=''
    # terraza: pérgola, baranda de cristal, macetas y estufas
    o+=pol(rec(0,1236,W,300),'#7a4c5c')+pol(rec(0,1130,W,110),'#cfe8f4',.30)+''.join(pol([(x,1236),(x+60,1130),(x+96,1130),(x+36,1236)],'#ffffff',.22) for x in range(40,W,274))+caja(-9,1122,W+18,12,'#e8dcd0',3.2)+''.join(caja(x,1122,10,130,'#c8b8b4',2.8) for x in range(0,W,274))
    for a in((210,1250,1,0),(980,1250,.86,1),(1430,1250,.9,0),(2520,1250,.86,1),(3060,1250,1,0)):o+=maceta(*a)
    for x in(1206,2716):o+=lin(x,1290,x,980,9,'#4a4452')+caja(x-22,1010,44,56,'#ffb04a',3,pol(rec(x-22,1010,44,20),'#fff0b0'))+halo(x,1036,80,'#ffb04a',.14)+forma([(x-58,1006),(x-18,968),(x+18,968),(x+58,1006)],'#d8d0dc',3.4)
    for x in(0,820,1640,2460,3280):o+=caja(x-16,900,32,620,'#8a5a48',3.8,pol(rec(x+4,900,14,620),'#603c3c'))
    o+=tinta(seg([(-9,962),(W+9,962)],paso=90),6)
    for x in range(0,W,410):o+=cuelga(x,962,x+410,962,40,10,LU,8)
    return o
publico=gente(17,820)
def barra():
    d=lambda x,y,i:''.join(lin(x-66,y-50+k*20,x+66,y-50+k*20,2.4,'#5a3432',.7) for k in range(6))
    o=suelo(['#b47a5c','#a86e54','#bf8666','#a0674e'],'#5c3634',.36)
    for i in range(70):x,y=K.R.uniform(0,W),K.R.uniform(1530,1835);o+=lin(x,y,x+K.R.uniform(20,80),y+K.R.normal(0,2),2,'#74463c',.6)
    return o+mostrador(['#a4674c','#985c46','#ae7054'],'#6a3e38','#f0dcc0','#bc9878',d,paso=164)
def jamon(k):
    # bombillas grandes de filamento y una maceta colgante
    cx=150
    if k==2:
        o=''.join(tinta([(cx,0),(cx+a,86)],3.4) for a in(-40,40))
        for a,l in((-46,80),(-24,112),(0,92),(22,122),(46,84)):o+=tinta(cr([(cx+a*.8,110),(cx+a*1.25,120+l*.4),(cx+a*1.1,120+l)]),6,'#2f6650')+''.join(forma(elipse(cx+a*(1+.25*t),118+l*t,10,8,8),['#4f9a6c','#3c7a5c'][i%2],2.2) for i,t in enumerate(np.linspace(.1,1,6)))
        return o+forma([(cx-46,82),(cx+46,82),(cx+32,130),(cx-32,130)],'#c4704c',3.6,s=pol([(cx+14,82),(cx+46,82),(cx+32,130),(cx+8,130)],'#94503c'))+caja(cx-52,72,104,15,'#d8825a',3.2)
    h=96+k*30;return tinta([(cx,0),(cx+1,h/2),(cx,h)],4.4)+halo(cx,h+52,96,'#ffd27a',.10)+caja(cx-14,h-4,28,24,'#4a3a40',3)+forma([(cx-15,h+18),(cx-38,h+52),(cx-30,h+84),(cx,h+98),(cx+30,h+84),(cx+38,h+52),(cx+15,h+18)],'#ffe9a8',3.6,True)+tinta([(cx-13,h+66),(cx-7,h+40),(cx,h+64),(cx+7,h+40),(cx+13,h+66)],4,'#ff9a3c',pu=.02)
def primer():return hojas('#2a1626',-40,1,((-1.3,430),(-.8,470),(-.3,430)))+hojas('#2a1626',W+40,-1,((-1.3,430),(-.8,470),(-.3,430)))
DEF=fil(.86,.76,.78,.10,.05,.10)

CAPAS={'cielo':(cielo_,(0,0,3280,1180)),'monte':(monte_,(0,860,3280,1300)),'fondo':(fondo,(0,780,3280,1300)),'cerca':(cerca,(0,880,3280,1400))}
# ---------- Para caer a la planta de abajo ----------
def lejos(): # la ciudad entera, de la cordillera a la calle, para verla pasar mientras se cae
    o=cielo([(0,240,'#7a5cac'),(240,430,'#b86eae'),(430,620,'#ea8a9c'),(620,780,'#ffab86'),(780,1845,'#ffd094')])
    o+=monte([(-60,760),(200,470),(480,690),(820,360),(1120,680),(1500,300),(1840,650),(2240,390),(2600,690),(2950,430),(3340,740)],'#a86fa4','#7a5494',('#fff6ee','#e2b4c4'),6,base=1100,nk=.6)
    o+=''.join(pol(rec(0,y,W,1300-y),'#e8a8b4',.16) for y in(640,720,800))
    for y0,y1,PA,an in((720,860,[('#b088c0','#9070a8'),('#c094bc','#9c749c')],(120,200)),(930,1100,[('#8a6ab0','#6a4e92'),('#9a74b4','#745698'),('#7a62a8','#5c488a')],(170,280)),(1240,1420,[('#5c4a8c','#443470'),('#6a4c88','#4c3468'),('#4c4480','#383064')],(240,400))):
        q=-40
        while q<W:
            w=K.R.uniform(*an);y=K.R.uniform(y0,y1);c,c2=PA[K.R.integers(len(PA))];o+=torre(q,y,w,c,c2,'#ffe39a',base=1900,pr=.55,vw=int(w/7),vh=int(w/6),g=4)
            if K.R.uniform()<.4:o+=lin(q+w/2,y,q+w/2,y-70,6)+bomb(q+w/2,y-74,8,'#ff6a5c')
            q+=w*K.R.uniform(.86,1.06)
        o+=pol(rec(0,y0+60,W,1845),'#5a3c7c',.12)
    for x in range(0,W,150):o+=bomb(x+K.R.uniform(-30,30),1800+K.R.uniform(-16,16),13,['#ffe27a','#ffb45c','#ff7a6a'][K.R.integers(3)])
    return o
def fachada(): # 1100 de ancho y se repite cada 1600 hacia abajo: balcones con ropa, plantas y luces encendidas
    A,P=1100,1600;o=pol(rec(0,0,A,P),'#c4704c')+pol(rec(A-110,0,110,P),'#94503c')
    for y in range(0,P,50):
        for x in range(-60+(y//50%2)*60,A,120):
            if K.R.uniform()<.34:o+=pol(rec(x+4,y+4,112,42),['#d07c56','#b46444','#cc8460'][K.R.integers(3)],.8)
    RO=['#ff6a8a','#5fc4c0','#ffd45c','#fff4e0','#8a7ae0']
    for j in range(2):
        for i in range(2):
            x,y=90+i*470,70+j*800;L='#ffe39a' if (i+j)%2 else '#6c4e80';o+=caja(x-18,y-22,366,32,'#f0dcc0',5,pol(rec(x-18,y-4,366,14),'#bc9878'))+caja(x,y+8,330,440,'#5a3444',6)+caja(x+18,y+26,140,422,L,4)+caja(x+172,y+26,140,422,L,4)
            o+=''.join(pol([(x+a,y+430),(x+a+60,y+40),(x+a+92,y+40),(x+a+32,y+430)],'#ffffff',.22) for a in(22,176))
            if (i+j)%2:o+=forma(elipse(x+230,y+230,38,44),'#4a2c44',0)+pol(rec(x+178,y+280,104,166),'#4a2c44')
            else:o+=''.join(pol([(x+18+a*10,y+26),(x+24+a*10,y+26),(x+20+a*6,y+446),(x+16+a*6,y+446)],'#8a6a9c',.7) for a in range(0,9))
            Y=y+448;o+=caja(x-46,Y,422,44,'#e0c8b0',5.5,pol(rec(x-46,Y+24,422,22),'#a88470'))+caja(x-46,Y-168,422,16,'#4a3050',5)+''.join(caja(x-40+k*37,Y-154,9,154,'#4a3050',3.4) for k in range(12))
            for k,a in enumerate((20,250)):
                X=x+a;o+=''.join(forma(elipse(X+b*22,Y-188-abs(b%2)*16,26,30,9),['#3f8a5c','#2f7050'][abs(b)%2],3.4) for b in(-2,-1,0,1,2))+''.join(forma(elipse(X+b*24,Y-206,11,11,7),RO[(k+i+j)%2],2.6) for b in(-1,1))+caja(X-58,Y-176,116,40,'#8a4a34',4)
            if i==0:
                o+=tinta(cr([(x+330,y+500+60),(x+560,y+590),(x+800,y+560)]),5)
                for k in range(5):
                    X=x+370+k*84;t=y+572+(8 if 0<k<4 else 0);c=RO[(k+j)%5];o+=forma([(X,t),(X+62,t),(X+66,t+90),(X+30,t+84),(X-4,t+92)] if k%2 else [(X,t),(X+66,t),(X+84,t+30),(X+66,t+42),(X+64,t+104),(X+4,t+104),(X+2,t+42),(X-14,t+30)],c,4,s='')
    return o+caja(A-26,-20,22,P+40,'#e0c8b0',5)
def baranda(rota=0): # el borde de la terraza visto de lado, de la barra hacia quien mira
    A=[(150,40),(236,330)];o='' # poste del fondo y poste de delante
    if not rota:o+=forma([(158,70),(250,370),(250,628),(158,232)],'#cfeef6',4,op=.5)+pol([(176,130),(214,254),(214,470),(176,330)],'#ffffff',.4)
    else:o+=pol([(158,232),(158,150),(176,190),(190,150),(204,286),(216,240),(230,400),(240,360),(250,480),(250,628)],'#cfeef6',.62)+tinta([(158,150),(176,190),(190,150),(204,286),(216,240),(230,400),(240,360),(250,480)],4)
    o+=caja(146,56,14,184,'#d8ccd0',4)+caja(238,340,22,300,'#e8dcd8',5,pol(rec(250,340,10,300),'#a89498'))
    if not rota:o+=forma([(144,44),(162,40),(268,336),(240,346)],'#f4e8dc',4.6)
    else:o+=forma([(144,44),(162,40),(186,104),(160,96)],'#f4e8dc',4.6)+forma([(240,346),(268,336),(330,300),(322,284),(256,310)],'#f4e8dc',4.6)
    return o
SUELTAS={'lejos':(lejos,(0,0,3280,1845),.5),'fachada':(fachada,(0,0,1100,1600),.64),'baranda':(lambda:baranda(0),(130,30,345,645),1),'baranda-rota':(lambda:baranda(1),(130,30,345,645),1)}
