import sys; sys.path.insert(0,'/home/user/b3'); from lib3 import *; from mathutils import noise
V=lambda x,y,z=0:Vector((x,y,z))
def tentaculo(A,f,r0,r1,n=46,m='ten',m2='ven2',cara=V(0,-1,0),lado=1,vent=True):
    """f(t) da el eje; ventosas en el lado de dentro, giradas hacia quien mira"""
    P=[Vector(f(i/n)) for i in range(n+1)]; R=[r0+(r1-r0)*(i/n)**.8 for i in range(n+1)]; k=18; L=[]
    for i,p in enumerate(P):
        d=(P[min(n,i+1)]-P[max(0,i-1)]).normalized(); u=(cara-d*cara.dot(d)).normalized(); w=d.cross(u); L.append((p,u,w,R[i],d))
    for i in range(n):
        for j in range(k):
            q=lambda e,a:tuple(L[e][0]+(L[e][1]*math.cos(a)+L[e][2]*math.sin(a))*L[e][3]); a,b=j*2*math.pi/k,(j+1)*2*math.pi/k; A.cara(m2 if vent and .15<((a*lado)%(2*math.pi))<1.25 else m,[q(i,a),q(i,b),q(i+1,b),q(i+1,a)])
    A.cara(m,[tuple(L[n][0]+(L[n][1]*math.cos(j*2*math.pi/k)+L[n][2]*math.sin(j*2*math.pi/k))*L[n][3]) for j in range(k)])
    t=0
    while vent and t<n-1:
        i=int(t); p,u,w,r,d=L[i]; a=.72*lado; c=p+(u*math.cos(a)+w*math.sin(a))*r*.93; e=(u*math.cos(a)+w*math.sin(a)); A.barra('vt1',tuple(c),tuple(c+e*r*.20),r*.36,14,r*.31); A.barra('vt2',tuple(c),tuple(c+e*r*.215),r*.17,12); t+=max(1,r*.95/((P[1]-P[0]).length))
if __name__=='__main__':
    pct,smp=int(sys.argv[1]),int(sys.argv[2]); random.seed(5); limpia(); A=Mallas(); R=np.random.default_rng(4)
    M={'ten':mat('ten',(.24,.05,.26),.35,ruido=.35,esc=.12,relieve=.3),'ven2':mat('ven2',(.42,.16,.36),.4,ruido=.2,esc=.12),'vt1':mat('vt1',(.62,.32,.46),.45),'vt2':mat('vt2',(.12,.02,.12),.6),'roc':mat('roc',(.075,.08,.12),.95,ruido=.45,esc=.05,relieve=.7),'bla':mat('bla',(.55,.52,.55),.7,ruido=.15,esc=.1),'roj':mat('roj',(.5,.06,.05),.7),'ven':mat('ven',(1,.6,.2),luz=(1,.55,.18),fl=4),'mad':mat('mad',(.10,.06,.05),.9,ruido=.4,esc=.2),'tej':mat('tej',(.16,.07,.08),.8),'vel':mat('vel',(.22,.21,.25),.9)}
    nx,ny=760,520; X0,X1,Y0,Y1=-1,1,40,5200; ys=Y0+(Y1-Y0)*(np.arange(ny)/(ny-1))**2.0; xs=np.linspace(-1,1,nx); XX=xs[None]*(120+ys[:,None]*.85); YY=np.repeat(ys[:,None],nx,1); H=np.zeros((ny,nx)); F=np.zeros((ny,nx))
    for j in range(ny):
        e=1/(1+ys[j]/2600)
        for i in range(nx):
            x,y=XX[j,i],YY[j,i]; w=30*noise.noise(V(x/150,y/150,3)); a=1-abs(noise.noise(V((x+w)/150,(y+w*.6)/62,1.7)))*2.1; b=1-abs(noise.noise(V((x-w)/62,(y+w)/27,5.2)))*2; H[j,i]=(15*max(-.4,a)**3 if a>0 else 0)+4.2*b+1.1*noise.noise(V(x/13,y/8,2)); H[j,i]*=.55+.45*e; F[j,i]=a*.75+b*.28+.35*noise.fractal(V(x/14,y/7,9),1,2,4)
    s=lambda v,a,b:np.clip((v-a)/(b-a),0,1); fo=s(F,.86,1.02)*(.35+.65*s(4000-YY,0,3000)); C=np.array([.012,.055,.095])+s(H,2,22)[...,None]*np.array([.02,.17,.19]); C=C*(1-fo[...,None])+np.array([.55,.70,.76])*fo[...,None]
    me=bpy.data.meshes.new('t'); me.from_pydata(np.stack([XX,YY,H],-1).reshape(-1,3).tolist(),[],[(j*nx+i,j*nx+i+1,(j+1)*nx+i+1,(j+1)*nx+i) for j in range(ny-1) for i in range(nx-1)]); c=me.color_attributes.new('col','FLOAT_COLOR','POINT'); c.data.foreach_set('color',np.dstack([C,np.ones((ny,nx))]).astype('f4').ravel()); m=bpy.data.materials.new('t'); m.use_nodes=True; t=m.node_tree; b=t.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.28; q=t.nodes.new('ShaderNodeVertexColor'); q.layer_name='col'; t.links.new(q.outputs[0],b.inputs['Base Color']); me.materials.append(m); me.shade_smooth(); bpy.context.collection.objects.link(bpy.data.objects.new('t',me))
    # tentáculos lejos, a los lados
    tentaculo(A,lambda t:(-440+math.sin(t*2.6)*70+t**3*150,760,-40+330*math.sin(t*2.05)+(0 if t<.8 else 0)),40,5,70,lado=1)
    tentaculo(A,lambda t:(545-math.sin(t*2.8)*120+90*t**3,880,-40+390*math.sin(t*2.0)),46,5,70,lado=-1)
    tentaculo(A,lambda t:(-250+70*t+50*t**3,1000,-30+150*math.sin(t*2.3)),21,3,46,lado=1); tentaculo(A,lambda t:(300-60*t-70*t**3,1120,-30+190*math.sin(t*2.3)),24,3,46,lado=-1)
    # islote con faro y casas con luz
    def pena(cx,cy,r,h,s):
        n=26; L=8; Q=[[(cx+math.cos(i*6.2832/n)*r*(1-(k/L)**1.5*.8)*(1+.28*noise.noise(V(math.cos(i*6.2832/n)*2+s,math.sin(i*6.2832/n)*2,k*.5))),cy+math.sin(i*6.2832/n)*r*.6*(1-(k/L)**1.5*.8),-12+(h+12)*k/L*(1+.12*noise.noise(V(i*.6,k,s)))) for i in range(n)] for k in range(L+1)]
        for k in range(L):
            for i in range(n): j=(i+1)%n; A.cara('roc',[Q[k][i],Q[k][j],Q[k+1][j]]); A.cara('roc',[Q[k][i],Q[k+1][j],Q[k+1][i]])
        A.cara('roc',Q[L])
    pena(690,1500,190,95,2); pena(900,1650,210,150,7); pena(560,1420,80,36,4); x,y=690,1470; A.cilindro('bla',x,y,78,19,96,20,13); [A.cilindro('roj',x,y,96+q*34,18.6-q*2.2,15,20,17.6-q*2.2) for q in range(3)]; A.cilindro('mad',x,y,174,17,4,20); A.cilindro('ven',x,y,178,9,13,16); A.cilindro('roj',x,y,191,14,14,16,.1)
    for i in range(6): xx=590+i*31-(60 if i>3 else 0); zz=40+14*math.sin(i*1.3)+(24 if 60<i*31<140 else 0); A.caja('mad',xx,1405,zz-34,24,18,52); A.cara('tej',[(xx-15,1394,zz+17),(xx+15,1394,zz+17),(xx+15,1405,zz+32),(xx-15,1405,zz+32)]); [A.caja('ven',xx+q*6,1395.5,zz,4.4,.6,7) for q in(-1,1)]
    pena(-820,1700,240,130,9); pena(-1130,1500,200,230,3); pena(-560,1900,90,40,5)
    # restos de un barco entre las rocas
    A.barra('mad',(-600,1500,-20),(-660,1500,120),4,8); A.barra('mad',(-690,1500,72),(-600,1500,96),2.6,6); A.cara('vel',[(-685,1499,72),(-608,1499,94),(-622,1499,40),(-645,1499,52),(-672,1499,28)]); A.barra('mad',(-540,1500,-20),(-570,1500,75),3.4,8)
    A.fin(M); W=bpy.data.worlds.new('w'); bpy.context.scene.world=W; W.use_nodes=True; b=W.node_tree.nodes['Background']; b.inputs[0].default_value=(.16,.30,.46,1); b.inputs[1].default_value=.65; sol(34,-52,2.4,(.70,.86,1),2)
    camara((0,0,70),(0,900,138),lente=27); saca('/home/user/b3/tormenta.exr',smp,pct)
