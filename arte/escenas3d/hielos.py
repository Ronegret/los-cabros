import sys; sys.path.insert(0,'/home/user/b3'); from lib3 import *; from mathutils import noise
from tarima_club import mats as mc; V=lambda x,y,z=0:Vector((x,y,z))
def mats():
    M=mc(); M|={'nie':mat('nie',(.88,.92,.97),.85,ruido=.05,esc=1.5,relieve=.25),'nis':mat('nis',(.50,.68,.88),.85,ruido=.1,esc=1.5),'h1':mat('h1',(.34,.68,.85),.22,ruido=.18,esc=.8,relieve=.15),'h2':mat('h2',(.20,.52,.76),.22,ruido=.18,esc=.8,relieve=.15),'h3':mat('h3',(.11,.36,.64),.25,ruido=.2,esc=.8,relieve=.15),'h4':mat('h4',(.06,.21,.46),.3,ruido=.2,esc=.8),'bri':mat('bri',(.1,.5,.7),luz=(.10,.62,.90),fl=.55),'mad':mat('mad',(.32,.15,.065),.8,ruido=.4,esc=3,relieve=.5),'mad2':mat('mad2',(.56,.32,.14),.75,ruido=.3,esc=3,relieve=.4),'nar':mat('nar',(.88,.24,.03),.65,ruido=.12,esc=2),'na2':mat('na2',(.60,.12,.03),.7),'roj':mat('roj',(.66,.05,.04),.6),'cre':mat('cre',(.86,.78,.66),.7),'neg3':mat('neg3',(.03,.03,.05),.5),'pic':mat('pic',(.90,.45,.05),.5),'ven':mat('ven',(.02,.01,0),luz=(1,.50,.12),fl=.8),'cab':mat('cab',(.05,.04,.07),.6)}; return M
def nieve(A,x0,x1,z,p,y0=-.3,g=.2):
    """capa de nieve: arriba plana y clara (se pisa), por delante cae a goterones"""
    x,w=(x0+x1)/2,x1-x0; A.caja('nie',x,y0+p/2,z-g,w,p,g); A.caja('nis',x,y0+p/2+.03,z-g-.1,w-.1,p,.1); u=x0
    while u<x1-.05:
        a=min(random.uniform(.28,.6),x1-u); h=random.uniform(.05,.24); n=6; A.cara('nie',[(u,y0-.012,z-.05)]+[(u+a*i/n,y0-.012,z-g-h*math.sin(math.pi*i/n)**.7) for i in range(n+1)]+[(u+a,y0-.012,z-.05)]); u+=a
def carambano(A,x,y,z,l,r=.07): A.barra('h1',(x,y,z),(x+.01,y,z-l),r,7,.006)
def muro(A,x0,x1,z0,z1,y,d,s=0,cae=0.):
    """pared de hielo a facetas; cae: cuánto se mete hacia dentro abajo"""
    r=random.Random(int(s*10)+7); X=[x0]
    while X[-1]<x1-.35: X.append(min(x1,X[-1]+r.uniform(.35,.95)))
    X[-1]=x1; Z=[z1]; 
    while Z[-1]>z0+.8: Z.append(max(z0,Z[-1]-r.uniform(.9,1.9)))
    Z[-1]=z0; cx=(x0+x1)/2; f=lambda i,j:(cx+(X[i]-cx)*(1-cae*((z1-Z[j])/(z1-z0))**1.2)+(r.uniform(-.13,.13) if 0<j<len(Z)-1 and 0<i<len(X)-1 else 0),y+r.uniform(0,.45)+(.25 if j else 0),Z[j]+(r.uniform(-.25,.25) if 0<j<len(Z)-1 else 0)); G=[[f(i,j) for i in range(len(X))] for j in range(len(Z))]
    for j in range(len(Z)-1):
        for i in range(len(X)-1):
            a,b,c,e=G[j+1][i],G[j+1][i+1],G[j][i+1],G[j][i]; q=(z1-(a[2]+c[2])/2)/max(6,z1-z0); pal=['h1','h2','h2','h3','h3','h4','h4']; k=lambda:pal[max(0,min(6,int(q*5+r.uniform(0,2.2))))]
            if r.random()<.5: A.cara(k(),[a,b,c]); A.cara(k(),[a,c,e])
            else: A.cara(k(),[a,b,e]); A.cara(k(),[b,c,e])
    A.caja('h3',cx,y+d/2+.5,z0+(z1-z0)*(0 if not cae else .5),(x1-x0)*(1 if not cae else .8)-.05,d,(z1-z0)*(1 if not cae else .5)-.02)
def pinguino(A,x,y,z,s=.5,m=1):
    A.barra('neg3',(x,y,z+.08*s),(x,y,z+.95*s),.34*s,14,.27*s); A.cilindro('neg3',x,y,z+.95*s,.27*s,.22*s,14,.24*s); A.cilindro('neg3',x,y,z+1.17*s,.24*s,.12*s,14,.1*s); A.barra('cre',(x+m*.03*s,y-.17*s,z+.14*s),(x+m*.03*s,y-.17*s,z+.86*s),.24*s,14,.17*s); A.barra('pic',(x+m*.1*s,y-.2*s,z+1.08*s),(x+m*.36*s,y-.26*s,z+1.03*s),.07*s,8,.01); [A.caja('cre',x+q*.1*s+m*.05*s,y-.26*s,z+1.12*s,.07*s,.04,.08*s) for q in(-1,1)]; [A.caja('pic',x+q*.14*s,y-.24*s,z,.2*s,.3*s,.08*s) for q in(-1,1)]; [A.barra('neg3',(x+q*.31*s,y-.05,z+.85*s),(x+q*.48*s,y-.08,z+.32*s),.09*s,6,.03*s) for q in(-1,1)]
def muneco(A,x,y,z,s=1):
    for q,r in((.42,.46),(1.05,.34),(1.52,.25)): [A.cilindro('nie',x,y,z+q*s+r*s*(-1+i*.2),r*s*math.sqrt(max(.0,1-(-1+i*.2)**2))+.001,r*s*.2,18,r*s*math.sqrt(max(0,1-(-1+(i+1)*.2)**2))+.001) for i in range(10)]
    A.barra('nar',(x,y-.22*s,z+1.5*s),(x+.1,y-.55*s,z+1.46*s),.06*s,8,.005); [A.barra('neg3',(x+q*.09*s,y-.2*s,z+1.6*s),(x+q*.09*s,y-.27*s,z+1.6*s),.035*s,8) for q in(-1,1)]; A.cilindro('roj',x,y,z+1.24*s,.33*s,.13*s,16); A.caja('roj',x+.16*s,y-.33*s,z+.92*s,.14*s,.05,.36*s); A.cilindro('neg3',x,y,z+1.72*s,.34*s,.04*s,16); A.cilindro('neg3',x,y,z+1.75*s,.22*s,.3*s,16); [A.barra('mad',(x+q*.3*s,y,z+1.12*s),(x+q*.72*s,y-.1,z+1.4*s),.03*s,5) for q in(-1,1)]
def casa(A):
    muro(A,-9.8,9.8,-10,-.2,-.12,3,1,.14); nieve(A,-10,10,0,4.6)
    # cueva azul con barriles congelados, y carámbanos bajo el alero
    for x in range(-24,25): random.random()<.8 and carambano(A,x*.4+random.uniform(-.1,.1),-.2,-.28,random.uniform(.25,1.0),random.uniform(.05,.09))
    # terrazas de la derecha: hielo oscuro detrás, canto de nieve muy claro
    Z=[0]+[esc_z(h,-.3) for h in(2.1,4.2,6.3)]; T=[(.4,10),(3.0,9.8),(5.8,9.4)]
    for i,(a,b) in enumerate(T):
        muro(A,a+.12,b-.12,Z[i],Z[i+1]-.16,.05+.1*i,2.6,3+i); nieve(A,a,b,Z[i+1],3.0-i*.2)
        u=a+.3
        while u<b-.2: random.random()<.7 and carambano(A,u,-.17,Z[i+1]-.24,random.uniform(.15,.6),.05); u+=random.uniform(.25,.5)
    # puerta de la cueva-nevera en la primera terraza
    x=2.0; A.barra('h4',(x,.12,.62),(x,-.02,.62),.66,22); A.caja('h4',x,.065,0,1.32,.14,.62); A.barra('bri',(x,.05,.62),(x,-.05,.62),.52,22); A.caja('bri',x,.015,0,1.04,.1,.62); [A.cilindro('mad2',x+q,-.02+.1,.0+h,.2,.42,12) for q,h in((-.22,0),(.22,0),(0,.42))]; [A.cilindro('met',x+q,-.02+.1,h+.08+k*.22,.215,.05,12) for q,h in((-.22,0),(.22,0),(0,.42)) for k in(0,1)]; luzp(x,-.5,.7,16,(.3,.8,1),.2)
    # refugio de la izquierda: plataforma de madera nevada con tienda debajo
    zp=esc_z(2.2,-.3); a,b=-8.0,-5.0; nieve(A,a,b,zp,1.9,g=.14); A.caja('mad2',-6.5,.62,zp-.42,2.9,1.7,.2); [A.cilindro('mad',x,y,0,.09,zp-.4,10) for x in(-7.75,-5.25) for y in(.0,1.4)]; [A.barra('mad',(s*1.25-6.5,.0,zp-1.0),(s*.7-6.5,.0,zp-.42),.05,6) for s in(-1,1)]
    x=-6.5; A.cara('nar',[(x-1.0,.35,0),(x,.35,1.45),(x,1.6,1.45),(x-1.0,1.6,0)]); A.cara('na2',[(x+1.0,.35,0),(x+1.0,1.6,0),(x,1.6,1.45),(x,.35,1.45)]); A.cara('nar',[(x-1.0,.36,0),(x+1.0,.36,0),(x,.36,1.45)]); A.cara('ven',[(x-.34,.33,0),(x+.34,.33,0),(x,.33,1.0)]); luzp(x,-.2,.5,14,(1,.55,.2),.15); A.barra('mad',(x,.3,1.3),(x,.3,1.6),.03,5)
    # detrás, sin pisarse: cabaña de la base, muñeco, pingüinos, banderines, trineo
    x=-1.9; A.caja('roj',x,3.0,0,3.0,1.8,1.7); [A.caja('na2',x,2.08,.1+q*.28,3.0,.02,.03) for q in range(6)]; [A.cara('nie',Q) for Q in([(x-1.8,1.8,1.65),(x+1.8,1.8,1.65),(x+1.8,3,2.6),(x-1.8,3,2.6)],[(x-1.8,1.8,1.5),(x+1.8,1.8,1.5),(x+1.8,1.8,1.65),(x-1.8,1.8,1.65)])]; A.caja('mad',x,2.04,0,.62,.1,1.2); [(A.caja('cre',x+s*.95,2.04,.62,.66,.1,.66),A.caja('ven',x+s*.95,1.98,.68,.52,.06,.54),A.caja('cre',x+s*.95,1.94,.68,.05,.05,.54)) for s in(-1,1)]; A.cilindro('met',x+.9,3.0,2.3,.14,.9,10); luzp(x,1.3,1.0,34,(1,.55,.2),.2)
    muneco(A,-4.1,1.5,0,.85); pinguino(A,-9.1,1.2,0,.75); pinguino(A,-8.5,1.5,0,.6,-1); pass; pinguino(A,3.75,1.0,Z[2],.6); pinguino(A,1.1,1.1,Z[1],.62); pinguino(A,2.0,1.3,Z[1],.52,-1); pinguino(A,8.6,1.2,Z[3],.7,-1)
    A.barra('met',(6.4,1.5,Z[3]),(6.4,1.5,Z[3]+2.0),.04,8); A.cara('roj',[(6.44,1.5,Z[3]+1.95),(7.3,1.45,Z[3]+1.8),(7.1,1.45,Z[3]+1.62),(7.3,1.45,Z[3]+1.42),(6.44,1.5,Z[3]+1.4)]); A.caja('cre',6.78,1.43,Z[3]+1.56,.2,.02,.24); A.cilindro('oro',6.4,1.5,Z[3]+2.0,.07,.1,10)
def cabina(A):
    nieve(A,-1.24,1.24,0,1.6,g=.12); A.caja('met',0,.5,-.3,2.44,1.5,.18); A.prisma('nar',[(-1.0,-.15),(1.0,-.15),(1.12,.05),(1.12,1.0),(-1.12,1.0),(-1.12,.05)],-1.75,-.3); A.caja('na2',0,.4,-1.95,2.1,1.0,.2); [A.caja('cri' if 0 else 'neg3',x,-.17,-1.05,.56,.05,.58) for x in(-.64,0,.64)]; [A.caja('ven',x,-.2,-1.0,.46,.04,.48) for x in(-.64,0,.64)]; A.caja('cre',0,-.17,-1.42,2.0,.04,.1)
    A.caja('met',0,1.35,-.2,.26,.2,3.4); A.barra('cab',(-1.9,1.35,3.25),(1.9,1.35,3.25),.05,8); [A.barra('met',(x,1.45,3.18),(x,1.15,3.18),.17,16) for x in(-.4,.4)]; A.caja('met',0,1.3,3.0,1.1,.14,.14)
def pilar(A):
    nieve(A,-1.16,1.16,0,1.7,g=.18); muro(A,-1.02,1.02,-13.4,-.2,-.05,1.3,9); [carambano(A,x*.22,-.18,-.28,random.uniform(.2,.8),.055) for x in range(-5,6)]
    for i in range(9): z=-1.6-i*1.35; s=1 if i%2 else -1; A.barra('h1',(s*.85,.25,z),(s*(1.15+random.random()*.12),.1,z+.75),.2,6,.02)
P={'g_casa':(casa,2160,1860,1010),'g_cabina':(cabina,420,600,360),'g_pilar':(pilar,300,1340,20)}
if __name__=='__main__':
    S=int(sys.argv[2]) if len(sys.argv)>2 else 24; pct=int(sys.argv[3]) if len(sys.argv)>3 else 100
    for k in sys.argv[1].split(','): f,w,h,y=P[k]; pieza(k,f,w,h,y,mats,n=S,mundo=(.42,.58,.90,.85),luz=(42,-46,3.0,(.92,.95,1),1.5),pct=pct)
