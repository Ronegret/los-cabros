# Calle, fachadas, plataformas y mobiliario de la aventura, con las mismas herramientas de tinta que el bar. 3 px por unidad del mundo.
import pathlib
_s=(pathlib.Path(__file__).resolve().parent/'bar.py').read_text();exec(_s[:_s.index("BOT=[")])
_lin=lin
def lin(x0,y0,x1,y1,w=2.4,col=INK,op=1,cu=0): # lo grueso (patas, barras, tubos) va de grosor entero: afinado en las puntas parecía cortado
    if w<7 or op<1 or cu:return _lin(x0,y0,x1,y1,w,col,op,cu)
    R.normal(0,1,2);R.uniform(0,1,2) # gasta el mismo azar que la otra, para que lo demás salga igual
    return f'<path d="M{x0:.1f} {y0:.1f}L{x1:.1f} {y1:.1f}" stroke="{col}" stroke-width="{w}" stroke-linecap="round" fill="none"/>'
K=3;C={};R=np.random.default_rng(5);RV=np.random.default_rng(8)
def svg(n,w,h,s):C[n]=(int(w),int(h),f'<svg xmlns="http://www.w3.org/2000/svg" style="display:block" width="{int(w)}" height="{int(h)}">{s}</svg>')
def txt(x,y,s,t,c,b=INK,g=0,bw=0,an='middle'):return f'<text x="{x}" y="{y}" font-family="Anton" font-size="{t}" text-anchor="{an}" fill="{c}" stroke="{b}" stroke-width="{bw or t*.13}" stroke-linejoin="round" paint-order="stroke" transform="rotate({g} {x} {y})">{s}</text>'
def halo(x,y,r,c='#ffcf7a',a=.5):CID[0]+=1;return f'<radialGradient id="h{CID[0]}"><stop offset="0" stop-color="{c}" stop-opacity="{a}"/><stop offset="1" stop-color="{c}" stop-opacity="0"/></radialGradient><circle cx="{x}" cy="{y}" r="{r}" fill="url(#h{CID[0]})"/>'
LUZ,LUZ2,OSC,OSC2='#f2c06a','#d99a48','#2f3148','#3d405c'
def ladrillo(x,y,w,h,n,c=INK,op=.45):
    o=''
    for _ in range(n):
        a,b=x+R.uniform(20,w-90),y+R.uniform(20,h-60)
        for i in range(R.integers(2,4)):
            q=a+(i%2)*16;o+=lin(q,b+i*15,q+R.uniform(40,72),b+i*15,1.9,c,op)+lin(q+22,b+i*15,q+22,b+i*15+13,1.7,c,op)
    return o
def ventana(x,y,w,h,luz=0,marco='#6d4638',cort=None,gato=0):
    c=LUZ if luz else OSC;s=pol(rec(x,y,w,h*.5),LUZ if luz else OSC2)+(pol(rec(x,y+h*.6,w,h*.4),LUZ2,.6) if luz else '')
    if not luz:s+=pol([(x+w*.15,y),(x+w*.4,y),(x+w*.1,y+h),(x-w*.15,y+h)],'#8f95b8',.28)
    if cort:s+=pol([(x,y),(x+w*.34,y),(x+w*.2,y+h*.6),(x+w*.16,y+h),(x,y+h)],cort)+pol([(x+w,y),(x+w*.66,y),(x+w*.8,y+h*.6),(x+w*.84,y+h),(x+w,y+h)],cort)+lin(x+w*.34,y,x+w*.17,y+h,2,cu=.05)+lin(x+w*.66,y,x+w*.83,y+h,2,cu=-.05)
    if luz and RV.random()<.45: # un vecino asomado, a contraluz
        q=x+w*RV.uniform(.36,.64);k=w/130;c_='#9a5a2c';s+=pol(cr([(q-34*k,y+h+4),(q-32*k,y+h-34*k),(q-12*k,y+h-50*k),(q+12*k,y+h-50*k),(q+32*k,y+h-34*k),(q+34*k,y+h+4)],6,True),c_)+pol(elipse(q,y+h-68*k,17*k,20*k),c_)+(pol(elipse(q+4*k,y+h-84*k,20*k,11*k),c_) if RV.random()<.5 else '')
    if gato:s+=forma(elipse(x+w*.55,y+h*.84,w*.2,h*.2),'#241a22',0)+forma([(x+w*.42,y+h*.62),(x+w*.42,y+h*.46),(x+w*.5,y+h*.54),(x+w*.58,y+h*.54),(x+w*.66,y+h*.46),(x+w*.66,y+h*.64),(x+w*.54,y+h*.72)],'#241a22',0)
    o=caja(x-9,y-9,w+18,h+18,marco,3.4)+caja(x,y,w,h,c,2.8,s=clip(rec(x,y,w,h),s))+lin(x+w/2,y,x+w/2,y+h,4.6,'#4a2f28')+lin(x,y+h*.42,x+w,y+h*.42,4,'#4a2f28')
    return (halo(x+w/2,y+h/2,w*1.5,a=.3) if luz else '')+o
def balcon(x,y,w,flores=0):
    o=caja(x-10,y,w+20,13,'#8a7c78',3.2)+pol(rec(x-6,y+14,w+12,10),INK,.25)+lin(x-6,y-62,x+w+6,y-62,6)
    for q in np.arange(x-4,x+w+6,15):o+=lin(q,y-62,q,y,3)
    if flores:
        for q in np.arange(x+16,x+w-10,46):o+=caja(q,y-70,30,20,'#b5643c',2.4)+''.join(forma(elipse(q+R.uniform(0,30),y-74-R.uniform(0,14),7,6,8),c,1.8) for c in('#4f7a45','#5f8c4e','#d8506a','#4f7a45','#e87a94'))
    return o
def ropa(x,y,w):
    o=lin(x,y,x+w,y,2.4,cu=.03);q=x+14
    for c in R.permutation(['#c9d3dc','#b8505e','#7fa3b8','#d9c08a','#8c7fae'])[:int(w/60)]:
        k=R.uniform(34,46);o+=forma([(q,y+3),(q+k,y+4),(q+k+3,y+58),(q+k*.5,y+54),(q-2,y+60)],c,2.6)+lin(q+k*.5,y+16,q+k*.45,y+50,1.6,op=.4);q+=k+14
    return o
def cornisa(x,y,w,c='#a08c84'):return caja(x-12,y,w+24,20,c,3.6,pol(rec(x-12,y+12,w+24,8),INK,.22))+caja(x-4,y+20,w+8,12,c,3)
def tejas(x,y,w,h=52,c=('#a8543c','#94452f')):
    o=caja(x-22,y,w+44,h,c[1],3.6);n=int((w+44)/26)
    for f_ in range(2):
        for i in range(n):q=x-22+i*26+(f_%2)*0;o+=forma([(q,y+f_*h/2-4),(q+26,y+f_*h/2-4),(q+24,y+f_*h/2+h/2-6),(q+13,y+f_*h/2+h/2+2),(q+2,y+f_*h/2+h/2-6)],c[(i+f_)%2] if R.random()<.8 else '#bf6a4c',2.6)
    return o
def persiana(x,y,w,h,c,pin=''):
    s=''.join(lin(x,q,x+w,q,2,op=.6) for q in np.arange(y+14,y+h,14));return caja(x,y,w,h,c,3.4,clip(rec(x,y,w,h),s+pol(rec(x+w*.8,y,w*.2,h),INK,.16)+pin))+caja(x-6,y-18,w+12,20,'#59505a',3)
def puerta(x,y,w,h,c='#5c3a2c',luz=0):
    s=caja(x-14,y-14,w+28,h+14,'#a08c84',3.4)+caja(x,y,w,h,c,3.2)
    for i in(0,1):
        q=x+w/2*i;s+=caja(q+8,y+h*.42,w/2-16,h*.5,'#4a2e23',2.4)+caja(q+8,y+14,w/2-16,h*.32,LUZ if luz else OSC,2.4)
    return s+lin(x+w/2,y,x+w/2,y+h,3)+forma(elipse(x+w/2-9,y+h*.52,5,5,10),'#d9b24a',2)
def toldo(x,y,w,h,a,b):
    n=max(4,int(w/44));q=w/n;o=''
    for i in range(n):o+=forma([(x+i*q,y),(x+(i+1)*q,y),(x-26+(i+1)*(w+52)/n,y+h),(x-26+i*(w+52)/n,y+h)],(a,b)[i%2],2.6)
    for i in range(n):z=(w+52)/n;xx=x-26+i*z;o+=forma([(xx,y+h),(xx+z,y+h),(xx+z*.86,y+h+16),(xx+z*.5,y+h+21),(xx+z*.14,y+h+16)],(a,b)[i%2],2.6)
    return pol(rec(x-20,y+h+18,w+40,26),INK,.2)+o
def farolillo(x,y):return halo(x,y+20,120,a=.55)+lin(x-26,y-14,x,y-6,4)+forma([(x-13,y),(x+13,y),(x+9,y+34),(x-9,y+34)],'#ffdf96',3)+forma([(x-17,y),(x,y-14),(x+17,y)],'#2b2830',3)+caja(x-10,y+34,20,6,'#2b2830',2.4)
def muro(w,h,c,c2,zoc='#6e6468',n=9):
    return caja(3,34,w-6,h-34,c,4.4,clip(rec(3,34,w-6,h-34),pol(rec(w*.86,0,w,h),c2,.75)+pol([(0,h*.7),(w*.3,h*.8),(w*.6,h*.72),(w,h*.8),(w,h),(0,h)],c2,.5)+ladrillo(0,60,w,h-120,n)+''.join(forma(elipse(R.uniform(60,w-60),R.uniform(120,h-200),R.uniform(30,70),R.uniform(14,34),9),c2,0,1,op=.55) for _ in range(4))))+caja(0,h-66,w,66,zoc,3.6,ladrillo(0,h-76,w,80,3))
def grafiti(x,y,s,c,g=-6,t=44):return txt(x,y,s,t,c,'#1c0d10',g,4)
def pegado(x,y,k=1):  # cartel electoral de Don Promesas
    return f'<g transform="translate({x} {y}) scale({k}) rotate({R.uniform(-3,3):.1f})">'+caja(0,0,84,108,'#fff0d4',2.8)+pol(rec(4,4,76,22),'#b3223a')+txt(42,22,'PROMESAS',15.5,'#fff',bw=.1)+forma(elipse(40,60,19,23),'#e9b48a',2.4)+forma([(20,56),(18,38),(34,28),(58,30),(62,42),(44,42),(28,48)],'#1c0d10',0)+forma([(54,58),(74,64),(54,67)],'#e9b48a',2.2)+lin(32,54,40,57,3)+lin(46,56,54,53,3)+pol(rec(4,86,76,18),'#1c0d10')+txt(42,101,'¡TODO GRATIS!',11.5,'#ffcd46',bw=.1)+'</g>'

H=1010
def portal():
    w=1440;s=muro(w,H,'#a86c54','#8f5745')+cornisa(0,18,w)
    for i,x in enumerate((130,430,880,1180)):s+=ventana(x,110,130,190,i in(1,2),cort='#c8b08e' if i%2 else None,gato=i==3)
    for i,x in enumerate((130,1180)):s+=ventana(x,410,130,230,i==0,cort='#a85060')+balcon(x-30,640,190,1)
    s+=ventana(430,410,130,190,0)+ventana(880,410,130,190,1,cort='#8fa3b8')+ropa(590,440,270)
    s+=puerta(640,680,190,330,'#3f5a4a',1)+txt(735,654,'14',38,'#fff0d4')+farolillo(590,700)+farolillo(880,700)
    s+=ventana(150,730,150,170,1)+persiana(1080,730,250,280,'#7d8790',grafiti(1205,890,'CABROS',"#ff9a2e",-7,66))+pegado(410,770,1.25)+pegado(500,786,1.1);return w,s
def bar():
    w=1440;s=muro(w,H,'#c09a6a','#a67f52','#5a3a2e')+tejas(0,8,w)
    for i,x in enumerate((110,400,900,1190)):s+=ventana(x,120,140,200,i!=2,cort='#a85060' if i<2 else None)+balcon(x-26,330,192,i%2)
    s+=caja(60,430,1320,120,'#3a2620',4.4,caja(76,446,1288,88,'#5a2230',2.6))+txt(720,522,'BAR LA PENÚLTIMA',84,'#ffcd46')+halo(720,490,560,'#ff9a4a',.3)
    s+=caja(80,640,560,300,'#3a2620',4)+caja(104,662,512,256,LUZ,3,clip(rec(104,662,512,256),pol(rec(104,820,512,120),LUZ2)+pol(rec(104,846,512,20),'#7a4a34')+''.join(botella_(x,846,R.uniform(70,100)) for x in range(130,610,34))+''.join(forma([(x-16,662),(x+16,662),(x+20,720),(x,752),(x-20,720)],'#7c3b22',2.6) for x in(180,300,420,540))))+lin(360,662,360,918,6,'#3a2620')
    s+=puerta(730,650,210,360,'#6d2f2a',1)+caja(1010,660,340,280,'#3a2620',4)+caja(1030,680,300,240,'#2f3b34',3)+txt(1180,728,'HOY',40,'#fff8e0')+txt(1180,782,'CROQUETAS',46,'#ffcd46')+txt(1180,830,'(LAS QUE NO MUERDEN)',22,'#fff8e0')+txt(1180,892,'CAÑA 1 €',46,'#ff9a7a')
    s+=toldo(60,560,600,62,'#8a2f3a','#e9dcc0')+toldo(990,560,380,62,'#8a2f3a','#e9dcc0')+farolillo(700,640)+farolillo(980,640);return w,s
def botella_(x,y,h):
    c=['#4c6659','#6f5a3a','#8a3d42','#40565f'][R.integers(4)];q=h*.28;return forma([(x-q/2,y),(x-q/2,y-h*.6),(x-q*.18,y-h*.75),(x-q*.18,y-h),(x+q*.18,y-h),(x+q*.18,y-h*.75),(x+q/2,y-h*.6),(x+q/2,y)],c,2.4)+pol(rec(x-q*.45,y-h*.45,q*.9,h*.22),'#e0d4b4')
def azul():
    w=1410;s=muro(w,H,'#5f7a94','#4d6580')+cornisa(0,18,w,'#b8b4b8')
    for i,x in enumerate((120,380,640,900,1160)):s+=ventana(x,110,130,190,i in(0,3),'#d8d0c4',cort='#d9c08a' if i%2 else None)+ventana(x,400,130,220,i in(2,4),'#d8d0c4',gato=i==1)
    s+=balcon(90,620,450,1)+balcon(870,620,450)+ropa(560,360,300)+ropa(870,340,420)
    s+=persiana(90,720,420,290,'#8f6a4a',grafiti(300,880,'PATINA O MUERE','#8dff7a',-5,54))+puerta(620,690,180,320,'#7a3a34')+persiana(900,720,420,290,'#6b7480',grafiti(1110,890,'KI AL 100 %','#ffcd46',5,62))+farolillo(570,700)+pegado(820,770,.95);return w,s
def carnes():
    w=1470;s=muro(w,H,'#8a5a62','#744a54')+tejas(0,8,w)
    for i,x in enumerate((130,440,900,1210)):s+=ventana(x,130,140,200,i in(1,),cort='#d8cbb4')+balcon(x-26,340,192,i%2==0)
    s+=caja(70,430,1330,120,'#7c2028',4.4)+txt(735,522,'JAMONES EL PATA NEGRA',78,'#fff0d4')
    s+=caja(80,640,860,300,'#5a2a26',4)+caja(104,662,812,256,'#f0dcae',3,clip(rec(104,662,812,256),pol(rec(104,850,812,90),'#d9c08a')+''.join(lin(x,662,x,690,3)+forma([(x-14,690),(x+12,690),(x+34,770),(x+20,826),(x-22,826),(x-34,768)],'#8a3f26',3.2,True)+forma(elipse(x,800,20,20),'#d8505a',2.4) for x in range(170,880,104))))+lin(510,662,510,918,6,'#5a2a26')
    s+=puerta(1010,660,190,350,'#4a3a34')+toldo(60,560,900,60,'#f0e4cc','#b3223a')+pegado(1250,760,1.3)+farolillo(990,650);return w,s
def obra():
    w=1770;s=caja(6,230,w-12,H-230,'#8f7c70',4.4,ladrillo(0,250,w,H-330,26,op=.6)+pol(rec(w*.88,230,w*.12,H),'#7a685e'))
    for i in range(5):
        for j in range(2):x,y=110+i*335,300+j*260;s+=caja(x,y,190,190,'#33304a',3.6,pol(rec(x,y,190,26),'#5a5048')+(lin(x+20,y+190,x+150,y+20,7,'#a8763c')+lin(x+170,y+190,x+30,y+24,7,'#a8763c') if (i+j)%2 else ''))
    for x in range(20,w,248):s+=caja(x,120,13,H-120,'#b4b0ac',2.8)
    for y in(236,496,756):s+=caja(0,y,w,13,'#b4b0ac',2.8)+caja(0,y-15,w,16,'#c08a48',2.8,veta(0,y-13,w,12,12))
    for x in range(26,w-250,496):s+=lin(x,756,x+248,496,6,'#8f8b88')+lin(x+248,496,x+496,236,6,'#8f8b88')
    s+=forma([(700,232),(1320,240),(1310,470),(1010,490),(712,466)],'#3f7a5a',3.6,s=''.join(lin(x,236,x+4,472,1.8,op=.4) for x in range(730,1310,42)))+txt(1010,350,'PROMETIDO PARA 2009',58,'#fff0d4')+txt(1010,422,'(ACABAMOS YA MISMO)',36,'#ffcd46')
    s+=caja(200,800,620,210,'#d8a23a',4)+txt(510,890,'OBRAS',84,'#1c0d10','#f0c860',bw=3)+txt(510,960,'PROHIBIDO EL PASO (A ENEMIGOS)',34,'#1c0d10','#f0c860',bw=2)+pegado(900,860,1.2)+pegado(1010,870,1.1);return w,s
def kebab():
    w=1830;s=muro(w,H,'#b08058','#96694a')+cornisa(0,18,w)
    for i,x in enumerate((120,430,740,1050,1360,1610)):s+=ventana(x,110,130,190,i in(1,4),cort='#8fa3b8' if i%3==0 else None)
    for x in(120,1360):s+=ventana(x,390,130,220,1)+balcon(x-30,612,190,1)
    s+=caja(330,400,960,130,'#1f4a3c',4.4)+halo(810,465,560,'#6affa0',.22)+txt(810,500,'KEBAB EL TURNO DE NOCHE',84,'#fff06a')
    s+=caja(340,630,560,310,'#2a4a40',4)+caja(362,652,516,266,'#ffe0a0',3,clip(rec(362,652,516,266),pol(rec(362,840,516,90),'#c98a4a')+lin(470,652,470,850,8)+forma([(420,690),(520,690),(500,830),(440,830)],'#a85a34',3.4,s=''.join(lin(424+i,704+i*3,514-i,700+i*3,2.4,'#d98a5a') for i in range(0,40,9)))+txt(700,740,'DÖNER',56,'#b3223a','#fff6e0')+txt(700,800,'ABIERTO SIEMPRE',34,'#1f4a3c','#fff6e0',bw=3)))
    s+=puerta(990,650,210,360,'#2a4a40',1)+persiana(1330,730,380,280,'#8f6a4a',grafiti(1520,890,'¿HAY PARTIDA?','#8fdcff',-5,54))+toldo(320,540,600,66,'#1f6a4c','#fff0c0')+farolillo(950,650)+pegado(140,760,1.3);return w,s
def casa(w,h,c,c2,rot,n):  # casas cuyo tejado se pisa: el piso va aparte
    s=muro(w,h,c,c2)
    k=int(w/300);a=w/k
    for i in range(k):x=i*a+a/2-65;s+=ventana(x,130,130,170,(i+n)%2,cort=['#a85060','#8fa3b8','#d9c08a'][(i+n)%3],gato=(i+n)%3==0)+(balcon(x-26,310,182,i%2))
    s+=puerta(w*.44,h-300,170,300,'#3f5a4a',1)+farolillo(w*.44-40,h-290)+persiana(70,h-270,w*.3,270,'#7d8790',rot)+ventana(w*.7,h-260,150,160,1)+pegado(w*.85,h-230,1.1);return w,h,s
def plaza():
    w=2300;s='' # tarima del mitin y telón
    s+=caja(120,150,w-240,H-230,'#6a1f3a',5,clip(rec(120,150,w-240,H-230),''.join(pol([(x,150),(x+60,150),(x+44,H),(x+8,H)],'#54172e') for x in range(120,w,120))+''.join(lin(x,150,x+R.normal(0,6),H-90,2.4,op=.5) for x in range(140,w,60))))
    s+=caja(90,90,26,H-90,'#b4b0ac',3.4)+caja(w-116,90,26,H-90,'#b4b0ac',3.4)+caja(70,70,w-140,40,'#59607a',4)
    for x in range(150,w-100,200):s+=halo(x,150,150,'#fff0b0',.55)+caja(x-22,104,44,34,'#2b2830',3)+forma(elipse(x,142,19,9),'#fff6c8',2.6)
    s+=caja(480,220,w-960,300,'#fff0d4',5)+pol(rec(494,234,w-988,110),'#b3223a')+txt(w/2,324,'DON PROMESAS',104,'#fff')+txt(w/2,420,'EL CANDIDATO DEL «YA VEREMOS»',62,'#1c0d10','#fff0d4',bw=2)+txt(w/2,492,'HOY: CAÑAS GRATIS*   *no es verdad',42,'#b3223a','#fff0d4',bw=2)
    s+=pegado(210,300,1.9)+pegado(w-370,300,1.9)+pegado(210,560,1.9)+pegado(w-370,560,1.9)
    for i in range(22):
        x=150+i*(w-300)/21;c=['#ffcd46','#e8542a','#8fdcff','#8dff7a'][i%4];s+=forma([(x-16,H-90+0),(x+16,H-90),(x,H-54)],c,2.6)
    s+=caja(0,H-96,w,22,'#a8763c',4,veta(0,H-94,w,18,18))+caja(20,H-74,w-40,74,'#7a4a34',4,veta(20,H-70,w-40,60,26))
    return w,s
def pon(n,r):
    if len(r)==2:svg(n,r[0]+60,H+20,f'<g transform="translate(30 16)">{r[1]}</g>')
    else:svg(n,r[0]+60,r[1]+20,f'<g transform="translate(30 16)">{r[2]}</g>')
for n,q in dict(portal=portal,bar=bar,azul=azul,carnes=carnes,obra=obra,kebab=kebab,plaza=plaza).items():pon('casa_'+n,q())
pon('casa_tejas',casa(1260,678,'#b98a5c','#9c7049',grafiti(260,560,'TOÑO, YA VAMOS','#ff9ad0',-5,46),0));pon('casa_tejas2',casa(1140,618,'#6f8a78','#5a7364',grafiti(240,500,'SIN CEREBRO','#8dff7a',-4,48),1))
# ---------- Suelo: acera y calzada, 400 unidades que se repiten ----------
def suelo():
    w,h=1200,480;s=pol(rec(0,0,w,h),'#4a4658')+pol(rec(0,0,w,64),'#9a8f8c')+pol(rec(0,0,w,14),'#b8aca4')
    for x in range(0,w,150):s+=lin(x+75,14,x+58,62,2.4,op=.7)
    s+=pol(rec(0,64,w,28),'#7d7276')+pol(rec(0,92,w,30),INK,.28)
    for x in range(0,w,200):s+=lin(x+100,64,x+100,92,2.4)
    s+=f'<path d="M0 2H{w}" stroke="{INK}" stroke-width="5"/><path d="M0 64H{w}M0 92H{w}" stroke="{INK}" stroke-width="3.6"/>'
    for _ in range(26):x,y=R.uniform(40,w-90),R.uniform(135,h-30);s+=lin(x,y,x+R.uniform(16,60),y+R.normal(0,3),2,op=.4)
    for x in(170,770):s+=pol([(x,190),(x+260,190),(x+250,216),(x-14,216)],'#c9bfae',.5)
    s+=forma(elipse(930,150,58,13,24),'#35313f',3)+''.join(lin(900+i*15,143,896+i*15,157,2) for i in range(5));svg('suelo',w,h,s)
suelo()
def borde():  # canto de una zanja: tierra, tubería y valla de obra
    w,h=120,480;s=forma([(0,0),(96,0),(104,40),(92,90),(108,150),(90,230),(100,320),(86,h),(0,h)],'#5a4236',4)+pol(rec(0,0,96,20),'#b8aca4')+pol(rec(0,20,98,44),'#9a8f8c')+f'<path d="M0 2H96M0 64H100" stroke="{INK}" stroke-width="4"/>'+''.join(forma(elipse(R.uniform(12,80),R.uniform(100,440),R.uniform(6,14),R.uniform(4,9),9),'#7d6250',2) for _ in range(9))+caja(0,250,120,40,'#8f8b88',3.6)+caja(100,242,20,56,'#a9a5a2',3.4);svg('borde',w,h,s)
borde()
# ---------- Plataformas (la línea que se pisa queda en y=30) ----------
def andamio(w,n):
    W_=w*3+40;s=caja(10,30,w*3+20,22,'#c08a48',3.8,veta(14,34,w*3,14,8));
    for x in(26,w*3-2):s+=caja(x,52,12,520,'#b4b0ac',3)+caja(x-10,560,32,12,'#7d7a78',2.6)
    s+=caja(20,250,w*3,10,'#b4b0ac',2.8)+lin(34,250,w*3,60,7,'#8f8b88')+lin(34,250,w*3,60,1.6)+lin(34,540,w*3,262,7,'#8f8b88');svg(n,W_,576,s)
andamio(170,'andamio170');andamio(130,'andamio130')
def tol():
    w=450;s=toldo(34,30,w,70,'#1f8a5a','#fff0c0')+f'<path d="M20 30H{w+46}" stroke="{INK}" stroke-width="7"/>'+lin(60,120,34,240,6)+lin(w+10,120,w+34,240,6);svg('toldo',w+80,250,s)
tol()
def balc():
    w=450;s=caja(10,30,w+20,26,'#b8aca4',4)+pol(rec(18,58,w+4,12),INK,.3)
    for x in(50,w-40):s+=forma([(x,56),(x+30,56),(x+4,110),(x-6,110)],'#8a7c78',3.2)
    svg('balcon',w+40,116,s)
balc()
def baranda():
    w=450;s=lin(16,14,w+24,14,7)
    for x in range(20,w+26,22):s+=lin(x,14,x,96,3.4)
    svg('baranda',w+40,100,s)
baranda()
def tejado(w,n):
    s=caja(14,30,w*3+72,14,'#c98a64',3.6)+f'<g transform="translate(50 44)">{tejas(0,0,w*3,64)}</g>'
    svg(n,w*3+100,124,s)
tejado(420,'tejado420');tejado(380,'tejado380')
# ---------- Mobiliario ----------
def chimenea():
    s=caja(20,60,90,150,'#9c5a44',3.8,ladrillo(10,60,110,150,4,op=.6))+caja(8,44,114,20,'#b8aca4',3.6)+caja(34,10,22,36,'#a8543c',3)+caja(74,18,22,28,'#a8543c',3);svg('chimenea',130,212,s)
chimenea()
def farola():
    s=halo(130,96,130,a=.8)+caja(122,150,16,500,'#2f2b36',3.4)+forma([(100,650),(160,650),(150,610),(140,590),(120,590),(110,610)],'#2f2b36',3.4)+forma([(104,72),(156,72),(146,136),(114,136)],'#ffe6a0',3.4)+forma([(96,72),(130,42),(164,72)],'#2f2b36',3.4)+caja(108,136,44,14,'#2f2b36',3)+lin(130,72,130,136,3)+caja(108,330,44,12,'#2f2b36',2.6);svg('farola',260,652,s)
farola()
def conten():
    s=forma([(16,40),(284,40),(264,180),(36,180)],'#3f7a5a',4,s=pol([(220,40),(284,40),(264,180),(214,180)],'#2f5f46')+''.join(lin(x,60,x*.93+10,170,2.4,op=.6) for x in range(60,260,48)))+forma([(4,22),(296,22),(288,46),(12,46)],'#4f9470',4)+caja(50,178,24,20,'#2b2830',3)+caja(226,178,24,20,'#2b2830',3)+txt(150,132,'VIDRIO',36,'#fff0d4')+forma([(70,24),(66,-2+4),(96,4),(100,24)],'#d9c08a',3)+botella_(200,26,24);svg('contenedor',300,200,s)
conten()
def valla():
    s=''
    for x in(26,250):s+=forma([(x,30),(x+14,30),(x+24,180),(x+10,180),(x+6,60),(x+2,180),(x-12,180)],'#b4b0ac',3)
    for y in(40,96):s+=caja(8,y,274,34,'#fff0d4',3.6,clip(rec(8,y,274,34),''.join(pol([(x,y),(x+30,y),(x+8,y+34),(x-22,y+34)],'#d8402a') for x in range(20,300,60))))
    s+=halo(40,22,40,'#ff9a2e',.7)+forma(elipse(40,24,13,13),'#ffb03a',3);svg('valla',290,184,s)
valla()
def cartelon():
    s=caja(60,220,20,260,'#59607a',3.4)+caja(400,220,20,260,'#59607a',3.4)+caja(10,10,460,220,'#59607a',4.4)+caja(24,24,432,192,'#fff0d4',3.4)+pol(rec(28,28,424,56),'#b3223a')+txt(240,72,'¡YO LO ARREGLO!',46,'#fff')+f'<g transform="translate(40 92) scale(1.12)">{forma(elipse(52,56,34,42),"#e9b48a",3)}{forma([(14,50),(12,16),(46,-2),(88,4),(94,26),(60,24),(30,34)],"#1c0d10",0)}{forma([(78,50),(118,62),(78,70)],"#e9b48a",2.8)}{lin(38,44,54,50,4)}{lin(62,50,78,44,4)}{forma([(36,74),(78,72),(70,90),(46,90)],"#fff",2.6)}</g>'+txt(320,140,'VOTA',50,'#1c0d10','#fff0d4',bw=2)+txt(320,196,'PROMESAS',50,'#b3223a','#fff0d4',bw=2);svg('cartelon',480,484,s)
cartelon()
# ---------- Casas lejanas, en penumbra ----------
def lejos():
    w,h=2400,620;s='';x=0
    while x<w-60:
        a=min(R.uniform(170,300),w-x);y=R.uniform(60,250);c=['#3f3a5c','#473f62','#383654'][R.integers(3)];s+=caja(x,y,a,h-y+20,c,3,'')
        s+=(forma([(x-10,y),(x+a+10,y),(x+a*.8,y-44),(x+a*.2,y-44)],'#553a50',3) if R.random()<.55 else caja(x-6,y-12,a+12,14,'#554c70',2.8)+lin(x+a*.7,y-10,x+a*.7,y-78,3)+lin(x+a*.6,y-66,x+a*.8,y-66,2.6)+lin(x+a*.63,y-50,x+a*.77,y-50,2.6))
        for q in np.arange(x+26,x+a-40,56):
            for z in np.arange(y+34,h-40,78):
                if R.random()<.8:s+=caja(q,z,28,40,'#e8b060' if R.random()<.32 else '#2a2844',2.2)
        x+=a
    svg('lejos',w,h,s)
lejos()
