import sys; sys.path.insert(0,'/home/user/b3'); from lib3 import *; from mathutils import noise
pct,smp=int(sys.argv[1]),int(sys.argv[2]); random.seed(8); limpia(); A=Mallas(); V=lambda x,y,z=0:Vector((x,y,z))
M={'agu':None,'hi1':mat('hi1',(.30,.58,.74),.35,ruido=.2,esc=.1,relieve=.3),'hi2':mat('hi2',(.16,.40,.62),.35,ruido=.2,esc=.1,relieve=.3),'nie':mat('nie',(.80,.86,.95),.8,ruido=.06,esc=.1),'roj':mat('roj',(.55,.07,.05),.7),'ama':mat('ama',(.75,.40,.05),.7),'azu':mat('azu',(.05,.22,.42),.7),'mad':mat('mad',(.22,.12,.07),.8,ruido=.3,esc=.6),'ven':mat('ven',(1,.6,.2),luz=(1,.52,.16),fl=3),'tro':mat('tro',(.10,.06,.05),.9),'pin':mat('pin',(.03,.10,.09),.9,ruido=.5,esc=.5)}
def alto(x,y):
    val=math.exp(-((x-70-.05*(y-900))/(150+.12*(y-700)))**2); r=noise.ridged_multi_fractal(V(x/620+4.2,y/620,.3),.95,2.15,8,1,2); b=max(0,min(1,(y-640-90*noise.noise(V(x/240,2,0)))/520))
    h=b*(90+r*250+130*noise.noise(V(x/800,y/800,5)))
    for q,w,k,a in((-600,1650,560,250),(-340,1950,520,190),(600,1750,520,230),(840,1500,420,260),(-980,1500,560,300)): d=math.hypot(x-q,(y-w)*.8); h=max(h,b*k*max(0,1-d/(a*2.1))**.75*(.72+.42*noise.ridged_multi_fractal(V(x/210,y/210,k),1,2.1,6,1,2)*.5))
    return h*(1-.88*val)+val*max(0,(y-700))*.22-2
nx,ny=620,420; X0,X1,Y0,Y1=-2100,2100,560,3000; P=[];H=np.zeros((ny,nx))
for j in range(ny):
    for i in range(nx): x=X0+(X1-X0)*i/(nx-1); y=Y0+(Y1-Y0)*(j/(ny-1))**1.4; H[j,i]=alto(x,y); P.append((x,y,H[j,i]))
me=bpy.data.meshes.new('t'); me.from_pydata(P,[],[(j*nx+i,j*nx+i+1,(j+1)*nx+i+1,(j+1)*nx+i) for j in range(ny-1) for i in range(nx-1)])
gx=np.gradient(H,axis=1)/((X1-X0)/(nx-1)); ys=np.array([p[1] for p in P]).reshape(ny,nx); xs=np.array([p[0] for p in P]).reshape(ny,nx); gy=np.gradient(H,axis=0)/np.gradient(ys,axis=0); pe=np.hypot(gx,gy); rn=np.array([noise.fractal(V(p[0]/60,p[1]/60,0),1,2,5) for p in P]).reshape(ny,nx)
s=lambda v,a,b:np.clip((v-a)/(b-a),0,1); gl=np.exp(-((xs-70-.05*(ys-900))/(150+.12*(ys-700)))**2); ni=np.maximum(s(1.45-pe+rn*.5+H/900,.3,.55),s(gl,.5,.7)); C=np.array([.085,.075,.135])*(1+rn[...,None]*.6); C=C*(1-ni[...,None])+np.array([.62,.72,.90])*ni[...,None]; gr=s(gl,.6,.8)*s(np.sin(ys/9+rn*5+xs/60),.55,.9); C=C*(1-gr[...,None])+np.array([.10,.36,.60])*gr[...,None]
c=me.color_attributes.new('col','FLOAT_COLOR','POINT'); c.data.foreach_set('color',np.dstack([C,np.ones((ny,nx))]).astype('f4').ravel()); m=bpy.data.materials.new('t'); m.use_nodes=True; t=m.node_tree; b=t.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.9; q=t.nodes.new('ShaderNodeVertexColor'); q.layer_name='col'; t.links.new(q.outputs[0],b.inputs['Base Color']); me.materials.append(m); bpy.context.collection.objects.link(bpy.data.objects.new('t',me))
w=bpy.data.materials.new('agu'); M['agu']=w; w.use_nodes=True; t=w.node_tree; b=t.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(.01,.07,.12,1); b.inputs['Roughness'].default_value=.07; g=t.nodes.new('ShaderNodeNewGeometry'); k=t.nodes.new('ShaderNodeMapping'); k.inputs['Scale'].default_value=(.03,.12,1); t.links.new(g.outputs['Position'],k.inputs[0]); z=t.nodes.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=1; z.inputs['Detail'].default_value=5; t.links.new(k.outputs[0],z.inputs['Vector']); bu=t.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.35; bu.inputs['Distance'].default_value=1.6; t.links.new(z.outputs[0],bu.inputs['Height']); t.links.new(bu.outputs[0],b.inputs['Normal']); A.cara('agu',[(-6000,5,0),(6000,5,0),(6000,9000,0),(-6000,9000,0)])
# frente del glaciar: pared de seracs que cae al agua
for f in range(4):
    x=-215
    while x<360: w=random.uniform(9,20); h=random.uniform(34,62)+f*13; y=690+f*22-.0007*(x-70)**2+random.uniform(-6,6); A.prisma('hi1' if random.random()<.55 else 'hi2',[(x,y),(x+w*.5,y-random.uniform(4,9)),(x+w,y),(x+w,y+26),(x,y+26)],-2,h,'nie'); x+=w*.93
def tempano(x,y,r,h,s):
    n=11; B=[(x+math.cos(i*2*math.pi/n)*r*(1+.3*noise.noise(V(i,s))),y+math.sin(i*2*math.pi/n)*r*.7*(1+.3*noise.noise(V(i,s,3)))) for i in range(n)]; T=[(x+(a-x)*random.uniform(.45,.85)+r*.12,y+(b-y)*.7,h*random.uniform(.6,1.1)) for a,b in B]
    for i in range(n): j=(i+1)%n; A.cara('hi1' if i%2 else 'hi2',[(*B[i],-2),(*B[j],-2),T[j],T[i]])
    A.cara('nie',T)
for i in range(46): y=random.uniform(120,620); tempano(random.uniform(-1,1)*(y*.75+30),y,random.uniform(5,17)*(1+y/900),random.uniform(3,17)*(1+y/900),i)
for i in range(120): y=random.uniform(50,420); x=random.uniform(-1,1)*(y*.75+40); r=random.uniform(1.2,5); n=7; A.prisma('nie',[(x+math.cos(q*2*math.pi/n)*r*random.uniform(.7,1.2),y+math.sin(q*2*math.pi/n)*r*.7) for q in range(n)],-.3,random.uniform(.3,.9))
# orilla con cabañas de la base y pinos
for s in(-1,1):
    for i in range(18):
        x=s*(330+i*26); y=640+random.uniform(-15,25)+i*5; z=max(2,alto(x,y)); A.caja('nie',x,y+10,-3,40,60,z+4)
        if i<9: c=random.choice(['roj','ama','azu','roj']); w=random.uniform(12,17); zz=z+1; A.caja(c,x,y-8,zz,w,11,9); [A.cara('nie',Q) for Q in([(x-w/2-1.5,y-15,zz+8.6),(x+w/2+1.5,y-15,zz+8.6),(x+w/2+1.5,y-8,zz+15),(x-w/2-1.5,y-8,zz+15)],[(x+w/2+1.5,y-1,zz+8.6),(x-w/2-1.5,y-1,zz+8.6),(x-w/2-1.5,y-8,zz+15),(x+w/2+1.5,y-8,zz+15)])]; [A.caja('ven',x+q*w*.27,y-13.7,zz+3,2.6,.3,3.4) for q in(-1,1)]
    for i in range(170): x=s*random.uniform(300,1000); y=random.uniform(650,900); z=alto(x,y); h=random.uniform(12,24); (z<130 and [A.cilindro('pin',x,y,z+h*q*.26,h*.24*(1-q*.25),h*.42,7,.05) for q in range(3)])
A.fin(M); W=bpy.data.worlds.new('w'); bpy.context.scene.world=W; W.use_nodes=True; b=W.node_tree.nodes['Background']; b.inputs[0].default_value=(.10,.34,.42,1); b.inputs[1].default_value=.62; sol(34,-58,1.9,(.62,.72,1),1)
camara((0,0,42),(0,900,125),lente=27); saca('/home/user/b3/fiordo.exr',smp,pct)
