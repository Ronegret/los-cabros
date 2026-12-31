import sys; sys.path.insert(0,'/home/user/b3'); from lib3 import *
import templo
def mats():
    M=templo.mats(); E=lambda n,c,**k:mat(n,c,.85,ruido=.30,esc=1.6,relieve=.5,**k)
    M|={'e0':E('e0',(.30,.075,.05)),'e1':E('e1',(.62,.15,.07)),'e2':E('e2',(.72,.36,.06)),'e3':E('e3',(.03,.33,.34)),'e4':E('e4',(.48,.09,.30)),'bla':mat('bla',(.80,.68,.52),.8,ruido=.2,esc=3,relieve=.3),'pis':mat('pis',(.42,.22,.12),.7,ruido=.25,esc=2),'ven':mat('ven',(.02,.01,0),luz=(1,.40,.07),fl=.72),'ven2':mat('ven2',(.02,.01,0),luz=(1,.55,.16),fl=.72),'mad':mat('mad',(.24,.10,.045),.75,ruido=.4,esc=3,relieve=.5),'met':mat('met',(.04,.035,.06),.4,.6),'bom':mat('bom',(.9,.7,.4),luz=(1,.60,.14),fl=1.1),'hie3':mat('hie3',(.06,.24,.05),.85,ruido=.3,esc=3),'hoj3':mat('hoj3',(.12,.40,.08),.7,ruido=.3,esc=3),'mac':mat('mac',(.50,.17,.07),.85,ruido=.2,esc=3),'flo':mat('flo',(.85,.08,.22),.6),'roj':mat('roj',(.68,.05,.04),.6),'cre':mat('cre',(.86,.74,.52),.7)}
    for i,c in enumerate(((.8,.07,.07),(.9,.55,.06),(.04,.5,.48),(.8,.15,.45),(.85,.78,.65))): M[f'b{i}']=mat(f'b{i}',c,.7)
    return M
def arco(A,x,y,z,w,h,luz,puerta=False):
    A.caja('bla',x,y+.01,z,w+.24,.14,h); A.barra('bla',(x,y+.05,z+h),(x,y-.07,z+h),w/2+.12,22); A.caja(luz,x,y-.04,z,w,.08,h); A.barra(luz,(x,y,z+h),(x,y-.09,z+h),w/2,22)
    A.caja('mad',x,y-.1,z,.07,.05,h+w/2-.03); [A.caja('mad',x,y-.1,z+q,w,.05,.06) for q in((h*.55,h) if not puerta else (h,))]; A.caja('bla',x,y-.12,z+h+w/2-.04,.2,.12,.24)
def farol(A,x,y,z): A.caja('met',x,y+.02,z+.28,.05,.3,.05); A.caja('met',x,y-.14,z+.2,.22,.22,.05); A.caja('bom',x,y-.14,z-.06,.16,.16,.26); A.caja('met',x,y-.14,z-.1,.2,.2,.04); luzp(x,y-.45,z,26,(1,.55,.2),.12)
def maceta(A,x,y,z,s=1):
    A.cilindro('mac',x,y,z,.15*s,.3*s,10,.2*s)
    for i in range(11): a=random.uniform(.3,2.84); l=random.uniform(.3,.62)*s; A.cara(random.choice(['hie3','hoj3']),[(x-.03,y,z+.28*s),(x+math.cos(a)*l*.55-.06,y-.04,z+.3*s+math.sin(a)*l*.7),(x+math.cos(a)*l,y-.02,z+.3*s+math.sin(a)*l),(x+math.cos(a)*l*.5+.06,y,z+.3*s+math.sin(a)*l*.5)])
    for i in range(3): A.cilindro('flo',x+random.uniform(-.25,.25)*s,y-.08,z+random.uniform(.5,.75)*s,.05,.06,7)
def cinta(A,x0,x1,z,y,p=.42,c=.16):
    n=round((x1-x0)/p); q=None
    for i in range(n+1):
        t=i/n; g=(t*max(1,round((x1-x0)/3)))%1; u=(x0+(x1-x0)*t,y,z-c*4*g*(1-g))
        if q: A.barra('met',q,u,.018,4)
        if i%2: A.cara(f'b{i//2%5}',[(u[0]-.15,y-.01,u[2]),(u[0],y-.02,u[2]-.34),(u[0]+.15,y-.01,u[2])])
        elif 0<i<n: A.cilindro('bom',u[0],y,u[2]-.17,.06,.13,8)
        q=u
NIV=[(4.3,2.4,3.3,'e1'),(3.2,4.8,2.45,'e2'),(4.3,7.2,3.3,'e3'),(1.8,9.6,1.4,'e4')]
def losa(A,w,z,prof=2.6):   # filo recto en y=-0,3: el canto claro es lo que se pisa
    A.caja('bla',0,-.3+prof/2,z-.2,2*w,prof,.2); A.caja('pis',0,-.3+prof/2+.12,z,2*w-.2,prof-.24,.008); A.caja('mad',0,-.24+prof/2,z-.32,2*w-.16,prof-.1,.12)
def casa(A):
    W=6.6; losa(A,W,0,3.6)
    y=1.55; z0=0
    for i,(w,h,b,c) in enumerate(NIV):
        z1=esc_z(h,-.3); H=z1-z0; A.caja(c,0,y+1.0,z0,2*b,2.0,H-.3); A.caja('bla',0,y+.96,z0,2*b+.1,2.0,.22); [A.caja('bla',s*(b-.12),y+.97,z0,.3,2.0,H-.3) for s in(-1,1)]; A.caja('bla',0,y+.92,z1-.52,2*b+.16,2.0,.14)
        n=[4,3,4,1][i]; sep=2*(b-.45)/n
        for q in range(n): x=(q-(n-1)/2)*sep; arco(A,x,y-.03,z0+.22,.82,.92,'ven' if (q+i)%3 else 'ven2',True)
        for q in range(n+1):
            x=(q-n/2)*sep
            if abs(x)<b-.3 or i==3: farol(A,x if i<3 else x*.80,y-.02,z0+1.25)
        for s in(-1,1): # columnas finas del balcón y ménsulas
            u=s*min(w-.22,(NIV[i-1][0] if i else 9)-.22); A.cilindro('bla',u,.35,z0,.085,H-.32,12); A.cilindro('bla',u,.35,z0,.14,.16,12); A.cilindro('bla',u,.35,z1-.48,.10,.16,12,.17)
            if w>b+.4: A.barra('mad',(s*b,.6,z1-.95),(s*(w-.35),.6,z1-.36),.055,6)
            maceta(A,s*(w-.62),1.0,z1,.9 if i<3 else .75)
        losa(A,w,z1); cinta(A,-w+.1,w-.1,z1-.3,-.27); z0=z1
    [maceta(A,s*u,1.7,0,1.15) for s in(-1,1) for u in(5.9,5.2)]
    # escenario y altavoces al fondo de la azotea
    for s in(-1,1): A.caja('met',s*4.35,2.2,0,.9,.7,1.7); [A.barra('mad',(s*4.35,1.86,q),(s*4.35,1.80,q),r,18) for q,r in((.5,.34),(1.2,.25))]; [A.barra('met',(s*4.35,1.81,q),(s*4.35,1.77,q),r,12) for q,r in((.5,.14),(1.2,.1))]
    for q in range(10): x=random.uniform(-2.8,2.8); A.cilindro('oro',x,random.uniform(1.1,1.35),.0,.001,.001,5)
    # la casona de abajo
    A.caja('e0',0,1.7,-10,2*W-.5,3.4,9.7); cinta(A,-W+.2,W-.2,-.36,-.32,.46,.2)
    for f in range(3):
        z=-3.35-f*2.9; A.caja('bla',0,-.06,z-.62,2*W-.3,.3,.16)
        for q in range(7):
            x=(q-3)*1.75; luz=['ven','ven2','osc'][(q*2+f*3)%5%3]; arco(A,x,-.02,z,.84,1.25,luz)
            A.caja('bla',x,-.3,z-.2,1.3,.55,.1); A.caja('met',x,-.55,z+.38,1.28,.04,.05); [A.caja('met',x-.6+g*.15,-.55,z-.1,.03,.03,.5) for g in range(9)]
            if (q+f)%2: maceta(A,x+.35,-.36,z-.1,.6)
        for q in range(8):
            if q in(0,7) or f==0: farol(A,(q-3.5)*1.75*(.985 if q in(0,7) else 1),-.03,z+1.35)
    [A.caja('bla',s*(W-.42),-.02,-10,.36,.2,9.66) for s in(-1,1)]
def grua(A):   # balcón de feria sobre mástil de celosía
    A.caja('bla',0,.35,-.16,2.32,1.3,.16); A.caja('pis',0,.4,0,2.16,1.14,.008); A.caja('roj',0,.35,-.30,2.2,1.2,.14)
    A.caja('mad',0,-.27,-.40,2.2,.06,.06); [A.caja('oro',-1.0+i*.2,-.29,-.92,.05,.05,.55) for i in range(11)]; A.caja('oro',0,-.29,-.96,2.2,.09,.08); cinta(A,-1.08,1.08,-1.0,-.32,.27,.05)
    s=.40; A.caja('roj',0,.45,-1.15,1.1,.9,.24)
    for i in range(20):
        z=-1.15-(i+1)*.8
        for a in(-s,s):
            for b in(.1,.85): A.barra('roj',(a,b,z),(a,b,z+.8),.07,6)
        A.barra('roj',(-s,.1,z),(s,.1,z+.8),.045,5); A.barra('roj',(s,.1,z),(-s,.1,z+.8),.045,5); A.caja('oro',0,.08,z,2*s+.16,.1,.09); [A.cilindro('bom',a,-.02,z+.34,.075,.13,9) for a in(-s,s)]
P={'s_casa':(casa,1560,2000,1080),'s_balcon':(grua,280,1720,20)}
if __name__=='__main__':
    S=int(sys.argv[2]) if len(sys.argv)>2 else 24; pct=int(sys.argv[3]) if len(sys.argv)>3 else 100
    for k in sys.argv[1].split(','): f,w,h,y=P[k]; pieza(k,f,w,h,y,mats,n=S,mundo=(.34,.34,.80,.80),luz=(38,-46,2.5,(.80,.80,1),1.5),pct=pct)
