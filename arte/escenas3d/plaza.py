import sys; sys.path.insert(0,'/home/user/b3'); from lib3 import *; from mathutils import noise
pct,smp=int(sys.argv[1]),int(sys.argv[2]); random.seed(4); limpia(); A=Mallas(); M={}
for n in('p1','p3','l1','f1','v1','v2'): M[n]=fachada(n,1.5 if n[0]=='v' else 2.2)
COL={'c1':(.62,.10,.07),'c2':(.75,.36,.05),'c3':(.03,.30,.33),'c4':(.40,.10,.34),'c5':(.08,.18,.45),'c6':(.70,.20,.16),'c7':(.16,.34,.12),'c8':(.72,.50,.28)}
M|={k:mat(k,c,.85,ruido=.28,esc=.35,relieve=.4) for k,c in COL.items()}
M|={'bla':mat('bla',(.72,.64,.55),.8,ruido=.2,esc=1),'ven':mat('ven',(1,.6,.2),luz=(1,.48,.13),fl=1.7),'ven2':mat('ven2',(.5,.7,1),luz=(.9,.62,.28),fl=.9),'osc':mat('osc',(.03,.025,.05),.6),'mad':mat('mad',(.22,.10,.05),.8,ruido=.4,esc=1),'teja':mat('teja',(.34,.10,.06),.85,ruido=.45,esc=1.4,relieve=.6),'pla':piedra('pla',(.30,.24,.28),2.4,1.2,.05,.3,.4),'met':mat('met',(.06,.06,.09),.5,.5),'bom':mat('bom',(1,.8,.4),luz=(1,.62,.22),fl=9),'ver':mat('ver',(.06,.20,.06),.9,ruido=.6,esc=1,relieve=.8),'tro':mat('tro',(.23,.13,.07),.85,ruido=.4,esc=2),'hoj':mat('hoj',(.08,.27,.06),.6,ruido=.4,esc=.4),'hoj3':mat('hoj3',(.12,.30,.07),.8,ruido=.5,esc=.5),'roj':mat('roj',(.65,.06,.05),.7),'cre':mat('cre',(.85,.75,.58),.7),'agu':mat('agu',(.05,.25,.35),.1),'cer':mat('cer',(.07,.10,.075),.95,ruido=.4,esc=.05),'gen':mat('gen',(.13,.07,.17),.9)}
for i,c in enumerate(((.8,.1,.1),(.9,.6,.1),(.05,.5,.5),(.8,.2,.5),(.85,.8,.7))): M[f'b{i}']=mat(f'b{i}',c,.7)
def ventana(x,y,z,w,h,arco,balcon,luz=True):
    v=random.choice(['ven','ven','ven2']) if luz else 'osc'; A.caja('bla',x,y,z-.15,w+.5,.24,h+.4); A.caja(v,x,y-.1,z,w,.1,h)
    if arco: A.barra('bla',(x,y+.05,z+h),(x,y-.13,z+h),w/2+.25,16); A.barra(v,(x,y,z+h),(x,y-.17,z+h),w/2,16)
    A.caja('mad',x,y-.2,z,.1,.06,h+(w*.4 if arco else 0)); A.caja('mad',x,y-.2,z+h*.6,w,.06,.1)
    if balcon:
        A.caja('bla',x,y-.55,z-.3,w+1.3,1.1,.2); A.caja('met',x,y-1.05,z+.85,w+1.2,.08,.09); [A.caja('met',x-(w+1.1)/2+i*(w+1.1)/9,y-1.05,z-.1,.06,.06,1.0) for i in range(10)]
        if random.random()<.6: [A.cilindro(random.choice(['ver','ver','roj']),x+random.uniform(-w/2,w/2),y-.8,z+.1+random.uniform(0,.3),.3,.5,7,.12) for _ in range(5)]
def casona(x,y,z,w,pisos,c):
    hp=4.2; h=pisos*hp+.6; A.caja(c,x,y+7,z,w,14,h); A.caja('bla',x,y-.1,z,w+.1,.5,.7); 
    for i in range(1,pisos): A.caja('bla',x,y-.1,z+i*hp+.35,w+.1,.4,.22)
    A.caja('bla',x,y-.2,z+h-.5,w+.5,.9,.35); A.caja('bla',x,y-.35,z+h-.15,w+.9,1.2,.25)
    if random.random()<.55: A.cara('teja',[(x-w/2-.5,y-.9,z+h+.1),(x+w/2+.5,y-.9,z+h+.1),(x+w/2-.8,y+7,z+h+3.6),(x-w/2+.8,y+7,z+h+3.6)]); [A.barra('teja',(x-w/2-.4+i*.8,y-.95,z+h+.16),(x-(w/2-.8)+i*.8*(w-1.6)/w,y+7,z+h+3.66),.13,6) for i in range(int(w/.8)+1)]
    else: A.caja(c,x,y+.1,z+h+.1,w*.96,.4,1.1); A.caja('bla',x,y+.1,z+h+1.2,w,.6,.22); A.barra('bla',(x,y+.3,z+h+1.3),(x,y-.1,z+h+1.3),w*.16,18)
    n=max(2,round(w/3.6)); ar=random.random()<.6
    for f in range(pisos):
        for i in range(n):
            u=x-w/2+w*(i+.5)/n; q=z+f*hp+1.0
            if f==0: ventana(u,y-.02,z+.2,1.9,2.6,True,False)
            else: ventana(u,y-.02,q+.2,1.35,1.9,ar,(i+f)%2==0 or n<3,random.random()<.8)
    if random.random()<.7:
        a,b=random.choice([('roj','cre'),('cre','b2')]); m=int(w*.86/.9)
        for i in range(m): u=x-w*.43+i*.9; A.cara(a if i%2 else b,[(u,y-2.6,z+3.0),(u+.9,y-2.6,z+3.0),(u+.9,y-.2,z+4.0),(u,y-.2,z+4.0)]); A.cara(a if i%2 else b,[(u,y-2.6,z+2.6),(u+.9,y-2.6,z+2.6),(u+.9,y-2.6,z+3.0),(u,y-2.6,z+3.0)])
A.caja('pla',0,60,-1,500,200,1)
def suelo(x,y): r=(y-150)/600; return 0 if y<150 else 125*max(0,min(1,r))**1.1*(.55+.45*math.cos((x-150)/270))*(1+.3*noise.noise(Vector((x/90,y/90,0))))
x=-150; i=0
while x<150: w=random.choice([9,11,13,15]); casona(x+w/2,92+random.uniform(-1,1),0,w-.1,random.choice([2,3,3,2,3]),['c1','c3','c2','c4','c5','c6','c8','c7'][i%8]); x+=w; i+=1
for s in(-1,1):   # dos hileras laterales, en fuga hacia el fondo
    y=44
    while y<88: w=11; h=random.choice([2,3,3]); A.caja(random.choice(list(COL)),s*66,y+5.5,0,12,10.8,h*4.4); A.caja('bla',s*66,y+5.5,h*4.4,13.4,11.2,.4); [(A.caja('bla',s*59.9,y+2.6+q*5.4,f*4.4+1.2,.3,2.3,2.7),A.caja('ven',s*59.8,y+2.6+q*5.4,f*4.4+1.4,.3,1.6,2.2)) for q in range(2) for f in range(h)]; y+=w
# cerro con casitas
nx,ny=160,80; V=[(-700+1400*i/(nx-1),120+j*9,suelo(-700+1400*i/(nx-1),120+j*9)-.5) for j in range(ny) for i in range(nx)]; me=bpy.data.meshes.new('ce'); me.from_pydata(V,[],[(j*nx+i,j*nx+i+1,(j+1)*nx+i+1,(j+1)*nx+i) for j in range(ny-1) for i in range(nx-1)]); me.materials.append(M['cer']); bpy.context.collection.objects.link(bpy.data.objects.new('ce',me))
for _ in range(2300):
    y=random.uniform(125,620); x=random.uniform(-1,1)*(y*.85+60); z=suelo(x,y); w,d,h=random.uniform(6,11),random.uniform(6,9),random.uniform(5,11); A.caja(random.choice(list(COL)),x,y,z-4,w,d,h+4,0,'teja' if random.random()<.5 else 'bla')
    for f in range(int(h/3)):
        for q in(-.27,.27):
            if random.random()<.62: A.caja(random.choice(['ven','ven','ven2']),x+q*w,y-d/2-.05,z+1+f*3,1.5,.2,1.5)
    if random.random()<.45: A.cilindro('ver',x+w*.8,y-3,z-.5,2.2,random.uniform(4,7),8,r2=.6)
for x,y,h,m in((-150,330,105,'v1'),(-105,380,82,'v2'),(-200,420,128,'v2'),(-250,350,90,'v1'),(250,520,80,'v1')): A.prisma(m,[(x-13,y-10),(x+13,y-10),(x+13,y+10),(x-13,y+10)],0,h,'osc'); A.caja('bla',x,y,h,27,21,1.2); A.barra('met',(x,y,h),(x,y,h+18),.5,6)
# plaza: fuente, farolas, puestos, gente de espaldas, guirnaldas
A.cilindro('bla',0,66,0,7,.9,32); A.cilindro('agu',0,66,.85,6.4,.1,32); A.cilindro('bla',0,66,.9,.9,2.6,16); A.cilindro('bla',0,66,3.4,.8,.5,24,2.7); A.cilindro('bla',0,66,3.9,.5,1.8,12); A.cilindro('bla',0,66,5.6,.4,.35,20,1.4)
F=[(x,y) for x in(-42,-21,21,42) for y in(52,76)]
for x,y in F:
    A.cilindro('met',x,y,0,.35,.8,10,.18); A.cilindro('met',x,y,.8,.13,5.2,8); A.caja('met',x,y,5.8,2.2,.1,.1); [A.cilindro('bom',x+s*1.05,y,5.2,.3,.6,10) for s in(-1,1)]; A.cilindro('bom',x,y,6.1,.35,.7,10); luzp(x,y-1.2,5.6,2600,(1,.62,.28),.5)
def tira(a,b,c,n,band=True):
    p=None
    for i in range(n+1):
        t=i/n; q=(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t-c*4*t*(1-t))
        if p: A.barra('met',p,q,.05,4)
        if i%2==0: A.cilindro('bom',q[0],q[1],q[2]-.45,.2,.4,7)
        elif band: A.cara(f'b{i//2%5}',[(q[0]-.55,q[1],q[2]),(q[0],q[1],q[2]-1.3),(q[0]+.55,q[1],q[2])])
        p=q
for y,z in((58,15),(74,17),(48,18)): tira((-60,y,z),(0,y+6,z+1),4,34); tira((0,y+6,z+1),(60,y,z),4,34)
A.cilindro('met',0,64,5,.12,13,8)
for x,y,c in((-31,60,'roj'),(-12,80,'b2'),(31,62,'b1'),(13,82,'roj'),(-50,66,'b3'),(50,68,'b2')):
    A.caja('mad',x,y,0,5,2.4,1.5); [A.barra('mad',(x+s*2.5,y+q*1.2,0),(x+s*2.5,y+q*1.2,3.4),.09,5) for s in(-1,1) for q in(-1,1)]; [A.cara(c if i%2 else 'cre',[(x-3+i,y-1.9,3.2),(x-2+i,y-1.9,3.2),(x-2+i,y+1.4,4.4),(x-3+i,y+1.4,4.4)]) for i in range(6)]; luzp(x,y-1,2.8,500,(1,.6,.25),.3)
for _ in range(210):
    x,y=random.uniform(-56,56),random.uniform(46,88)
    if math.hypot(x,y-66)<8: continue
    h=random.uniform(1.5,1.8); c=random.choice(['b0','b1','b2','b3','gen','gen','gen','c5']); A.cilindro('gen',x,y,0,.22,h*.5,7); A.cilindro(c,x,y,h*.45,.25,h*.38,8,.3); A.cilindro('mad',x,y,h*.84,.17,.3,8,.15)
src=open('isla_fondo.py').read(); exec(src[src.index('def suelta('):src.index('def arbol(')]); PA=[suelta(lambda B:palmera(B,s),f'pa{s}') for s in range(4)]
for x,y,e in((-52,50,1.0),(-33,70,1.05),(35,74,1.05),(53,54,1.0),(-9,56,.0),(16,88,.9),(-20,88,.9)):
    if e: o=bpy.data.objects.new('i',None); o.instance_type='COLLECTION'; o.instance_collection=random.choice(PA); o.location=(x,y,0); o.scale=(e,)*3; bpy.context.collection.objects.link(o)
c=open('ciudad.py').read(); exec(c[c.index("M['mon']=m="):c.index("A.fin(M)")])
A.fin(M); W=bpy.data.worlds.new('w'); bpy.context.scene.world=W; W.use_nodes=True; b=W.node_tree.nodes['Background']; b.inputs[0].default_value=(.14,.20,.62,1); b.inputs[1].default_value=.42; sol(36,-58,1.5,(.55,.68,1),1)
camara((0,0,15),(0,100,25),lente=25); saca('/home/user/b3/plaza.exr',smp,pct)
