# Feria de noche. Mismas capas y medidas que el bar
import kit as K,numpy as np,math
from kit import *
LUZ=['#ffe27a','#ff7a8a','#7ae0ff','#b6ff8a','#ffb04a']
def bomb(x,y,r,c):return pol(elipse(x,y,r*3.2,r*3.2,14),c,.13)+pol(elipse(x,y,r*1.9,r*1.9,12),c,.22)+forma(elipse(x,y,r,r,10),c,1.8,s=pol(elipse(x-r*.3,y-r*.3,r*.4,r*.4,6),'#fff'))
def guirn(x0,y0,x1,y1,cae,n,r=8):
    t=np.linspace(0,1,n);X=x0+(x1-x0)*t;Y=y0+(y1-y0)*t+cae*4*t*(1-t);return tinta(np.c_[X,Y],3.4,pu=.01)+''.join(bomb(X[i],Y[i]+r,r,LUZ[i%5]) for i in range(1,n-1))
def toldo(x,y,w,h,c,n=8,c2='#fff0d8'):
    o='';d=w/n;s=h*.35
    for i in range(n):
        a,b=x+i*d,x+(i+1)*d;f0=lambda q:x+w/2+(q-x-w/2)*.84;P=[(f0(a),y),(f0(b),y),(b,y+h)]+[(b-d/2+math.cos(t)*d/2,y+h+math.sin(t)*s) for t in np.linspace(0,math.pi,8)]+[(a,y+h)];o+=forma(P,[c,c2][i%2],3,s=pol([(a,y+h),(b,y+h),(b,y+h+s),(a,y+h+s)],INK,.0)+clip(P,pol(rec(a,y+h-6,d,s+9),INK,.16)))
    return o+caja(x+w*.07,y-14,w*.86,16,'#ffc23c',3)
def puesto(x,w,c,tipo):
    y=1000;o=caja(x+18,y+40,w-36,300,'#5a2c4c',3.4,pol(rec(x+18,y+40,w-36,150),'#ffb85c',.55)+pol(rec(x+18,y+40,w-36,70),'#ffe08a',.35))
    n=int((w-90)/64)
    for i in range(n):
        q=x+56+i*(w-112)/max(1,n-1);z=y+118
        if tipo==0:o+=lin(q,z-40,q,z-8,2.6)+forma(elipse(q,z+14,21,25,14),['#ff8aa8','#7ad0e8','#ffd45c'][i%3],2.8)+pol(elipse(q-6,z+6,3,4,6),INK)+pol(elipse(q+6,z+6,3,4,6),INK)+forma(elipse(q-15,z-10,8,8,8),['#ff8aa8','#7ad0e8','#ffd45c'][i%3],2.4)+forma(elipse(q+15,z-10,8,8,8),['#ff8aa8','#7ad0e8','#ffd45c'][i%3],2.4)
        if tipo==1:o+=lin(q,z+48,q,z+8,4,'#fff0d8')+forma(elipse(q,z-4,24,27,12),['#ffb0d0','#a8e0ff'][i%2],2.8,True)+tinta(cr([(q-12,z-4),(q-2,z-14),(q+10,z-4),(q,z+6)]),2.4,'#c06090')
        if tipo==2:o+=forma([(q-17,z+44),(q-21,z+4),(q+21,z+4),(q+17,z+44)],'#fff0d8',2.8,s=pol([(q-7,z+44),(q-8,z+4),(q+4,z+4),(q+3,z+44)],'#e0504a'))+''.join(forma(elipse(q+a,z-b,10,9,8),'#ffe9a8',2.2) for a,b in((-13,2),(13,2),(0,7),(-6,14),(8,14)))
    for q in(x+14,x+w-32):o+=caja(q,y+30,18,320,'#7a4a5a',3,pol(rec(q+10,y+30,9,320),'#4a2844'))
    return o+toldo(x,y,w,52,c)
def noria(cx,cy,r):
    o=tinta([(cx-r*.5,cy+r*1.3),(cx-r*.25,cy+r*.6),(cx,cy)],20)+tinta([(cx+r*.5,cy+r*1.3),(cx+r*.25,cy+r*.6),(cx,cy)],20)+tinta([(cx-r*.5,cy+r*1.3),(cx,cy)],12,'#8a5aa8',pu=.01)+tinta([(cx+r*.5,cy+r*1.3),(cx,cy)],12,'#6a4490',pu=.01)
    for q,w,c in((1,20,INK),(1,11,'#ff7aa0'),(.86,13,INK),(.86,6,'#ffc23c')):o+=tinta(elipse(cx,cy,r*q,r*q,60),w,c,cerr=True)
    for i in range(16):
        a=i*math.pi/8+.1;ca,sa=math.cos(a),math.sin(a);o+=lin(cx,cy,cx+ca*r,cy+sa*r,5)+lin(cx,cy,cx+ca*r*.98,cy+sa*r*.98,2,'#c8a0e0')
        for q in(.3,.44,.58,.72):o+=bomb(cx+ca*r*q,cy+sa*r*q,5,LUZ[(i+int(q*10))%5])
    for i in range(48):a=i*math.pi/24;o+=bomb(cx+math.cos(a)*r*.93,cy+math.sin(a)*r*.93,6,LUZ[i%5])
    for i in range(16):
        a=i*math.pi/8+.1;x,y=cx+math.cos(a)*r,cy+math.sin(a)*r;c=['#ff6a55','#ffc23c','#3cb8b0','#a86ae0'][i%4];o+=lin(x,y,x,y+18,5)+forma([(x-28,y+40),(x+28,y+40),(x+20,y+68),(x-20,y+68)],c,3)+forma(cr([(x-31,y+22),(x,y+4),(x+31,y+22)],6),c,3)+lin(x-26,y+22,x-26,y+42,3)+lin(x+26,y+22,x+26,y+42,3)
    return o+forma(elipse(cx,cy,34,34,18),'#ffc23c',4)+forma(elipse(cx,cy,16,16,12),'#ff6a55',3)
def carpa(x,y,w,h):
    o='';n=8;ap=(x+w/2,y)
    for i in range(n):
        a,b=x+i*w/n,x+(i+1)*w/n;o+=forma([ap,(b,y+h*.55),(b-w/n/2,y+h*.60),(a,y+h*.55)],['#e0405a','#fff0d8'][i%2],3)+forma([(a+6,y+h*.57),(b-6,y+h*.57),(b,y+h*1.2),(a,y+h*1.2)],['#a82c54','#e0c4c0'][i%2],3)
    return o+lin(*ap,ap[0],y-60,5)+forma([(ap[0],y-60),(ap[0]+58,y-46),(ap[0],y-30)],'#ffc23c',2.8)+''.join(bomb(x+i*w/16,y+h*.57+(i%2)*6,7,LUZ[i%5]) for i in range(17))
def fuego(x,y,r,c):
    o=pol(elipse(x,y,r*1.1,r*1.1,20),c,.10)
    for i in range(18):
        a=i*math.pi/9;q=1 if i%2 else .72;o+=tinta([(x+math.cos(a)*r*.3,y+math.sin(a)*r*.3),(x+math.cos(a)*r*.6*q,y+math.sin(a)*r*.6*q),(x+math.cos(a)*r*q,y+math.sin(a)*r*q+r*.06)],6,c,pu=.6)+pol(elipse(x+math.cos(a)*r*q*1.08,y+math.sin(a)*r*q*1.08+r*.07,4.5,4.5,7),'#fff')
    return o
def fondo(parte=0):
    o=''
    for y0,y1,c in((0,420,'#1c1748'),(420,640,'#2a1f63'),(640,820,'#41297a'),(820,980,'#64348a'),(980,1400,'#8f3f8c')):o+=pol(rec(0,y0,W,y1-y0+2),c)
    for _ in range(150):x,y=R.uniform(0,W),R.uniform(20,900);r=R.uniform(1.6,4);o+=pol([(x-r,y),(x,y-r*2),(x+r,y),(x,y+r*2)],'#fff6d8',R.uniform(.4,.95))
    o+=pol(elipse(1290,560,118,118,30),'#fff0c0',.14)+forma(elipse(1290,560,82,82,28),'#fff0c8',3.6,s=pol(elipse(1312,540,15,13),'#e0cca0')+pol(elipse(1262,588,20,17),'#e0cca0')+pol(elipse(1270,528,9,8),'#e0cca0'))
    if parte:o='' # solo lo de detrás del cielo (1: lejos, 2: cerca)
    for a in((720,560,150,'#ff8aa8'),(1720,470,170,'#ffe27a'),(2010,760,96,'#7ae0ff'),(1040,800,84,'#b6ff8a'),(3080,520,150,'#ffb04a')):o+=fuego(*a)
    q=-20
    while q<W:
        b=R.uniform(90,190);t=R.uniform(960,1070);o+=forma([(q,1400),(q,t),(q+b*.5,t-R.uniform(0,40)),(q+b,t),(q+b,1400)],'#3a2468',2.6)+''.join(caja(q+b*u,t+30+v*44,14,20,'#ffd27a',1.8) for u in(.2,.6) for v in range(4) if R.random()<.6);q+=b
    o+=noria(2440,860,380)+carpa(150,790,640,420)
    # montaña rusa
    X=np.linspace(880,1980,90);Y=1000-90*np.sin((X-880)/120)-50*np.sin((X-880)/310);
    for i in range(0,90,5):o+=lin(X[i],Y[i],X[i],1360,5,'#241648')+lin(X[i],Y[i]+50,X[min(i+5,89)],Y[min(i+5,89)]+170,2.6,'#241648')
    o+=tinta(np.c_[X,Y],19,pu=.01)+tinta(np.c_[X,Y],10,'#3cb8b0',pu=.01)
    for k in range(4):i=34+k*3;a=math.atan2(Y[i+1]-Y[i-1],X[i+1]-X[i-1]);o+=f'<g transform="translate({X[i]:.0f} {Y[i]:.0f}) rotate({math.degrees(a):.0f})">'+forma(elipse(-6,-42,10,11,12),PIEL[k],2.6)+forma([(-24,-8),(-26,-34),(16,-34),(24,-22),(24,-8)],['#ffc23c','#ff6a55'][k%2],3)+'</g>'
    if parte==1:return o
    if parte==2:o=''
    for a in((-60,430,'#e0504a',0),(440,400,'#2fa7a0',1),(930,380,'#ffb02c',2),(1400,440,'#e0509a',0),(1930,380,'#2fa7a0',2),(2400,420,'#e0504a',1),(2890,440,'#ffb02c',0)):o+=puesto(*a)
    for x in(0,820,1640,2460,3280):o+=caja(x-13,880,26,620,'#5a3a80',3.6,pol(rec(x+3,880,12,620),'#3a2468'))+bomb(x,870,17,'#ffe27a')
    for x in(0,820,1640,2460):o+=guirn(x,900,x+820,900,74,21,9)
    return o+tinta(seg([(-9,962),(W+9,962)],paso=90),4.4)
def publico(p):
    o='';n=18
    for i in range(n):o+=persona(90+i*(W-180)/(n-1)+((i*53)%47-23),1322,1.12,p,520+i)
    return '<g filter="url(#gente)">'+o+'</g>'
def barra():
    cx=W/2;ho=1290;o=pol(rec(0,SUELO,W,H-SUELO),'#6a4a7c')
    ys=[SUELO]+[SUELO+a for a in(11,25,44,70,104,150,210,290,400)]
    for j,(a,b) in enumerate(zip(ys,ys[1:])):
        for i in range(-52,53):
            z=(j%2)*.5;P=[]
            for yy,ii in((a,i+z),(a,i+z+1),(b,i+z+1),(b,i+z)):P.append((cx+ii*.62*(yy-ho),yy))
            if P[2][0]<-20 or P[3][0]>W+20:continue
            g=(b-a)*.07;P=[(P[0][0]+g,a+g),(P[1][0]-g,a+g),(P[2][0]-g,b-g),(P[3][0]+g,b-g)];o+=pol(P,['#7c5a8c','#74528a','#866296','#6e4c80'][(i*7+j*3)%4]);
            if j>2:o+=tinta(seg(P,True,60),1+j*.28,'#2c1640',cerr=True)
    for _ in range(150):x,y=R.uniform(0,W),R.uniform(1520,1838);e=(y-1400)/210;o+=pol([(x,y),(x+11*e,y-3*e),(x+13*e,y+3*e),(x+2*e,y+5*e)],LUZ[R.integers(5)],.9)
    o+=pol(rec(0,SUELO,W,26),INK,.35)
    o+=pol(rec(0,TAPA+26,W,SUELO-TAPA-26),'#33205c')
    for i,x in enumerate(range(-30,W,137)):
        P=rec(x,TAPA+28,137,SUELO-TAPA-44);c=['#c8385a','#fff0d8'][i%2];o+=forma(P,c,3,s=pol(rec(x+104,TAPA+28,33,140),INK,.13));m=(x+68,TAPA+92);o+=forma([(m[0]+math.cos(-1.571+k*.6283)*(32 if k%2==0 else 14),m[1]+math.sin(-1.571+k*.6283)*(32 if k%2==0 else 14)) for k in range(10)],['#ffc23c','#c8385a'][i%2],3)
    o+=pol(rec(0,TAPA+28,W,16),INK,.3)+caja(-10,SUELO-24,W+20,24,'#4a2c74',3.4)+caja(-12,TAPA,W+24,28,'#ffb02c',3.8,pol(rec(-12,TAPA+17,W+24,12),'#c87820')+pol(rec(-12,TAPA,W+24,5),'#ffe08a'))
    for i,x in enumerate(range(26,W,68)):o+=bomb(x,TAPA+15,7,'#fff3b0' if i%2 else '#ffffff')
    for x,k in((210,0),(265,0),(610,1),(880,2),(1130,0),(1420,1),(1660,2),(1890,0),(1940,0),(2260,1),(2520,2),(2800,0),(3060,1)):
        if k==0:o+=jarra(x,TAPA+2,42)
        if k==1:o+=forma([(x-19,TAPA+2),(x-25,TAPA-46),(x+25,TAPA-46),(x+19,TAPA+2)],'#fff0d8',3,s=pol([(x-7,TAPA+2),(x-9,TAPA-46),(x+6,TAPA-46),(x+5,TAPA+2)],'#e0504a'))+''.join(forma(elipse(x+a,TAPA-48-b,12,11,8),'#ffe9a8',2.4) for a,b in((-16,2),(16,2),(0,8),(-8,18),(9,18)))
        if k==2:o+=lin(x,TAPA,x,TAPA-40,5,'#fff0d8')+forma(elipse(x,TAPA-66,31,34,14),'#ff9ac0',3.2,True)+tinta(cr([(x-16,TAPA-66),(x-2,TAPA-82),(x+14,TAPA-66),(x-2,TAPA-52)]),3,'#c8508a')
    return o
def jamon(k):
    c,c2=[('#ff5a5f','#b8304c'),('#ffd45c','#d8902c'),('#6ad0e8','#3a80b8')][k];cx=150;y0=92;w,h=[(116,132),(116,132),(116,132)][k];o=tinta(cr([(cx,0),(cx+2,40),(cx,y0)]),5)+pol(elipse(cx,y0+18+h/2,w*1.0,h*.95,26),'#ffe9a0',.16)
    T=np.linspace(-math.pi/2,1.5*math.pi,44,endpoint=False);E=[(cx+math.cos(t)*w/2*(1+.03*math.cos(t*14)),y0+16+h/2+math.sin(t)*h/2) for t in T]
    return o+forma(E,'#fff3d8',3.8,s=clip(E,''.join(pol(cr([(cx+w*(q-.055),y0),(cx+w*(q*1.5-.08),y0+16+h/2),(cx+w*(q-.055),y0+h+34)],6).tolist()+cr([(cx+w*(q+.055),y0+h+34),(cx+w*(q*1.5+.08),y0+16+h/2),(cx+w*(q+.055),y0)],6).tolist(),c) for q in(-.3,0,.3))+pol([(cx+w*.26,y0),(cx+w*.4,y0+h/2+16),(cx+w*.2,y0+h+30),(cx+w,y0+h+30),(cx+w,y0)],c2,.5)))+caja(cx-20,y0+8,40,13,'#5a3a80',3)+caja(cx-17,y0+h+8,34,12,'#5a3a80',3)+''.join(lin(cx+d,y0+h+20,cx+d*1.3,y0+h+46,3.4,c) for d in(-9,0,9))
def primer():
    D='#120a2c';o=''
    for x in(120,3170):o+=pol(rec(x-14,1230,28,700),D)+pol(elipse(x,1220,46,46,20),D)+pol(rec(x-200,1560,400,34),D)+pol(rec(x-180,1590,20,300),D)+pol(rec(x+160,1590,20,300),D)
    for x,y in((250,1500),(3010,1490)):o+=pol(elipse(x,y,56,62,16),D)+pol(rec(x-5,y,10,90),D)
    return o
DEF='<filter id="gente" color-interpolation-filters="sRGB"><feColorMatrix values=".50 0 0 0 .10  0 .46 0 0 .06  0 0 .60 0 .20  0 0 0 1 0"/></filter>'
