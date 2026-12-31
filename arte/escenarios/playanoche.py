# Barcelona: fiesta de noche en un club de playa
import kit as K,numpy as np,math
from kit import *
from comun import *
from playa import palmera
HOR=1118;LU=['#ff5fa8','#5fd8ff','#ffd45c','#a77bff']
def altavoz(x,y,w,h):
    o=caja(x,y,w,h,'#2a2340',3.6,pol(rec(x+w*.78,y,w*.22,h),INK,.3));n=round(h/w)
    for i in range(n):cy=y+h*(i+.5)/n;o+=forma(elipse(x+w/2,cy,w*.36,w*.36,22),'#453a66',3)+forma(elipse(x+w/2,cy,w*.24,w*.24,18),'#171226',2.6)+forma(elipse(x+w/2,cy,w*.09,w*.09,12),'#ff5fa8',2)
    return o
def fondo(parte=0):
    o=cielo([(0,300,'#120f3a'),(300,520,'#1d1858'),(520,700,'#33217a'),(700,850,'#5a2d92'),(850,980,'#8e3f9c'),(980,1130,'#c9588f')])
    for _ in range(130):x,y=K.R.uniform(0,W),K.R.uniform(20,820);r=K.R.uniform(1.6,3.8);o+=pol([(x-r,y),(x,y-r*2),(x+r,y),(x,y+r*2)],'#fff6d8',K.R.uniform(.4,.95))
    o+=halo(2130,860,190,'#fff0c8',.12)+forma(elipse(2130,860,74,74,28),'#fff3d0',3.6,s=pol(elipse(2150,842,14,12),'#e6d2a8')+pol(elipse(2106,884,18,15),'#e6d2a8'))
    if parte:o='' # solo lo de detrás del cielo (1: lejos, 2: cerca)
    # ciudad en la costa: dos torres gemelas, el hotel con forma de vela y la torre del teleférico del puerto
    o+=ciudad(1010,1080,[('#4a2f7c','#38235f'),('#573588','#41286a')],'#ffd27a',-20,1010,.5,(56,110))+ciudad(1040,1090,[('#4a2f7c','#38235f')],'#ffd27a',2500,W,.5,(56,110))
    o+=torre(560,770,92,'#5b3a92','#432a70','#ffdf96',pr=.55)+torre(672,756,92,'#51348a','#3b2566','#8fe3ff',pr=.5)
    V=cr([(890,1140),(884,960),(908,820),(960,716),(1012,672)],8);Q=np.r_[V,[(1030,1140)]];o+=forma(Q,'#7a55b8',4,s=clip(Q,pol([(985,660),(1040,660),(1040,1150),(972,1150)],'#573a92')+''.join(tinta(seg([(870,y),(1040,y)],paso=60),3,'#c9b2f4',op=.75) for y in range(730,1130,24))+''.join(pol(rec(900+(i*47)%110,736+(i*i*31)%380,16,12),'#ffe39a') for i in range(26))))
    for x in(2700,):
        o+=tinta([(x-46,1130),(x-16,800)],8)+tinta([(x+46,1130),(x+16,800)],8)+''.join(lin(x-46+i*3.6,1130-i*40,x+42-i*3.6,1090-i*40,3)+lin(x+46-i*3.6,1130-i*40,x-42+i*3.6,1090-i*40,3) for i in range(8))+caja(x-34,772,68,34,'#e06a5c',3.4)+tinta(cr([(x,776),(2990,850),(3290,872)]),3.4)+tinta(cr([(x,776),(2420,860),(2260,905)]),3.4)
    if parte==1:return o
    o+=pol(rec(0,HOR,W,420),'#2b2b7c')+pol(rec(0,HOR,W,26),'#a0508f')+tinta(seg([(0,HOR),(W,HOR)],paso=100),3)
    for i in range(18):y=HOR+8+i*9;w=120*(1-i/40)*(.55+.45*math.sin(i*2.1)**2);o+=pol(cr([(2130-w,y),(2130,y-4),(2130+w,y),(2130,y+4)],5,True),'#fff0c8',.85)
    for _ in range(90):x=K.R.uniform(0,W);y=HOR+K.R.uniform(12,150);l=K.R.uniform(30,110);o+=tinta(cr([(x,y),(x+l*.3,y-5),(x+l*.6,y+1),(x+l,y-3)]),2.8,['#ff9ac8','#6a6ad8','#ffd48a'][K.R.integers(3)],op=.7)
    if parte==2:o=''
    P=cr([(0,1256),(700,1240),(1640,1250),(2500,1238),(W,1254)],8);o+=forma(np.r_[P,[(W+9,1500),(-9,1500)]],'#6a4a86',3)
    # escenario del DJ: pantalla de barras, mesa, altavoces y cercha
    o+=caja(1268,884,744,320,'#1b1536',4.4)
    for i in range(24):
        h=1+int(6.4*abs(math.sin(i*1.7)*math.cos(i*.61+1)))
        for j in range(h):o+=pol(rec(1288+i*29.4,1108-j*30,22,22),['#5fd8ff','#5fd8ff','#a77bff','#a77bff','#ff5fa8','#ff5fa8','#ffd45c'][j])
    o+=altavoz(1096,930,150,300)+altavoz(2034,930,150,300)
    for a,b in((1052,1076),(2204,2228)):
        o+=lin(a,1260,a,836,7)+lin(b,1260,b,836,7)+''.join(lin(a,860+i*44,b,882+i*44,3)+lin(b,882+i*44,a,904+i*44,3) for i in range(9))
    o+=lin(1046,836,2234,836,8)+lin(1046,866,2234,866,8)+''.join(lin(1052+i*42,836,1073+i*42,866,3)+lin(1073+i*42,866,1094+i*42,836,3) for i in range(28))
    for i,x in enumerate((1150,1330,1510,1770,1950,2130)):o+=caja(x-15,868,30,26,'#352b52',3)+forma([(x-17,894),(x+17,894),(x+22,922),(x-22,922)],LU[i%4],3)+halo(x,922,46,LU[i%4],.16)
    # DJ
    x=1640;o+=forma([(x-74,1190),(x-66,1086),(x-26,1066),(x+26,1066),(x+66,1086),(x+74,1190)],'#ffd45c',3.6,s=pol([(x+24,1066),(x+66,1086),(x+74,1190),(x+34,1190)],'#d89a3c'))+tinta([(x+60,1092),(x+112,1046),(x+104,968)],27)+tinta([(x+60,1092),(x+112,1046),(x+104,968)],19,'#c98d6a',pu=.02)+forma(elipse(x+104,958,16,17,12),'#c98d6a',3)+tinta([(x-62,1096),(x-104,1140),(x-70,1168)],26)+tinta([(x-62,1096),(x-104,1140),(x-70,1168)],18,'#c98d6a',pu=.02)
    o+=forma(elipse(x,1022,35,42,20),'#c98d6a',3.4)+forma([(x-37,1014),(x-34,984),(x-8,968),(x+22,972),(x+38,996),(x+37,1014),(x+12,1002),(x-16,1004)],'#2a1a2c',3)+caja(x-33,1010,28,17,'#151022',2.6)+caja(x+5,1010,28,17,'#151022',2.6)+tinta(cr([(x-40,1022),(x-38,978),(x,958),(x+38,978),(x+40,1022)]),9)+forma(elipse(x-41,1026,10,16,10),'#ff5fa8',3)+forma(elipse(x+41,1026,10,16,10),'#ff5fa8',3)+tinta(cr([(x-12,1044),(x,1050),(x+14,1042)]),3.4)
    o+=caja(1452,1164,376,120,'#3a2a6c',4,''.join(pol([(1452+i*47,1284),(1475+i*47,1190),(1499+i*47,1284)],LU[i%4],.75) for i in range(8)))+caja(1436,1150,408,24,'#5fd8ff',3.6)
    for q in(1540,1740):o+=forma(elipse(q,1148,56,12,20),'#1b1536',3)+forma(elipse(q,1146,18,4,12),'#ff5fa8',2)
    for a in((330,1420,720,1),(2560,1420,700,-1),(60,1420,980,1),(3230,1420,960,-1),(900,1360,520,-1)):o+=palmera(*a,1)
    for x in(0,1000,2280,3280):o+=caja(x-13,900,26,600,'#4a2f7c',3.6,pol(rec(x+3,900,12,600),'#33205c'))
    o+=tinta(seg([(-9,962),(W+9,962)],paso=90),6)
    for x in range(0,W,410):o+=cuelga(x,962,x+410,962,34,11,LU,7)
    return o
publico=gente(21,610)
def barra():
    o=suelo(['#5a4482','#63498c','#523c78','#6a5094'],'#2c1c4c',.5)
    for i in range(34):x,y=K.R.uniform(0,W),K.R.uniform(1520,1838);e=(y-1400)/210;o+=pol(elipse(x,y,34*e,9*e,14),LU[i%4],.22)
    for _ in range(120):x,y=K.R.uniform(0,W),K.R.uniform(1520,1838);e=(y-1400)/210;o+=pol([(x,y),(x+11*e,y-3*e),(x+13*e,y+3*e),(x+2*e,y+5*e)],LU[K.R.integers(4)],.9)
    d=lambda x,y,i:pol(rec(x-46,y-44,92,88),LU[i%4],.22)+caja(x-38,y-36,76,72,LU[i%4],3,pol(rec(x-38,y-36,76,24),'#ffffff',.3)+pol(rec(x+16,y-36,22,72),INK,.16))
    return o+mostrador(['#33245e','#3b2a6a'],'#251a48','#e8e4ff','#a79be0',d,paso=128)
def jamon(k):
    # bolas de espejos y focos
    c=LU[k];cx=150
    if k==1:
        E=elipse(cx,120,62,62,40);s=''
        for j in range(9):
            for i in range(9):s+=pol(rec(cx-62+i*14+(j%2)*3,60+j*14,12,12),['#f4f6ff','#b9c4ee','#8d97d8','#ffb6dc','#9fe8ff','#6d72b8'][(i*5+j*3+i*j)%6])
        return tinta([(cx,0),(cx+1,30),(cx,58)],4.6)+pol(elipse(cx,120,112,112,26),'#cfe0ff',.14)+forma(E,'#555a9c',4,s=clip(E,s+pol(elipse(cx+34,140,58,78),INK,.2)))+caja(cx-13,50,26,13,'#33202c',3)
    return tinta([(cx,0),(cx,26),(cx,52)],5)+pol([(cx-40,132),(cx+40,132),(cx+120,300),(cx-120,300)],c,.13)+forma([(cx-24,50),(cx+24,50),(cx+30,92),(cx+44,132),(cx-44,132),(cx-30,92)],'#3a3060',3.8,s=pol([(cx+8,50),(cx+24,50),(cx+44,132),(cx+16,132)],INK,.3))+forma(elipse(cx,132,44,12,20),c,3.4,s=pol(elipse(cx-8,130,22,6),'#ffffff',.7))
def primer():return hojas('#140c2c',-40,1)+hojas('#140c2c',W+40,-1)
DEF=fil(.62,.52,.76,.09,.05,.19)
