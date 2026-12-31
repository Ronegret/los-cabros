import sys; sys.path.insert(0,'/home/user/b3'); from lib3 import *; from mathutils import noise
import templo; V=lambda x,y,z=0:Vector((x,y,z))
def mats():
    M=templo.mats(); M|={'hie':mat('hie',(.17,.42,.04),.85,ruido=.35,esc=2.2,relieve=.4),'hie2':mat('hie2',(.33,.58,.07),.8,ruido=.2,esc=3),'hie3':mat('hie3',(.07,.25,.03),.85,ruido=.3,esc=3),'tie':mat('tie',(.25,.12,.055),.95,ruido=.4,esc=1.6,relieve=.6),'roc':mat('roc',(.40,.215,.12),.92,ruido=.42,esc=.9,relieve=.9),'roc2':mat('roc2',(.27,.135,.09),.92,ruido=.4,esc=1.1,relieve=.9),'tro':mat('tro',(.30,.17,.085),.85,ruido=.4,esc=4,relieve=.5),'hoj':mat('hoj',(.10,.36,.05),.6,ruido=.3,esc=2),'hoj3':mat('hoj3',(.20,.46,.06),.7,ruido=.3,esc=2),'bam':mat('bam',(.50,.29,.075),.55,ruido=.25,esc=3),'mad':mat('mad',(.46,.25,.10),.8,ruido=.4,esc=2.2,relieve=.5),'mad2':mat('mad2',(.52,.30,.115),.75,ruido=.3,esc=2.2,relieve=.4),'paj':mat('paj',(.70,.48,.18),.9,ruido=.4,esc=5,relieve=.6),'cue':mat('cue',(.46,.32,.17),.9),'roj':mat('roj',(.68,.06,.04),.65,ruido=.12,esc=1),'cre':mat('cre',(.86,.74,.52),.7,ruido=.12,esc=1),'azu':mat('azu',(.03,.30,.42),.6,ruido=.2),'agu':mat('agu',(.32,.72,.86),.2,luz=(.25,.62,.8),fl=.22,ruido=.3,esc=1.2),'esp':mat('esp',(.93,.97,1),.6,luz=(.8,.92,1),fl=.35),'flo':mat('flo',(.85,.10,.25),.6)}; return M
def roca(A,cx,w,D,s,prof=3.4):
    """isla suelta: filo recto en y=-0,3; debajo, roca que se va cerrando a golpes"""
    n=150; L=[]; k=44
    def pl(t): c,q=math.cos(t),math.sin(t); f=lambda v,p:math.copysign(abs(v)**p,v); return f(c,.32),f(q,.45)
    for j in range(k):
        f=j/(k-1); z=-.55-D*f**1.05; e=(1-f)**.72*.93+.05; e*=1-.05*(math.floor(f*7)%2); fila=[]
        for i in range(n):
            u,v=pl(i*2*math.pi/n); q=V(u*w*.8+s,v*1.4,z*.55); d=.5*noise.fractal(q,1,2.1,4)+.17*noise.ridged_multi_fractal(V(u*w*.8+s,v*2,z*.22),1,2.1,3,1,2)-.17; d*=min(1,.25+f*3)
            x=cx+u*(w-.1)*e*(1+.0)+u*d*.9+.35*f*math.sin(s); y=prof/2-.24+v*(prof/2)*(.35+.65*e)+v*d*.8; fila.append((x,y,z+.12*noise.noise(q*2)*min(1,f*8)))
        L.append(fila)
    for j in range(k-1):
        for i in range(n):
            f=j/k; m='tie' if f<.045+.03*noise.noise(V(i*.2,s)) else ('roc2' if noise.noise(V(L[j][i][0]*.6,L[j][i][2]*1.3,s))>.12 else 'roc'); A.cara(m,[L[j+1][i],L[j+1][(i+1)%n],L[j][(i+1)%n],L[j][i]])
    # puntas que cuelgan
    for i in range(int(w*2.2)):
        x=random.uniform(-.72,.72); h=random.uniform(.6,1.7); z=-.55-D*(1-abs(x))**1.25*.92; A.barra('roc2' if i%2 else 'roc',(cx+x*w,.9+random.uniform(-.5,.8),z+.9),(cx+x*w*.96,1,z-h),random.uniform(.3,.6),7,.03)
    # césped: tapa clara, canto y flecos
    P=[]; [P.append((cx+u*w,prof/2-.3+v*prof/2)) for u,v in (pl(i*2*math.pi/72) for i in range(72))]; A.prisma('tie',[(cx+(a-cx)*.985,b+.02) for a,b in P],-.75,-.18); A.prisma('hie2',P,-.17,0,'hie'); A.caja('hie2',cx,-.2,0,2*w-.5,.2,.012)
    x=-w+.12
    while x<w-.1: h=random.uniform(.14,.34)*(1.5 if random.random()<.14 else 1); g=random.uniform(.10,.17); m=random.choice(['hie2','hie','hie']); y=-.33-random.uniform(0,.03); A.cara(m,[(cx+x-g,y+.02,-.13),(cx+x+random.uniform(-.05,.05),y,-.17-h),(cx+x+g,y+.02,-.13)]); x+=.115
    for i in range(int(w*2.6)):   # lianas
        x=cx+random.uniform(-w+.4,w-.4); l=random.uniform(.8,2.6); y=-.3; p=(x,y,-.3); m=random.choice(['hie3','hie3','hie'])
        for q in range(int(l/.22)):
            z=-.3-q*.22; u=x+.06*math.sin(q*.8+i); y=-.28+.035*q*.6; A.barra('hie3',p,(u,y,z-.22),.022,4); p=(u,y,z-.22); a=1 if q%2 else -1; A.cara(m,[(u,y-.03,z),(u+a*.17,y-.05,z-.03),(u+a*.2,y-.05,z-.17),(u+a*.03,y-.03,z-.13)])
def palma(A,x,y,z,h,s,giro=.3):
    r=random.Random(s); p=(x,y,z); n=9
    for i in range(n): q=(x+giro*((i+1)/n)**1.7*h*.5,y,z+h*(i+1)/n); A.barra('tro',p,q,.15-.007*i,9,.125-.007*i); p=q
    for k in range(3): A.barra('mad',(p[0]+.13*(k-1),p[1]-.13,p[2]-.12),(p[0]+.13*(k-1),p[1]-.13,p[2]+.08),.12,8,.05)
    for i in range(13):
        a=i*2.399; l=r.uniform(1.5,2.1); up=r.uniform(.15,.75); pr=None
        for k in range(9):
            f=k/8; c=(p[0]+math.cos(a)*l*f,p[1]+math.sin(a)*l*f*.8,p[2]+math.sin(f*2.6+.1)*.6*up-f*f*.95); wi=.27*math.sin(math.pi*min(1,f*.84+.16))*(1 if k%2 else .8)+.012; t=(-math.sin(a)*wi,math.cos(a)*wi); R=((c[0]+t[0],c[1]+t[1],c[2]-.5*wi),c,(c[0]-t[0],c[1]-t[1],c[2]-.5*wi))
            if pr: A.cara('hoj',[pr[0],R[0],R[1],pr[1]]); A.cara('hoj3',[pr[1],R[1],R[2],pr[2]])
            pr=R
def tarima(A,cx,w,alto,tejado=None):
    """plataforma de troncos: el entablado claro es lo que se pisa"""
    y0=.55; z=esc_z(alto,y0); n=int(w*2/.36)
    for i in range(n): x=cx-w+w*2*(i+.5)/n; A.caja('mad2',x,y0+.75+random.uniform(-.02,.02),z-.13,w*2/n-.025,1.5,.13)
    A.barra('mad',(cx-w+.02,y0+.03,z-.21),(cx+w-.02,y0+.03,z-.21),.085,8); 
    x=cx-w+.05
    while x<cx+w-.05: h=random.uniform(.2,.36); A.cara('paj',[(x-.07,y0-.06,z-.24),(x+random.uniform(-.03,.03),y0-.08,z-.26-h),(x+.07,y0-.06,z-.24)]); x+=.085
    for s in(-1,1):
        for y in(y0+.12,y0+1.35): A.cilindro('bam',cx+s*(w-.2),y,0,.10,z-.13,10); [A.cilindro('cue',cx+s*(w-.2),y,q*z,.125,.09,10) for q in(.33,.66)]
        A.barra('bam',(cx+s*(w-.2),y0+.05,.15),(cx-s*(w-.2),y0+.05,z-.4),.055,8) if w<1.8 else A.barra('bam',(cx+s*(w-.2),y0+.05,z-1.1),(cx+s*(w-1.0),y0+.05,z-.25),.055,8)
def totem(A,x,y,z,s=1,k=0):
    C=[['roj','azu','mad2'],['azu','oro','roj']][k]
    for i in range(3):
        q=z+i*.72*s; A.cilindro(C[i],x,y,q,.36*s,.7*s,12); f=y-.36*s; [A.caja('cre',x+u*.17*s,f,q+.38*s,.17*s,.08,.17*s) for u in(-1,1)]; [A.caja('osc',x+u*.15*s,f-.05,q+.41*s,.08*s,.05,.09*s) for u in(-1,1)]; A.caja('osc',x,f,q+.12*s,.4*s,.08,.15*s); [A.caja('cre',x+u*.1*s,f-.03,q+.14*s,.07*s,.06,.1*s) for u in(-1,0,1)]
    for u in(-1,1): A.cara('mad',[(x+u*.3*s,y,z+1.6*s),(x+u*.95*s,y,z+2.1*s),(x+u*.85*s,y,z+1.75*s),(x+u*.3*s,y,z+1.35*s)])
def mata(A,x,y,z,s=1):
    for i in range(9): a=random.uniform(.15,2.99); l=random.uniform(.35,.75)*s; A.cara(random.choice(['hie','hoj3','hie3']),[(x-.05,y,z),(x+math.cos(a)*l*.6-.05,y-.05,z+math.sin(a)*l*.7),(x+math.cos(a)*l,y-.02,z+math.sin(a)*l*.75),(x+math.cos(a)*l*.55+.05,y,z+math.sin(a)*l*.5),(x+.05,y,z)])
def casa(A):
    roca(A,0,4.8,5.6,1.3,4.2); roca(A,-10.3,2.5,4.9,7.7,3.4); roca(A,10.3,2.5,4.5,14.1,3.4)
    tarima(A,0,2.1,3.0); tarima(A,-10.4,1.4,2.6); tarima(A,10.4,1.4,2.6)
    # chiringuito bajo la tarima central, al fondo
    A.caja('mad',0,1.7,0,2.7,.5,1.0); [A.caja('bam',-1.2+i*.3,1.43,0,.24,.08,1.0) for i in range(9)]; A.caja('mad2',0,1.6,1.0,3.0,.75,.1); A.caja('mad',0,2.05,1.75,2.6,.3,.07)
    for i in range(8): x=-1.1+i*.31; A.cilindro(['ver','roj','oro','azu'][i%4],x,2.0,1.82,.07,.3,8); A.cilindro(['ver','roj','oro','azu'][i%4],x,2.0,2.12,.03,.14,6)
    for x in(-.7,.5): A.cilindro('oro',x,1.45,1.1,.11,.24,10); A.cilindro('cre',x,1.45,1.34,.13,.08,10)
    palma(A,-3.7,2.4,0,4.6,1,-.22); palma(A,3.9,2.6,0,3.9,2,.28); palma(A,-12.0,2.0,0,3.6,3,-.10); palma(A,12.1,2.0,0,4.2,4,.08)
    totem(A,3.0,2.2,0,.95,0); totem(A,-8.6,1.9,0,.8,1)
    A.cilindro('mad',-2.9,1.9,0,.34,.8,12); A.cilindro('cue',-2.9,1.9,.2,.36,.07,12); A.cilindro('cue',-2.9,1.9,.55,.36,.07,12)
    for x in(-4.3,4.4,-12.2,-8.2,8.2,12.3): templo.antorcha(A,x,1.6,0,.95)
    for x,s in((-4.4,1),(-3.2,.8),(2.3,.8),(4.2,1),(-12.3,.9),(-8.6,.8),(8.5,.9),(12.2,1),(8.0,.7)): mata(A,x,1.2,0,s); A.cilindro('flo',x+.2,1.1,.3*s,.08,.05,7)
def geiser(A):
    n=6
    for i in range(n): A.barra('mad2' if i%2 else 'mad',(-.92,-.12+i*.26,-.13),(.92,-.12+i*.26,-.13),.13,10)
    [A.barra('cue',(x,-.3,-.13),(x,1.3,-.13),.05,6) for x in(-.6,.6)]; [A.cilindro('cue',x,-.12,-.29,.16,.06,10) for x in ()]
    A.caja('mad2',0,.45,-.03,1.84,1.5,.03)
    k=60; r=random.Random(3)
    for c,rr,y,m in((0,.46,.6,'agu'),(-.27,.13,.3,'esp'),(.2,.10,.28,'esp'),(.36,.07,.35,'esp'),(-.05,.05,.12,'esp')):
        p=(c,y,-.3)
        for i in range(k): z=-.3-(i+1)*.2; q=(c+.05*math.sin(i*.5+c*9),y,z); f=lambda i:rr*(1+.09*math.sin(i*.55+c*20)+i*.004); A.barra(m,p,q,f(i),14,f(i+1)); p=q
    for i in range(34): a=r.uniform(0,6.28); d=r.uniform(.25,.72); x=math.cos(a)*d; z=-.42-r.uniform(0,.35); A.barra('esp',(x,.25,z-.1),(x,.25,z+.1),r.uniform(.07,.16),8,.05)
def globo(A):
    A.caja('mad2',0,.35,-.14,3.12,1.3,.14); A.caja('mad',0,.33,-.24,2.96,1.2,.1); [A.caja('bam',-1.44+i*.24,-.27,-.62,.2,.06,.4) for i in range(13)]; A.caja('mad',0,-.28,-.7,3.0,.1,.1); A.caja('paj',0,.4,-.68,2.9,1.1,.44)
    [A.cilindro('cue',s*1.2,-.42,-1.05,.14,.4,9,r2=.17) for s in(-1,1)]
    cz=4.45; R=1.8; n=16; k=14
    pt=lambda i,j:(lambda t,a:(math.sin(t)*R*math.cos(a)*(1 if t<1.75 else 1-(t-1.75)*.12),.6+math.sin(t)*R*.8*math.sin(a),cz+math.cos(t)*R*(1 if t<1.57 else 1.12)))(j/k*2.62,i*2*math.pi/n/3)
    for j in range(k):
        for i in range(n*3): A.cara('roj' if (i//3)%2 else 'cre',[pt(i,j+1),pt(i+1,j+1),pt(i+1,j),pt(i,j)])
    for i in range(0,n*3,6): p=pt(i,k); A.barra('cue',p,(math.copysign(1.45,p[0]) if abs(p[0])>.2 else p[0]*2,.35 if p[1]>.6 else -.2,0),.028,5)
P={'i_casa':(casa,2960,1500,660),'i_geiser':(geiser,260,1180,20),'i_globo':(globo,420,780,640)}
if __name__=='__main__':
    S=int(sys.argv[2]) if len(sys.argv)>2 else 24; pct=int(sys.argv[3]) if len(sys.argv)>3 else 100
    for k in sys.argv[1].split(','): f,w,h,y=P[k]; pieza(k,f,w,h,y,mats,n=S,mundo=(.34,.52,.85,.8),luz=(40,-44,4.4,(1,.84,.62),1.5),pct=pct)
