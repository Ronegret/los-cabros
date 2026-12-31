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
def fondo():
    o=cielo([(0,260,'#4a4a9c'),(260,430,'#7a5cac'),(430,580,'#b86eae'),(580,710,'#ea8a9c'),(710,830,'#ffab86'),(830,1130,'#ffd094')])
    for x,y,w,c in((420,520,300,'#ffb4b0'),(1000,430,220,'#d08ac0'),(2300,500,330,'#ffb4b0'),(2860,390,240,'#c884c0'),(1660,330,260,'#a878bc'),(3000,640,220,'#ffd0a8'),(1180,640,260,'#ffc8b0'),(2050,690,230,'#ffc8b0'),(1560,470,190,'#d890b8')):
        for d,q in((0,1),(17,.72),(-15,.5)):o+=pol(cr([(x-w*q+d,y+d),(x-w*q*.3,y+d-13),(x+w*q*.5,y+d-9),(x+w*q,y+d),(x+w*q*.2,y+d+9)],6,True),c,.85)
    # la cordillera, muy alta y rosada de sol
    o+=monte([(-60,1080),(150,985),(330,1070),(560,925),(760,1060),(930,995),(1090,1075),(1340,912),(1540,1050),(1690,985),(1850,1072),(2130,905),(2370,1055),(2590,985),(2790,1072),(3010,925),(3340,1080)],'#a86fa4','#7a5494',('#fff6ee','#e2b4c4'),4.6,nk=.72)
    o+=''.join(pol(rec(0,y,W,1300-y),'#e8a8b4',.13) for y in(1050,1080))
    # el cerro con su teleférico
    P=cr([(150,1300),(300,1120),(520,1030),(700,1000),(860,1036),(1060,1120),(1200,1300)],8);o+=forma(P,'#4f7a64',4,s=clip(P,pol([(720,890),(900,930),(1240,1300),(760,1300)],'#3c6256')+''.join(pol(elipse(K.R.uniform(230,1100),K.R.uniform(980,1240),K.R.uniform(16,34),12),'#3c6256',.8) for _ in range(46))))
    o+=caja(690,955,20,52,'#f4ead8',3)+forma([(684,955),(700,913),(716,955)],'#f4ead8',3)
    o+=tinta(cr([(700,969),(1180,1040),(1480,1110)]),3.6)
    # ciudad: la torre altísima de cristal y sus vecinas
    PA=[('#8a6ab0','#6a4e92'),('#9a74b4','#745698'),('#7a62a8','#5c488a')];o+=ciudad(1112,1150,PA,'#ffe39a',-20,W,.42,(70,140))
    x=2010;Q=[(x-60,1300),(x-56,990),(x-45,900),(x-24,846),(x+24,846),(x+45,900),(x+56,990),(x+60,1300)];o+=forma(Q,'#8fb4d8',4.4,s=clip(Q,pol(rec(x+16,640,70,680),'#5f86b8')+''.join(lin(x-70,y,x+70,y,2.2,'#4a6a9c',.7) for y in range(690,1300,20))+''.join(lin(x+a,650,x+a*1.2,1300,2.4,'#4a6a9c',.8) for a in(-38,-14,16,40))+pol([(x-62,1010),(x-20,640),(x-4,640),(x-44,1300),(x-66,1300)],'#fff0dc',.4)))+lin(x,846,x,800,5)+bomb(x,796,6,'#ff6a5c')
    o+=torre(1790,1085,120,'#a27cbc','#7a5a9c','#ffe39a',pr=.5)+torre(2110,1070,104,'#8f70b4','#6c5294','#ffe39a',pr=.5)+torre(2262,1095,130,'#a27cbc','#7a5a9c','#ffe39a',pr=.45)+torre(2860,1060,128,'#8f70b4','#6c5294','#ffe39a',pr=.45)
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
