# Chiringuito al atardecer. Mismas capas y medidas que el bar (3280x1845, pies en 1587)
import kit as K,numpy as np,math,sys
from kit import *
HOR=1118;CAL='#fff0c4'
def nube(x,y,e,c,c2):
    P=cr([(x-190*e,y),(x-150*e,y-34*e),(x-96*e,y-36*e),(x-60*e,y-76*e),(x+6*e,y-84*e),(x+50*e,y-50*e),(x+104*e,y-56*e),(x+140*e,y-20*e),(x+200*e,y)],7)
    return pol(P,c)+clip(P,pol(elipse(x-10*e,y+34*e,190*e,60*e),c2))+tinta(P,3.2,'#8a3d5c',op=.7)
def palmera(x,y,h,l,osc=0):
    T,T2,V,V2=('#7a4a3a','#573040','#2f7a5c','#1f5a52') if not osc else ('#4a2d46','#3a2240','#2d5a5a','#234650')
    top=np.array([x+l*h*.16,y-h]);A=cr([(x,y),(x+l*h*.03,y-h*.4),tuple(top)],12);d=np.linspace(h*.05,h*.028,len(A))
    P=np.r_[A+np.c_[-d,0*d],(A+np.c_[d,0*d])[::-1]];o=forma(P,T,3.6,s=clip(P,pol(np.r_[A+np.c_[d*.1,0*d],(A+np.c_[d*1.3,0*d])[::-1]],T2)+''.join(tinta([(x+l*h*.16*(t**1.5)-h*.06,y-h*t+4),(x+l*h*.16*(t**1.5),y-h*t+10),(x+l*h*.16*(t**1.5)+h*.06,y-h*t+2)],2.4,op=.6) for t in np.linspace(.05,.95,15))))
    for a,L,ca in((-2.9,.50,.32),(-2.45,.52,.18),(-.2,.50,.32),(-.7,.52,.18),(-1.9,.44,.02),(-1.25,.44,.02),(2.85,.40,.30),(.25,.40,.30)):
        p1=top+h*L*np.array([math.cos(a),math.sin(a)*.62]);p1[1]+=h*ca*.55;m=(top+p1)/2-np.array([0,h*.10]);E=cr([tuple(top),tuple(m),tuple(p1)],10);n=len(E);D=np.gradient(E,axis=0);D/=np.hypot(D[:,0],D[:,1])[:,None];N=np.c_[-D[:,1],D[:,0]];t=np.linspace(0,1,n);w=h*.075*np.sin(np.pi*np.clip(t*.93+.07,0,1))**.7
        dien=np.where(np.arange(n)%2,1.,.52)[:,None]*w[:,None];Q=np.r_[E+N*dien,(E-N*dien)[::-1]];o+=forma(Q,V,3,s=clip(Q,pol(np.r_[E,(E+N*h*.1)[::-1]] if a>-1.57 else np.r_[E,(E-N*h*.1)[::-1]],V2))+tinta(E,2.4))
    return o+''.join(forma(elipse(top[0]+q*h*.03,top[1]+h*.02,h*.03,h*.034,12),'#6a4032',2.8) for q in(-1,.9))
def velero(x,y,e,c):return forma([(x-34*e,y-10*e),(x+36*e,y-10*e),(x+24*e,y+6*e),(x-24*e,y+6*e)],'#5a3550',2.6)+forma([(x+2*e,y-14*e),(x+2*e,y-96*e),(x+40*e,y-14*e)],c,2.6)+forma([(x-4*e,y-14*e),(x-4*e,y-80*e),(x-28*e,y-14*e)],'#fff0d8',2.6)
def fondo(parte=0):
    o=''
    for y0,y1,c in((0,330,'#5b3f86'),(330,560,'#8a4a92'),(560,730,'#c25a8c'),(730,870,'#ee7a72'),(870,985,'#fb9d5c'),(985,1130,'#ffc766')):o+=pol(rec(0,y0,W,y1-y0+2),c)
    sx=1640;o+=''.join(pol([(sx,1010),(sx+math.cos(a-.045)*2600,1010+math.sin(a-.045)*2600),(sx+math.cos(a+.045)*2600,1010+math.sin(a+.045)*2600)],'#fff2c0',.13) for a in np.linspace(math.pi,2*math.pi,17))
    o+=pol(elipse(sx,1000,250,250,40),'#ffe08a',.45)+forma(elipse(sx,1000,176,176,40),'#fff3c4',4)
    for x,y,e,c,c2 in((520,700,1.5,'#ff9f86','#ffc39a'),(1130,560,1.2,'#c8659a','#ec8b98'),(2210,650,1.6,'#f58d84','#ffb896'),(2850,820,1.3,'#ffb27a','#ffd79a'),(300,930,1.1,'#ffb67c','#ffdb9c'),(1290,860,.8,'#ffb680','#ffdb9c'),(2700,480,1.3,'#9a5aa0','#c36f9e'),(700,380,1.2,'#7a4c96','#9a5aa0')):o+=nube(x,y,e,c,c2)
    if parte:o='' # solo lo de detrás del cielo (1: lejos, 2: cerca)
    # costa
    for P,c,c2 in(([(0,HOR),(0,960),(120,930),(260,985),(400,960),(560,1040),(760,1070),(900,HOR)],'#94578a','#7a4680'),([(2350,HOR),(2520,1060),(2680,1040),(2830,965),(2990,985),(3130,920),(3280,950),(3280,HOR)],'#94578a','#7a4680')):
        o+=forma(cr(P,6)[:],c,3.2,s=clip(cr(P,6),pol([(p[0]+60,p[1]+44) for p in P]+[(P[-1][0],HOR+90),(P[0][0],HOR+90)],c2)))
    for i,x in enumerate(list(range(2700,3000,44))):h=30+(i*29%34);o+=caja(x,1080-h,36,HOR-1080+h,['#f4d2b0','#f0b79a','#e8e0cc'][i%3],2.4,pol(rec(x+22,1080-h,14,120),'#a86a80',.45)+pol(rec(x+7,1080-h+10,8,10),'#7a4680'))
    o+=caja(330,1000,34,HOR-1000,'#fff0d8',2.8,pol(rec(330,1026,34,22),'#e0504a')+pol(rec(330,1072,34,22),'#e0504a')+pol(rec(352,1000,14,200),INK,.2))+caja(326,980,42,22,'#ffe08a',2.6)+forma([(322,980),(347,956),(372,980)],'#e0504a',2.6)
    if parte==1:return o
    # mar
    o+=pol(rec(0,HOR,W,420),'#3f8f9e')+pol(rec(0,HOR,W,40),'#e59a72')+pol(rec(0,HOR+40,W,46),'#9a8f8c')+tinta(seg([(0,HOR),(W,HOR)],paso=100),3)
    for i in range(24):y=HOR+8+i*9;w=210*(1-i/60)*(.55+.45*math.sin(i*2.1)**2);o+=pol(cr([(sx-w,y),(sx,y-4),(sx+w,y),(sx,y+4)],5,True),CAL,.9)
    for _ in range(110):x=R.uniform(0,W);y=HOR+R.uniform(14,200);l=R.uniform(30,110);o+=tinta(cr([(x,y),(x+l*.3,y-5),(x+l*.6,y+1),(x+l,y-3)]),2.8,['#fff0c4','#2a6a80','#ffc79a'][R.integers(3)],op=.75)
    if parte==2:o=''
    for x,y,e,c in((1010,HOR+26,1.15,'#ff7a5c'),(2230,HOR+16,.9,'#ffd45c'),(1905,HOR+10,.55,'#5bc0c0')):o+=velero(x,y,e,c)
    for x,y,e in((1330,760,1),(1420,800,.7),(1990,780,1.1),(2090,740,.8),(840,850,.9),(1500,700,.7)):o+=tinta(cr([(x-34*e,y-8*e),(x-18*e,y-16*e),(x,y),(x+18*e,y-16*e),(x+34*e,y-8*e)]),4.6*e)
    # arena y sombrillas detrás del público
    P=cr([(0,1262),(400,1240),(900,1252),(1500,1236),(2200,1252),(2800,1238),(W,1258)],8);o+=pol(np.r_[P+[0,-9],[(W,1500),(0,1500)]],'#fff6dc')+forma(np.r_[P,[(W+9,1500),(-9,1500)]],'#e8b982',2.8)
    def somb(x,y,r,c,c2):
        q=lin(x,y,x+r*.08,y+r*1.5,7,'#6a4032');n=6;B=np.linspace(x-r,x+r,n+1);ap=(x,y-r*.62)
        D=[(x+math.cos(t)*r,y-math.sin(t)*r*.62) for t in np.linspace(math.pi,0,24)]
        for i in range(n-1,-1,-1):D+=[((B[i]+B[i+1])/2+math.cos(t)*r/n,y+math.sin(t)*r*.09) for t in np.linspace(0,math.pi,7)]
        curva=lambda i:cr([ap,((ap[0]+B[i]*2)/3+(B[i]-x)*.2,y-r*.40),(B[i],y),(B[i],y+r*.2)],6)
        s=''.join(pol(np.r_[curva(i),curva(i+1)[::-1]],[c,c2][i%2])+tinta(curva(i),2.4) for i in range(n))+pol(rec(x+r*.45,y-r,r,r*1.3),INK,.12)
        q+=forma(D,c,3.4,s=clip(D,s))
        return q+forma(elipse(x,y-r*.65,7,7,8),'#6a4032',2.4)
    for a in((760,1080,150,'#ff6a55','#fff0d8'),(1290,1096,118,'#2fa7a0','#fff0d8'),(2090,1090,130,'#ffc23c','#fff0d8'),(2560,1076,156,'#ff6a55','#fff0d8')):o+=somb(*a)
    o+=palmera(560,1420,760,1)+palmera(2790,1420,820,-1)+palmera(60,1420,980,1)+palmera(3230,1420,960,-1)+palmera(1500,1300,360,-1,1)*0
    # postes y cable de farolillos
    for x in(0,1093,2187,3280):o+=caja(x-15,900,30,600,'#8a5238',3.8,pol(rec(x+3,900,14,600),'#643a34')+veta(x-12,910,24,560,8))+forma(elipse(x,894,19,17,12),'#c98a4c',3)
    o+=tinta(seg([(-9,962),(W+9,962)],paso=90),6.5)+tinta(seg([(-9,962),(W+9,962)],paso=90),3,'#c98a4c',pu=.01)
    for i,x in enumerate(range(30,W,55)):o+=forma([(x,962),(x+44,962),(x+22,1000+3*(i%2))],['#ff6a55','#ffd45c','#2fa7a0','#fff0d8','#e35d9a'][i%5],2.4)
    return o
def publico(p):
    o='';n=17
    for i in range(n):o+=persona(110+i*(W-220)/(n-1)+((i*53)%47-23),1322,1.12,p,340+i)
    return '<g filter="url(#gente)">'+o+'</g>'
def barra():
    cx=W/2;ho=1290;o=pol(rec(0,SUELO,W,H-SUELO),'#c98d62')
    ys=[SUELO]+[SUELO+a for a in(12,28,50,80,120,172,238,320,400)]
    for j,(a,b) in enumerate(zip(ys,ys[1:])):o+=pol(rec(0,a,W,b-a),['#cf9468','#c4865c','#d69c70'][j%3])+tinta(seg([(0,b),(W,b)],paso=80),1.8+(b-SUELO)/90,'#6a3a38')
    for j,(a,b) in enumerate(zip(ys,ys[1:])):
        for i in range(-14,15):
            q=i*2.4+(j%3)*.8;o+=lin(cx+q*(a-ho)*1.02,a,cx+q*(b-ho)*1.02,b,2.6,'#6a3a38');o+=pol(elipse(cx+q*((a+b)/2-ho)+14,(a+b)/2,3+j*.4,2+j*.3,8),'#6a3a38')
    for _ in range(90):x,y=R.uniform(0,W),R.uniform(1530,1835);o+=lin(x,y,x+R.uniform(20,90),y+R.normal(0,2),2,'#8a5040',.6)
    for x,y,a in((240,1690,60),(1010,1810,90),(2470,1795,80),(3040,1680,60),(1800,1828,60)):o+=pol(cr([(x-a,y),(x-a*.3,y-9),(x+a*.6,y-6),(x+a,y+3),(x,y+10)],6,True),'#efc793')
    o+=pol(rec(0,SUELO,W,26),INK,.28)
    # barandilla de bambú y tela
    o+=pol(rec(0,TAPA+30,W,SUELO-TAPA-30),'#2f8f8c')
    for x in range(-20,W,82):
        P=rec(x,TAPA+28,82,SUELO-TAPA-44);o+=pol(P,['#fff0d8','#2fa09a'][(x//82)%2])+lin(x,TAPA+30,x,SUELO-14,2.4)+(pol(rec(x+58,TAPA+28,24,SUELO-TAPA-44),INK,.1))
    o+=pol(rec(0,TAPA+28,W,20),INK,.25)+pol(rec(0,SUELO-40,W,30),INK,.14)
    for x in range(120,W,410):o+=forma(elipse(x,TAPA+94,46,46,22),'#fff0d8',3.4,s=clip(elipse(x,TAPA+94,46,46,22),''.join(pol([(x,TAPA+94),(x+math.cos(a)*70,TAPA+94+math.sin(a)*70),(x+math.cos(a+.785)*70,TAPA+94+math.sin(a+.785)*70)],'#ff6a55') for a in np.arange(0,6.2,1.571))))+forma(elipse(x,TAPA+94,24,24,18),'#2f8f8c',3)
    o+=caja(-10,SUELO-22,W+20,22,'#8a5238',3.4)
    for y,h in((TAPA,26),):
        o+=caja(-12,y,W+24,h,'#d8a452',3.8,pol(rec(-12,y+h*.6,W+24,h),'#ad7a3c')+pol(rec(-12,y,W+24,5),'#f2cc80'))
        for x in range(60,W,190):o+=caja(x,y-2,9,h+4,'#a8743a',2.4)
    for x in range(20,W,410):o+=caja(x-11,TAPA+20,22,SUELO-TAPA-24,'#d8a452',3.4,pol(rec(x+2,TAPA+20,9,SUELO-TAPA-24),'#ad7a3c'))
    def coco(x):return forma(elipse(x,TAPA-14,26,22,16),'#7a4a38',3,s=pol(elipse(x+12,TAPA-6,16,18),'#573040'))+forma(elipse(x,TAPA-28,20,7,14),'#fff0d8',2.6)+lin(x+4,TAPA-28,x+20,TAPA-66,5,'#ff6a55')+forma([(x-22,TAPA-32),(x-4,TAPA-58),(x+2,TAPA-34)],'#ffd45c',2.4)
    def pina(x):return forma(elipse(x,TAPA-34,22,34,18),'#f0a83c',3,s=clip(elipse(x,TAPA-34,22,34,18),''.join(lin(x-30+k*13,TAPA-70,x+4+k*13,TAPA,2,'#a8642c')+lin(x+30-k*13,TAPA-70,x-4-k*13,TAPA,2,'#a8642c') for k in range(-1,5))))+''.join(forma([(x-5,TAPA-64),(x+a,TAPA-100+abs(a)*.6),(x+5,TAPA-64)],'#2f7a5c',2.4) for a in(-26,26,-13,13,0))
    for x,k in((170,0),(330,1),(700,2),(760,2),(980,0),(1180,3),(1470,0),(1720,1),(1960,2),(2010,2),(2330,0),(2420,3),(2660,1),(2900,0),(3120,2),(3170,2)):
        o+=coco(x) if k==0 else pina(x) if k==1 else jarra(x,TAPA+2,42) if k==2 else ''.join(botella(x+d,TAPA+2,72-d*.3,c) for d,c in((0,'#2f8f6c'),(24,'#d8843c'),(46,'#5a8fc0')))
    return o
def jamon(k):
    c,c2,c3=[('#ff7a55','#d04a50','#ffd08a'),('#ffd45c','#e09a30','#fff3c0'),('#4fc0b0','#2a8a90','#d0fff0')][k];cx=150;y0=96;w,h=[(120,120),(104,138),(124,104)][k]
    o=tinta(cr([(cx,0),(cx+2,40),(cx,y0)]),5)+pol(elipse(cx,y0+16+h/2,w*.95,h*.95,26),c3,.16)
    E=elipse(cx,y0+14+h/2,w/2,h/2,26);s=clip(E,pol(elipse(cx-6,y0+10+h/2,w*.26,h*.40),c3,.75)+pol(np.r_[[(cx+w*.28,y0)],[(cx+w*.42,y0+h/2),(cx+w*.2,y0+h+20),(cx+w,y0+h+20),(cx+w,y0)]],c2)+''.join(tinta(cr([(cx-w*.6,y0+14+h*t),(cx,y0+22+h*t),(cx+w*.6,y0+14+h*t)]),2.6,c2) for t in(.18,.34,.5,.66,.82)))
    return o+forma(E,c,3.8,s=s)+caja(cx-19,y0+6,38,13,'#6a4032',3)+caja(cx-17,y0+8+h,34,12,'#6a4032',3)+''.join(lin(cx+d,y0+h+20,cx+d,y0+h+42,3,c2) for d in(-8,0,8))
def primer():
    D='#1d0d24';o=''
    for x,l in((-40,1),(W+40,-1)):
        for a,L in((-1.35,620),(-.9,640),(-.45,600),(0,520),(-1.75,420)):
            E=cr([(x,1700),(x+l*math.cos(a)*L*.5,1700+math.sin(a)*L*.6-60),(x+l*math.cos(a)*L,1700+math.sin(a)*L*.7+90)],12);n=len(E);d=np.gradient(E,axis=0);d/=np.hypot(d[:,0],d[:,1])[:,None];N=np.c_[-d[:,1],d[:,0]];w=(np.where(np.arange(n)%2,1,.35)*78*np.sin(np.pi*np.linspace(.08,1,n))**.7)[:,None];o+=pol(np.r_[E+N*w,(E-N*w)[::-1]],D)
    return o
DEF='<filter id="gente" color-interpolation-filters="sRGB"><feColorMatrix values=".62 0 0 0 .10  0 .56 0 0 .02  0 0 .62 0 .12  0 0 0 1 0"/></filter>'
