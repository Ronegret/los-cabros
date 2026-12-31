import sys; sys.path.insert(0,'/home/user/b3'); from lib3 import *
from tarima_club import anillo
pct,smp=int(sys.argv[1]),int(sys.argv[2]); random.seed(12); limpia(); A=Mallas(); M={}
for n in('v1','v2','f1','f2','l2','p2'): M[n]=fachada(n,.75 if n[0]=='v' else 1.1)
NE={'n0':(1,.05,.45),'n1':(.03,.75,1),'n2':(1,.55,.05),'n3':(.15,1,.45),'n4':(.55,.15,1),'n5':(1,.10,.05)}
for k,c in NE.items(): M[k]=mat(k,(.02,.02,.02),luz=c,fl=.8)
M|={'pan':mat('pan',(.03,.03,.06),.4),'asf':mat('asf',(.02,.025,.04),.13,ruido=.4,esc=.12,relieve=.25),'ace':mat('ace',(.12,.11,.14),.4,ruido=.4,esc=.4),'met':mat('met',(.10,.11,.15),.4,.6,ruido=.3,esc=.6),'con':mat('con',(.10,.09,.13),.85,ruido=.4,esc=.2),'bla':mat('bla',(.9,.8,.6),luz=(1,.75,.45),fl=1.6),'roj':mat('roj',(.8,.05,.03),luz=(1,.10,.03),fl=.9),'gen':mat('gen',(.05,.05,.09),.9),'par0':mat('par0',(.7,.06,.2),.5),'par1':mat('par1',(.05,.4,.5),.5),'par2':mat('par2',(.75,.6,.1),.5),'par3':mat('par3',(.55,.55,.65),.35),'cen':mat('cen',(1,.8,.4),luz=(1,.6,.25),fl=1.6)}
def icono(k,m,P,s):
    """dibujos de neón, nunca letras; P(u,v) da el punto en el letrero"""
    l=lambda a,b,r=.05:A.barra(m,P(a[0]*s,a[1]*s),P(b[0]*s,b[1]*s),r*s,6)
    def ar(cx,cy,r,a,b,n=14): [l((cx+r*math.cos(a+(b-a)*i/n),cy+r*math.sin(a+(b-a)*i/n)),(cx+r*math.cos(a+(b-a)*(i+1)/n),cy+r*math.sin(a+(b-a)*(i+1)/n))) for i in range(n)]
    p=math.pi
    if k==0: ar(0,.1,.62,p,2*p); l((-.75,.1),(.75,.1)); l((-.3,-.6),(.3,-.6)); [ar(x,.4,.12,-p/2,p/2,6) for x in(-.3,0,.3)]     # cuenco
    elif k==1: l((.2,.8),(-.4,0)); l((-.4,0),(.1,0)); l((.1,0),(-.2,-.8)); l((-.2,-.8),(.45,.15)); l((.45,.15),(0,.15)); l((0,.15),(.2,.8))
    elif k==2: ar(-.1,-.25,.55,.5,p-.5); ar(-.1,.28,.55,p+.5,2*p-.5); l((.36,0),(.75,.32)); l((.75,.32),(.75,-.3)); l((.75,-.3),(.36,0)); ar(-.3,.05,.05,0,6.28,6)
    elif k==3: ar(0,-.05,.6,-.2-p,.2); ar(0,-.05,.6,p-.2+.0,2*p+.2); l((-.58,.1),(-.5,.75)); l((-.5,.75),(-.2,.5)); l((-.2,.5),(.2,.5)); l((.2,.5),(.5,.75)); l((.5,.75),(.58,.1)); [ar(x,.05,.08,0,6.28,7) for x in(-.25,.25)]; l((-.12,-.2),(0,-.3)); l((0,-.3),(.12,-.2))
    elif k==4: l((-.4,.55),(-.4,-.6)); l((-.4,-.6),(.25,-.6)); l((.25,-.6),(.25,.55)); [ar(-.29+i*.215,.55,.11,-.4,p+.4,7) for i in range(3)]; ar(.25,-.1,.26,-p/2,p/2,8); [l((q,-.4),(q,.2),.04) for q in(-.18,.03)]                                                                             # jarra
    else: ar(0,0,.6,0,6.28,20); ar(0,0,.32,0,6.28,14)
def letrero(x,y,z,w,h,k,m,lado):
    """lado: -1 pared izquierda mirando a la calle, 1 derecha, 0 de frente"""
    A.caja('pan',x,y,z-h/2,w,.7,h); P=lambda u,v:(x+u,y-.5,z+v); r=.16
    q=[(-w/2+.35,-h/2+.35),(w/2-.35,-h/2+.35),(w/2-.35,h/2-.35),(-w/2+.35,h/2-.35)]; [A.barra(m,P(*q[i]),P(*q[(i+1)%4]),r,6) for i in range(4)]
    n=max(1,round(h/w)); m2=random.choice([c for c in NE if c!=m])
    for i in range(n): icono((k+i)%6,m2,lambda u,v,i=i:P(u,v+(i-(n-1)/2)*(h-.8)/n),min(w,h/n)*.46)
    if y<230: l=bpy.data.lights.new('a','AREA'); l.energy=620; l.color=NE[m]; l.size=w; o=bpy.data.objects.new('a',l); o.location=(x,y-2.5,z); o.rotation_euler=(math.radians(-90),0,0); bpy.context.collection.objects.link(o)
A.caja('asf',0,700,-1,3000,1500,1); [A.caja('ace',s*13.5,450,0,7,900,.35) for s in(-1,1)]
def edif(x,y,w,d,h,m,s):
    A.prisma(m,[(x-w/2,y-d/2),(x+w/2,y-d/2),(x+w/2,y+d/2),(x-w/2,y+d/2)],7,h,'con',u0=random.randint(0,7)*3.2); A.caja('con',x,y,0,w+.4,d+.4,7.2); A.caja('met',x,y,h,w+1,d+1,1)
    for _ in range(3): A.caja('met',x+random.uniform(-.3,.3)*w,y+random.uniform(-.3,.3)*d,h+1,random.uniform(2,5),3,random.uniform(2,5))
    A.barra('met',(x,y,h),(x,y,h+random.uniform(8,20)),.25,5); A.cilindro('n5',x,y,h+random.uniform(6,8),.5,.8,6)
    # tiendas con toldo y luz en la acera; aparatos y tuberías
    f=x-s*w/2
    for q in range(int(d/5.5)): yy=y-d/2+3+q*5.5; A.caja(random.choice(['bla','cen','cen']),f-s*.25,yy,.6,.3,4.2,3.4); c=random.choice(['par0','par1','par2']); A.cara(c,[(f-s*.3,yy-2.4,5.4),(f-s*3,yy-2.4,4.2),(f-s*3,yy+2.4,4.2),(f-s*.3,yy+2.4,5.4)]); A.barra(random.choice(list(NE)),(f-s*.6,yy-2.2,6.2),(f-s*.6,yy+2.2,6.2),.16,6)
    if y<260:
        for _ in range(int(h/5)): z=random.uniform(10,h-5); yy=y+random.uniform(-.45,.45)*d; A.caja('met',f-s*.6,yy,z,1.2,1.8,1.2)
        for q in range(2): yy=y+random.uniform(-.45,.45)*d; A.barra('met',(f-s*.3,yy,5),(f-s*.3,yy,h),.22,6)
for s in(-1,1):
    y=34
    while y<760:
        d=random.uniform(24,38); w=random.uniform(26,36); h=random.uniform(46,92)*(1+(y>240)*.35) if random.random()<.75 else random.uniform(28,40); x=s*(17+w/2); edif(x,y+d/2,w,d-1,h,random.choice(['v1','v2','f1','f2','l2','p2','v2']),s)
        if y<420:
            for _ in range(3 if y<200 else 2):
                L=random.uniform(4.5,7.5); hh=L*random.choice([1,1,2.2,3]); z=random.uniform(13,min(h-6,46)); letrero(x-s*(w/2+L/2+.6),y+random.uniform(2,d-2),z+hh/2-3,L,hh,random.randint(0,5),random.choice(list(NE)),0)
        # segunda línea, más alta
        A.prisma(random.choice(['v1','v2']),[(x+s*38-16,y),(x+s*38+16,y),(x+s*38+16,y+28),(x+s*38-16,y+28)],0,random.uniform(80,150),'con'); y+=d+random.uniform(0,5)
for i in range(26): X=random.uniform(-150,150); y=random.uniform(800,1300); w=random.uniform(20,38); h=random.uniform(110,260); A.prisma(random.choice(['v1','v2']),[(X-w/2,y),(X+w/2,y),(X+w/2,y+30),(X-w/2,y+30)],0,h,'con')
# monorraíl que cruza, con su tren iluminado
A.caja('con',0,225,33,140,5,2.4); A.caja('met',0,225,35.4,140,1.6,1); 
for i in range(5): X=-34+i*17; A.caja('met',X,225,36.6,16.2,4.6,5.2); A.caja('cen',X,222.6,38.4,14.4,.2,1.8); A.caja('n1',X,222.6,37.3,15.4,.2,.25)
# farolillos, cables, paraguas y pasos de cebra
for y,z in((58,19),(84,22),(120,20),(165,25)):
    p=None
    for i in range(21): t=i/20; q=(-17+34*t,y+2*math.sin(t*5),z-14*t*(1-t)); (A.barra('met',p,q,.07,4) if p else 0); p=q; (i%2 and [A.cilindro('roj',q[0],q[1],q[2]-2.0,.55,.6,10,.8),A.cilindro('roj',q[0],q[1],q[2]-1.4,.8,.6,10,.55)])
for _ in range(16): y=random.uniform(36,260); z=random.uniform(26,52); A.barra('met',(-18,y,z),(18,y+random.uniform(-20,20),z+random.uniform(-6,6)),.07,4)
for i in range(9): A.caja('bla' if 0 else 'par3',-8+i*2,60,.01,1.1,7,.03)
for _ in range(240):
    y=32+random.random()**1.5*190; x=random.choice([random.uniform(-16.5,-10),random.uniform(10,16.5),random.uniform(-9,9) if abs(y-60)<5 else random.uniform(-16,-10)]); A.cilindro('gen',x,y,.3,.28,1.5,7,.32); A.cilindro('gen',x,y,1.8,.18,.3,7)
    if random.random()<.65: c=random.choice(['par0','par1','par2','par3']); A.cilindro(c,x+.2,y,2.1,.95,.5,10,.06)
for i in range(16): # tráfico
    s=random.choice([-1,1]); x=s*random.choice([2.6,6.4]); y=44+i*17+random.uniform(-3,3); A.caja(random.choice(['par1','par0','pan','par3']),x,y,.4,2.1,4.6,1.0); A.caja('pan',x,y+.3,1.4,1.8,2.4,.75); [A.caja('n5' if s>0 else 'bla',x+q*.75,y-2.35,.8,.4,.1,.25) for q in(-1,1)]
A.fin(M); W=bpy.data.worlds.new('w'); bpy.context.scene.world=W; W.use_nodes=True; b=W.node_tree.nodes['Background']; b.inputs[0].default_value=(.10,.26,.42,1); b.inputs[1].default_value=.55; sol(50,-60,.7,(.45,.7,1),4)
camara((0,0,19),(0,100,24.5),lente=23); saca('/home/user/b3/calle_neon.exr',smp,pct)
