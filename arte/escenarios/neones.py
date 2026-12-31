# Tokio: callejón de neones después de la lluvia. Los rótulos dicen cosas genéricas: ramen, cerveza, karaoke, sake
import kit as K,numpy as np,math
from kit import *
from comun import *
NE=['#ff4f8a','#4fe0f0','#ffd24a','#a070ff','#7cf08a']
def neon(x,y,w,h,t,c,fondo='#1c1436',vert=True,s=None):
    o=halo(x+w/2,y+h/2,max(w,h)*.62,c,.07)+caja(x,y,w,h,fondo,4)+tinta(seg([(x+9,y+9),(x+w-9,y+9),(x+w-9,y+h-9),(x+9,y+h-9)],True),4.4,c,cerr=True)
    L=list(t);s=s or (min(w*.66,(h-34)/len(L)) if vert else min(h*.6,(w-34)/len(L)))
    for i,q in enumerate(L):
        X,Y=(x+w/2,y+h/2+(i-(len(L)-1)/2)*s*1.02+s*.36) if vert else (x+w/2+(i-(len(L)-1)/2)*s*1.02,y+h/2+s*.36)
        if q=='ー' and vert:o+=caja(X-s*.06,Y-s*.78,s*.12,s*.82,'#ffffff',s*.05);continue
        o+=f'<text x="{X:.0f}" y="{Y:.0f}" font-family="IPAGothic" font-weight="bold" font-size="{s:.0f}" text-anchor="middle" fill="#fff" stroke="{c}" stroke-width="{s*.07:.1f}" paint-order="stroke">{q}</text>'
    return o
def casa(x,y,w,c,c2,luz=.5):
    o=caja(x,y,w,1500-y,c,4,pol(rec(x+w*.8,y,w*.2,1500-y),c2));n=max(2,int(w/110));m=w/n
    for j,yy in enumerate(range(int(y)+40,1010,112)):
        for i in range(n):
            q=K.R.random()<luz;X=x+m*i+m*.18;o+=caja(X,yy,m*.62,66,'#ffd98a' if q else '#2c2450',3,(pol(rec(X,yy,m*.62,20),'#fff3c8',.6) if q else pol([(X+8,yy+66),(X+30,yy),(X+44,yy),(X+22,yy+66)],'#8a7ad0',.3)))+lin(X+m*.31,yy,X+m*.31,yy+66,2.6)+caja(X-5,yy+66,m*.62+10,8,c2,2.4)
            if K.R.random()<.3:o+=caja(X+4,yy+78,m*.44,26,'#8a84a8',2.8,''.join(lin(X+9,yy+84+k*6,X+m*.4,yy+84+k*6,1.8) for k in range(3)))
    return o
def tienda(x,w,c,c2,luz='#ffcf7a'):
    o=caja(x,1010,w,480,'#2c1c34',4)+pol(rec(x+16,1060,w-32,300),luz,.85)+pol(rec(x+16,1060,w-32,66),'#fff0c0',.5)
    for i in range(int(w/58)):q=x+44+i*58;o+=forma(elipse(q,1206,17,12,12),['#e8604c','#fff0d8','#5aa8a0'][i%3],2.6)
    o+=caja(x+10,1222,w-20,14,'#7a4a3c',3);n=int(w/64);d=(w-16)/n
    for i in range(n):o+=forma([(x+8+i*d,1054),(x+8+(i+1)*d-5,1054),(x+8+(i+1)*d-7,1132),(x+11+i*d,1136)],[c,c2][i%2],3)
    return o+caja(x-10,1036,w+20,22,'#5a3440',3.6)
def fondo(parte=0):
    o=cielo([(0,420,'#0f0c2c'),(420,700,'#1c1448'),(700,900,'#3a1f66'),(900,1500,'#6a2f80')])
    if parte:o='' # solo lo de detrás del cielo (1: lejos, 2: cerca)
    o+=ciudad(560,800,[('#2c1f58','#20163f'),('#33245f','#251a48')],'#ffb8d8',900,2380,.4,(90,170))
    # torre lejana de hierro, al fondo de la calle
    x=1640;o+=tinta([(x-92,1200),(x-34,820),(x-6,560)],11)+tinta([(x+92,1200),(x+34,820),(x+6,560)],11)+tinta([(x-92,1200),(x-34,820),(x-6,560)],6,'#ff7a5c',pu=.01)+tinta([(x+92,1200),(x+34,820),(x+6,560)],6,'#ff7a5c',pu=.01)
    for i in range(9):y=1170-i*62;w=88*(1-i/9.6)**1.35+6;o+=lin(x-w,y,x+w*.86,y-56,4,'#ff9a6c')+lin(x+w,y,x-w*.86,y-56,4,'#ff9a6c')
    o+=caja(x-46,850,92,26,'#fff0d8',3.4)+lin(x,560,x,480,6)+bomb(x,478,7,'#ff5c5c')
    if parte==1:return o
    if parte==2:o=''
    for a in((-60,330,330,'#40306c','#2c2050'),(260,520,300,'#4c3470','#352452'),(540,420,300,'#392c6a','#281e4c'),(830,640,250,'#54386e','#3a2650'),(1070,790,240,'#43306a','#2e214c')):o+=casa(*a)
    for a in((1990,770,230,'#4c3470','#352452'),(2200,600,270,'#392c6a','#281e4c'),(2460,430,290,'#54386e','#3a2650'),(2740,540,280,'#40306c','#2c2050'),(3010,340,330,'#4a356e','#322450')):o+=casa(*a)
    for a in((-40,420,'#c8385a','#a82848'),(420,380,'#2f7fa0','#246484'),(840,390,'#e8dcc8','#c8b8a8'),(2060,390,'#c8385a','#a82848'),(2490,370,'#3c8a6c','#2c6c54'),(2900,420,'#e8dcc8','#c8b8a8')):o+=tienda(*a)
    # calle al fondo: suelo mojado con reflejos
    P=[(1235,1500),(1330,1190),(1950,1190),(2050,1500)];o+=forma(P,'#352a5c',4,s=clip(P,''.join(pol(rec(1290+i*62,1196,30,320),NE[i%5],.24) for i in range(13))))
    for x,y,e in((1480,1170,1.0),(1590,1186,.8),(1775,1168,1.06)):o+=forma([(x-26*e,y+34),(x-20*e,y-60*e),(x+20*e,y-60*e),(x+26*e,y+34)],'#2a1e48',2.6)+forma(cr([(x-74*e,y-74*e),(x-40*e,y-116*e),(x,y-130*e),(x+40*e,y-116*e),(x+74*e,y-74*e)],6),['#e85a78','#e8f4ff','#ffd24a'][int(x)%3],3)
    for a in((330,560,96,360,'ラーメン',NE[0]),(610,470,88,300,'居酒屋',NE[2]),(806,690,78,236,'ビール',NE[1]),(1010,760,70,170,'お酒',NE[4]),(1240,800,64,190,'カレー',NE[3]),(1960,790,68,190,'寿司',NE[1]),(2130,640,84,300,'カラオケ',NE[3]),(2410,500,92,310,'焼き鳥',NE[2]),(2660,600,84,270,'たこ焼',NE[0]),(2950,470,98,330,'ゲーム',NE[4])):o+=neon(*a)
    for a in((40,934,250,88,'ラーメン',NE[0]),(470,934,280,88,'カラオケ',NE[1]),(880,934,240,88,'ビール',NE[2]),(1960,936,120,86,'酒',NE[4]),(2130,934,270,88,'たこ焼き',NE[0]),(2540,934,270,88,'ゲーム',NE[3]),(2960,934,260,88,'居酒屋',NE[2])):o+=neon(*a,vert=False)
    # dibujos de neón: un gato y un cuenco
    x,y=2310,820;o+=halo(x,y,110,NE[2],.09)+''.join(tinta(q,w,c,cerr=True) for w,c in((11,INK),(6,NE[2])) for q in(cr([(x-62,y+20),(x-60,y-34),(x-56,y-72),(x-30,y-50),(x,y-54),(x+30,y-50),(x+56,y-72),(x+60,y-34),(x+62,y+20),(x+30,y+52),(x-30,y+52)],7,True),))+''.join(pol(elipse(x+a,y-4,7,12,12),'#fff') for a in(-24,24))+tinta(cr([(x-14,y+22),(x-6,y+30),(x,y+20),(x+6,y+30),(x+14,y+22)]),5,'#fff',pu=.05)
    x,y=960,860;o+=halo(x,y,100,NE[0],.09)+''.join(tinta(cr([(x-66,y),(x+66,y),(x+46,y+44),(x,y+56),(x-46,y+44)],7,True),w,c,cerr=True) for w,c in((11,INK),(6,NE[0])))+''.join(tinta(cr([(x+a,y-14),(x+a+9,y-30),(x+a-5,y-46),(x+a+5,y-64)]),6,NE[1],pu=.05) for a in(-30,0,30))
    # cables cruzando la calle y un poste
    for a,b,c in((700,2600,70),(560,2700,110),(820,2480,40)):o+=tinta(cr([(a,b*.0+680+c),(1640,790+c),(b,650+c)]),3.6)
    for x in(0,1160,2120,3280):o+=caja(x-13,850,26,660,'#4a4460',3.6,pol(rec(x+3,850,12,660),'#302c48'))
    o+=tinta(seg([(-9,962),(W+9,962)],paso=90),6)
    return o
publico=gente(16,1010)
def barra():
    o=suelo(['#3a3560','#423a6a','#353058','#484074'],'#1c1838',.7)
    for i in range(46):x=K.R.uniform(0,W);y=K.R.uniform(1512,1800);e=(y-1380)/200;o+=pol(cr([(x-60*e,y),(x-14*e,y-8*e),(x+44*e,y-5*e),(x+66*e,y+2*e),(x+8*e,y+9*e)],6,True),NE[i%5],.26)
    d=lambda x,y,i:''.join(lin(x-54+k*18,y-56,x-54+k*18,y+58,2.6,'#3c1a24',.7) for k in range(7))
    o+=mostrador(['#8a3c3c','#7c3438'],'#4c2230','#d8a468','#a07040',d,paso=140)
    return o+''.join(forma(elipse(x,TAPA+92,44,50,24),'#ffe0b0',3.6,s=clip(elipse(x,TAPA+92,44,50,24),pol(rec(x+18,TAPA+30,40,130),'#d89a6c',.7)))+f'<text x="{x}" y="{TAPA+113}" font-family="IPAGothic" font-weight="bold" font-size="58" text-anchor="middle" fill="#a8283c">{t}</text>' for x,t in((250,'酒'),(810,'味'),(1370,'祭'),(1930,'酒'),(2490,'味'),(3050,'祭')))
def jamon(k):return farol(k,[('#ff5c4c','#b82c3c'),('#fff0d8','#d8b498'),('#ff5c4c','#b82c3c')],64,100,[128,104,150][k])
def primer():
    D='#120a22';o=''
    for l,x in((1,-30),(-1,W+30)):o+=pol(rec(x-140 if l>0 else x-20,1230,160,620),D)+pol([(x,1300),(x+l*330,1330),(x+l*330,1400),(x,1420)],D)+''.join(pol(elipse(x+l*(170+i*96),1470,40,50,16),D) for i in range(2))
    return o
DEF=fil(.66,.56,.80,.10,.05,.16)
