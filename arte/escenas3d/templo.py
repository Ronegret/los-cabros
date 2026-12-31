import sys; sys.path.insert(0,'/home/user/b3'); from lib3 import *
def mats():
    return {'sil':piedra('sil',(.46,.25,.115)),'sil2':piedra('sil2',(.33,.165,.08),1.0,.42),'lab':mat('lab',(.66,.45,.245),.85,ruido=.22,esc=1.4,relieve=.35),'gra':mat('gra',(.62,.40,.20),.9,ruido=.3,esc=1.5,relieve=.4),'osc':mat('osc',(.13,.075,.05),.95,ruido=.4),'are':mat('are',(.80,.54,.27),.95,ruido=.14,esc=1.2,relieve=.25),'tur':mat('tur',(.03,.36,.36),.5,ruido=.35,esc=2.5),'gra2':mat('gra2',(.62,.10,.05),.7,ruido=.25,esc=2),'oro':mat('oro',(.85,.50,.10),.32,.8,ruido=.2,esc=2),'bro':mat('bro',(.22,.12,.06),.45,.6),'fue':mat('fue',(.02,.01,0),luz=(1,.17,.008),fl=.8),'fue2':mat('fue2',(.02,.01,0),luz=(1,.48,.05),fl=.95),'pis':piedra('pis',(.50,.30,.145),1.5,1.0,.03,.3,.3),'tel':mat('tel',(.55,.05,.035),.8,ruido=.25,esc=2),'ver':mat('ver',(.09,.26,.05),.8,ruido=.5,esc=2)}
def bloque(A,x0,x1,z0,z1,y,d,b=.12,m='sil'):
    """muro con talud: arriba en y, abajo sale b"""
    P=[(x0-b,y-b),(x1+b,y-b),(x1+b,y+d),(x0-b,y+d)]; Q=[(x0,y),(x1,y),(x1,y+d),(x0,y+d)]
    for i in range(4): j=(i+1)%4; l=math.dist(P[i],P[j]); A.cara(m,[(*P[i],z0),(*P[j],z0),(*Q[j],z1),(*Q[i],z1)],[(P[i][0]+i*3,z0),(P[i][0]+i*3+l,z0),(P[i][0]+i*3+l,z1),(P[i][0]+i*3,z1)])
    A.cara('gra',[(*q,z1) for q in Q])
def glifo(A,k,x,z,y,e=1,m='osc'):
    a=lambda u,v,w,h,mm=m:A.caja(mm,x+u*e,y,z+v*e,w*e,.07,h*e); l=lambda p,q,r=.045:A.barra(m,(x+p[0]*e,y,z+p[1]*e),(x+q[0]*e,y,z+q[1]*e),r*e,4)
    if k==0: a(-.08,0,.44,.58); a(.24,.36,.2,.08); a(.31,.14,.07,.3); a(.24,.1,.2,.08); [A.caja('lab',x+(u-.08)*e,y-.01,z+.56*e,.2*e,.08,(.17 if u else .23)*e) for u in(-.17,0,.17)]; [a(u-.08,.08,.05,.4,'lab' if m=='osc' else 'bro') for u in(-.1,.1)]  # jarra
    elif k==1:
        A.barra(m,(x,y+.03,z+.38*e),(x,y-.04,z+.38*e),.19*e,14)
        for i in range(8): t=i*math.pi/4; l((math.cos(t)*.25,.38+math.sin(t)*.25),(math.cos(t)*.37,.38+math.sin(t)*.37))
    elif k==2: [l((-.38+i*.19,.12+(i%2)*.17+j*.24),(-.19+i*.19,.12+((i+1)%2)*.17+j*.24)) for i in range(4) for j in range(2)]
    elif k==3: l((-.38,.38),(0,.6)); l((0,.6),(.38,.38)); l((.38,.38),(0,.16)); l((0,.16),(-.38,.38)); A.barra(m,(x,y+.03,z+.38*e),(x,y-.04,z+.38*e),.1*e,10)
    elif k==4: [l((math.cos(t)*r1,.38+math.sin(t)*r1),(math.cos(t+.5)*r1,.38+math.sin(t+.5)*r1)) for r1,ts in((.34,12),(.15,12)) for t in [q*.5236 for q in range(ts)]]
    else: a(0,0,.26,.42); a(0,.42,.12,.24); a(0,.64,.17,.07)   # botella
def antorcha(A,x,y,z,h=1.1,l=1):
    A.cilindro('bro',x,y,z,.05,h,8); A.cilindro('oro',x,y,z+h-.06,.09,.2,10,r2=.2); 
    for i in range(5): u=random.uniform(-.09,.09); A.barra('fue',(x+u,y,z+h+.1),(x+u*1.7+random.uniform(-.06,.06),y,z+h+.3+random.uniform(.12,.3)),.1,7,.01)
    A.barra('fue2',(x,y-.05,z+h+.1),(x,y-.05,z+h+.38),.07,7,.01)
    if l: luzp(x,y-.35,z+h+.35,75,(1,.50,.18),.2)
def columna(A,x,y,z,h,r=.34,rota=False):
    A.cilindro('gra',x,y,z,r*1.35,.22,18); k=int(h/.55)
    for i in range(k): A.cilindro('lab' if i%4==3 else 'gra',x+random.uniform(-.015,.015),y,z+.22+i*(h-.5)/k,r*(1-.1*i/k),(h-.5)/k-.02,18,r2=r*(1-.1*(i+1)/k))
    if not rota: A.cilindro('tur',x,y,z+h-.28,r*.95,.12,18); A.cilindro('lab',x,y,z+h-.16,r*1.0,.2,18,r2=r*1.55); A.caja('lab',x,y,z+h+.04,r*3.1,r*3.1,.14)
def arena(A,x,y,z,w,h,d=.6):
    n=12; T=[(x-w+2*w*i/n,y+d,z+h*max(0,math.cos((i/n-.5)*math.pi))**1.4*(1+.15*math.sin(i*2.3))) for i in range(n+1)]
    for i in range(n): A.cara('are',[(T[i][0],y-.02,z+.004),(T[i+1][0],y-.02,z+.004),T[i+1],T[i]])
NIV=[(8.6,2.1),(6.3,4.2),(4.0,6.3),(1.7,8.4)]
def casa(A):
    W=11.2; Y=[-.3]+[.55+i*.85 for i in range(4)]; Z=[0]+[esc_z(h,Y[i+1]) for i,(w,h) in enumerate(NIV)]
    # explanada: el canto claro es lo que se pisa
    A.caja('lab',0,3.7,-.26,2*W,8,.26); A.caja('pis',0,3.9,0,2*W-.4,7.8,.006); A.caja('gra',0,3.75,-.5,2*W-.3,7.8,.26); bloque(A,-W+.35,W-.35,-10,-.5,.0,7,.0,'sil2'); A.caja('tur',0,-.03,-.86,2*W-.7,.12,.12); A.caja('lab',0,-.05,-1.02,2*W-.7,.16,.12)
    for i in range(-5,6):
        if i: glifo(A,(i*5+3)%6,i*1.9,-2.0,-.03,1.05)
    for i in range(-6,7):
        x=i*1.72; A.caja('sil',x,-.1,-10,.5,.3,7.6); A.caja('lab',x,-.12,-2.62,.66,.4,.2); A.caja('tur',x,-.13,-2.75,.6,.4,.1)
        if i<6: A.caja('osc',x+.86,.0,-10,.98,.12,6.3); A.cilindro('osc',x+.86,.0,-3.7,.49,.06,16)
    A.caja('lab',0,-.1,-2.42,2*W-.6,.42,.16)
    for i in(-5,-3,2,4): antorcha(A,i*1.72+.86,-.28,-5.4,.7)
    # pirámide escalonada
    for i,(w,h) in enumerate(NIV):
        y=Y[i+1]; z0,z1=Z[i],Z[i+1]; bloque(A,-w+.14,w-.14,z0,z1-.3,y+.08,4.1,.14,'sil' if i%2==0 else 'sil2'); A.caja('gra',0,y+2.15,z1-.36,2*w-.12,4.2,.18); A.caja('tur',0,y+2.13,z1-.44,2*w-.2,4.2,.08); A.caja('lab',0,y+2.05,z1-.2,2*w,4.2,.2); A.caja('pis',0,y+2.2,z1,2*w-.36,3.9,.006); H=z1-z0
        n=int((w-1.3)/1.25)
        if i<3:
            for q in range(1,n+1):
                for s in(-1,1):
                    u=1.05+q*1.16
                    if u<w-1.05 and not(i==0 and abs(u-4.75)<.9): glifo(A,(q*2+i+(s>0))%6,s*u,z0+.5,y-.02,1.05)
        for s in(-1,1): A.caja('lab',s*(w-.32),y+.02,z0,.5,.3,H-.34); A.caja('gra',s*(w-.32),y-.04,z0,.62,.36,.22)
        # escalinata del centro
        if i<3:
            k=9
            for q in range(k): A.caja('lab' if q%2 else 'gra',0,y+.02-.42*(1-q/k),z0+q*(H-.18)/k,1.5,.5,(H-.18)/k)
            for s in(-1,1): A.caja('sil2',s*.92,y-.2,z0,.32,.5,H-.6); A.caja('lab',s*.92,y-.2,z0+H-.62,.42,.6,.12)
        else:
            A.caja('osc',0,y-.02,z0,.95,.2,1.35); A.caja('lab',0,y-.05,z0+1.32,1.35,.3,.16); [A.caja('lab',s*.58,y-.05,z0,.2,.3,1.32) for s in(-1,1)]; glifo(A,0,0,z0+.35,y-.13,.95,'oro'); luzp(0,y-.6,z0+.7,30,(1,.6,.2))
        # arena amontonada y desconchones
        for s in(-1,1): arena(A,s*(w+1.0),y-.45,Z[i],1.0,.34,.5)
        for q in range(5): x=random.uniform(-w+.4,w-.4); A.caja('gra',x,y+random.uniform(-.55,-.25) if i else y-.4,Z[i]+.0,random.uniform(.1,.26),.2,random.uniform(.05,.14),random.uniform(0,2))
    # antorchas detrás del filo, y dos banderolas
    for i,x in((0,-7.6),(0,7.6),(1,-5.3),(1,5.3),(2,-3.1),(2,3.1)): antorcha(A,x,Y[i+2]-.16,Z[i+1],.75)
    for s in(-1,1): A.caja('bro',s*4.75,Y[1]-.1,Z[1]-.5,1.0,.06,.06); A.caja('tel',s*4.75,Y[1]-.1,Z[1]-1.75,.84,.03,1.26); glifo(A,0,s*4.75,Z[1]-1.35,Y[1]-.14,.72,'oro')
    # remates de arriba: detrás, no se pisan
    for s in(-1,1): A.cilindro('oro',s*1.35,Y[4]+1.6,Z[4],.2,.14,12); A.cilindro('lab',s*1.35,Y[4]+1.6,Z[4]+.14,.13,1.25,4,r2=.08); A.cilindro('oro',s*1.35,Y[4]+1.6,Z[4]+1.39,.09,.2,4,r2=0.004)
    # pozos de las losas que suben, y columnas al fondo de la explanada
    for s in(-1,1): A.caja('osc',s*10,.35,-.0,2.1,.9,.015); [A.caja('gra',s*10+q*1.1,.35,0,.12,1.05,.05) for q in(-1,1)]; A.caja('gra',s*10,.86,0,2.3,.1,.05); columna(A,s*9.25,2.9,0,3.1 if s<0 else 1.7,.3,s>0); columna(A,s*10.6,2.9,0,3.1 if s>0 else 2.2,.3,s<0)
def losa(A):
    A.caja('lab',0,.35,-.2,2.0,1.3,.2); A.caja('gra',0,.35,-.34,1.86,1.2,.14); A.caja('tur',0,.35,-.42,1.7,1.08,.08); bloque(A,-.68,.68,-7.4,-.42,-.12,1,.0,'sil'); [A.caja('lab',s*.62,-.13,-7.4,.18,.16,6.96) for s in(-1,1)]
    for q in range(6): glifo(A,(q*2)%6 if q else 0,0,-1.5-q*1.1,-.14,1.05,'oro' if q==0 else 'osc')
    for q in range(1,6): A.caja('lab',0,-.12,-1.62-(q-1)*1.1,1.3,.1,.07)
if __name__=='__main__':
    S=int(sys.argv[2]) if len(sys.argv)>2 else 24; pct=int(sys.argv[3]) if len(sys.argv)>3 else 100; L=dict(mundo=(.30,.46,.80,.72),luz=(40,-46,4.9,(1,.74,.46),1.5),n=S,pct=pct)
    for k in sys.argv[1].split(','): pieza(*{'t_casa':('t_casa',casa,2400,2240,1400),'t_losa':('t_losa',losa,220,760,20)}[k],mats,**L)
