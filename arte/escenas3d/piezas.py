# Edificio en obras y plataformas sueltas. Unidad: 1 = 50 unidades del juego = 100 px de lámina (escala 0,5 en la arena). El filo de delante, donde se pisa, queda siempre a 0
import sys; sys.path.insert(0,'/home/user/b3'); from lib3 import *
cual=sys.argv[1].split(','); n=int(sys.argv[2]) if len(sys.argv)>2 else 32; pct=int(sys.argv[3]) if len(sys.argv)>3 else 100
def mats():
    M={'hor':mat('hor',(.36,.31,.29),.85,ruido=.35,esc=.9,relieve=.35),'horo':mat('horo',(.2,.17,.18),.9,ruido=.4,esc=.8,relieve=.4),'ace':mat('ace',(.55,.085,.03),.5,.25,ruido=.3,esc=1.2,relieve=.12,oxido=(.16,.05,.025)),'aco':mat('aco',(.36,.05,.025),.55,.25,ruido=.3,esc=1.2,oxido=(.13,.045,.025)),'ama':mat('ama',(.86,.40,.03),.42,.1,ruido=.18,esc=1.3,oxido=(.2,.09,.04)),'neg':mat('neg',(.025,.024,.03),.5),'gal':mat('gal',(.42,.45,.5),.38,.75,ruido=.3,esc=2),'osc':mat('osc',(.09,.095,.12),.5,.5,ruido=.3,esc=2),'mad':mat('mad',(.50,.27,.115),.75,ruido=.5,esc=2.5,relieve=.3),'mad2':mat('mad2',(.38,.19,.08),.78,ruido=.5,esc=2.2,relieve=.3),'red':mat('red',(.03,.27,.16),.8,ruido=.4,esc=1.2,relieve=.5),'azu':mat('azu',(.03,.16,.42),.6,ruido=.3,esc=1,relieve=.6),'nar':mat('nar',(.9,.19,.02),.55),'bla':mat('bla',(.8,.78,.74),.6,ruido=.15),'saco':mat('saco',(.55,.48,.38),.9,ruido=.3,esc=3,relieve=.5),'lad':mat('lad',(.42,.12,.06),.85,ruido=.45,esc=4),'foco':mat('foco',(1,.8,.5),luz=(1,.72,.34),fl=9),'rojo':mat('rojo',(1,.1,.05),luz=(1,.1,.04),fl=9),'cab':mat('cab',(.03,.03,.035),.6)}; return M
def rayas(A,x0,x1,z0,z1,y):
    # franja amarilla y negra en el canto
    h=z1-z0; A.cara('ama',[(x0,y,z0),(x1,y,z0),(x1,y,z1),(x0,y,z1)]); u=x0
    while u<x1:
        a=[(u,z0),(u+.16,z0),(u+.16+h,z1),(u+h,z1)]; P=[(max(x0,min(x1,p)),y-.004,q) for p,q in a]
        if P[1][0]-P[0][0]>.01 or P[2][0]-P[3][0]>.01: A.cara('neg',P)
        u+=.34
def viga(A,x0,x1,z,y,h=.42,m='ace',m2='aco',pern=True):
    """viga en doble T vista de lado, z = cara de arriba"""
    L=x1-x0;c=(x0+x1)/2; A.caja(m,c,y,z-.07,L,.5,.07); A.caja(m,c,y,z-h,L,.5,.07); A.caja(m2,c,y,z-h+.06,L,.1,h-.12)
    if pern:
        k=max(1,int(L/1.1))
        for i in range(k+1):
            u=x0+.12+i*(L-.24)/k; A.caja(m,u,y-.1,z-h+.07,.05,.2,h-.14)
            for q in(.12,h-.14): A.barra('gal',(u+.1,y-.05,z-q),(u+.1,y-.09,z-q),.022,6)
def tablones(A,x0,x1,z,y0,y1,g=.06):
    k=4; w=(y1-y0)/k
    for i in range(k):
        u=x0-random.uniform(0,.12)
        while u<x1: v=min(x1+random.uniform(0,.1),u+random.uniform(1.8,3)); A.caja(random.choice(['mad','mad2']),(u+v)/2,y0+w*(i+.5),z-g,v-u-.015,w-.02,g-random.uniform(0,.012)); u=v
def baranda(A,x0,x1,z,y,h=.72):
    k=max(1,round((x1-x0)/1.2))
    for i in range(k+1): u=x0+(x1-x0)*i/k; A.barra('gal',(u,y,z),(u,y,z+h),.028,8)
    for q in(.5,1): A.barra('gal',(x0,y,z+h*q),(x1,y,z+h*q),.024,8)
def bombilla(A,x,y,z,l=.4): A.barra('cab',(x,y,z),(x,y,z-l),.012,5); A.cilindro('osc',x,y,z-l-.05,.1,.09,10,r2=.03); A.cilindro('foco',x,y,z-l-.15,.055,.1,8)
def luzp(x,y,z,e=30,c=(1,.66,.32),r=.15): l=bpy.data.lights.new('p','POINT'); l.energy=e; l.color=c; l.shadow_soft_size=r; o=bpy.data.objects.new('p',l); o.location=(x,y,z); bpy.context.collection.objects.link(o)
def edificio(A):
    # suelo de la pelea: media anchura 10 (500 unidades del juego), y tres plantas abiertas por debajo
    X=10
    def planta(z,alta):
        A.caja('hor',0,1.4,z-.34,2*X,3.4,.34); rayas(A,-X,X,z-.34,z-.10,-.304) if alta else None
        if alta: A.caja('hor',0,-.3+.0,z-.09,2*X+.06,.12,.09)
        viga(A,-X+.1,X-.1,z-.36,-.02,.44)
        for i in range(-9,10,2): A.caja('aco',i,1.6,z-.62,.16,2.9,.26)
    for k,z in enumerate((0,-3.3,-6.6,-9.9)): planta(z,k==0)
    for z in(0,-3.3,-6.6,-9.9):
        for i in range(-2,3):
            u=i*4.7; A.caja('ace',u-.0,-.02,z-3.3,.46,.1,2.6); 
            for s in(-1,1): A.caja('aco',u+s*.22,.0,z-3.3,.07,.5,2.6)
            A.caja('hor',u,2.6,z-3.3,.55,.55,3)
            for q in(0,.3): A.caja('gal',u,-.1,z-3.24+q*8,.36,.04,.16)
    # lo que hay dentro de cada planta
    for z,m in((-3.3,0),(-6.6,1),(-9.9,2)):
        A.caja('horo',0,3.15,z,20,.1,3)
        for i in range(-2,2):
            c=i*4.7+2.35; q=(i+m*2)%4
            if q==0:
                for a in range(7):
                    for b in range(8): A.caja('lad',c-1.4+a*.47+(b%2)*.2,2.2,z+b*.21,.44,.3,.19) if a+b<11 else None
            elif q==1: A.caja('red',c,.25,z+.1,3.9,.04,2.5); [A.barra('gal',(c-1.9+t*1.27,.2,z),(c-1.9+t*1.27,.2,z+2.8),.03,8) for t in range(4)]
            elif q==2:
                for a in range(3): A.caja('mad2',c-.9+a*.9,1.6,z,.7,.7,.7); A.barra('gal',(c-1.7,1.2,z+.0),(c+1.7,1.2,z+2.6),.04,8)
            else:
                for b in range(4):
                    for a in range(4-b): A.barra('osc',(c-.8+a*.42+b*.21,.8,z+.2+b*.36),(c-.8+a*.42+b*.21,2.4,z+.2+b*.36),.19,14)
            for t in(-1.2,.9): bombilla(A,c+t,.9,z+2.6,.45); luzp(c+t,.6,z+1.9,26)
    # arriba: lo justo para no estorbar, pegado a los lados y detrás
    baranda(A,-9.8,-6.8,0,2.8); baranda(A,6.8,9.8,0,2.8); baranda(A,-3.4,3.4,0,2.8)
    for u in(-9.1,-8.35): A.cilindro('nar',u,2,0,.24,.05,14); A.cilindro('nar',u,2,.05,.17,.3,14,r2=.1); A.cilindro('bla',u,2,.25,.125,.12,14,r2=.1); A.cilindro('nar',u,2,.36,.1,.2,14,r2=.04)
    for b in range(3):
        for a in range(3-b): A.caja('saco',7.6+a*.62+b*.3,2.1,b*.24,.58,.5,.22,.05*(a-b))
    A.caja('azu',-5.6,2.2,0,1.7,.9,.85); A.caja('azu',-5.6,2.2,.85,1.8,1,.06); A.cilindro('ama',5.2,2.2,0,.32,.9,16); A.cilindro('neg',5.2,2.2,.3,.33,.07,16)
    for i in range(6): A.barra('aco',(9.2,1+i*.3,-.1),(9.2+random.uniform(-.05,.05),1+i*.3,random.uniform(.8,1.3)),.03,6); A.barra('aco',(-9.6,.6+i*.35,-.1),(-9.6,.6+i*.35,random.uniform(.8,1.3)),.03,6)
def losa(A,w):
    # planta de hormigón con su viga: media anchura w
    A.caja('hor',0,.75,-.24,2*w,2.1,.24); viga(A,-w+.12,w-.12,-.26,-.02,.4); [A.caja('aco',-w+.4+i*(2*w-.8)/3,.9,-.5,.14,1.7,.22) for i in range(4)]
    for s in(-1,1): [A.barra('aco',(s*w,0+i*.4,-.12),(s*(w+random.uniform(.18,.34)),0+i*.4,-.12+random.uniform(-.03,.06)),.022,6) for i in range(5)]
    rayas(A,-w,w,-.2,-.05,-.304)
P={}
P['edificio']=(edificio,2300,1500,660)
P['losa']=(lambda A:losa(A,3.6),800,120,40); P['losa_corta']=(lambda A:losa(A,2.2),520,120,40)
def pilar(A):
    # pilar suelto para apoyar losas: 300 unidades de alto, se recorta por abajo
    A.caja('ace',0,-.02,-6,.4,.1,6)
    for s in(-1,1): A.caja('aco',s*.2,0,-6,.07,.5,6)
    for q in range(6): A.caja('gal',0,-.09,-.35-q,.3,.04,.14)
P['pilar']=(pilar,80,620,10)
def montacargas(A):
    w=1.9; tablones(A,-w,w,0,-.3,1.7); viga(A,-w,w,-.07,-.05,.3,'ama','ama'); viga(A,-w,w,-.07,1.6,.3,'ama','ama'); rayas(A,-w,w,-.34,-.1,-.31)
    for s in(-1,1): A.caja('ama',s*(w-.06),1.6,0,.12,.12,3.1); A.caja('osc',s*(w-.05),1.7,1.3,.3,.3,.4); [A.barra('gal',(s*(w-.05),1.66,z),(-s*(w-.05),1.66,z+1.5),.025,6) for z in(0,1.5)]
    A.caja('ama',0,1.6,3,2*w,.14,.16); A.caja('osc',0,1.6,3.1,.7,.4,.36); A.barra('cab',(0,1.6,3.4),(0,1.6,3.62),.04,8); A.cilindro('rojo',1.2,1.6,3.16,.09,.16,10); baranda(A,-w+.1,w-.1,0,1.62,.8)
P['montacargas']=(montacargas,440,440,370)
def viga_col(A):
    w=3.2; viga(A,-w,w,0,.1,.46); A.caja('ace',0,.1,-.02,2*w,.62,.03)
    for s in(-1,1): A.barra('gal',(s*2.3,.1,.02),(0,.1,2.5),.035,8); A.caja('gal',s*2.3,.1,-.5,.12,.62,.56); A.barra('gal',(s*2.3,.1,0),(s*2.24,.1,.1),.07,8)
    A.cilindro('ama',0,.1,2.5,.2,.5,14); A.barra('gal',(0,.1,2.95),(0,.1,3.2),.06,8); A.caja('neg',0,-.11,2.68,.3,.02,.1); rayas(A,-w,-w+.5,-.38,-.08,-.17); rayas(A,w-.5,w,-.38,-.08,-.17)
P['viga']=(viga_col,700,400,335)
def andamio(A):
    w=2.6; tablones(A,-w,w,0,-.28,1.1); [A.barra('gal',(-w,y,-.1),(w,y,-.1),.045,8) for y in(-.25,1.05)]
    for s in(-1,1): [A.barra('gal',(s*(w-.1),y,-.12),(s*(w-.1),y,1.0),.035,8) for y in(1.05,)]; A.barra('gal',(s*(w-.1),1.05,1),(s*(w-.1),.4,2.9),.018,6); A.barra('gal',(s*(w-.1),-.25,-.1),(s*(w-.1),.4,2.9),.018,6); A.caja('nar',s*(w-.1),.4,2.85,.18,.2,.26)
    baranda(A,-w+.1,w-.1,0,1.05,.9); A.caja('red',0,1.1,.05,2*w-.3,.02,.62); A.cilindro('bla',-1.7,.7,0,.17,.32,12); A.cilindro('azu',-1.7,.7,.3,.175,.03,12); A.cilindro('gal',1.6,.7,0,.17,.3,12)
P['andamio']=(andamio,600,380,310)
def palet(A):
    w=1.5; tablones(A,-w,w,0,-.3,1.2); [A.caja('mad2',x,.45,-.3,.3,1.5,.24) for x in(-1.3,0,1.3)]; tablones(A,-w,w,-.29,-.3,1.2)
    for s in(-1,1): A.barra('gal',(s*1.4,.45,-.3),(0,.45,2.3),.025,6)
    A.barra('gal',(0,.45,2.3),(0,.45,2.6),.05,8); A.caja('ama',0,.45,2.2,.3,.2,.3)
P['palet']=(palet,360,320,275)
def cabina(A): # guía vertical del montacargas, se repite hacia arriba cada 200 px
    for s in(-1,1): A.caja('gal',s*.3,0,-3,.09,.09,3.1); [A.barra('gal',(-.3*s,0,-3+q),(.3*s,0,-2.5+q),.03,6) for q in(0,1,2)]
    [A.barra('gal',(-.3,0,-3+q*.5),(.3,0,-3+q*.5),.03,6) for q in range(7)]
P['guia']=(cabina,80,200,0)
for k in cual:
    random.seed(4); limpia(); A=Mallas(); f,w,h,y0=P[k]; f(A); A.fin(mats())
    W=bpy.data.worlds.new('w'); bpy.context.scene.world=W; W.use_nodes=True; b=W.node_tree.nodes['Background']; b.inputs[0].default_value=(.34,.30,.62,1); b.inputs[1].default_value=.75; sol(38,-48,4.6,(1,.62,.36),2)
    # cámara ortográfica un poco picada: se ve la cara de arriba. El filo (y=-0,3, z=0) cae en la fila y0+5
    T=math.radians(9); c=math.cos(T); s=math.sin(T); g=lambda y,z:z*c+y*s; cen=(h/2-(y0+5))/100*-1; # altura en pantalla del centro
    v0=g(-.3,0)-(h/2-(y0+5))/100; o=camara((0,-40*c+v0*s*1.0,40*s+v0*c),(0,v0*s*1.0,v0*c),orto=max(w,h)/100,w=w,h=h); saca(f'/home/user/b3/pz_{k}.exr',n,pct,True)
