# Alturas de la calle ancha: la escalera del cerro, el andamio del polígono y su plataforma de tijera. python3 arte/tarimas.py -> client/assets/aventura/{escalera,andamio,tijera0,tijera1}.webp (3 px por unidad)
import random, pathlib
from PIL import Image, ImageDraw, ImageFilter
R = pathlib.Path(__file__).resolve().parent.parent / 'client/assets/aventura'; Z = 9; T = (28, 13, 16, 255); P = 61; AR = 6; AB = 26
def lienzo(w, h):
    global im, d; im = Image.new('RGBA', (w * Z, h * Z)); d = ImageDraw.Draw(im)
pt = lambda *l: [(x * Z, y * Z) for x, y in l]
def poli(c, *l, w=0): d.polygon(pt(*l), fill=c); (d.line(pt(*l, l[0], l[1]), fill=T, width=int(w * Z), joint='curve') if w else None)
def caja(c, x0, y0, x1, y1, w=0): d.rectangle([x0 * Z, y0 * Z, x1 * Z, y1 * Z], fill=c, outline=T if w else None, width=int(w * Z))
def barra(a, b, w, c, borde=2.4): d.line(pt(a, b), fill=T, width=int((w + borde) * Z)); d.line(pt(a, b), fill=c, width=int(w * Z))
def mez(a, b, k): return tuple(int(a[i] + (b[i] - a[i]) * k) for i in range(3)) + (255,)
def sombra(x0, x1, y):
    global im, d; so = Image.new('RGBA', im.size); ImageDraw.Draw(so).polygon(pt((x0 + 6, y - 4), (x1 - 6, y - 4), (x1 - 22, y + 15), (x0 + 22, y + 15)), fill=(20, 8, 24, 150)); im.alpha_composite(so.filter(ImageFilter.GaussianBlur(5 * Z))); d = ImageDraw.Draw(im)
def guarda(n): o = im.resize((im.width * 3 // Z, im.height * 3 // Z), Image.LANCZOS); o.save(R / f'{n}.webp', quality=92, method=6); print(n, o.size)

# ---- Escalera del cerro: 14 peldaños de 20x8 y un mirador
random.seed(7); W, RA, H, N = 540, 280, 112, 14; lienzo(W, AR + H + P + AB); SU = AR + H + P; sombra(0, W, SU)
paso = RA / N; alt = lambda i: H * (i + 1) / N; az = [(226, 92, 86), (244, 178, 74), (72, 158, 176), (118, 92, 176), (106, 178, 106), (240, 226, 206)]
fr = [(0, SU)] + [q for i in range(N) for q in ((i * paso, SU - alt(i)), ((i + 1) * paso, SU - alt(i)))] + [(W, SU - H), (W, SU)]
poli((214, 150, 122, 255), *fr)
mur = im.copy(); mm = Image.new('L', im.size); ImageDraw.Draw(mm).polygon(pt(*fr), fill=255)
for y in range(0, 8):                                              # sillares del muro
    for x in range(-1, 20): caja(random.choice([(206, 140, 114), (220, 158, 128), (198, 132, 110)]) + (255,), x * 30 + (y % 2) * 15, SU - (y + 1) * 15, x * 30 + 29 + (y % 2) * 15, SU - y * 15 - 1)
m2 = im.copy(); im = mur; im.paste(m2, (0, 0), mm); d = ImageDraw.Draw(im)
for x, w in ((330, 44), (440, 44)):                                # arcos bajo el mirador
    d.rounded_rectangle([(x - 5) * Z, (SU - 78) * Z, (x + w + 5) * Z, (SU + 30) * Z], 26 * Z, fill=(240, 206, 170, 255), outline=T, width=int(1.7 * Z)); d.rounded_rectangle([x * Z, (SU - 72) * Z, (x + w) * Z, (SU + 30) * Z], 22 * Z, fill=(58, 32, 56, 255), outline=T, width=int(1.7 * Z))
im.paste((0, 0, 0, 0), (0, int(SU * Z), im.width, im.height)); lim = im; lienzo(W, AR + H + P + AB); sombra(0, W, SU); im.alpha_composite(lim); d = ImageDraw.Draw(im)
for i in range(N): x = i * paso; y = SU - alt(i); caja(random.choice(az) + (255,), x + 1, y + 5, x + paso - 1, min(SU, y + 14))    # azulejos bajo cada peldaño
for i in range(13): caja(az[(i * 5) % 6] + (255,), RA + i * 20 + 1, SU - H + 9, RA + i * 20 + 19, SU - H + 19)
def losa(x0, x1, h, c):
    y0, y1 = SU - h - P, SU - h; caja(c, x0, y0, x1, y1, 1.6); caja(mez(c, (90, 50, 80), .3), x0 + .8, y0 + .8, x1 - .8, y0 + 8); caja((250, 226, 192, 255), x0, y1 - 1, x1, y1 + 6, 1.5)
for i in range(N): losa(i * paso, (i + 1) * paso, alt(i), (226, 190, 158, 255) if i % 2 else (216, 178, 148, 255)); caja((150, 104, 104, 255), i * paso + .8, SU - alt(i) - P + 1, i * paso + 3.4, SU - alt(i) - 2)
losa(RA, W, H, (230, 196, 164, 255))
for x in range(RA + 26, W, 26): d.line(pt((x, SU - H - P + 9), (x, SU - H - 2)), fill=(186, 146, 126, 255), width=int(1.1 * Z))
d.line(pt((RA, SU - H - P / 2), (W, SU - H - P / 2)), fill=(186, 146, 126, 255), width=int(1.1 * Z)); d.line(pt((0.8, SU - alt(0) - P), (0.8, SU)), fill=T, width=int(1.8 * Z)); d.line(pt((W - .8, SU - H - P), (W - .8, SU)), fill=T, width=int(1.8 * Z)); d.line(pt((1, SU), (W, SU)), fill=T, width=int(1.8 * Z)); guarda('escalera')

# ---- Andamio del polígono
random.seed(3); W = 340; lienzo(W, AR + H + P + AB); sombra(0, W, SU); TU = (150, 164, 182, 255); TS = (102, 114, 134, 255); X = [8, 116, 224, 332]
for a, b in zip(X, X[1:]): barra((a, SU - 60), (b, SU - 60), 3, TS); barra((a, SU - H + 8), (b, SU - 4), 2.8, TS); barra((b, SU - H + 8), (a, SU - 4), 2.8, TS)
poli((52, 106, 160, 235), (118, SU - H + 8), (222, SU - H + 8), (218, SU - 34), (196, SU - 40), (168, SU - 32), (142, SU - 41), (121, SU - 34), w=1.7)   # lona
for x in (140, 166, 194): d.line(pt((x, SU - H + 12), (x + 3, SU - 46)), fill=(36, 78, 126, 255), width=int(1.6 * Z))
for x in X: barra((x, SU - H + 4), (x, SU + 1), 5.4, TU); barra((x - 7, SU + 1), (x + 7, SU + 1), 3, TS); caja((236, 182, 62, 255), x - 5, SU - 64, x + 5, SU - 56, 1.3)
x = 0
while x < W:
    w = min(random.choice([15, 17, 19]), W - x); c = random.choice([(206, 170, 112), (194, 156, 100), (216, 182, 124)]) + (255,); caja(c, x, SU - H - P, x + w, SU - H); caja(mez(c, (80, 60, 90), .34), x, SU - H - P, x + w, SU - H - P + 8)
    for _ in range(2): u = x + random.uniform(3, w - 2); v = random.uniform(12, 32); d.line(pt((u, SU - H - P + v), (u, SU - H - P + v + 14)), fill=mez(c, (90, 60, 50), .35), width=int(.9 * Z))
    d.line(pt((x + w, SU - H - P), (x + w, SU - H)), fill=(112, 80, 62, 255), width=int(1.2 * Z)); x += w
caja((222, 186, 128, 255), 0, SU - H - 1, W, SU - H + 9, 1.8); d.line(pt((0, SU - H - P), (W, SU - H - P)), fill=T, width=int(1.8 * Z)); [d.line(pt((x, SU - H - P), (x, SU - H)), fill=T, width=int(1.8 * Z)) for x in (.8, W - .8)]; guarda('andamio')

# ---- Plataforma de tijera: tijera1, la mesa; tijera0, las patas (se estiran con la altura)
W = 110; lienzo(W, P + 16); caja((120, 132, 150, 255), 1, 1, W - 1, P, 1.8)
for i in range(0, 7): d.line(pt((i * 12 + 5, P - 3), (i * 12 + 26, 10)), fill=(150, 162, 178, 255), width=int(1.4 * Z))
caja((90, 100, 120, 255), 2, 2, W - 2, 9); caja((238, 150, 52, 255), 1, P - 1, W - 1, P + 11, 1.8); [barra((x, P + 5), (x + 10, P + 5), 2.2, (255, 214, 150, 255), 0) for x in (14, 48, 84)]
caja((0, 0, 0, 0), 0, 0, 0.9, P + 16); caja((0, 0, 0, 0), W - 0.9, 0, W, P + 16); guarda('tijera1')
lienzo(W, H)
for k in range(2): y0, y1 = k * H / 2, (k + 1) * H / 2; barra((14, y1 - 3), (W - 14, y0 + 3), 6, (196, 116, 44, 255)); barra((14, y0 + 3), (W - 14, y1 - 3), 6, (232, 146, 56, 255)); [d.ellipse([(x - 4) * Z, (y - 4) * Z, (x + 4) * Z, (y + 4) * Z], fill=(150, 164, 182, 255), outline=T, width=int(1.5 * Z)) for x, y in ((W / 2, (y0 + y1) / 2),)]
guarda('tijera0')
