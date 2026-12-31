# Suelo de la calle ancha: acera, calzada con su línea y bordillo de abajo. 400 unidades que se repiten y 170 de fondo, a 3 px por unidad.
import re
from aventura_calle import pol,rec,lin,forma,elipse,INK
import numpy as np
C={};R=np.random.default_rng(12);w,h=1200,600
def carril():
    s=pol(rec(0,0,w,h),'#565266')+pol(rec(0,0,w,112),'#a89c96')+pol(rec(0,0,w,16),'#8a7e7a')
    for y0,y1,d in((16,62,0),(62,112,38)):
        for x in range(0,w,100):s+=lin(x+d+8,y0,x+d-6,y1,2.2,op=.55)
    s+=lin(0,62,w,62,2.2,op=.5)
    for x,y in((60,84),(410,40),(840,90),(1090,44)):s+=pol(elipse(x,y,22,5,14),'#8f837e',.8)
    s+=pol(rec(0,112,w,22),'#7d7276')+pol(rec(0,134,w,16),INK,.32)
    for x in range(0,w,200):s+=lin(x+70,112,x+70,134,2.4)
    s+=f'<path d="M0 112H{w}M0 134H{w}" stroke="{INK}" stroke-width="3.8"/>'
    # calzada: manchas, parches, línea y alcantarillas
    s+=pol(rec(0,150,w,120),'#4e4a5e',.6)+pol([(180,176),(420,172),(440,232),(160,238)],'#494559')+pol([(760,420),(1010,412),(1040,476),(748,480)],'#494559')
    for _ in range(44):x,y=R.uniform(20,w-90),R.uniform(170,h-60);s+=lin(x,y,x+R.uniform(14,70),y+R.normal(0,2),2,op=.32)
    for x in(60,460,860):s+=pol([(x,330),(x+230,330),(x+218,352),(x-14,352)],'#d8ccb8',.62)
    s+=forma(elipse(650,236,64,15,26),'#35313f',3)+''.join(lin(612+i*15,229,608+i*15,243,2) for i in range(6))
    s+=pol(rec(0,h-62,w,16),'#d8ccb8',.45)+pol(rec(0,h-34,w,34),'#7d7276')+f'<path d="M0 {h-34}H{w}" stroke="{INK}" stroke-width="4"/>'
    for x in range(0,w,200):s+=lin(x+130,h-34,x+126,h,2.4)
    C['suelo7']=(w,h,f'<svg xmlns="http://www.w3.org/2000/svg" style="display:block" width="{w}" height="{h}">{s}</svg>')
carril()
# ---------- Un suelo ancho por sitio. Se anda hasta 417 px de alto; lo de más abajo solo se ve ----------
def sv(n,s):C[n]=(w,h,f'<svg xmlns="http://www.w3.org/2000/svg" style="display:block" width="{w}" height="{h}">{s}</svg>')
def raya(y,g=3.8):return f'<path d="M0 {y}H{w}" stroke="{INK}" stroke-width="{g}"/>'
def grietas(n,y0,y1,op=.3):return ''.join(lin(x,y,x+R.uniform(14,64),y+R.normal(0,2),2,op=op) for x,y in((R.uniform(20,w-90),R.uniform(y0,y1)) for _ in range(n)))
def nave():
    s=pol(rec(0,0,w,h),'#4c4f63')+pol(rec(0,0,w,84),'#6d7086')+pol(rec(0,0,w,14),'#8a8ea4')+''.join(lin(x+8,0,x-6,84,2.2,op=.5) for x in range(0,w,150))
    s+=pol(rec(0,84,w,26),'#23222e')+''.join(pol([(x,84),(x+30,84),(x+14,110),(x-16,110)],'#ffc42e') for x in range(0,w,60))+raya(84)+raya(110)+pol(rec(0,110,w,18),INK,.32)
    s+=pol([(140,180),(430,176),(452,250),(120,256)],'#44475a')+pol([(700,360),(1010,352),(1040,430),(690,438)],'#44475a')
    for x,y,a in((330,300,120),(900,200,96),(80,392,80)):s+=forma(elipse(x,y,a,a*.17,26),'#5f7fb0',2.6)+lin(x-a*.5,y-4,x+a*.1,y-4,3.4,'#b8d8ff',.8)
    for y in(150,408):s+=''.join(pol([(x,y),(x+100,y),(x+97,y+11),(x-3,y+11)],'#ffc42e',.78) for x in range(10,w,150))
    s+=f'<path d="M20 330 Q300 250 620 296 T1200 262 M10 346 Q300 266 616 312 T1200 278" fill="none" stroke="{INK}" stroke-width="7" opacity=".2"/>'+grietas(46,136,560)
    sv('suelo8',s+pol(rec(0,470,w,14),'#ffc42e',.4)+pol(rec(0,540,w,60),'#3c3e50')+raya(540))
def orilla():
    s=pol(rec(0,0,w,h),'#ecd29a')+pol(rec(0,0,w,104),'#f4ecd8')+pol(rec(0,0,w,12),'#fffaf0')
    s+=''.join(f'<path d="M{x} 62 q50 -40 100 0 t100 0" fill="none" stroke="#3a9ac0" stroke-width="15"/>' for x in range(0,w,200))+''.join(lin(x+6,12,x-4,104,2.2,op=.4) for x in range(0,w,150))
    s+=pol(rec(0,104,w,20),'#c8a468')+raya(104)+raya(124)+pol(rec(0,124,w,14),'#a8824a',.35)
    for _ in range(90):x,y=R.uniform(10,w-20),R.uniform(142,290);s+=pol(elipse(x,y,R.uniform(3,7),3,8),('#c8a668','#fff0c8')[R.integers(2)],.8)
    s+=pol([(0,300)]+[(x,296+10*np.sin(x*2*np.pi/400)) for x in range(0,w+1,40)]+[(w,h),(0,h)],'#cfae74')+pol([(0,372)]+[(x,372+13*np.sin(x*2*np.pi/300+1)) for x in range(0,w+1,30)]+[(w,h),(0,h)],'#8fd4e4')
    s+=pol([(0,424)]+[(x,424+12*np.sin(x*2*np.pi/400+2)) for x in range(0,w+1,40)]+[(w,h),(0,h)],'#46b0d4')+pol(rec(0,500,w,100),'#2f9ccc')
    for y0,l,f,g in((372,300,1,9),(424,400,2,6)):s+='<path d="M'+' L'.join(f'{x} {y0+13*np.sin(x*2*np.pi/l+f):.1f}' for x in range(0,w+1,20))+f'" fill="none" stroke="#fffaf0" stroke-width="{g}"/>'
    for x,y in((150,200),(820,250)):s+=forma([(x+(17 if i%2==0 else 7)*np.cos(i*.628-1.57),y+(13 if i%2==0 else 6)*np.sin(i*.628-1.57)) for i in range(10)],'#ff7a5a',2.6)
    for x,y in((430,250),(1040,190),(640,330)):s+=forma([(x-15,y+3),(x-10,y-8),(x,y-12),(x+10,y-8),(x+15,y+3),(x,y+8)],'#ffd8d0',2.6)+lin(x,y-10,x,y+6,1.8)+lin(x-7,y-8,x-3,y+5,1.6)+lin(x+7,y-8,x+3,y+5,1.6)
    for x in range(40,w,160):s+=lin(x,458+x%3*16,x+64,458+x%3*16,4,'#bfeaff',.8)
    sv('suelo9',s)
def recinto():
    s=pol(rec(0,0,w,h),'#4a3a62')+pol(rec(0,0,w,92),'#8a5a88')+''.join(pol(rec(x,0,75,92),'#75497a') for x in range(0,w,150))+pol(rec(0,0,w,12),'#b88ab0')+pol(rec(0,92,w,26),'#241a34')+raya(92)+raya(118)
    s+=''.join(forma(elipse(x+20,105,8,8,12),('#ffd84a','#fff6d8')[x//40%2],2.4) for x in range(0,w,40))+pol(rec(0,118,w,16),INK,.3)
    for x,y,c in((210,230,'#ff5a9a'),(610,340,'#4ac8ff'),(1010,220,'#ffd84a')):s+=pol(elipse(x,y,170,56,30),c,.13)+pol(elipse(x,y,110,34,26),c,.15)
    for k in range(3):
        x=200+k*400;s+=pol([(x+(44 if i%2==0 else 18)*np.cos(i*.628-1.57),(410 if k%2 else 290)+(22 if i%2==0 else 9)*np.sin(i*.628-1.57)) for i in range(10)],'#6a5488')
    for _ in range(110):x,y=R.uniform(10,w-20),R.uniform(140,560);s+=pol([(x,y),(x+9,y+2),(x+8,y+8),(x-1,y+6)],('#ff3a9a','#2ad8ff','#ffcd46','#8dff7a')[R.integers(4)],.85)
    sv('suelo10',s+grietas(30,140,560)+pol(rec(0,500,w,100),'#3a2c50')+raya(500)+''.join(forma(elipse(x+20,520,8,8,12),('#ff5a9a','#ffd84a')[x//40%2],2.4) for x in range(0,w,40)))
def anden():
    s=pol(rec(0,0,w,h),'#3a4256')+pol(rec(0,0,w,232),'#b8c0cc')+pol(rec(0,0,w,14),'#dce2ea')
    for i in range(12):
        for j,(a,b) in enumerate(((14,74),(74,146),(146,232))):
            if (i+j)%2:x=i*100;s+=pol([(x+14-a*.1,a),(x+114-a*.1,a),(x+114-b*.1,b),(x+14-b*.1,b)],'#a6afbe')
    s+=''.join(raya(y,2).replace('/>',' opacity=".4"/>') for y in(74,146))+pol(rec(0,196,w,24),'#ffcd46')+''.join(pol(elipse(x+12,208,5,4,8),'#c8921a') for x in range(0,w,24))+raya(196,3)+raya(220,3)
    s+=pol(rec(0,232,w,28),'#59647c')+raya(232)+raya(260)+pol(rec(0,260,w,190),'#2c3344')+pol(rec(0,260,w,18),INK,.4)
    for _ in range(150):x,y=R.uniform(6,w-14),R.uniform(284,444);s+=pol(elipse(x,y,R.uniform(4,9),R.uniform(3,5),7),('#4a5268','#1f2534','#5a6480')[R.integers(3)],.9)
    s+=''.join(forma([(x+10,290),(x+38,290),(x+28,436),(x-4,436)],'#6d4a3a',2.6) for x in range(0,w,75))
    for y in(310,402):s+=pol(rec(0,y,w,13),'#c8d0dc')+pol(rec(0,y+8,w,5),'#7d879a')+raya(y,3)+raya(y+13,3)
    s+=pol(rec(0,450,w,22),'#59647c')+raya(450)+raya(472)+pol(rec(0,472,w,128),'#8a93a6')+pol(rec(0,480,w,16),'#ffcd46',.9)
    sv('suelo11',s)
def planta():
    s=pol(rec(0,0,w,h),'#e2d6cc')+pol(rec(0,0,w,14),'#fff6ec')
    ys=(14,58,112,176)
    for j in range(3):
        for i in range(12):
            if (i+j)%2:a,b=ys[j],ys[j+1];x=i*100;s+=pol([(x+20-a*.12,a),(x+120-a*.12,a),(x+120-b*.12,b),(x+20-b*.12,b)],'#b8a2a8')
    for _ in range(12):x,y=R.uniform(20,w-90),R.uniform(24,160);s+=lin(x,y,x+R.uniform(20,60),y+R.uniform(8,20),1.8,'#8f7a86',.5)
    s+=raya(176)+pol(rec(0,176,w,18),'#f0b83a')+raya(194)+pol(rec(0,194,w,230),'#8a2f42')
    for i in range(12):
        for j in range(3):x,y=i*100+(50 if j%2 else 0)+25,232+j*76;s+=pol([(x,y-26),(x+32,y),(x,y+26),(x-32,y)],'#a8465a')+pol([(x,y-10),(x+12,y),(x,y+10),(x-12,y)],'#f0b83a',.55)
    s+=pol(rec(0,204,w,6),'#f0b83a',.8)+pol(rec(0,408,w,6),'#f0b83a',.8)+raya(424)+pol(rec(0,424,w,18),'#f0b83a')+raya(442)
    for i in range(0,12,2):s+=pol([(i*100-4,442),(i*100+96,442),(i*100+80,520),(i*100-20,520)],'#b8a2a8')+pol([(i*100+80,520),(i*100+180,520),(i*100+164,600),(i*100+64,600)],'#b8a2a8')
    sv('suelo12',s)
for f in(nave,orilla,recinto,anden,planta):f()
