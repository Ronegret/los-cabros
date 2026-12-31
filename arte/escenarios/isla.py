# La isla del volcán: composición de diseno/arenas/isla llevada a las capas del duelo
import kit as K,numpy as np,math
from kit import *
from comun import *
from playa import palmera
HOR=1118;VX,VY=1400,912
TI=[('#3f8f9e','#2c6c7c'),('#f0b040','#c08028'),('#d8583a','#a83c30'),('#6a9a4c','#4c7638')]
def cara(x,y,w,h,k,g=3.4):
    c,c2=TI[k%4];o=forma(cr([(x,y),(x+w/2,y-h*.03),(x+w,y),(x+w*1.03,y+h/2),(x+w,y+h),(x+w/2,y+h*1.03),(x,y+h),(x-w*.03,y+h/2)],5,True),c,g,s=pol(rec(x+w*.76,y-6,w*.4,h+12),c2))
    for q in(.27,.73):o+=forma(elipse(x+w*q,y+h*.33,w*.15,h*.14,14),'#fff6dc',g*.8)+pol(elipse(x+w*(q+.02),y+h*.35,w*.06,h*.07,8),INK)+lin(x+w*(q-.18),y+h*(.12 if q<.5 else .2),x+w*(q+.18),y+h*(.2 if q<.5 else .12),g*1.5)
    n=4;o+=caja(x+w*.18,y+h*.6,w*.64,h*.24,'#fff6dc',g*.9)+''.join(lin(x+w*(.18+.64*i/n),y+h*.6,x+w*(.18+.64*i/n),y+h*.84,g*.7) for i in range(1,n))+lin(x+w*.18,y+h*.72,x+w*.82,y+h*.72,g*.7)
    return o+forma([(x+w*.43,y+h*.42),(x+w*.57,y+h*.42),(x+w*.61,y+h*.55),(x+w*.39,y+h*.55)],c2,g*.7)
def totem(x,y,w,n,k):
    h=w*.98;o=''.join(cara(x-w/2,y-h*(i+1),w,h,k+i) for i in range(n));t=y-h*n
    return o+forma([(x-w*.62,t-w*.42),(x-w*.28,t-w*.16),(x,t-w*.62),(x+w*.28,t-w*.16),(x+w*.62,t-w*.42),(x+w*.44,t+3),(x-w*.44,t+3)],'#ff6a4c',3.4)
def fondo(parte=0):
    o=cielo([(0,260,'#1f5f9c'),(260,460,'#2a7fb4'),(460,640,'#3fa2c2'),(640,800,'#6cc4c4'),(800,930,'#a8dcb8'),(930,1130,'#ffe6a0')])
    for x,y,w,c in((520,560,300,'#d8f0e4'),(2500,470,340,'#d8f0e4'),(1900,680,240,'#f0f8e0'),(900,360,260,'#78b8d0'),(2950,740,260,'#fff4d0'),(1150,740,200,'#e8f8e0')):
        for d,q in((0,1),(17,.72),(-15,.5)):o+=pol(cr([(x-w*q+d,y+d),(x-w*q*.3,y+d-13),(x+w*q*.5,y+d-9),(x+w*q,y+d),(x+w*q*.2,y+d+9)],6,True),c,.9)
    if parte:o='' # solo lo de detrás del cielo (1: lejos, 2: cerca)
    # columna de humo quieta y resplandor de la boca
    if not parte:
        for x,y,r in((1410,840,56),(1450,772,74),(1520,700,92),(1610,620,112),(1730,540,130)):o+=pol(elipse(x,y,r*1.25,r*.8,18),'#5a5874',.55)+pol(elipse(x-r*.2,y-r*.16,r*.85,r*.5,16),'#8a86a0',.55)
    o+=halo(VX,VY-6,190,'#ff9a3c',.18)
    # islotes, volcán con su lava
    o+=forma(cr([(2380,HOR+10),(2470,1050),(2590,1020),(2700,1046),(2790,HOR+10)],8),'#4f9a80',3.4)+forma(cr([(330,HOR+10),(420,1060),(540,1040),(640,1070),(720,HOR+10)],8),'#4f9a80',3.4)
    I=cr([(850,HOR+10),(1080,1062),(1230,985),(VX-86,VY)],9);D=cr([(VX+86,VY),(1580,1000),(1740,1068),(1980,HOR+10)],9);V=np.r_[I,[(VX-44,VY+12),(VX,VY-4),(VX+40,VY+14)],D]
    lava=lambda x,l,w,c:cr([(x-w,VY-6),(x-w*.8,VY+l*.6),(x-w*.5,VY+l*.94),(x,VY+l),(x+w*.5,VY+l*.92),(x+w*.8,VY+l*.55),(x+w,VY-6)],7)
    s=pol([(VX+20,VY-20),(VX+100,VY-20),(2000,HOR+20),(1560,HOR+20),(1470,1030)],'#5a3c5c')+''.join(tinta([(a,b),(a+c,b+44),(a+c*1.3,b+76)],3.4,'#5a3c5c') for a,b,c in((1220,1010,-40),(1150,1050,-30),(1290,960,-26),(1310,1040,-20)))
    for x,l,w in((VX-52,96,21),(VX+4,186,27),(VX+56,120,19)):s+=pol(lava(x,l,w*1.7,0),'#ff7a2c',.35)+forma(lava(x,l,w,0),'#ff6a2c',3)+pol(lava(x-w*.12,l*.84,w*.46,0),'#ffd24a')
    o+=forma(V,'#84607c',4.4,s=clip(V,s))+tinta([(VX-86,VY),(VX-44,VY+12),(VX,VY-4),(VX+40,VY+14),(VX+86,VY)],9,'#ffd24a',pu=.02)
    P=cr([(760,HOR+16),(840,1080),(960,1060),(1080,1088),(1200,1072),(1330,1094),(1480,1076),(1620,1092),(1760,1070),(1900,1088),(2000,1076),(2090,HOR+16)],7);o+=forma(P,'#3f9a62',3.8,s=clip(P,''.join(pol(elipse(K.R.uniform(780,2060),K.R.uniform(1096,1124),K.R.uniform(26,56),13),'#2f7c54') for _ in range(40))))
    if parte==1:return o
    o+=pol(rec(0,HOR,W,420),'#1fa6b4')+pol(rec(0,HOR,W,30),'#8cd4b4')+tinta(seg([(0,HOR),(W,HOR)],paso=100),3)
    for i in range(8):y=HOR+12+i*10;w=70*(.55+.45*math.sin(i*2.1)**2);o+=pol(cr([(VX-w,y),(VX,y-4),(VX+w,y),(VX,y+4)],5,True),'#ff9a4c',.8)
    for _ in range(80):x=K.R.uniform(0,W);y=HOR+K.R.uniform(12,90);l=K.R.uniform(30,110);o+=tinta(cr([(x,y),(x+l*.3,y-5),(x+l*.6,y+1),(x+l,y-3)]),2.8,['#eafff0','#127c94'][K.R.integers(2)],op=.75)
    if parte==2:o=''
    P=cr([(0,1214),(300,1204),(700,1220),(1200,1206),(1640,1218),(2100,1204),(2700,1220),(W,1208)],8);o+=pol(np.r_[P+[0,-14],[(W,1500),(0,1500)]],'#fffbe4')+forma(np.r_[P,[(W+9,1500),(-9,1500)]],'#f2d490',3)
    # cabaña de paja, tótems y antorchas
    x=2180;o+=''.join(caja(x+a-9,1040,18,260,'#9a6a40',3.2) for a in(-120,120))+caja(x-126,1150,252,24,'#b8824c',3.2)
    for j in range(3):
        y=1000+j*26;w=110+j*32;Z=[(x-w*.6,y-34),(x+w*.6,y-34)];n=11;q=[(x+w-2*w*i/n,y+(16 if i%2 else 0)) for i in range(n+1)];o+=forma(Z+q,['#e8c46c','#d8ac54','#c8983f'][j],3.4)
    for a in((980,1290,112,3,0),(2520,1290,112,3,1),(360,1290,112,3,2)):o+=totem(*a)
    for x in(1130,1530,1860,2350,2720,780):o+=caja(x-8,1064,16,240,'#7a4a30',3.2)+forma([(x-23,1034),(x+23,1034),(x+14,1072),(x-14,1072)],'#b8824c',3.2,s=lin(x-19,1048,x+19,1048,2.6))+forma(cr([(x-19,1036),(x-17,1012),(x-7,1018),(x,988),(x+9,1014),(x+17,1008),(x+19,1036)],5),'#ff8a2c',3)+pol(cr([(x-10,1036),(x-5,1020),(x+1,1008),(x+7,1022),(x+10,1036)],5),'#ffe27a')
    for a in((620,1420,740,1),(2860,1420,760,-1),(60,1420,980,1),(3230,1420,960,-1)):o+=palmera(*a)
    for x in(0,1093,2187,3280):o+=caja(x-15,900,30,600,'#c8984c',3.8,pol(rec(x+3,900,14,600),'#94683a'))+''.join(caja(x-18,y,36,9,'#8a5c30',2.6) for y in(990,1080,1170))
    o+=tinta(seg([(-9,962),(W+9,962)],paso=90),7)
    # guirnalda de flores y hojas
    for i,x in enumerate(range(20,W,58)):
        o+=forma(cr([(x+30,964),(x+44,980),(x+38,1002),(x+24,984)],5,True),'#3f9a62',2.4);c=['#ff6a8a','#fff0d8','#ffb83c','#ff7a4c'][i%4];y=972+4*(i%2);o+=''.join(forma(elipse(x+math.cos(q)*11,y+math.sin(q)*11,9,9,8),c,2.2) for q in np.arange(0,6.2,1.257))+forma(elipse(x,y,6,6,8),'#ffe27a',2)
    return o
publico=gente(17,1460)
def barra():
    o=suelo(['#c8a878','#bc9c70','#d2b486','#b49468'],'#7a5c44',.62)
    for i in range(44):x=K.R.uniform(0,W);y=K.R.uniform(1530,1835);e=(y-1400)/210;o+=''.join(pol([(x+a*e,y),(x+(a+6)*e,y-K.R.uniform(12,26)*e),(x+(a+11)*e,y)],['#5a9a54','#3f7c48'][i%2]) for a in(-16,-4,8))
    o+=pol(rec(0,SUELO,W,24),INK,.35)+pol(rec(0,TAPA+26,W,SUELO-TAPA-26),'#7a5030')
    for i,x in enumerate(range(-20,W,34)):o+=caja(x,TAPA+28,34,SUELO-TAPA-44,['#d8a854','#cc9a48','#e0b464'][i%3],2.8,pol(rec(x+24,TAPA+28,10,140),'#a8783a')+lin(x+2,TAPA+66+(i*37%60),x+32,TAPA+66+(i*37%60),3))
    for i,x in enumerate(range(130,W,300)):o+=cara(x-52,TAPA+38,104,102,i,3.4)
    return o+pol(rec(0,TAPA+28,W,14),INK,.3)+caja(-10,SUELO-22,W+20,22,'#8a5c34',3.4)+caja(-12,TAPA,W+24,28,'#f0d088',3.8,pol(rec(-12,TAPA+17,W+24,12),'#b88c48')+pol(rec(-12,TAPA,W+24,5),'#fff6d0'))
def jamon(k):
    cx=150
    if k==0:return ''.join(tinta([(cx,0),(cx+a,86)],3.6) for a in(-34,34))+''.join(forma([(cx+a,100),(cx+a*1.5-7,54),(cx+a*1.5+9,58),(cx+a+14,100)],['#ff6a8a','#ffb83c','#3fb0a4'][abs(a)%3],3) for a in(-40,-22,-2,18,34))+cara(cx-50,92,100,122,2,3.8)
    if k==1:
        o=''.join(tinta([(cx,0),(cx+a,82)],3.6) for a in(-44,44))+halo(cx,104,110,'#ffb04a',.13)
        return o+forma([(cx-54,80),(cx+54,80),(cx+36,140),(cx-36,140)],'#8a5c34',3.8,s=pol([(cx+18,80),(cx+54,80),(cx+36,140),(cx+10,140)],'#643f28')+''.join(lin(cx-50+i*8,92+i*15,cx+50-i*8,92+i*15,2.6) for i in range(3)))+forma(cr([(cx-34,80),(cx-30,48),(cx-14,58),(cx-2,22),(cx+12,52),(cx+26,40),(cx+34,80)],5),'#ff8a2c',3.2)+pol(cr([(cx-18,80),(cx-10,60),(cx,46),(cx+10,62),(cx+17,80)],5),'#ffe27a')
    o=tinta([(cx,0),(cx,60)],4.6)
    for a,b in((-26,96),(26,100),(0,132)):o+=forma(elipse(cx+a,b,34,33,20),'#8a5a38',3.6,s=clip(elipse(cx+a,b,34,33,20),pol(elipse(cx+a+18,b+10,28,38),'#643c2c')))+''.join(pol(elipse(cx+a-9+q*8,b-12+(q%2)*7,3.4,3.4,7),INK) for q in range(3))
    return o+forma(cr([(cx-6,58),(cx-58,44),(cx-84,66),(cx-40,72)],6,True),'#3f9a62',3)+forma(cr([(cx+6,58),(cx+58,44),(cx+84,66),(cx+40,72)],6,True),'#2f7c54',3)
def primer():return hojas('#123432',-40,1)+hojas('#123432',W+40,-1)
DEF=fil(.92,.82,.78,.09,.06,.08)
