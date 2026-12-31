# Lo que cruza de lado a lado en las etapas a lo ancho, mirando a la derecha: carretilla, ola, coches de choque y el monedón. El tren es el de metro_calle.py.
from aventura_bichos import p,e,g,tapa,trazo,T,math
Z={}
def rueda(x,y,r,a=0,c='#d8dce8'):return e(x,y,r,r,'#22202a',2.2)+e(x,y,r*.55,r*.55,c,1.7)+''.join(p(f'M{x} {y} l{r*.5*math.cos(a+i*2.094):.1f} {r*.5*math.sin(a+i*2.094):.1f}',w=1.7) for i in range(3))
def toro(a):
    o=p('M34 -6 H76 V-1 H34Z','#8f97a4',2)+p('M30 -78 H37 V-2 H30Z','#6a6f80',2)+p('M37 -30 h5 v26 h-5z','#8f97a4',1.8)
    caja=lambda x,y,w,h:p(f'M{x} {y} h{w} v{h} h{-w}Z','#d8a05a',2)+p(f'M{x+w/2-3} {y} h6 v{h} h-6z','#f0d090',1.2)
    o+=caja(43,-34,30,27)+caja(46,-58,24,23)
    o+=p('M-34 -40 L-28 -80 H14 L22 -40',w=5.6)+p('M-34 -40 L-28 -80 H14 L22 -40',w=2.8,c='#5a5f70')+p('M-32 -84 H18 V-78 H-32Z','#ffc42e',2)
    o+=p('M-22 -34 V-56 Q-22 -60 -17 -60 H-13 V-40 H0 V-34Z','#3a3646',1.9)+p('M8 -38 L14 -54 M9 -55 L19 -51',w=3)
    d='M-56 -14 V-34 Q-56 -42 -46 -42 H-34 L-30 -36 H4 L10 -42 H28 V-12 H-50Z'
    o+=p(d,'#ffc42e',2.4)+tapa(d,p('M-60 -8 V-22 H34 V-8Z','#d8941a',0)+''.join(p(f'M{x} -22 l8 0 l-7 14 l-8 0z','#2b2632',0) for x in range(-56,34,17)))+p(d,w=2.4)+e(-14,-88,5.4,4.6,'#ff7a2a',1.8)+p('M-20 -96 l-5 -5 M-14 -97 v-7 M-8 -96 l5 -5',w=2.4,c='#ffb02a')
    return o+rueda(-40,-11,11,a)+rueda(16,-12,12.6,a)
for j in(0,1):Z[f'toro{j}']=((-66,-110,148,116),toro(j*1.05))
def ola(j):
    q=6*j;o=p(f'M-112 4 Q-92 -10 -70 -14 Q-34 -22 -6 -{40+q} Q18 -{58+q} 48 -{54+q} Q84 -{46+q} 88 -{22+q} Q74 -{36+q} 60 -{28+q} Q52 -{18+q} 66 -4 Q84 0 104 4Z','#2f9ccc',2.6)
    o+=p(f'M-84 -2 Q-40 -8 -4 -{26+q} Q20 -{40+q} 40 -{38+q}',w=4,c='#8fdcff')+p(f'M-50 0 Q-10 -6 14 -{17+q}',w=3.2,c='#8fdcff')
    o+=''.join(e(x,y-q*.6,a,a*.86,'#fffaf0',1.8) for x,y,a in((22,-56,8),(38,-60,9),(54,-57,8.4),(68,-49,8),(80,-38,7.4),(87,-26,6)))+p(f'M20 -{54+q} Q54 -{60+q} 82 -{30+q}',w=6,c='#fffaf0')
    return o+''.join(e(x,2+(i+j)%2*2,8,5,'#fffaf0',1.7) for i,x in enumerate(range(-100,108,15)))+e(100,-34-q,3,3.4,'#bfeaff',1.4)+e(94,-52-q,2.4,2.8,'#bfeaff',1.3)
for j in(0,1):Z[f'olon{j}']=((-118,-78,232,92),ola(j))
def auto(c,c2,cl,j):
    o=p('M-40 -46 V-96',w=4.6)+p('M-40 -46 V-96',w=2.2,c='#b8bccc')+p('M-46 -96 H-34',w=3.4)+(p('M-46 -100 l-6 -6 M-40 -101 v-8 M-34 -100 l6 -6',w=2.6,c='#8fe8ff') if j else p('M-50 -103 l4 4 M-30 -103 l-4 4',w=2.6,c='#ffe08a'))
    # quien conduce: un peluche desatado
    o+=e(-8,-46,14,14,'#c98a4a',2)+e(-16,-70,5.4,5.4,'#c98a4a',1.8)+e(6,-72,5.4,5.4,'#c98a4a',1.8)+e(-5,-61,14,12.4,'#c98a4a',2)+e(1,-57,7,5.2,'#f0d0a0',1.5)+e(3,-60,2.4,1.9,T,0)+p('M-9 -67 l6 3 M10 -67 l-5 3',w=2.4)+e(-4,-63,1.8,2,T,0)+e(6,-63,1.8,2,T,0)+p('M-3 -55 Q2 -50 7 -55',w=1.8)+trazo([(-4,-46),(8,-42),(16,-46)],5,'#c98a4a')
    o+=p('M18 -38 L24 -54 L30 -53 L27 -38Z','#c8f0ff',1.9)
    d='M-52 -18 Q-54 -40 -40 -44 Q-28 -46 -24 -36 H14 Q24 -44 38 -40 Q54 -34 54 -18Z'
    o+=p(d,c,2.4)+tapa(d,p('M-60 -16 V-26 H60 V-16Z',c2,0)+p('M-46 -36 Q-38 -41 -30 -38 M20 -35 Q34 -38 44 -30',w=3.4,c=cl)+p('M-18 -34 l7 5 l8 -5 l-3 8 l7 5 l-9 0 l-3 8 l-3 -8 l-9 0 l7 -5z','#fff6e2',1.4))+p(d,w=2.4)
    return o+p('M-60 -20 Q-60 -25 -55 -25 H55 Q60 -25 60 -20 V-9 Q60 -4 55 -4 H-55 Q-60 -4 -60 -9Z','#2b2632',2.4)+p('M-54 -17 H54',w=3,c='#6a6480')+e(48,-32,4.6,4,'#fff6c8',1.7)
for i,q in enumerate((('#e8323c','#a81c30','#ff9a8a'),('#2a9ae8','#1a62b0','#9adcff'),('#a04ae0','#6a2aa8','#dca8ff'))):
    for j in(0,1):Z[f'auto{i}{j}']=((-64,-114,128,116),auto(*q,j))
Z['monedaza']=((-46,-46,92,92),e(0,0,42,42,'#d8941a',2.8)+e(-2,-2,38,38,'#ffc42e',1.4)+e(-1,-1,30,30,'#f0a820',2)+''.join(p(f'M{34*math.cos(a):.1f} {34*math.sin(a):.1f} L{39*math.cos(a):.1f} {39*math.sin(a):.1f}',w=2.2) for a in [i*.3927 for i in range(16)])+p('M14 -14 Q6 -22 -4 -18 Q-14 -12 -14 0 Q-14 13 -4 18 Q6 22 14 14 M-20 -5 H4 M-20 5 H2',w=9)+p('M14 -14 Q6 -22 -4 -18 Q-14 -12 -14 0 Q-14 13 -4 18 Q6 22 14 14 M-20 -5 H4 M-20 5 H2',w=4.6,c='#fff0a0')+p('M-27 -20 Q-20 -30 -9 -33',w=4,c='#fff6c8'))
