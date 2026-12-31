import sys; sys.path.insert(0,'/home/user/b3'); from lib3 import *; from mathutils import noise
pct,smp=int(sys.argv[1]),int(sys.argv[2]); random.seed(5); limpia(); A=Mallas(); V=lambda x,y,z=0:Vector((x,y,z)); R=np.random.default_rng(4)
M={'pan':mat('pan',(.44,.46,.56),.45,ruido=.12,esc=.1),'os':mat('os',(.12,.13,.20),.6),'nar':mat('nar',(.75,.25,.05),.6),'ven':mat('ven',(1,.6,.2),luz=(1,.56,.2),fl=2.6),'cia':mat('cia',(.1,.7,.9),luz=(.12,.75,1),fl=2.2),'sol':mat('sol',(.02,.06,.22),.2),'roc':mat('roc',(.12,.115,.19),.95,ruido=.4,esc=.08,relieve=.6),'cul':mat('cul',(.05,.22,.13),.5,luz=(.12,.6,.32),fl=.35),'roj':mat('roj',(.6,.06,.05),.6)}
CR=[(-250,560,120,26),(330,900,210,42),(-520,1050,240,44),(90,330,60,13),(-120,1300,260,40),(620,520,110,20),(-430,330,70,13),(250,250,38,8),(-90,215,26,6)]+[(R.uniform(-1,1)*(y*1.0+60),y,(r:=5+R.exponential(14)),r*.2) for y in R.uniform(90,1300,150)]
nx,ny=640,440; X0,X1,Y0,Y1=-2300,2300,60,3200; ys=Y0+(Y1-Y0)*(np.arange(ny)/(ny-1))**1.7; xs=np.linspace(-1,1,nx); XX=xs[None]*(180+ys[:,None]*.95); YY=np.repeat(ys[:,None],nx,1); H=np.zeros((ny,nx)); N2=np.zeros((ny,nx))
for j in range(ny):
    for i in range(nx):
        x,y=XX[j,i],YY[j,i]; f=max(0,min(1,(y-1150-160*noise.noise(V(x/300,1,0)))/900)); H[j,i]=9*noise.fractal(V(x/160,y/160,1),1,2.1,5)+f*(110+330*max(0,noise.fractal(V(x/520+2.2,y/700,4),1.15,2.1,7)+.42)); N2[j,i]=noise.fractal(V(x/45,y/45,7),1,2,5)
for x,y,r,p in CR:
    d=np.hypot(XX-x,YY-y)/r; H+=np.where(d<1,p*(d**2-1)*1.0+p*.42*d**6,p*.42*np.exp(-(d-1)*3.6))
P=np.stack([XX,YY,H],-1).reshape(-1,3); me=bpy.data.meshes.new('t'); me.from_pydata(P.tolist(),[],[(j*nx+i,j*nx+i+1,(j+1)*nx+i+1,(j+1)*nx+i) for j in range(ny-1) for i in range(nx-1)])
C=np.array([.17,.165,.27])*(1+N2[...,None]*.45); C=np.clip(C,.03,1); c=me.color_attributes.new('col','FLOAT_COLOR','POINT'); c.data.foreach_set('color',np.dstack([C,np.ones((ny,nx))]).astype('f4').ravel()); m=bpy.data.materials.new('t'); m.use_nodes=True; t=m.node_tree; b=t.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=1; q=t.nodes.new('ShaderNodeVertexColor'); q.layer_name='col'; t.links.new(q.outputs[0],b.inputs['Base Color']); me.materials.append(m); me.shade_smooth(); bpy.context.collection.objects.link(bpy.data.objects.new('t',me))
def suelo(x,y): j=np.abs(ys-y).argmin(); i=np.abs(XX[j]-x).argmin(); return float(H[j,i])
def cupula(x,y,r,mm,ner=10,an=6,z=None,cost='os'):
    z=suelo(x,y) if z is None else z; A.cilindro('pan',x,y,z-6,r*1.08,6+r*.22,28); z+=r*.22; F=lambda a,e:(x+math.cos(a)*r*math.cos(e),y+math.sin(a)*r*math.cos(e),z+math.sin(e)*r*.92); n=ner*2
    for k in range(an):
        for i in range(n): a,b,e,g=i*2*math.pi/n,(i+1)*2*math.pi/n,k*math.pi/2/an,(k+1)*math.pi/2/an; A.cara(mm,[F(a,e),F(b,e),F(b,g),F(a,g)])
    if cost:
        G=lambda a,e:(x+math.cos(a)*r*1.01*math.cos(e),y+math.sin(a)*r*1.01*math.cos(e),z+math.sin(e)*r*.93)
        for i in range(ner): [A.barra(cost,G(i*2*math.pi/ner,k*math.pi/2/an),G(i*2*math.pi/ner,(k+1)*math.pi/2/an),r*.016,5) for k in range(an)]
        for k in(2,4): [A.barra(cost,G(i*2*math.pi/n,k*math.pi/2/an),G((i+1)*2*math.pi/n,k*math.pi/2/an),r*.016,5) for i in range(n)]
    return z
def ventanas(x,y,r,z,n=7):
    for i in range(n): a=-math.pi/2+(i-(n-1)/2)*.36; A.barra('ven',(x+math.cos(a)*r*1.05,y+math.sin(a)*r*1.05,z-r*.1),(x+math.cos(a)*r*1.11,y+math.sin(a)*r*1.11,z-r*.1),r*.055,10)
for x,y,r,mm in((-330,600,58,'cul'),(-215,650,40,'pan'),(-440,690,44,'pan'),(-120,720,30,'pan'),(255,640,46,'pan'),(365,700,62,'cul'),(480,650,36,'pan')): z=cupula(x,y,r,mm); ventanas(x,y,r,z)
def tubo(a,b,r=9):
    z=max(suelo(*a),suelo(*b))+r+2; A.barra('pan',(*a,z),(*b,z),r,16); n=int(math.dist(a,b)/16); [A.barra('ven',(a[0]+(b[0]-a[0])*(i+.5)/n,a[1]+(b[1]-a[1])*(i+.5)/n-r*.95,z+1),(a[0]+(b[0]-a[0])*(i+.5)/n,a[1]+(b[1]-a[1])*(i+.5)/n-r*1.08,z+1),2.4,8) for i in range(n)]
for a,b in(((-330,600),(-215,650)),((-440,690),(-330,600)),((-215,650),(-120,720)),((255,640),(365,700)),((365,700),(480,650))): tubo(a,b)
def cohete(x,y,h):
    z=suelo(x,y)+10; A.cilindro('os',x,y,z-14,h*.24,8,24); r=h*.105; A.cilindro('pan',x,y,z+h*.08,r*.8,h*.1,24,r); A.cilindro('pan',x,y,z+h*.18,r,h*.44,24); A.cilindro('nar',x,y,z+h*.44,r*1.02,h*.05,24); [A.cilindro('roj',x,y,z+h*(.62+.06*i),r*(1-(i/5)**2),h*.06,24,r*(1-((i+1)/5)**2)+.01) for i in range(5)]; [A.prisma('nar',[(x+math.cos(a)*r*.8-math.sin(a)*1,y+math.sin(a)*r*.8),(x+math.cos(a)*r*2.2,y+math.sin(a)*r*2.2),(x+math.cos(a)*r*.8+math.sin(a)*1.5,y+math.sin(a)*r*.8+1.5)],z,z+h*.2) for a in(-.3,math.pi+.3,-math.pi/2)]; A.barra('ven',(x,y-r*.95,z+h*.56),(x,y-r*1.1,z+h*.56),r*.36,14)
    q=x+h*.27; [A.barra('os',(q+a,y+b,z-10),(q+a,y+b,z+h*.8),1.3,4) for a in(-6,6) for b in(-6,6)]; [(A.barra('os',(q-6,y-6,z+i*h*.1),(q+6,y-6,z+(i+1)*h*.1),.9,4),A.barra('os',(q-6,y-6,z+i*h*.1),(q+6,y-6,z+i*h*.1),.9,4)) for i in range(8)]; A.barra('os',(q,y,z+h*.5),(x+r,y,z+h*.5),2,4); A.barra('ven',(q,y,z+h*.8),(q,y,z+h*.83),2.4,8)
cohete(75,760,170)
for s,x0 in((-1,-600),(1,560)):
    for i in range(5):
        for j in range(2): x=x0+s*i*34; y=560+j*60; z=suelo(x,y); A.barra('os',(x,y,z-3),(x,y,z+9),1.2,6); A.cara('sol',[(x-14,y-7,z+5),(x+14,y-7,z+5),(x+14,y+7,z+18),(x-14,y+7,z+18)]); [A.barra('pan',(x+q*14/2-7*0,y-7.3,z+5.2),(x+q*14/2,y+6.7,z+18.3),.35,4) for q in(-2,-1,0,1,2)]
z=suelo(170,520); A.cilindro('pan',170,520,z,4,16,10,2); 
for k in range(5): r0,r1=22*k/5,22*(k+1)/5; [A.cara('pan',[tuple(Vector((170,520,z+20))+Matrix.Rotation(-.7,3,'Y')@Matrix.Rotation(-.8,3,'X')@Vector((math.cos(a)*r,math.sin(a)*r,(r/22)**2*8))) for a,r in((i*.2618,r0),((i+1)*.2618,r0),((i+1)*.2618,r1),(i*.2618,r1))]) for i in range(24)]
for _ in range(130):
    y=random.uniform(75,700); x=random.uniform(-1,1)*(y*.85+50); r=random.uniform(.6,4)*(1+y/300); z=suelo(x,y); n=9; B=[(x+math.cos(q*2*math.pi/n)*r*random.uniform(.8,1.2),y+math.sin(q*2*math.pi/n)*r*random.uniform(.7,1)) for q in range(n)]; T=[(x+(a-x)*.62,y+(b-y)*.62,z+r*random.uniform(.6,.95)) for a,b in B]; [A.cara('roc',[(*B[i],z-r*.4),(*B[(i+1)%n],z-r*.4),T[(i+1)%n],T[i]]) for i in range(n)]; A.cara('roc',T)
def coche(x,y,s):
    z=suelo(x,y); A.caja('pan',x,y,z+4*s,22*s,12*s,3*s); A.caja('nar',x-3*s,y,z+7*s,10*s,10*s,6*s); A.caja('cia',x+2.2*s,y-.5,z+8.5*s,1,8*s,3.6*s); [A.barra('os',(x+q*s,y+w*s,z+3*s),(x+q*s,y+(w-2)*s,z+3*s),3*s,14) for q in(-8,0,8) for w in(-5,8)]; A.barra('os',(x-8*s,y,z+7*s),(x-8*s,y,z+20*s),.4*s,5); A.cilindro('ven',x-8*s,y,z+20*s,1*s,1.4*s,8)
coche(-60,430,1.3); coche(420,470,1.1)
A.fin(M); W=bpy.data.worlds.new('w'); bpy.context.scene.world=W; W.use_nodes=True; b=W.node_tree.nodes['Background']; b.inputs[0].default_value=(.20,.30,.62,1); b.inputs[1].default_value=.42; sol(19,-62,3.6,(1,.90,.78),.5)
camara((0,0,62),(0,900,128),lente=27); saca('/home/user/b3/crater.exr',smp,pct)
