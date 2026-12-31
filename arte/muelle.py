# El muelle elevado del puerto: tablas arriba, pilotes y sombra debajo, y una rampa a cada lado. python3 arte/muelle.py -> client/assets/aventura/muelle.webp (3 px por unidad)
import random, pathlib
from PIL import Image, ImageDraw, ImageFilter
random.seed(4); W, RA, H, P, AR, AB = 580, 90, 78, 61, 6, 26   # ancho, rampa, alto, fondo (del pie de la pared al canto), aire arriba y sombra debajo
Z = 9; T = (28, 13, 16, 255); im = Image.new('RGBA', (W * Z, (AR + H + P + AB) * Z)); d = ImageDraw.Draw(im)
alt = lambda x: H * min(1, x / RA, (W - x) / RA)
tras = lambda x: AR + H - alt(x)          # borde de atrás del piso
canto = lambda x: tras(x) + P             # borde de delante
SU = AR + H + P                           # el suelo, delante
pt = lambda *l: [(x * Z, y * Z) for x, y in l]
def poli(c, *l, w=0): d.polygon(pt(*l), fill=c); (d.line(pt(*l, l[0]), fill=T, width=int(w * Z), joint='curve') if w else None)
def mez(a, b, k): return tuple(int(a[i] + (b[i] - a[i]) * k) for i in range(3)) + (255,)
# sombra en el suelo
so = Image.new('RGBA', im.size); s = ImageDraw.Draw(so); s.polygon(pt((8, SU - 4), (W - 8, SU - 4), (W - 26, SU + 15), (26, SU + 15)), fill=(20, 8, 24, 150)); im.alpha_composite(so.filter(ImageFilter.GaussianBlur(5 * Z)))
# hueco de debajo
poli((38, 27, 44, 255), (2, SU), (RA, canto(RA)), (W - RA, canto(RA)), (W - 2, SU))
for i in range(12): y = canto(RA) + 6 + i * 6; k = i / 11; d.rectangle([RA * Z, y * Z, (W - RA) * Z, (y + 6) * Z], fill=mez((24, 16, 32), (58, 44, 62), k))
# riostras y pilotes
def viga(a, b, w, c): d.line(pt(a, b), fill=T, width=int((w + 2.4) * Z)); d.line(pt(a, b), fill=c, width=int(w * Z))
X = [RA + 6 + i * (W - 2 * RA - 12) / 5 for i in range(6)]
for a, b in zip(X, X[1:]): viga((a, SU - 8), (b, canto(RA) + 12), 5, (88, 62, 56, 255)); viga((a, canto(RA) + 12), (b, SU - 8), 5, (104, 74, 62, 255))
for x in X:
    d.rounded_rectangle([(x - 8) * Z, canto(RA) * Z, (x + 8) * Z, (SU + 3) * Z], 3 * Z, fill=(126, 88, 66, 255), outline=T, width=int(1.7 * Z)); d.rectangle([(x + 2) * Z, (canto(RA) + 4) * Z, (x + 6.4) * Z, (SU + 1) * Z], fill=(96, 64, 54, 255))
    d.rectangle([(x - 8) * Z, (SU - 15) * Z, (x + 8) * Z, (SU - 11) * Z], fill=(74, 92, 92, 255), outline=T, width=int(1.2 * Z))
# neumáticos de defensa entre pilotes
for a, b in zip(X[::2], X[1::2]):
    x, y = (a + b) / 2, canto(RA) + 33; d.line(pt((x, canto(RA) + 6), (x, y - 12)), fill=T, width=int(3.4 * Z)); d.line(pt((x, canto(RA) + 6), (x, y - 12)), fill=(206, 172, 118, 255), width=int(1.8 * Z))
    for r, c in ((17, T), (15.3, (54, 50, 60, 255)), (12, (72, 68, 80, 255)), (8.6, T), (7, (30, 21, 38, 255))): d.ellipse([(x - r) * Z, (y - r) * Z, (x + r) * Z, (y + r) * Z], fill=c)
# costados de las rampas
for f in (lambda x: x, lambda x: W - x):
    poli((92, 64, 56, 255), (f(3), SU), (f(RA), canto(RA)), (f(RA), SU), w=1.7)
    for k in (0.4, 0.7): d.line(pt((f(RA * k), canto(RA * k) + 3), (f(RA * k), SU)), fill=(58, 38, 40, 255), width=int(1.4 * Z))
# tablas del piso
x = 0; C = [(196, 148, 100), (184, 136, 92), (206, 160, 110), (176, 128, 88)]
while x < W:
    w = min([random.choice([13, 15, 17]), W - x] + [q - x for q in (RA, W - RA) if q > x]); c = random.choice(C); c = mez(c, (150, 108, 88), 0.35) if x < RA or x + w > W - RA else c + (255,); a, b = x, x + w
    poli(c, (a, tras(a)), (b, tras(b)), (b, canto(b)), (a, canto(a)))
    poli(mez(c, (90, 56, 60), 0.34), (a, tras(a)), (b, tras(b)), (b, tras(b) + 9), (a, tras(a) + 9))   # sombra de la pared
    for _ in range(2): u = a + random.uniform(3, w - 2); v = random.uniform(12, 34); d.line(pt((u, tras(u) + v), (u, tras(u) + v + random.uniform(8, 20))), fill=mez(c, (90, 56, 50), 0.35), width=int(0.9 * Z))
    for v in (7, P - 7): d.ellipse([(a + w / 2 - 1.1) * Z, (tras(a + w / 2) + v - 1.1) * Z, (a + w / 2 + 1.1) * Z, (tras(a + w / 2) + v + 1.1) * Z], fill=(92, 58, 52, 255))
    d.line(pt((b, tras(b)), (b, canto(b))), fill=(104, 68, 58, 255), width=int(1.3 * Z)); x += w
# listones para no resbalar en las rampas
for i in range(1, 6):
    for f in (i * 15, W - i * 15): viga((f, tras(f) + 3), (f, canto(f) - 3), 2.4, (222, 184, 136, 255))
# canto: una viga clara que separa lo de arriba de lo de abajo
B = [(0, canto(0)), (RA, canto(RA)), (W - RA, canto(RA)), (W, canto(W))]
poli((228, 190, 138, 255), *B, *[(x, min(SU + 1, y + 9)) for x, y in reversed(B)], w=1.8); d.line(pt((RA, canto(RA) + 6.6), (W - RA, canto(RA) + 6.6)), fill=(178, 132, 96, 255), width=int(2 * Z))
d.line(pt((0, tras(0)), (RA, tras(RA)), (W - RA, tras(RA)), (W, tras(W))), fill=T, width=int(1.8 * Z), joint='curve')
d.line(pt((0.8, tras(0)), (0.8, canto(0))), fill=T, width=int(1.8 * Z)); d.line(pt((W - 0.8, tras(0)), (W - 0.8, canto(0))), fill=T, width=int(1.8 * Z))
o = im.resize((W * 3, im.height * 3 // Z), Image.LANCZOS); o.save(pathlib.Path(__file__).resolve().parent.parent / 'client/assets/aventura/muelle.webp', quality=92, method=6); print(o.size)
