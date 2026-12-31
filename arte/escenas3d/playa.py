import sys; sys.path.insert(0,'/home/user/b3'); from lib3 import *; from mathutils import noise
pct,smp=int(sys.argv[1]),int(sys.argv[2]); random.seed(6); limpia(); A=Mallas(); M={}; N=lambda x,y,s=1.:noise.noise(Vector((x*s,y*s,0)))
for n in('p1','p2','p3','l1','l2','f1','f2','v1','v2'): M[n]=fachada(n,1.4 if n[0]=='v' else 1.9)
M|={'are':mat('are',(.78,.50,.30),.95,ruido=.16,esc=.12,relieve=.3),'moj':mat('moj',(.36,.21,.16),.25,ruido=.1,esc=.2),'cer':mat('cer',(.10,.13,.07),.95,ruido=.5,esc=.03),'bla':mat('bla',(.82,.74,.66),.7,ruido=.1),'mad':mat('mad',(.30,.14,.06),.8,ruido=.4,esc=1),'paj':mat('paj',(.55,.34,.12),.9,ruido=.5,esc=2),'met':mat('met',(.10,.08,.13),.5,.5),'bom':mat('bom',(1,.8,.4),luz=(1,.62,.22),fl=6),'mag':mat('mag',(1,.1,.5),luz=(1,.05,.42),fl=3),'cia':mat('cia',(.1,.8,1),luz=(.04,.7,1),fl=2.6),'tro':mat('tro',(.23,.12,.07),.85,ruido=.4,esc=2),'hoj':mat('hoj',(.07,.24,.07),.6,ruido=.4,esc=.4),'hoj3':mat('hoj3',(.11,.28,.08),.8,ruido=.5,esc=.5),'roj':mat('roj',(.72,.07,.05),.7),'cre':mat('cre',(.9,.78,.6),.7),'azu':mat('azu',(.03,.42,.50),.7),'nar':mat('nar',(.85,.32,.04),.7),'pie':mat('pie',(.42,.20,.11),.8),'pel':mat('pel',(.05,.03,.03),.9),'esp':mat('esp',(.98,.90,.86),.6,luz=(1,.75,.62),fl=.25)}
for i,c in enumerate(((.8,.1,.1),(.9,.55,.08),(.05,.5,.5),(.8,.18,.5),(.85,.8,.7),(.2,.14,.4))): M[f'b{i}']=mat(f'b{i}',c,.75)
orilla=lambda x:118+16*math.sin(x/95)+7*N(x,0,.03)
# arena con ondulaciones y orilla mojada
nx,ny=320,130; V=[]; 
for j in range(ny):
    for i in range(nx): x=-330+660*i/(nx-1); y=8+j*1.4; d=orilla(x)-y; V.append((x,y,max(-3,min(1,d/28))*1.6+ (.35*N(x,y,.22)+.16*N(x,y,.7))*(d>3)))
me=bpy.data.meshes.new('ar'); me.from_pydata(V,[],[(j*nx+i,j*nx+i+1,(j+1)*nx+i+1,(j+1)*nx+i) for j in range(ny-1) for i in range(nx-1)]); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.materials.append(M['are']); me.materials.append(M['moj'])
for p in me.polygons:
    if orilla(p.center.x)-p.center.y<7: p.material_index=1
bpy.context.collection.objects.link(bpy.data.objects.new('ar',me)); Z=lambda x,y:max(-3,min(1,(orilla(x)-y)/28))*1.6
for k,(o,w) in enumerate(((1.5,1.6),(9,.9),(20,.7))):
    for i in range(220): x=-330+i*3; f=lambda x:orilla(x)+o+2.4*N(x,k*9,.06); g=w*(.6+.9*abs(N(x,k*5,.09))); A.cara('esp',[(x,f(x)-g,.10),(x+3,f(x+3)-g,.10),(x+3,f(x+3)+g,.10),(x,f(x)+g,.10)])
w=bpy.data.materials.new('mar'); M['mar']=w; w.use_nodes=True; t=w.node_tree; b=t.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(.03,.17,.25,1); b.inputs['Roughness'].default_value=.16; g=t.nodes.new('ShaderNodeNewGeometry'); k=t.nodes.new('ShaderNodeMapping'); k.inputs['Scale'].default_value=(.045,.16,1); t.links.new(g.outputs['Position'],k.inputs[0]); z=t.nodes.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=1; z.inputs['Detail'].default_value=6; t.links.new(k.outputs[0],z.inputs['Vector']); bu=t.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.7; bu.inputs['Distance'].default_value=2.2; t.links.new(z.outputs[0],bu.inputs['Height']); t.links.new(bu.outputs[0],b.inputs['Normal'])
A.cara('mar',[(-30000,60,0),(30000,60,0),(30000,40000,0),(-30000,40000,0)])
# bahía a la izquierda: paseo, edificios y colina; espigón con noria a la derecha
def cost(x): return 420+ (x+620)*.95 if x>-620 else 420
for i in range(46):
    x=-900+i*15.5; y=max(330,cost(x)+60); 
    for f in range(3):
        X,Y=x+f*6,y+f*46+random.uniform(-6,6); h=random.choice([22,26,30,36,44])+(random.uniform(20,62) if random.random()<.22 else 0); m=random.choice(['v1','v2','f1']) if h>58 else random.choice(['p1','p2','p3','l1','l2','f2']); W=random.uniform(13,19); A.prisma(m,[(X-W/2,Y-8),(X+W/2,Y-8),(X+W/2,Y+8),(X-W/2,Y+8)],0,h,'pie',u0=random.randint(0,7)*3.2); A.caja('bla',X,Y,h,W+1,17,.8); A.caja('met',X+2,Y,h+.8,4,4,3)
for (x,y,r,h) in((-760,900,330,190),(-430,1150,300,140),(-1150,900,400,230),(560,1700,520,120),(950,1500,420,170)):
    k=48; L=[[(x+math.cos(a*2*math.pi/k)*r*(1-f)**.8*(1+.25*N(math.cos(a*2*math.pi/k)*2+x,math.sin(a*2*math.pi/k)*2,1)),y+math.sin(a*2*math.pi/k)*r*(1-f)**.8,h*f*(1+.15*N(a*.3,x))-2) for a in range(k)] for f in [q/9 for q in range(10)]]
    [A.cara('cer',[L[f][a],L[f][(a+1)%k],L[f+1][(a+1)%k],L[f+1][a]]) for f in range(9) for a in range(k)]
    for _ in range(90 if x<0 else 40): a=random.uniform(3.3,6.1); f=random.uniform(.05,.55); X,Y=x+math.cos(a)*r*(1-f)**.8,y+math.sin(a)*r*(1-f)**.8; A.caja(random.choice(['bla','b1','roj','cre']),X,Y,h*f-4,9,8,11); A.caja('bom',X,Y-4.1,h*f+2,2,.3,2)
A.caja('mad',280,330,1.5,320,12,1.4); [A.cilindro('mad',122+i*12,325,-2,.7,4,6) for i in range(26)]
cx,cy,cz,R=172,332,34,29
for i in range(24):
    a,b=i*math.pi/12,(i+1)*math.pi/12; p=lambda a,r:(cx+math.cos(a)*r,cy,cz+math.sin(a)*r); A.barra('mag' if i%2 else 'bom',p(a,R),p(b,R),.42,6); A.barra('bla',p(a,R-4),p(b,R-4),.25,5); A.barra('bla',(cx,cy,cz),p(a,R),.2,5)
    if i%2==0: q=p(a,R); A.caja(random.choice(['roj','azu','nar','b3']),q[0],cy-1,q[2]-3.6,3,3,2.8)
for s in(-1,1): A.barra('bla',(cx,cy-3,cz),(cx+s*15,cy-3,2),.8,6)
for x,c in((222,'azu'),(300,'nar'),(335,'roj'),(365,'b3')): A.caja('bla',x,330,2.8,16,9,8); [A.cara(c if i%2 else 'cre',[(x-9+i*2,324,10),(x-7+i*2,324,10),(x-7+i*2,330,15),(x-9+i*2,330,15)]) for i in range(9)]; A.caja('bom',x,325.4,5,12,.3,3)
def velero(x,y,e,c): A.prisma('bla',[(x-9*e,y),(x-6*e,y-2.5*e),(x+7*e,y-2.5*e),(x+11*e,y),(x+7*e,y+2.5*e),(x-6*e,y+2.5*e)],-.5,2.4*e); A.barra('mad',(x,y,1),(x,y,20*e),.25*e,6); A.cara('cre',[(x+.4,y,4*e),(x+10*e,y+.5,4.5*e),(x+.4,y,19.5*e)]); A.cara(c,[(x-.4,y,19*e),(x-8*e,y,5*e),(x-.4,y,5*e)])
for v in((-95,240,.9,'nar'),(70,300,1,'roj'),(-20,460,1.2,'azu'),(52,215,.8,'roj'),(-170,300,1,'b3'),(20,700,1.6,'nar')): velero(*v)
src=open('isla_fondo.py').read(); exec(src[src.index('def suelta('):src.index('def arbol(')]); PA=[suelta(lambda B:palmera(B,s),f'pa{s}') for s in range(5)]; random.seed(6)
def pon(x,y,e): o=bpy.data.objects.new('i',None); o.instance_type='COLLECTION'; o.instance_collection=random.choice(PA); o.location=(x,y,Z(x,y)-.3); o.rotation_euler=(0,0,random.uniform(0,6.28)); o.scale=(e,)*3; bpy.context.collection.objects.link(o)
for x,y,e in((-60,58,1.25),(-46,72,1.1),(-74,80,1.2),(58,56,1.25),(47,74,1.1),(76,78,1.2),(-34,96,1.05),(33,98,1.0),(-95,92,1.1),(96,95,1.1)): pon(x,y,e)
for i in range(60): x=-880+i*11; pon(x,max(322,cost(x)+46),1.5)
def sombrilla(x,y,c):
    z=Z(x,y); A.cilindro('bla',x,y,z,.07,2.5,6); n=12; [A.cara(c if i%2 else 'cre',[(x+math.cos(i*.5236)*1.9,y+math.sin(i*.5236)*1.9,z+2.1),(x+math.cos((i+1)*.5236)*1.9,y+math.sin((i+1)*.5236)*1.9,z+2.1),(x,y,z+2.9)]) for i in range(n)]; [(A.caja('mad',x+s*1.5,y-.6,z+.1,.8,2.2,.3)) for s in(-1,1)]
for _ in range(46): x=random.choice([-1,1])*random.uniform(15,110); y=random.uniform(62,108); sombrilla(x,y,random.choice(['roj','azu','nar','b3']))
def chir(x,y,c): # chiringuito
    z=Z(x,y); A.caja('mad',x,y,z,11,6,1.3); [A.cilindro('mad',x+s*5.3,y+q*2.8,z,.16,4.2,7) for s in(-1,1) for q in(-1,1)]; A.caja('bom',x,y+1,z+3,8,.2,.25); A.caja('mad',x,y+2.6,z+1.3,10.5,.3,2.6); [A.cara('paj',P) for P in([(x-7,y-4.4,z+3.9),(x+7,y-4.4,z+3.9),(x+3,y,z+7),(x-3,y,z+7)],[(x+7,y-4.4,z+3.9),(x+7,y+4.4,z+3.9),(x+3,y,z+7)],[(x-7,y+4.4,z+3.9),(x-7,y-4.4,z+3.9),(x-3,y,z+7)])]; luzp(x,y-2,z+3,900,(1,.55,.2),.4); [A.cilindro(random.choice(['b0','b2','b1','cia']),x-4+i*.8,y+2,z+1.9,.15,.7,6) for i in range(10)]
chir(-42,64,'roj'); chir(44,66,'azu'); chir(-86,70,'nar'); chir(88,72,'roj')
def gente(x,y):
    z=Z(x,y); h=random.uniform(1.6,1.85); c=random.choice(['b0','b1','b2','b3','b4','b5']); A.cilindro('b5',x,y,z,.2,h*.48,7); A.cilindro(c,x,y,z+h*.45,.23,h*.37,8,.29); A.cilindro('pie',x,y,z+h*.85,.15,.12,8,.17); A.cilindro('pel',x,y,z+h*.9,.18,.18,8,.12)
    for s in(-1,1):
        if random.random()<.6: A.barra('pie',(x+s*.27,y,z+h*.78),(x+s*random.uniform(.3,.6),y-.1,z+h*random.uniform(1.05,1.3)),.06,5)
for _ in range(620): y=30+random.random()**.8*52; gente(random.uniform(-1,1)*(y*.8+14),y)
# arcos de luces del festival
def torreta(x,y,h):
    for a in(-.8,.8):
        for b in(-.8,.8): A.barra('met',(x+a,y+b,0),(x+a,y+b,h),.12,5)
    for q in range(int(h/1.6)): A.barra('met',(x-.8,y-.8,q*1.6),(x+.8,y-.8,q*1.6+1.6),.07,4); A.barra('met',(x+.8,y-.8,q*1.6),(x-.8,y-.8,q*1.6+1.6),.07,4)
    A.caja('mag' if x<0 else 'cia',x,y-.95,h*.25,.35,.2,h*.55); luzp(x,y-3,h*.5,2400,(1,.12,.5) if x<0 else (.1,.6,1),1)
T=[(-30,52,17),(30,52,17),(-66,66,19),(66,66,19)]
for v in T: torreta(*v)
def tira(a,b,c,n):
    p=None
    for i in range(n+1):
        t=i/n; q=(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t-c*4*t*(1-t))
        if p: A.barra('met',p,q,.05,4); A.cilindro('bom',q[0],q[1],q[2]-.5,.22,.42,7)
        p=q
tira((-66,66,19),(-30,52,17),2.5,18); tira((-30,52,17),(30,52,17),3,30); tira((30,52,17),(66,66,19),2.5,18); tira((-100,70,16),(-66,66,19),3,16); tira((66,66,19),(100,70,16),3,16)
A.fin(M); W=bpy.data.worlds.new('w'); bpy.context.scene.world=W; W.use_nodes=True; b=W.node_tree.nodes['Background']; b.inputs[0].default_value=(.80,.42,.46,1); b.inputs[1].default_value=.62; sol(24,-62,3.6,(1,.50,.24),1.5)
camara((0,0,12),(0,100,18.5),lente=26); saca('/home/user/b3/playa.exr',smp,pct)
