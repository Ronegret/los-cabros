import sys; sys.path.insert(0,'/home/user/b3')
from lib3 import *; import os
pct=int(sys.argv[1]) if len(sys.argv)>1 else 30; random.seed(11); limpia(); A=Mallas(); M={}
for n in ('p1','p2','p3','p4','l1','l2','f1','f2','v1','v2'): M[n]=fachada(n,.55 if n[0]=='v' else 1.1)
M|={'azo':mat('azo',(.42,.2,.13),.9,ruido=.4,esc=.25,relieve=.4),'gra':mat('gra',(.3,.28,.3),.9,ruido=.4,esc=.2,relieve=.3),'cal':mat('cal',(.05,.05,.065),.6,ruido=.3,esc=.05),'bla':mat('bla',(.7,.66,.62),.7,ruido=.25,esc=.4),'met':mat('met',(.35,.37,.42),.4,.7,ruido=.3,esc=.8),'mad':mat('mad',(.3,.17,.1),.8,ruido=.5,esc=1.5),'ama':mat('ama',(.85,.42,.05),.5,ruido=.2),'roj':mat('roj',(.6,.09,.05),.5),'ver':mat('ver',(.07,.2,.06),.9,ruido=.7,esc=.6,relieve=.8),'agu':mat('agu',(.02,.06,.1),.12,ruido=0),'luzc':mat('luzc',(1,.6,.3),luz=(1,.55,.2),fl=14),'luzr':mat('luzr',(1,.1,.1),luz=(1,.08,.05),fl=30),'cri':mat('cri',(.05,.09,.14),.08,.4),'teja':mat('teja',(.5,.17,.09),.85,ruido=.45,esc=2,relieve=.6)}
C0=(0,0,74)
def cubierta(x,y,w,d,z,near):
    # pretil, caseta, depósitos, aire, antenas, ropa tendida, plantas
    for a,b,c,e in((x,y-d/2,w,.5),(x,y+d/2,w,.5),(x-w/2,y,.5,d),(x+w/2,y,.5,d)): A.caja('bla',a,b,z,c+.5,e+.0,1.1)
    k=random.random(); a,b=x+random.uniform(-.25,.25)*w,y+random.uniform(-.1,.25)*d; A.caja(random.choice(['p1','p3','f2']),a,b,z,5,5,3.2,techo='azo')
    for _ in range(random.randint(2,6) if near else 2):
        i,j=x+random.uniform(-.4,.4)*w,y+random.uniform(-.4,.3)*d; q=random.random()
        if q<.3: A.caja('met',i,j,z+.3,2.2,1.4,1.5); A.cilindro('gra',i,j,z+1.8,.5,.15,10)
        elif q<.5:
            for u in(-1,1):
                for v in(-1,1): A.barra('met',(i+u,j+v,z),(i+u,j+v,z+2.6),.12)
            A.cilindro('mad',i,j,z+2.6,1.8,3,14); A.cilindro('gra',i,j,z+5.6,2,1.2,14,r2=.1)
        elif q<.75:
            H=random.uniform(4,8); A.barra('met',(i,j,z),(i,j,z+H),.07)
            for t in range(4): A.barra('met',(i-1.2+t*.2,j,z+H-.4-t*.45),(i+1.2-t*.2,j,z+H-.4-t*.45),.045)
        elif near: 
            A.barra('met',(i-3,j,z),(i-3,j,z+2.2),.06); A.barra('met',(i+3,j,z),(i+3,j,z+2.2),.06); A.barra('bla',(i-3,j,z+2.1),(i+3,j,z+2.1),.03)
            for t in range(5): A.caja(random.choice(['bla','roj','ama','cri','ver']),i-2.3+t*1.1,j,z+1,.8,.05,1.1)
        if random.random()<.35:
            for t in range(4): A.cilindro('ver',i+t*1.1-2,y-d/2+1.3,z,.6,random.uniform(.8,1.8),7,r2=.3)
def torre(x,y,w,d,h,m,near=False):
    u=random.randint(0,7)*3.2; h=round(h/3.2)*3.2; ch=min(w,d)*.16 if random.random()<.6 else 0; X,Y=w/2,d/2; P=[(-X+ch,-Y),(X-ch,-Y),(X,-Y+ch),(X,Y-ch),(X-ch,Y),(-X+ch,Y),(-X,Y-ch),(-X,-Y+ch)] if ch else [(-X,-Y),(X,-Y),(X,Y),(-X,Y)]; P=[(a+x,b+y) for a,b in P]
    A.prisma(m,P,0,h,random.choice(['azo','gra','azo']),u0=u); Q=[((a-x)*1.03+x,(b-y)*1.03+y) for a,b in P]; A.prisma('bla',Q,h-.7,h+.25,'gra',abajo=True); cubierta(x,y,w*.9,d*.9,h+.2,near)
    if h>80 and m[0]=='v':
        A.prisma(m,[((a-x)*.7+x,(b-y)*.7+y) for a,b in P],h,h+16,'gra',u0=u); A.barra('met',(x,y,h+16),(x,y,h+44),.7,6,.12); A.cilindro('luzr',x,y,h+44,.9,1,8)
def grua(x,y,h,g,L=58):
    s=1.1
    for z in range(0,int(h),4):
        for a,b in((-s,-s),(s,-s),(s,s),(-s,s)): A.barra('ama',(x+a,y+b,z),(x+a,y+b,z+4),.2)
        A.barra('ama',(x-s,y-s,z),(x+s,y-s,z+4),.12); A.barra('ama',(x+s,y-s,z),(x+s,y+s,z+4),.12); A.barra('ama',(x-s,y-s,z+4),(x+s,y-s,z+4),.12)
    c,q=math.cos(g),math.sin(g); f=lambda r,o,z:(x+r*c-o*q,y+r*q+o*c,h+z); A.caja('bla',*f(2.6,-1.6,-1)[:2],h-1,2.4,2.4,2.8,g); A.barra('ama',f(0,0,0),f(0,0,10),.5)
    for r in range(-20,L,4):
        t=2.2 if r<L-4 else .3
        for o in(-.9,.9): A.barra('ama',f(r,o,1),f(r+4,o,1),.17); A.barra('ama',f(r,o,1),f(r+2,0,3),.1); A.barra('ama',f(r+4,o,1),f(r+2,0,3),.1)
        A.barra('ama',f(r,0,3),f(r+4,0,3),.17)
    A.barra('met',f(0,0,10),f(L*.7,0,3),.09); A.barra('met',f(0,0,10),f(-17,0,3),.09); A.caja('gra',*f(-17,0,0)[:2],h-2.6,5,2.6,3.6,g); e=f(L*.62,0,1); A.barra('met',e,(e[0],e[1],h-26),.07); A.caja('roj',e[0],e[1],h-28,9,1,1,g+.3); A.cilindro('luzr',*f(L-1,0,3),.5,.6,6)
# manzanas: calles cada 78 m, chaflanes; cuanto más lejos, más sencillo
A.caja('cal',0,2300,-1,9000,4500,1); PM=['p1','p2','p3','p4','l1','l2','f1','f2']
for fy in range(26):
    y=62+fy*62
    if y>1500: break
    for fx in range(-19,20):
        x=fx*66+(fy%2)*22; 
        if abs(x)>y*.95+90: continue
        cerca=y<420
        for sx in(-1,1):
            for sy in(-1,1):
                w,d=random.uniform(19,26),random.uniform(17,23); hh=random.choice([18,22,26,30,34]) + (random.uniform(6,22) if random.random()<.22 else 0)
                if y<150: hh=min(hh,30+y*.08)
                if y>300 and random.random()<.05 and abs(x)>70: hh=random.uniform(66,120)
                torre(x+sx*13,y+sy*12,w,d,hh,random.choice(['v1','v2','f1','v1']) if hh>62 else random.choice(PM),cerca)
        if cerca:
            for t in range(3): A.cilindro('ver',x+33+random.uniform(-2,2),y-20+t*14,2.5,2.6,6,9,r2=1.1)
for X,Y,h,m,w in((-205,330,128,'v1',30),(-150,470,150,'v2',34),(230,360,140,'v2',32),(300,470,112,'v1',38),(165,560,96,'f1',28),(-330,520,118,'f2',30),(95,900,110,'v1',30),(-70,820,92,'v2',28)): torre(X,Y,w,w*.8,h,m,True)
grua(-92,210,104,-.35); grua(150,250,116,2.75); grua(20,640,112,.3)
# farolas y coches en las calles
for fy in range(8):
    for i in range(60): X=random.uniform(-300,300); Y=62+fy*62+31; A.caja('luzc' ,X,Y+random.uniform(-3,3),.8,.9,.4,.4)
# mar al fondo y cordillera nevada
A.caja('agu',0,3300,0,14000,3400,.6)
M['mon']=m=bpy.data.materials.new('mon'); m.use_nodes=True; t=m.node_tree; b=t.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.95; g=t.nodes.new('ShaderNodeNewGeometry'); s=t.nodes.new('ShaderNodeSeparateXYZ'); t.links.new(g.outputs['Position'],s.inputs[0]); s2=t.nodes.new('ShaderNodeSeparateXYZ'); t.links.new(g.outputs['Normal'],s2.inputs[0]); mm=t.nodes.new('ShaderNodeMath'); mm.operation='MULTIPLY_ADD'; t.links.new(s2.outputs[2],mm.inputs[0]); mm.inputs[1].default_value=900; t.links.new(s.outputs[2],mm.inputs[2]); r=t.nodes.new('ShaderNodeMapRange'); r.inputs[1].default_value=1500; r.inputs[2].default_value=1720; t.links.new(mm.outputs[0],r.inputs[0]); x=t.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; x.inputs[6].default_value=(.16,.12,.16,1); x.inputs[7].default_value=(.95,.93,.97,1); t.links.new(r.outputs[0],x.inputs[0]); t.links.new(x.outputs[2],b.inputs['Base Color'])
from mathutils import noise
nx,ny=420,90; V=[]
for j in range(ny):
    for i in range(nx):
        X=(i/(nx-1)-.5)*17000; Y=5000+j*52; e=math.sin(math.pi*j/(ny-1))**.8; h=noise.ridged_multi_fractal(Vector((X/2600+3.1,Y/2600,.7)),.95,2.1,8,1.0,2.0); V.append((X,Y,max(0,e*(300+h*640+noise.noise(Vector((X/5200,1,0)))*420))))
me=bpy.data.meshes.new('mon'); me.from_pydata(V,[],[(j*nx+i,j*nx+i+1,(j+1)*nx+i+1,(j+1)*nx+i) for j in range(ny-1) for i in range(nx-1)]); me.materials.append(m); bpy.context.collection.objects.link(bpy.data.objects.new('mon',me))
A.fin(M)
W=bpy.data.worlds.new('w'); bpy.context.scene.world=W; W.use_nodes=True; W.node_tree.nodes['Background'].inputs[0].default_value=(.26,.25,.62,1); W.node_tree.nodes['Background'].inputs[1].default_value=.62
sol(15,-66,5.6,(1,.50,.20),1.2)   # sol bajo desde la izquierda
camara(C0,(0,400,52),lente=26); saca('/home/user/b3/ciudad.exr',int(sys.argv[2]) if len(sys.argv)>2 else 24,pct)
