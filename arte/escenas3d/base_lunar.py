import sys; sys.path.insert(0,'/home/user/b3'); from lib3 import *; from mathutils import noise
from tarima_club import mats as mc; V=lambda x,y,z=0:Vector((x,y,z))
def mats():
    M=mc(); M|={'cla':mat('cla',(.90,.91,.95),.55),'pan':mat('pan',(.60,.63,.72),.5,ruido=.08,esc=1),'pa2':mat('pa2',(.36,.39,.52),.5,ruido=.1,esc=1),'os':mat('os',(.07,.075,.14),.6),'nar':mat('nar',(.88,.27,.04),.6,ruido=.1,esc=2),'neg3':mat('neg3',(.02,.02,.04),.4),'ven':mat('ven',(.02,.01,0),luz=(1,.52,.14),fl=.85),'cia':mat('cia',(0,.02,.03),luz=(.05,.72,.95),fl=.95),'cib':mat('cib',(0,.02,.03),luz=(.55,.95,1),fl=1),'roc':mat('roc',(.25,.19,.36),.95,ruido=.4,esc=1.2,relieve=.5),'ro2':mat('ro2',(.15,.11,.25),.95,ruido=.4,esc=1.2,relieve=.5),'ro3':mat('ro3',(.36,.29,.47),.95,ruido=.3,esc=1.2,relieve=.4),'hoj':mat('hoj',(.08,.42,.12),.7,ruido=.4,esc=3),'mad':mat('mad',(.50,.25,.08),.7,ruido=.3,esc=3),'roj':mat('roj',(.70,.06,.05),.55),'vid':mat('vid',(.05,.20,.24),.15,luz=(.08,.42,.42),fl=.4)}; return M
def roca(A,x,w,z0,h,s,yc=1.3,d=1.5):
    """trozo de luna que flota: ancho arriba, acaba en puntas"""
    r=random.Random(s); n=22; L=7; ox=r.uniform(-.12,.12)*w; R=[]
    for k in range(L+1):
        t=k/L; e=max(.02,(1-t**1.7)*(1-.18*math.sin(t*9+s))); R.append([(x+ox*t+math.cos(a)*w/2*e*(1+r.uniform(-.10,.07)*(k>0)),yc+math.sin(a)*d*max(.1,e)*(1+r.uniform(-.12,.12)*(k>0)),z0-h*t+(r.uniform(-.22,.22) if 0<k<L else 0)) for a in[i*2*math.pi/n for i in range(n)]])
    for k in range(L):
        for i in range(n): j=(i+1)%n; m=r.choice(['roc','roc','ro3' if k<2 else 'roc','ro2']); a,b,c,q=R[k+1][i],R[k+1][j],R[k][j],R[k][i]; A.cara(m,[a,b,c]); A.cara(m,[a,c,q])
    A.cara('ro3',R[0])
    for i in range(int(w*1.1)): u=x+r.uniform(-.42,.42)*w; t=abs(u-x)/(w/2); zz=z0-h*(1-t**2)**.55*r.uniform(.2,.6); q=r.uniform(.10,.24); y=yc-d*math.sqrt(max(.05,1-t*t))*math.sqrt(max(.1,1-((z0-zz)/h)**1.7))-.02; A.barra('ro2',(u,y+.12,zz),(u,y-.05,zz),q,12,q*.8)
def losa(A,x0,x1,z,p=2.6,g=.42,naranja=True,y0=-.3):
    x,w=(x0+x1)/2,x1-x0; A.caja('cla',x,y0+p/2,z-.10,w,p,.10); A.caja('pan',x,y0+p/2+.03,z-g,w-.06,p,g-.10); n=max(1,round(w/1.25)); [A.caja('os',x0+w*i/n,y0+.02,z-g,.035,.05,g-.1) for i in range(1,n)]; A.caja('pa2',x,y0+p/2+.1,z-g-.12,w-.3,p-.2,.12)
    if naranja: [A.cara('nar',[(e+s*.05,y0+.02,z-g+.02),(e+s*.55,y0+.02,z-g+.02),(e+s*.72,y0+.02,z-.12),(e+s*.22,y0+.02,z-.12)][::1 if s>0 else -1]) for e,s in((x0,1),(x1,-1))]
def baliza(A,x,y,z,h=.7,m='ven'): A.barra('os',(x,y,z),(x,y,z+h),.05,8); A.cilindro('os',x,y,z+h,.13,.06,12); A.cilindro(m,x,y,z+h+.06,.1,.17,12,.07)
def propulsor(A,x,y,z,r=.34):
    A.cilindro('os',x,y,z-.32,r*1.15,.34,18,r*.8); A.cilindro('cia',x,y,z-.95,.02,.63,16,r*.95); A.cilindro('cib',x,y-.2,z-.72,.02,.40,14,r*.5)
def barril(A,x,y,z,s=.5): A.cilindro('mad',x,y,z,.36*s*1.3,.5*s,16,.44*s*1.3); A.cilindro('mad',x,y,z+.5*s,.44*s*1.3,.5*s,16,.36*s*1.3); [A.cilindro('met',x,y,z+q*s,.45*s*1.3,.08*s,16) for q in(.14,.46,.8)]
def lupulo(A,x,y,z,h,s):
    r=random.Random(s); A.barra('mad',(x,y,z),(x,y,z+h),.03,5)
    for i in range(int(h*17)): a=r.uniform(0,6.28); u=z+.1+r.random()*(h-.1); q=.10+.16*(1-(u-z)/h); c=V(x+math.cos(a)*q,y+math.sin(a)*q*.7-.05,u); l=r.uniform(.09,.16); A.cara('hoj',[tuple(c+V(-l,0,0)),tuple(c+V(0,-.03,-l*.7)),tuple(c+V(l,0,0)),tuple(c+V(0,-.03,l*.8))])
def casa(A):
    roca(A,0,10.7,-.45,7.4,3,1.5,1.75); losa(A,-6.2,6.2,0,3.6,.5); [propulsor(A,x,-.1,-.62,.36) for x in(-4.7,4.7)]
    [A.barra('cia',(x,-.3,-.27),(x,-.33,-.27),.07,12) for x in(-3.1,-1.2,1.2,3.1)]
    # módulo central: la azotea se pisa a 200
    z=esc_z(4,-.3); A.caja('pan',0,1.5,0,3.5,2.0,z-.4); A.caja('pa2',0,.49,.0,3.5,.05,.35); [A.caja('os',x,.49,.35,.06,.05,z-.8) for x in(-1.72,1.72)]; A.caja('nar',0,.485,z-.98,3.5,.04,.16); losa(A,-1.9,1.9,z,2.7,.40)
    for x in(-1.15,1.15): A.barra('os',(x,.55,2.15),(x,.42,2.15),.42,24); A.barra('ven',(x,.5,2.15),(x,.40,2.15),.33,24); A.caja('os',x,.39,2.12,.66,.02,.05); A.caja('os',x,.39,1.82,.05,.02,.66)
    A.caja('os',0,.47,0,1.16,.1,1.82); A.barra('os',(0,.52,1.82),(0,.42,1.82),.58,24); A.caja('nar',0,.42,0,.96,.06,1.76); A.barra('nar',(0,.5,1.76),(0,.384,1.76),.478,24); A.barra('ven',(0,.5,1.72),(0,.36,1.72),.26,18); A.caja('os',0,.38,0,.04,.03,1.4); A.barra('met',(-.22,.38,.95),(-.22,.30,.95),.09,12)
    luzp(0,-.6,1.4,14,(1,.6,.25),.2)
    # antena y parabólica sobre la azotea, detrás
    A.barra('met',(1.35,1.9,z),(1.35,1.9,z+1.9),.05,8); A.cilindro('ven',1.35,1.9,z+1.9,.09,.18,12); [A.barra('met',(1.35-.3+i*.05,1.9,z+.9+i*.35),(1.35+.3-i*.05,1.9,z+.9+i*.35),.03,6) for i in range(3)]
    A.barra('os',(-1.25,1.8,z),(-1.25,1.8,z+.6),.09,8); C=V(-1.25,1.55,z+1.05); B=Matrix.Rotation(-.6,3,'Y')@Matrix.Rotation(1.0,3,'X'); G=lambda a,r:tuple(C+B@V(math.cos(a)*r,math.sin(a)*r,(r/.72)**2*.24))
    for k in range(4):
        for i in range(24): a,b=i*.2618,(i+1)*.2618; A.cara('cla',[G(a,.72*k/4),G(b,.72*k/4),G(b,.72*(k+1)/4),G(a,.72*(k+1)/4)])
    A.barra('nar',tuple(C),tuple(C+B@V(0,0,.62)),.035,6)
    # invernadero de lúpulo a la izquierda y depósitos a la derecha
    x=-4.15; A.cilindro('pan',x,1.7,0,1.42,.34,36); r=1.32; F=lambda a,e:(x+math.cos(a)*r*math.cos(e),1.7+math.sin(a)*r*math.cos(e),.34+math.sin(e)*r*1.05); n=20; m=6
    for k in range(m):
        for i in range(n):
            a,b,e,g=i*2*math.pi/n,(i+1)*2*math.pi/n,k*math.pi/2/m,(k+1)*math.pi/2/m
            if math.sin(a+.1)>-.05: A.cara('vid',[F(b,e),F(a,e),F(a,g),F(b,g)])
            if i%2==0 and math.sin(a)<=.05: A.barra('cla',F(a,e),F(a,g),.035,6)
    [A.barra('cla',F(i*2*math.pi/n,q),F((i+1)*2*math.pi/n,q),.035,6) for q in(.02,.55,1.05) for i in range(n//2,n)]; [lupulo(A,x+q,1.35+.3*(i%2),.34,h,i) for i,(q,h) in enumerate(((-.85,.75),(-.45,1.1),(0,1.25),(.45,1.1),(.85,.75)))]; luzp(x,1.0,.9,16,(.6,1,.7),.3)
    for i,x in enumerate((3.05,4.15)): A.cilindro('pan',x,1.7,.12,.5,1.75-.35*i,24); [A.cilindro('pan',x,1.7,1.87-.35*i+.06*k*2,.5*math.sqrt(max(0,1-(k/4)**2)),.12,24,.5*math.sqrt(max(0,1-((k+1)/4)**2))+.01) for k in range(4)]; A.cilindro('nar',x,1.7,.55,.515,.14,24); A.cilindro('nar',x,1.7,1.25,.515,.10,24); [A.barra('os',(x+q,1.5,0),(x+q,1.5,.2),.06,6) for q in(-.35,.35)]; A.barra('os',(x,1.2,1.0),(x,1.14,1.0),.13,14); A.barra('cla',(x,1.15,1.0),(x,1.1,1.0),.10,14)
    A.barra('met',(3.05,1.35,.4),(4.15,1.35,.4),.05,8); barril(A,5.15,1.3,0,.62); barril(A,5.6,1.7,0,.62); barril(A,5.38,1.5,.62,.62); baliza(A,-5.85,1.0,0,.8); baliza(A,5.98,.8,0,.6,'cia')
    # casco y banderín
    A.barra('met',(-2.45,1.4,0),(-2.45,1.4,2.3),.04,8); A.cara('roj',[(-2.42,1.4,2.25),(-2.42,1.4,1.65),(-1.95,1.35,1.75),(-1.95,1.35,2.15)])
    # islotes: pistas de aterrizaje
    z=esc_z(1.8,-.3)
    for s in(-1,1):
        x=s*9.1; roca(A,x,2.8,z-.4,3.5,11+s,1.0,1.15); losa(A,x-1.7,x+1.7,z,2.7,.46); A.barra('cia',(x,-.3,z-.27),(x,-.33,z-.27),.07,12); baliza(A,x+s*1.45,1.6,z,1.0); propulsor(A,x,-.28,z-.55,.30)
    x=-9.1; A.caja('os',x+.35,1.6,z+.18,1.3,.7,.14); A.caja('cla',x+.35,1.6,z+.32,1.2,.66,.22); A.caja('nar',x+.15,1.6,z+.54,.6,.6,.34); A.barra('os',(x+.75,1.6,z+.5),(x+.95,1.6,z+1.0),.035,6); [(A.barra('os',(x+q,1.22,z+.2),(x+q,1.08,z+.2),.2,16),A.barra('cla',(x+q,1.1,z+.2),(x+q,1.05,z+.2),.09,12)) for q in(-.1,.35,.8)]
    x=9.1; A.caja('pa2',x-.55,1.6,z,.9,.7,.62); A.caja('nar',x-.55,1.24,z+.24,.9,.02,.14); A.caja('pan',x-.4,1.6,z+.62,.6,.5,.44); A.caja('pa2',x+.4,1.7,z,.7,.6,.5)
def disco(A):
    losa(A,-1.4,1.4,0,2.0,.30); A.cilindro('pa2',0,.7,-.62,.55,.24,24,1.05); propulsor(A,0,.35,-.6,.42); [A.barra('cib',(x,-.28,-.2),(x,-.33,-.2),.06,12) for x in(-.45,0,.45)]; [baliza(A,s*1.2,1.35,0,.30,'cia') for s in(-1,1)]
def nave(A):
    losa(A,-1.68,1.68,0,1.8,.24); A.prisma('os',[(-.2,-.05),(.2,-.05),(.2,1),(-.2,1)],-.3,-.2)
    P=[(-1.75,-.42),(1.35,-.42),(2.05,-.78),(2.15,-1.02),(1.75,-1.32),(-1.45,-1.32),(-1.85,-1.05)]; A.cara('pan',[(x,-.2,z) for x,z in P][::-1]); n=len(P); [A.cara('pan' if i!=3 else 'pa2',[(P[i][0],-.2,P[i][1]),(P[(i+1)%n][0],-.2,P[(i+1)%n][1]),(P[(i+1)%n][0],1.2,P[(i+1)%n][1]),(P[i][0],1.2,P[i][1])]) for i in range(n)]; A.caja('os',0,.5,-.44,2.6,1.2,.2)
    A.cara('cia',[(1.05,-.22,-.86),(1.98,-.22,-.86),(1.36,-.22,-.52),(1.05,-.22,-.52)]); A.cara('nar',[(-1.8,-.22,-1.10),(2.0,-.22,-1.10),(2.1,-.22,-.97),(-1.83,-.22,-.97)]); [(A.barra('os',(x,-.18,-.70),(x,-.24,-.70),.17,18),A.barra('ven',(x,-.18,-.70),(x,-.27,-.70),.12,18)) for x in(-1.2,-.7,-.2,.3)]
    A.caja('os',-1.98,.4,-1.12,.3,.8,.5); A.barra('cia',(-2.12,.2,-.87),(-2.62,.2,-.87),.20,14,.01); [propulsor(A,x,.2,-1.28,.22) for x in(-.9,.9)]
P={'l_casa':(casa,2300,1660,700),'l_disco':(disco,360,300,70),'l_nave':(nave,600,320,50)}
if __name__=='__main__':
    S=int(sys.argv[2]) if len(sys.argv)>2 else 24; pct=int(sys.argv[3]) if len(sys.argv)>3 else 100
    for k in sys.argv[1].split(','): f,w,h,y=P[k]; pieza(k,f,w,h,y,mats,n=S,mundo=(.42,.44,.92,.85),luz=(40,-46,3.2,(1,.95,.88),1.),pct=pct)
