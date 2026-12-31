# Río: playa de día, con los cerros redondos, el teleférico y el paseo de olas blancas y negras
import kit as K,numpy as np,math
from kit import *
from comun import *
from playa import palmera
HOR=1118
def nube(x,y,e):P=cr([(x-190*e,y),(x-150*e,y-34*e),(x-96*e,y-36*e),(x-60*e,y-76*e),(x+6*e,y-84*e),(x+50*e,y-50*e),(x+104*e,y-56*e),(x+140*e,y-20*e),(x+200*e,y)],7);return pol(P,'#ffffff')+clip(P,pol(elipse(x+10*e,y+30*e,190*e,54*e),'#cfe8f4'))+tinta(P,3,'#5a8ab0',op=.7)
def cerro(P,c,c2,verde=None):
    Q=cr(P,10);m=max(P,key=lambda p:-p[1]);s=pol([(m[0]+14,m[1]-20),(P[-1][0]+40,m[1]-20),(P[-1][0]+40,1300),(m[0]+70,1300),(m[0]+30,m[1]+150)],c2)
    if verde:
        for _ in range(int((P[-1][0]-P[0][0])/15)):x=K.R.uniform(P[0][0],P[-1][0]);s+=pol(elipse(x,HOR-K.R.uniform(0,70),K.R.uniform(26,50),26,12),verde[K.R.integers(2)])
    return forma(Q,c,4.2,s=clip(Q,s))
def fondo(parte=0):
    o=cielo([(0,300,'#2f8fd8'),(300,540,'#4aaae4'),(540,760,'#74c4ec'),(760,940,'#a2daf2'),(940,1130,'#d2f0f4')])
    o+=halo(700,470,210,'#fff6c8',.2)+forma(elipse(700,470,92,92,32),'#fff3b0',4)
    for a in((360,760,1.2),(1180,560,1.4),(1980,440,1.1),(1720,640,.9),(1000,820,.9),(2560,680,1.5),(3050,520,1.1),(1560,800,.8)):o+=nube(*a)
    if parte:o='' # solo lo de detrás del cielo (1: lejos, 2: cerca)
    G=('#3f9a6c','#358460')
    o+=cerro([(2700,HOR+20),(2790,1010),(2900,900),(3010,850),(3120,900),(3340,1020)],'#7ab0a8','#5e948e')+cerro([(-60,1000),(120,900),(300,860),(460,950),(640,1060),(760,HOR+20)],'#7ab0a8','#5e948e')
    o+=cerro([(820,HOR+20),(960,1060),(1130,1010),(1300,1030),(1420,HOR+20)],'#5a9a7c','#467e68',G)
    o+=cerro([(1850,HOR+20),(1910,1040),(1950,930),(2020,836),(2110,812),(2196,856),(2262,960),(2320,1050),(2430,HOR+20)],'#8a8a7c','#686a68',G)
    o+=cerro([(1540,HOR+20),(1600,1056),(1680,1008),(1780,1004),(1850,1046),(1940,HOR+20)],'#6a9a78','#507c66',G)
    # teleférico
    o+=tinta(cr([(1730,1002),(1910,926),(2110,808)]),3.6)+tinta(cr([(1130,1008),(1430,1034),(1730,1002)]),3.6)+caja(1700,976,60,30,'#fff0d8',3)+caja(2082,786,58,28,'#fff0d8',3)
    for i,x in enumerate(range(2560,3280,60)):h=70+(i*53%80);o+=torre(x,HOR-h,54,['#fff0dc','#f4d8c0','#e8ecf0'][i%3],'#b8a8b0','#5a8ab0',HOR+20,.8,9,12,2.6)
    for i,x in enumerate(range(-20,700,60)):h=60+(i*47%90);o+=torre(x,HOR-h,54,['#fff0dc','#e8ecf0','#f4d8c0'][i%3],'#b8a8b0','#5a8ab0',HOR+20,.8,9,12,2.6)
    if parte==1:return o
    o+=pol(rec(0,HOR,W,420),'#1fa0b8')+pol(rec(0,HOR,W,34),'#1684a8')+tinta(seg([(0,HOR),(W,HOR)],paso=100),3)
    for _ in range(80):x=K.R.uniform(0,W);y=HOR+K.R.uniform(10,80);l=K.R.uniform(30,110);o+=tinta(cr([(x,y),(x+l*.3,y-5),(x+l*.6,y+1),(x+l,y-3)]),2.8,['#ffffff','#0f7a9c'][K.R.integers(2)],op=.75)
    if parte==2:o=''
    P=cr([(0,1206),(300,1196),(700,1212),(1200,1198),(1640,1210),(2100,1196),(2700,1212),(W,1200)],8);o+=pol(np.r_[P+[0,-16],[(W,1500),(0,1500)]],'#ffffff')+forma(np.r_[P,[(W+9,1500),(-9,1500)]],'#f8dc9c',3)
    def somb(x,y,r,c,c2):
        o=lin(x,y,x+r*.05,y+r*1.5,7,'#8a5238');D=np.r_[[(x+math.cos(t)*r,y-math.sin(t)*r*.62) for t in np.linspace(math.pi,0,20)]];B=np.linspace(x-r,x+r,7);s=''.join(pol([(x,y-r*.66),(B[i],y),(B[i+1],y)],[c,c2][i%2])+lin(x,y-r*.62,B[i],y,2.2) for i in range(6));return o+forma(D,c,3.6,s=clip(D,s))
    for a in((420,1130,130,'#ffcc3c','#2f9a5c'),(960,1140,116,'#e8503c','#ffffff'),(1420,1150,96,'#2f7fc0','#ffffff'),(2010,1146,104,'#ffcc3c','#2f9a5c'),(2520,1134,126,'#e8503c','#ffffff')):o+=somb(*a)
    # tablas de surf clavadas
    for x,c,c2 in((1200,'#ff7a5c','#fff0d8'),(1250,'#4ac0c0','#ffe27a'),(2300,'#ffcc3c','#e8503c'),(2790,'#7a6ad8','#fff0d8')):E=elipse(x,1110,25,128,26);o+=forma(E,c,3.6,s=clip(E,pol(rec(x-6,970,12,290),c2)+pol(rec(x+13,970,20,290),INK,.13)))
    for a in((680,1420,800,1),(2660,1420,790,-1),(60,1420,980,1),(3230,1420,960,-1)):o+=palmera(*a)
    for x in(0,1093,2187,3280):o+=caja(x-15,900,30,600,'#f4e4c4',3.8,pol(rec(x+3,900,14,600),'#c8b090'))
    o+=tinta(seg([(-9,962),(W+9,962)],paso=90),6)
    for i,x in enumerate(range(20,W,55)):o+=forma([(x,962),(x+44,962),(x+22,1004+3*(i%2))],['#2f9a5c','#ffcc3c','#2f7fc0','#ffffff'][i%4],2.4)
    return o
publico=gente(17,1240)
def barra():
    # el paseo: una ola negra por fila, siempre con la misma curva para que siga bien hacia abajo
    cx=W/2;o=pol(rec(0,SUELO,W,H-SUELO),'#e6dccb')
    for a,b in zip(FILAS,FILAS[1:]):
        X=np.linspace(-.05*W,1.05*W,420);f=lambda y,d,k:np.c_[X,y+(b-a)*(d+k*np.sin((X-cx)/((y-HO)*.62)*math.pi))]
        A,B=f(a,.38,.24),f(a,.80,.24);A[:,1]=np.maximum(A[:,1],a);o+=pol(np.r_[A,B[::-1]],'#5c586c')+tinta(seg([(0,b),(W,b)],paso=160),3.4,'#a39c9c',pu=.01)
    d=lambda x,y,i:forma(elipse(x,y+4,40,40,22),['#ffcc3c','#ffffff'][i%2],3.2,s=clip(elipse(x,y+4,40,40,22),''.join(pol([(x,y+4),(x+math.cos(q)*60,y+4+math.sin(q)*60),(x+math.cos(q+.5)*60,y+4+math.sin(q+.5)*60)],['#ff8a3c','#ff6a7a'][i%2]) for q in np.arange(0,6.2,1.047))))+forma(elipse(x,y+4,10,10,12),['#fff6d8','#ffd0d4'][i%2],2.4)
    return o+mostrador(['#2f9a6c','#2a8c78'],'#1f6a58','#ffe08a','#d8a03c',d,paso=150)
def jamon(k):
    # racimo de plátanos, coco y guacamayo en su aro
    cx=150
    if k==0:
        o=tinta([(cx,0),(cx+1,40),(cx,78)],6,'#6a4a2c')
        for a in(-52,-30,-8,16,40):E=np.r_[cr([(cx+a*.2-8,74),(cx+a*1.0-12,120),(cx+a*1.1,176)],7),cr([(cx+a*1.1+10,172),(cx+a*1.0+16,120),(cx+a*.2+8,74)],7)];o+=forma(E,['#ffd23c','#f4bc2c'][(a//2)%2],3.2)+pol(elipse(cx+a*1.1+5,176,6,6,8),INK)
        return o+caja(cx-15,62,30,18,'#7a8a3c',3)
    if k==1:return tinta([(cx,0),(cx+1,44),(cx,86)],5)+forma(elipse(cx,136,54,52,26),'#8a5a38',4,s=clip(elipse(cx,136,54,52,26),pol(elipse(cx+30,150,44,60),'#643c2c')+''.join(lin(cx-46+i*13,96+(i%3)*22,cx-38+i*13,116+(i%3)*22,2.2,'#c89868') for i in range(8))))+forma(elipse(cx-6,96,26,8,16),'#fff6e4',3)+tinta([(cx+4,96),(cx+22,52)],7)+tinta([(cx+4,96),(cx+22,52)],3.6,'#ff5a7a',pu=.02)
    o=tinta([(cx,0),(cx,30),(cx,52)],4.4)+tinta(elipse(cx,130,74,78,40),8,cerr=True)+tinta(elipse(cx,130,74,78,40),4,'#ffcc3c',cerr=True)
    o+=forma([(cx-8,176),(cx+14,176),(cx+20,268),(cx+4,288),(cx-6,262)],'#2f7fc0',3.4,s=pol([(cx+6,176),(cx+14,176),(cx+20,268),(cx+8,284)],'#ffcc3c'))+forma([(cx-24,96),(cx+6,72),(cx+32,96),(cx+36,150),(cx+14,196),(cx-10,192),(cx-28,150)],'#e8402c',3.8,True)+forma([(cx+2,112),(cx+34,104),(cx+38,152),(cx+18,190),(cx+2,160)],'#2f7fc0',3.2,True,s=pol([(cx+6,120),(cx+34,116),(cx+34,134),(cx+6,138)],'#ffcc3c'))
    return o+forma(elipse(cx-4,84,27,26,18),'#e8402c',3.6)+pol(elipse(cx-14,84,12,11,12),'#fff6e4')+pol(elipse(cx-13,83,4,4,8),INK)+forma([(cx-28,76),(cx-48,88),(cx-42,108),(cx-32,98),(cx-24,98)],'#33262e',3)+caja(cx-20,196,44,9,'#8a5238',3)
def primer():return hojas('#123a34',-40,1)+hojas('#123a34',W+40,-1)
DEF=fil(1.12,1.04,1.0,.08,.06,.07)
