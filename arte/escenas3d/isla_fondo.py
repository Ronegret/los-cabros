import sys; sys.path.insert(0,'/home/user/b3'); from lib3 import *
from mathutils import noise
pct=int(sys.argv[1]); smp=int(sys.argv[2]); random.seed(3); limpia(); A=Mallas()
V=lambda x,y,z=0:Vector((x,y,z)); VX,VY,VH=190,1350,370
def alto(x,y):
    n=noise.fractal(V(x/260,y/260,1.7),1,2.1,6)*.5; d=math.hypot((x-60)/900,(y-1250)/640)*(1+.16*noise.noise(V(x/330,y/330,4))); base=(1-d)*150
    if y<900: base-=max(0,130-abs(x+20)*.33)*max(0,(900-y)/260)*.9   # bahía delante
    h=base+n*46*max(0,min(1,(1-d)*3))
    r=math.hypot(x-VX,y-VY); a=math.atan2(y-VY,x-VX); c=VH*max(0,1-r/700)**1.75; c*=1+.10*math.sin(a*9+noise.noise(V(x/90,y/90,2))*3)*min(1,r/200); c+=noise.ridged_multi_fractal(V(x/170,y/170,9),1,2.1,6,1,2)*30*min(1,c/160)
    if r<62: c=min(c,VH*.80-(62-r)*1.6)
    for q,w,k in((-470,1500,330),(-250,1720,300),(640,1560,270),(-640,1120,170)): c=max(c,k*max(0,1-math.hypot(x-q,y-w)/(330+k*.4))**1.2*(1+.3*n))
    return h+c
nx,ny=640,460; X0,X1,Y0,Y1=-1150,1150,430,2050; P=[];H=np.zeros((ny,nx))
for j in range(ny):
    for i in range(nx): x=X0+(X1-X0)*i/(nx-1); y=Y0+(Y1-Y0)*j/(ny-1); H[j,i]=alto(x,y); P.append((x,y,H[j,i]))
me=bpy.data.meshes.new('t'); me.from_pydata(P,[],[(j*nx+i,j*nx+i+1,(j+1)*nx+i+1,(j+1)*nx+i) for j in range(ny-1) for i in range(nx-1) if max(H[j,i],H[j+1,i+1],H[j,i+1],H[j+1,i])>-14]); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
gy,gx=np.gradient(H,(Y1-Y0)/(ny-1),(X1-X0)/(nx-1)); pe=np.hypot(gx,gy); xs,ys=np.meshgrid(np.linspace(X0,X1,nx),np.linspace(Y0,Y1,ny)); R=np.hypot(xs-VX,ys-VY)
def mez(a,b,t): return a*(1-t[...,None])+np.array(b)*t[...,None]
s=lambda v,a,b:np.clip((v-a)/(b-a),0,1); rn=np.array([noise.fractal(V(p[0]/38,p[1]/38,0),1,2,4) for p in P]).reshape(ny,nx)
C=np.ones((ny,nx,3))*np.array([.70,.50,.27]); C=mez(C,(.10,.24,.035),s(H,5,10)); C=mez(C,(.045,.15,.03),s(rn,-.1,.4)*s(H,8,12)); C=mez(C,(.27,.15,.085),s(pe+rn*.3,1.0,1.4)*s(H,9,14)); C=mez(C,(.17,.075,.055),s(H+rn*70,250,330)*(R<700)); C=mez(C,(.07,.045,.05),s(H+rn*40,340,410)*(R<500))
ang=np.arctan2(ys-VY,xs-VX); lava=np.zeros_like(H)
for a0,l,w in((-1.75,330,9),(-1.35,230,7),(-2.35,250,7)):
    a=a0+np.sin(R/42+a0*5)*.10+np.sin(R/17)*.03; da=np.abs((ang-a+np.pi)%(2*np.pi)-np.pi)*R; lava=np.maximum(lava,s(w*(1.15-R/l*.55)-da,0,3)*(R<l)*(R>40))
lava=np.maximum(lava,(R<58)*1.)
c=me.color_attributes.new('col','FLOAT_COLOR','POINT'); c.data.foreach_set('color',np.dstack([C,lava]).astype('f4').ravel())
m=bpy.data.materials.new('t'); m.use_nodes=True; t=m.node_tree; b=t.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.9; q=t.nodes.new('ShaderNodeVertexColor'); q.layer_name='col'; t.links.new(q.outputs[0],b.inputs['Base Color']); mu=t.nodes.new('ShaderNodeMath'); mu.operation='MULTIPLY'; mu.inputs[1].default_value=2.2; t.links.new(q.outputs[1],mu.inputs[0]); t.links.new(mu.outputs[0],b.inputs['Emission Strength']); b.inputs['Emission Color'].default_value=(1,.085,.0,1); me.materials.append(m); bpy.context.collection.objects.link(bpy.data.objects.new('t',me))
M={'mar':None,'tro':mat('tro',(.23,.13,.07),.85,ruido=.4,esc=2),'hoj':mat('hoj',(.10,.30,.045),.6,ruido=.4,esc=.4),'hoj2':mat('hoj2',(.05,.20,.05),.8,ruido=.6,esc=.5,relieve=.5),'hoj3':mat('hoj3',(.16,.33,.05),.8,ruido=.5,esc=.5,relieve=.5),'roc':mat('roc',(.24,.19,.17),.9,ruido=.5,esc=.12,relieve=.9),'mad':mat('mad',(.36,.2,.1),.8,ruido=.4,esc=1),'paj':mat('paj',(.55,.38,.16),.9,ruido=.5,esc=2),'bla':mat('bla',(.85,.82,.76),.6),'roj':mat('roj',(.7,.08,.05),.6),'esp':mat('esp',(.95,.97,1),.6,luz=(.8,.9,1),fl=.25)}
# mar: color por distancia a la orilla
w=bpy.data.materials.new('mar'); M['mar']=w; w.use_nodes=True; t=w.node_tree; b=t.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.12; b.inputs['Specular IOR Level'].default_value=.6; g=t.nodes.new('ShaderNodeNewGeometry'); k=t.nodes.new('ShaderNodeMapping'); k.inputs['Scale'].default_value=(.05,.12,1); t.links.new(g.outputs['Position'],k.inputs[0]); z=t.nodes.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=1; z.inputs['Detail'].default_value=6; t.links.new(k.outputs[0],z.inputs['Vector']); bu=t.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.55; bu.inputs['Distance'].default_value=2.2; t.links.new(z.outputs[0],bu.inputs['Height']); t.links.new(bu.outputs[0],b.inputs['Normal'])
q=t.nodes.new('ShaderNodeVertexColor'); q.layer_name='col'; t.links.new(q.outputs[0],b.inputs['Base Color'])
mx,my=300,220; Q=[];K=[]
for j in range(my):
    for i in range(mx):
        x=-1500+3000*i/(mx-1); y=20+(j/(my-1))**1.5*2300; h=alto(x,y); Q.append((x,y,0)); u=max(0,min(1,1+(h+4)/70)); f=max(0,1-abs(h+1.5+2*noise.noise(V(x/20,y/20,0)))/2.6) if h<2 else 0
        a=np.array([.006,.075,.17])*(1-u)+np.array([.02,.42,.40])*u; a=a*(1-f)+np.array([.9,.97,.97])*f; K+=[*a,1]
o=bpy.data.meshes.new('mar'); o.from_pydata(Q,[],[(j*mx+i,j*mx+i+1,(j+1)*mx+i+1,(j+1)*mx+i) for j in range(my-1) for i in range(mx-1)]); o.color_attributes.new('col','FLOAT_COLOR','POINT').data.foreach_set('color',np.array(K,'f4')); o.materials.append(w); bpy.context.collection.objects.link(bpy.data.objects.new('mar',o))
far=mat('far',(.006,.075,.17),.2); A.caja('far',0,15000,-2,60000,30000,1.2); M['far']=far
# plantas: palmera y árbol, repetidos
def suelta(f,n): B=Mallas(); f(B); O=B.fin(M); [bpy.context.collection.objects.unlink(o) for o in O]; col=bpy.data.collections.new(n); [col.objects.link(o) for o in O]; return col
def palmera(B,sm):
    random.seed(sm); p=[0,0,0]; dx=random.uniform(.2,.5)
    for i in range(7): n=[p[0]+dx*(1.4-i*.12),p[1],p[2]+1.75]; B.barra('tro',p,n,.34-.028*i,7,.32-.028*i); p=n
    for i in range(13):
        a=i*2.399; l=random.uniform(4.6,5.8); u=random.uniform(.2,.9); pr=None
        for k in range(8):
            f=k/7; c=(p[0]+math.cos(a)*l*f,p[1]+math.sin(a)*l*f,p[2]+math.sin(f*2.6+.1)*1.6*u-f*f*2.6); wi=.72*math.sin(math.pi*min(1,f*.86+.14))+.03; s=(-math.sin(a)*wi,math.cos(a)*wi); r=((c[0]+s[0],c[1]+s[1],c[2]-.35*wi),c,(c[0]-s[0],c[1]-s[1],c[2]-.35*wi))
            if pr: B.cara('hoj',[pr[0],r[0],r[1],pr[1]]); B.cara('hoj3' if i%3 else 'hoj',[pr[1],r[1],r[2],pr[2]])
            pr=r
def arbol(B,sm):
    random.seed(sm); B.barra('tro',(0,0,-1),(0,0,4),.4,6,.25)
    for _ in range(6):
        c=(random.uniform(-2.4,2.4),random.uniform(-2.4,2.4),random.uniform(3.6,6.4)); r=random.uniform(1.8,2.8); m=random.choice(['hoj2','hoj2','hoj3','hoj']); G=[]
        for i in range(6):
            for j in range(10): th=math.pi*i/5; ph=2*math.pi*j/10; v=V(math.sin(th)*math.cos(ph),math.sin(th)*math.sin(ph),math.cos(th)); q=r*(1+.35*noise.noise(v*1.7+V(*c))); G.append((c[0]+v.x*q,c[1]+v.y*q,c[2]+v.z*q*.8))
        for i in range(5):
            for j in range(10): B.cara(m,[G[(i+1)*10+j],G[(i+1)*10+(j+1)%10],G[i*10+(j+1)%10],G[i*10+j]])
PA=[suelta(lambda B:palmera(B,s),f'pa{s}') for s in range(4)]; AR=[suelta(lambda B:arbol(B,s),f'ar{s}') for s in range(4)]; random.seed(8)
def planta(c,x,y,h,e): o=bpy.data.objects.new('i',None); o.instance_type='COLLECTION'; o.instance_collection=c; o.location=(x,y,h-.3); o.rotation_euler=(0,0,random.uniform(0,6.28)); o.scale=(e,)*3; bpy.context.collection.objects.link(o)
n=0
while n<9500:
    y=500+random.random()**1.5*1250; x=random.uniform(-1,1)*min(1100,y*.8+60); j=int((y-Y0)/(Y1-Y0)*(ny-1)); i=int((x-X0)/(X1-X0)*(nx-1)); h=H[j,i]
    if h<3 or h>265 or pe[j,i]>1.35 or lava[j,i]>0 or (R[j,i]<230): n+=.2; continue
    if h<12: 
        if random.random()<.9: planta(random.choice(PA),x,y,h,random.uniform(1.3,2.3))
    else: planta(random.choice(AR if random.random()<.86 else PA),x,y,h,random.uniform(1.1,2.1))
    n+=1
# peñascos en el agua y un poblado de cabañas en la orilla
def penon(x,y,r,h,s):
    k=26; L=[]
    for a in range(11):
        f=a/10; L.append([(x+math.cos(b*2*math.pi/k)*r*(1-f**2.6*.72)*(1+.36*noise.noise(V(math.cos(b*2*math.pi/k)*1.5+s,math.sin(b*2*math.pi/k)*1.5,f*3.2))),y+math.sin(b*2*math.pi/k)*r*(1-f**2.6*.72)*(1+.36*noise.noise(V(math.cos(b*2*math.pi/k)*1.5+s,math.sin(b*2*math.pi/k)*1.5+7,f*3.2))),-3+(h+3)*f+2*noise.noise(V(b,s,f*4))) for b in range(k)])
    for a in range(10):
        for b in range(k): A.cara('roc',[L[a][b],L[a][(b+1)%k],L[a+1][(b+1)%k],L[a+1][b]])
    A.cara('hoj2',L[10]); [planta(random.choice(PA+AR+AR),x+random.uniform(-.24,.24)*r,y+random.uniform(-.24,.24)*r,h,random.uniform(.8,1.3)) for _ in range(int(r*.7))]
for v in((-235,470,34,74,1),(-300,560,26,48,2),(330,500,40,60,3),(262,455,17,30,4),(-120,640,14,20,5),(430,640,30,96,6)): penon(*v)
for i in range(11):
    for _ in range(300):
        x=random.uniform(-230,230); y=random.uniform(620,1000); h=alto(x,y)
        if 2<h<7: break
    h+=1.2; A.caja('mad',x,y,h-3,9,8,6.2,.1); A.prisma('paj',[(x-7,y-6),(x+7,y-6),(x+7,y+6),(x-7,y+6)],h+3.1,h+3.6); [A.cara('paj',P) for P in ([(x-7,y-6,h+3.6),(x+7,y-6,h+3.6),(x+2,y,h+8),(x-2,y,h+8)],[(x+7,y+6,h+3.6),(x-7,y+6,h+3.6),(x-2,y,h+8),(x+2,y,h+8)],[(x-7,y+6,h+3.6),(x-7,y-6,h+3.6),(x-2,y,h+8)],[(x+7,y-6,h+3.6),(x+7,y+6,h+3.6),(x+2,y,h+8)])]
for x,y,e in((-60,430,1),(120,540,1),(20,330,.8)): A.prisma('mad',[(x-9*e,y),(x-6*e,y-2.5*e),(x+7*e,y-2.5*e),(x+11*e,y),(x+7*e,y+2.5*e),(x-6*e,y+2.5*e)],-.5,2.4*e); A.barra('mad',(x,y,1),(x,y,17*e),.25*e,6); A.cara('bla',[(x+.4,y,4*e),(x+10*e,y+.5,4.5*e),(x+.4,y,16.5*e)]); A.cara('roj',[(x-.4,y,16*e),(x-7*e,y,5*e),(x-.4,y,5*e)])
A.fin(M); W=bpy.data.worlds.new('w'); bpy.context.scene.world=W; W.use_nodes=True; b=W.node_tree.nodes['Background']; b.inputs[0].default_value=(.33,.58,1,1); b.inputs[1].default_value=.8; sol(42,-52,4.6,(1,.86,.66),1)
q=np.where((R<80)&(R>50),H,0); top=float(np.percentile(q[q>0],70)); import json; cv=lambda x,y,z:(.5+x/y/1.3333,.5-((z-58)/y-60/900)/.75); json.dump(cv(VX,VY-55,top),open('crater.json','w'))
camara((0,0,58),(0,900,118),lente=27); saca('/home/user/b3/isla.exr',smp,pct)
