import sys; sys.path.insert(0,'/home/user/b3'); from lib3 import *; from mathutils import noise
import templo; from templo import glifo
pct,smp=int(sys.argv[1]),int(sys.argv[2]); random.seed(5); limpia(); A=Mallas(); V=lambda x,y,z=0:Vector((x,y,z)); M=templo.mats()
M|={'dun':mat('dun',(.74,.43,.18),.95,ruido=.12,esc=.05,relieve=.0),'pal':mat('pal',(.62,.38,.2),.9,ruido=.3,esc=.1,relieve=.5),'gig':piedra('gig',(.52,.29,.14),7,3.2,.12,.35,.8,esc=.12),'gig2':piedra('gig2',(.44,.23,.11),5,2.4,.1,.35,.8,esc=.15),'tro':mat('tro',(.23,.13,.07),.85,ruido=.4,esc=2),'hoj':mat('hoj',(.10,.30,.045),.6,ruido=.4,esc=.4),'hoj3':mat('hoj3',(.16,.33,.05),.8,ruido=.5,esc=.5),'agu':mat('agu',(.01,.20,.22),.06),'arb':mat('arb',(.08,.22,.05),.9,ruido=.5,esc=1),'ten':mat('ten',(.6,.08,.05),.8),'ten2':mat('ten2',(.85,.72,.5),.8)}
LX,LY=-95,330
def alto(x,y):
    q=x*.8+y*.25+55*noise.noise(V(x/210,y/260,1)); f=(q/92)%1; d=(f/.72 if f<.72 else (1-f)/.28)**1.5; h=d*(13+9*noise.noise(V(x/300,y/300,3)))*min(1,max(.15,(y-120)/420)); h+=14*noise.noise(V(x/420,y/420,7))
    l=math.hypot((x-LX)/82,(y-LY)/42); h=h*min(1,max(0,(l-.8)/1.1)); return h-7*max(0,1-l)**.6+max(0,(y-900)/1100)*46
nx,ny=560,420; P=[]
for j in range(ny):
    for i in range(nx): y=40+(j/(ny-1))**1.7*2700; x=(i/(nx-1)-.5)*(y*2.3+260); P.append((x,y,alto(x,y)))
me=bpy.data.meshes.new('d'); me.from_pydata(P,[],[(j*nx+i,j*nx+i+1,(j+1)*nx+i+1,(j+1)*nx+i) for j in range(ny-1) for i in range(nx-1)]); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
m=M['dun']; t=m.node_tree; b=t.nodes['Principled BSDF']; g=t.nodes.new('ShaderNodeNewGeometry'); w=t.nodes.new('ShaderNodeTexWave'); w.inputs['Scale'].default_value=.55; w.inputs['Distortion'].default_value=5; w.inputs['Detail'].default_value=3; w.inputs['Detail Scale'].default_value=.4; t.links.new(g.outputs['Position'],w.inputs['Vector']); u=t.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value=.35; u.inputs['Distance'].default_value=.5; t.links.new(w.outputs[1],u.inputs['Height']); t.links.new(u.outputs[0],b.inputs['Normal']); me.materials.append(m); bpy.context.collection.objects.link(bpy.data.objects.new('d',me)); A.caja('agu',LX,LY,-3.1,190,96,1.6)
# mesetas estratificadas
M['mes']=q=bpy.data.materials.new('mes'); q.use_nodes=True; t=q.node_tree; b=t.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.95; g=t.nodes.new('ShaderNodeNewGeometry'); s=t.nodes.new('ShaderNodeSeparateXYZ'); t.links.new(g.outputs['Position'],s.inputs[0]); n=t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=.012; n.inputs['Detail'].default_value=6; t.links.new(g.outputs['Position'],n.inputs['Vector']); a=t.nodes.new('ShaderNodeMath'); a.operation='MULTIPLY_ADD'; t.links.new(n.outputs[0],a.inputs[0]); a.inputs[1].default_value=60; t.links.new(s.outputs[2],a.inputs[2]); c=t.nodes.new('ShaderNodeMath'); c.operation='PINGPONG'; c.inputs[1].default_value=17; t.links.new(a.outputs[0],c.inputs[0]); r=t.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=(.30,.10,.05,1); r.color_ramp.elements[1].color=(.66,.33,.15,1); d=t.nodes.new('ShaderNodeMath'); d.operation='DIVIDE'; d.inputs[1].default_value=17; t.links.new(c.outputs[0],d.inputs[0]); t.links.new(d.outputs[0],r.inputs[0]); t.links.new(r.outputs[0],b.inputs['Base Color'])
def meseta(x,y,rx,ry,h,s):
    k=110; L=[]; pr=[(0,1.55),(.16,1.3),(.34,1.14),(.36,1.05),(.62,1.0),(.64,.95),(.9,.92),(.93,.86),(1,.82)]
    for f,e in pr: L.append([(x+math.cos(t)*rx*e*(1+z),y+math.sin(t)*ry*e*(1+z),h*f-12+(h*.03*noise.noise(V(t*4,s,f)))) for t in [i*2*math.pi/k for i in range(k)] for z in [.34*noise.noise(V(math.cos(t)*2+s,math.sin(t)*2,1))+.13*noise.noise(V(math.cos(t)*8+s,math.sin(t)*8,f*.6))+.06*noise.noise(V(math.cos(t)*24+s,math.sin(t)*24,f))]])
    for a in range(len(pr)-1):
        for i in range(k): A.cara('mes',[L[a][i],L[a][(i+1)%k],L[a+1][(i+1)%k],L[a+1][i]])
    A.cara('mes',L[-1])
for v in((-760,1350,190,130,250,1),(-430,1750,150,120,300,2),(-1200,1900,300,160,340,3),(620,1500,170,120,290,4),(980,1300,200,140,230,5),(330,2000,190,120,250,6),(1450,2000,300,200,380,7),(-60,2300,240,120,210,8),(-560,980,42,34,150,9),(520,1020,36,30,130,10)): meseta(*v)
def piramide(x,y,w,n,hh,m='gig',roto=0):
    z=alto(x,y)-6
    for i in range(n):
        e=w*(1-i/(n+1.2)); A.caja(m,x,y,z+i*hh,2*e,2*e,hh+.1); A.caja('pal',x,y,z+(i+1)*hh-1.3,2*e+1.6,2*e+1.6,1.6)
    for s in range(n*5): A.caja('pal',x,y-w*(1-(s/5)/(n+1.2))-1.5,z+s*hh/5,w*.26,6,hh/5)
    A.caja('gig2',x,y,z+n*hh,w*.42,w*.42,hh*.9); A.caja('osc',x,y-w*.21,z+n*hh,w*.14,.6,hh*.55); A.caja('pal',x,y,z+n*hh+hh*.9,w*.52,w*.52,2)
piramide(-250,800,92,5,20); piramide(265,690,70,4,20,'gig2'); piramide(90,1150,95,6,19); piramide(-20,1500,70,5,20,'gig2')
# colosos sentados con jarra, inventados
def coloso(x,y,e,s):
    z=alto(x,y)-1.5; B=lambda m,u,v,w,a,b,c,g=0:A.caja(m,x+u*e*s,y+v*e,z+w*e,a*e,b*e,c*e,g)
    B('gig2',0,0,0,17,20,4); B('pal',0,0,4,16,19,.7); B('gig2',0,4,4.7,14,10,15); B('gig2',0,8,4.7,15,3,26)
    for q in(-1,1): B('gig',q*3.4,-6,4.7,3.6,4,9.4); B('gig',q*3.4,-8,4.7,3.8,6.5,1.9); B('gig',q*3.4,-2,13,4,11,3.8); B('pal',q*3.4,-7.6,13.6,4.2,.8,2.6)
    B('gig',0,3,16,9.4,6.4,11); B('pal',0,2.7,17,9.6,6.6,1.2); [B('gig',q*6.3,2.6,19,3.2,4,8.6) for q in(-1,1)]; B('gig',6.2,-1,18.6,2.9,8,2.8); B('gig',-6.1,-1.2,19.6,2.9,8.4,2.8)
    B('gig',0,3,27,3.6,3.6,1.6); B('gig',0,2.4,28.2,6.4,6,7); B('pal',0,3,35,7.6,7,1.4); B('tur',0,2.8,34.2,7.8,7.2,.8); B('gig2',0,3,36.4,5.6,5.4,2); B('pal',0,3,38.4,4,4,1.4)
    [B('gig2',q*4,3.4,26.5,1.7,5,8.6) for q in(-1,1)]; [(B('osc',q*1.5,-.65,32,1.5,.2,.7),B('gig2',q*1.5,-.75,32.9,2,.6,.5)) for q in(-1,1)]; B('gig2',0,-1,30.4,1.2,1.2,2.3); B('osc',0,-.65,29.5,2.4,.2,.4); B('gig2',0,-.3,26.8,2.2,2,2)
    B('oro',-6.1,-5.6,20.4,4.2,4.2,6); [B('ten2',-6.1+u,-5.6+v,26.2,2,2,1.6+.5*(u==0)) for u in(-1.2,0,1.2) for v in(-1.1,1.1)]; B('oro',-9,-5.6,24.6,1.9,1,.9); B('oro',-9,-5.6,21.4,1.9,1,.9); B('oro',-9.6,-5.6,21.4,.9,1,4)
coloso(-178,470,2.5,1); coloso(178,455,2.5,-1)
# avenida de columnas, obeliscos, tiendas y palmeras
def colu(x,y,h,r,k=True):
    z=alto(x,y)-1; A.cilindro('pal',x,y,z,r*1.4,1.4,14); A.cilindro('gig2',x,y,z+1.4,r,h,14,r2=r*.86)
    if k: A.cilindro('tur',x,y,z+h-.6,r*.95,1,14); A.cilindro('pal',x,y,z+h+.4,r*.95,1.6,14,r2=r*1.6); A.caja('pal',x,y,z+h+2,r*3.2,r*3.2,1.2)
for i in range(7):
    for s in(-1,1): f=random.random()<.7; colu(s*52+6,190+i*52,27 if f else random.uniform(8,20),2.8,f)
for x,y,h in((38,560,58),(-62,580,58)): z=alto(x,y); A.caja('pal',x,y,z-1,9,9,3); A.barra('gig2',(x,y,z+2),(x,y,z+h),3.6,4,2.1); A.barra('oro',(x,y,z+h),(x,y,z+h+6),2.1,4,.05)
exec(open('isla_fondo.py').read().split("def suelta(")[1].join(["def suelta(",""]).split("def arbol(")[0]) if 0 else None
src=open('isla_fondo.py').read(); exec(src[src.index('def suelta('):src.index('def arbol(')]); PA=[suelta(lambda B:palmera(B,s),f'pa{s}') for s in range(5)]; random.seed(9)
def planta(c,x,y,e): o=bpy.data.objects.new('i',None); o.instance_type='COLLECTION'; o.instance_collection=c; o.location=(x,y,alto(x,y)-.3); o.rotation_euler=(0,0,random.uniform(0,6.28)); o.scale=(e,)*3; bpy.context.collection.objects.link(o)
for _ in range(150):
    a=random.uniform(0,6.283); r=random.uniform(1.0,1.36); x,y=LX+math.cos(a)*82*r,LY+math.sin(a)*42*r
    if abs(x-6)<44 or (y<LY-18 and random.random()<.72): continue
    planta(random.choice(PA),x,y,random.uniform(1.3,2.3)); z=alto(x,y)
    if random.random()<.7: A.cilindro('arb',x+3,y-2,z-.3,random.uniform(1.4,2.6),random.uniform(1,2.4),8,r2=.6)
for _ in range(46): x,y=random.choice([-1,1])*random.uniform(85,330),random.uniform(170,640); planta(random.choice(PA),x,y,random.uniform(1.3,2.2))
for i,(x,y) in enumerate(((112,250),(138,268),(96,285),(150,236),(-150,235),(-128,218))):
    z=alto(x,y)-.3; n=8; m=['ten','ten2'][i%2]; [A.cara('ten' if (k+i)%2 else 'ten2',[(x+math.cos(k*.785)*7,y+math.sin(k*.785)*7,z+3.6),(x+math.cos((k+1)*.785)*7,y+math.sin((k+1)*.785)*7,z+3.6),(x,y,z+9.5)]) for k in range(n)]; A.cilindro('ten2',x,y,z,6.6,3.6,8)
A.fin(M); W=bpy.data.worlds.new('w'); bpy.context.scene.world=W; W.use_nodes=True; b=W.node_tree.nodes['Background']; b.inputs[0].default_value=(.24,.42,.80,1); b.inputs[1].default_value=.62; sol(22,-64,5.4,(1,.70,.42),1)
camara((0,0,50),(0,500,62),lente=27); saca('/home/user/b3/desierto.exr',smp,pct)
