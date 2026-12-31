import bpy, bmesh, math, random, numpy as np
from mathutils import Vector, Matrix
def limpia():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    import addon_utils; addon_utils.enable('cycles')
class Mallas:
    """Junta miles de cajas en una malla por material: rápido de renderizar"""
    def __init__(s): s.d={}
    def _b(s,m):
        return s.d.setdefault(m,([],[],[]))
    def cara(s,m,P,uv=None):
        V,F,U=s._b(m); n=len(V); V+=P; F.append(tuple(range(n,n+len(P)))); U+= uv or [(p[0],p[1]) for p in P]
    def prisma(s,m,pts,z0,z1,techo=None,u0=0,tapa=True,m2=None,abajo=False):
        """pts en planta, en sentido antihorario; UV en metros para las fachadas"""
        n=len(pts);u=u0
        for i in range(n):
            a,b=pts[i],pts[(i+1)%n]; l=math.dist(a,b)
            s.cara(m,[(*a,z0),(*b,z0),(*b,z1),(*a,z1)],[(u,z0),(u+l,z0),(u+l,z1),(u,z1)]); u+=l
        if tapa: s.cara(techo or m,[(*p,z1) for p in pts])
        if abajo: s.cara(m,[(*p,z0) for p in reversed(pts)])
    def caja(s,m,x,y,z,w,d,h,g=0,techo=None):
        """x,y centro; z base"""
        c,q=math.cos(g),math.sin(g); P=[(x+a*w/2*c-b*d/2*q,y+a*w/2*q+b*d/2*c) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))]; s.prisma(m,P,z,z+h,techo,abajo=True)
    def barra(s,m,a,b,r,n=4,r2=None):
        a,b=Vector(a),Vector(b); d=(b-a).normalized(); u=d.orthogonal().normalized() if abs(d.z)<.999 else Vector((1,0,0)); v=d.cross(u); r2=r if r2 is None else r2
        k=math.pi/4 if n==4 else 0; A=[a+(u*math.cos(k+i*2*math.pi/n)+v*math.sin(k+i*2*math.pi/n))*r for i in range(n)]; B=[b+(u*math.cos(k+i*2*math.pi/n)+v*math.sin(k+i*2*math.pi/n))*r2 for i in range(n)]; L=(b-a).length
        for i in range(n): j=(i+1)%n; s.cara(m,[tuple(A[i]),tuple(A[j]),tuple(B[j]),tuple(B[i])],[(i/n,0),((i+1)/n,0),((i+1)/n,L),(i/n,L)])
        s.cara(m,[tuple(p) for p in reversed(A)]); s.cara(m,[tuple(p) for p in B])
    def cilindro(s,m,x,y,z,r,h,n=16,r2=None,techo=None):
        s.barra(m,(x,y,z),(x,y,z+h),r,n,r2)
    def fin(s,M):
        O=[]
        for m,(V,F,U) in s.d.items():
            me=bpy.data.meshes.new(m); me.from_pydata(V,[],F); l=me.uv_layers.new(); l.data.foreach_set('uv',np.array(U,'f').ravel()); me.materials.append(M[m]); o=bpy.data.objects.new(m,me); bpy.context.collection.objects.link(o); O.append(o)
        return O
def mat(n,col,rug=.7,metal=0,luz=None,fl=0,ruido=0,esc=.3,relieve=0,trans=0,oxido=None):
    m=bpy.data.materials.new(n); m.use_nodes=True; t=m.node_tree; b=t.nodes['Principled BSDF']; I=b.inputs; I['Base Color'].default_value=(*col,1); I['Roughness'].default_value=rug; I['Metallic'].default_value=metal; I['Transmission Weight'].default_value=trans
    if luz: I['Emission Color'].default_value=(*luz,1); I['Emission Strength'].default_value=fl
    if ruido or relieve or oxido:
        g=t.nodes.new('ShaderNodeNewGeometry'); q=t.nodes.new('ShaderNodeTexNoise'); q.inputs['Scale'].default_value=esc; q.inputs['Detail'].default_value=9; q.inputs['Roughness'].default_value=.68; t.links.new(g.outputs['Position'],q.inputs['Vector'])
        r=t.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.3; r.color_ramp.elements[1].position=.72; r.color_ramp.elements[0].color=(*[c*(1-ruido) for c in col],1); r.color_ramp.elements[1].color=(*[min(1,c*(1+ruido*.6)) for c in col],1); t.links.new(q.outputs['Fac'],r.inputs['Fac']); out=r.outputs['Color']
        if oxido:
            q2=t.nodes.new('ShaderNodeTexNoise'); q2.inputs['Scale'].default_value=esc*2.6; q2.inputs['Detail'].default_value=12; q2.inputs['Roughness'].default_value=.75; t.links.new(g.outputs['Position'],q2.inputs['Vector']); r2=t.nodes.new('ShaderNodeValToRGB'); r2.color_ramp.elements[0].position=.56; r2.color_ramp.elements[1].position=.64; t.links.new(q2.outputs['Fac'],r2.inputs['Fac']); x=t.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; t.links.new(r2.outputs['Color'],x.inputs[0]); t.links.new(out,x.inputs[6]); x.inputs[7].default_value=(*oxido,1); out=x.outputs[2]
        t.links.new(out,I['Base Color'])
        if relieve: p=t.nodes.new('ShaderNodeBump'); p.inputs['Strength'].default_value=relieve; p.inputs['Distance'].default_value=.05; t.links.new(q.outputs['Fac'],p.inputs['Height']); t.links.new(p.outputs['Normal'],I['Normal'])
    return m
def fachada(n,luz=3,lado=25.6):
    m=bpy.data.materials.new(n); m.use_nodes=True; t=m.node_tree; b=t.nodes['Principled BSDF']; u=t.nodes.new('ShaderNodeUVMap'); s=t.nodes.new('ShaderNodeVectorMath'); s.operation='SCALE'; s.inputs['Scale'].default_value=1/lado; t.links.new(u.outputs[0],s.inputs[0]); T={}
    for k in 'ceh':
        i=t.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(f'/home/user/b3/tex/{n}_{k}.png'); t.links.new(s.outputs[0],i.inputs[0]); T[k]=i
        if k=='h': i.image.colorspace_settings.name='Non-Color'
    t.links.new(T['c'].outputs[0],b.inputs['Base Color']); t.links.new(T['e'].outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=luz; b.inputs['Roughness'].default_value=.25 if n[0]=='v' else .8; p=t.nodes.new('ShaderNodeBump'); p.inputs['Distance'].default_value=.35; p.inputs['Strength'].default_value=.9; t.links.new(T['h'].outputs[0],p.inputs['Height']); t.links.new(p.outputs[0],b.inputs['Normal']); return m
def sol(g_alt,g_az,fuerza,col,ang=1.5):
    l=bpy.data.lights.new('sol','SUN'); l.energy=fuerza; l.color=col; l.angle=math.radians(ang); o=bpy.data.objects.new('sol',l); o.rotation_euler=(math.radians(90-g_alt),0,math.radians(g_az)); bpy.context.collection.objects.link(o)
def camara(pos,mira=None,lente=None,orto=None,w=2400,h=1350,sx=0,sy=0):
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); o.location=pos; c.clip_end=60000; o.rotation_euler=(Vector(mira)-Vector(pos)).to_track_quat('-Z','Y').to_euler(); bpy.context.collection.objects.link(o)
    if orto: c.type='ORTHO'; c.ortho_scale=orto
    else: c.lens=lente
    c.shift_x=sx; c.shift_y=sy; s=bpy.context.scene; s.camera=o; s.render.resolution_x=w; s.render.resolution_y=h; return o
def saca(f,n=48,pct=100,transp=False,hilos=4):
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=n; s.cycles.use_denoising=True; s.cycles.max_bounces=5; s.cycles.diffuse_bounces=3; s.cycles.caustics_reflective=False; s.cycles.caustics_refractive=False; s.render.resolution_percentage=pct; s.render.film_transparent=transp; s.render.threads_mode='FIXED'; s.render.threads=hilos
    v=s.view_layers[0]; v.use_pass_z=True; v.use_pass_normal=True; v.use_pass_object_index=True
    s.view_settings.view_transform='Standard'; F=s.render.image_settings
    try: F.media_type='MULTI_LAYER_IMAGE'
    except Exception: pass
    F.file_format='OPEN_EXR_MULTILAYER'; F.color_depth='32'; s.render.filepath=f; bpy.ops.render.render(write_still=True)
def piedra(n,col,an=1.2,al=.5,junta=.03,ruido=.35,rel=.8,uv=True,esc=1.,m2=None):
    """sillares: color, juntas y desgaste"""
    m=bpy.data.materials.new(n); m.use_nodes=True; t=m.node_tree; b=t.nodes['Principled BSDF']; N=t.nodes.new; L=t.links.new; b.inputs['Roughness'].default_value=.9; u=N('ShaderNodeUVMap'); g=N('ShaderNodeNewGeometry'); k=N('ShaderNodeTexBrick'); L(u.outputs[0],k.inputs['Vector'])
    for i,v in (('Scale',1),('Brick Width',an),('Row Height',al),('Mortar Size',junta),('Mortar Smooth',.4),('Bias',-.1)): k.inputs[i].default_value=v
    k.inputs['Color1'].default_value=(*[c*1.12 for c in col],1); k.inputs['Color2'].default_value=(*(m2 or [c*.78 for c in col]),1); k.inputs['Mortar'].default_value=(*[c*.34 for c in col],1)
    q=N('ShaderNodeTexNoise'); q.inputs['Scale'].default_value=.9*esc; q.inputs['Detail'].default_value=10; q.inputs['Roughness'].default_value=.66; L(g.outputs['Position'],q.inputs['Vector']); r=N('ShaderNodeMapRange'); r.inputs[1].default_value=.3; r.inputs[2].default_value=.7; r.inputs[3].default_value=1-ruido; r.inputs[4].default_value=1+ruido*.55; L(q.outputs[0],r.inputs[0]); x=N('ShaderNodeVectorMath'); x.operation='SCALE'; L(k.outputs['Color'],x.inputs[0]); L(r.outputs[0],x.inputs['Scale']); L(x.outputs[0],b.inputs['Base Color'])
    a=N('ShaderNodeMath'); a.operation='MULTIPLY_ADD'; L(k.outputs['Fac'],a.inputs[0]); a.inputs[1].default_value=-1; L(q.outputs[0],a.inputs[2]); p=N('ShaderNodeBump'); p.inputs['Strength'].default_value=rel; p.inputs['Distance'].default_value=.05/esc; L(a.outputs[0],p.inputs['Height']); L(p.outputs[0],b.inputs['Normal']); return m
def pieza(nom,f,w,h,y0,M,n=24,mundo=(.34,.30,.62,.75),luz=(38,-48,4.6,(1,.62,.36),2),pct=100):
    """lámina de juego: cámara ortográfica picada 9°, 100 px por unidad, el filo (y=-0,3; z=0) en la fila y0+5"""
    random.seed(4); limpia(); A=Mallas(); f(A); A.fin(M()); W=bpy.data.worlds.new('w'); bpy.context.scene.world=W; W.use_nodes=True; b=W.node_tree.nodes['Background']; b.inputs[0].default_value=(*mundo[:3],1); b.inputs[1].default_value=mundo[3]; sol(*luz)
    T=math.radians(9); c,s=math.cos(T),math.sin(T); v0=-.3*s-(h/2-(y0+5))/100; camara((0,-60*c+v0*s,60*s+v0*c),(0,v0*s,v0*c),orto=max(w,h)/100,w=w,h=h); saca(f'/home/user/b3/pz_{nom}.exr',n,pct,True)
def esc_z(alto,y): # z de una planta cuyo filo está en y para que salga justo a su altura de juego
    T=math.radians(9); return (alto+(-.3-y)*math.sin(T))/math.cos(T)
def luzp(x,y,z,e=30,c=(1,.66,.32),r=.15): l=bpy.data.lights.new('p','POINT'); l.energy=e; l.color=c; l.shadow_soft_size=r; o=bpy.data.objects.new('p',l); o.location=(x,y,z); bpy.context.collection.objects.link(o)
