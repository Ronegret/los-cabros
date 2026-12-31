# Piezas de Charles en la portada con su chándal negro. Uso: python3 arte/portada_charles.py <carpeta con charles-carga.png y charles-golpe.png>
import json, sys
import numpy as np
import scipy.ndimage as nd
from PIL import Image, ImageDraw, ImageFilter, ImageChops
P = 'client/portada/a/'; X = sys.argv[1].rstrip('/') + '/'; E = .72
N = 'reposo_00 reposo_03 reposo_06 reposo_09 dash_00 dash_01 dash_03 dash_04 dash_05 dash_07 puno_00 puno_02 puno_04 cubre_01 patadagiro_01 patadagiro_02 patadagiro_04 patadagiro_05 dano_00 dano_02 vuela_00 vuela_02 vuela_03 vuela_05 tirado_01 levanta_01 levanta_02 trago_00 trago_02 trago_04 trago_07 barrigazo_00 barrigazo_02 barrigazo_04 barrigazo_07 aterriza_00 aterriza_02 jab_01 pausa_00 pausa_02 burla_13'
# 1. hoja de poses: x,y,w,h en la hoja; ox,oy respecto al punto entre los pies
F = []
for n in N.split():
    a = Image.open(f'arte/dibujos/charles/{n}.png').convert('RGBA'); b = a.getbbox(); b = (b[0] - 2, b[1] - 2, b[2] + 2, b[3] + 2); c = a.crop(b)
    F.append((n, c.resize((round(c.width * E), round(c.height * E)), Image.LANCZOS), round((b[0] - 720) * E), round((b[1] - 1258) * E)))
F.sort(key=lambda f: -f[1].height); x = y = h = 0; J = {}
for n, c, ox, oy in F:
    if x + c.width > 3400: x = 0; y += h; h = 0
    J[n] = [x, y, c.width, c.height, ox, oy]; h = max(h, c.height); x += c.width
S = Image.new('RGBA', (3400, y + h))
for n, c, *_ in F: S.paste(c, J[n][:2])
S.save(P + 'charles.webp', quality=76, method=6)
# 2. remate: lo de Rodrigo se queda; se cambian los dos dibujos de Charles
R = json.load(open(P + 'rodrigo.json')); V = Image.open(P + 'remate.webp').convert('RGBA'); x = max(R[k][0] + R[k][2] for k in ('remate_carga', 'remate_golpe')) + 4; L = []; K = 1.4
for n, alto in (('carga', 588), ('golpe', 531)):  # alto de los dibujos anteriores, en unidades del juego
    a = Image.open(f'{X}charles-{n}.png').convert('RGBA'); a = a.crop(a.getbbox())
    if n == 'golpe':  # la lata suelta la dibuja ya el tráiler
        m = np.array(a); e, _ = nd.label(m[..., 3] > 20); t = nd.sum(m[..., 3] > 20, e, range(1, e.max() + 1)); m[e != t.argmax() + 1] = 0; a = Image.fromarray(m); a = a.crop(a.getbbox())
    e = alto / a.height; m = np.array(a)[..., 3] > 99; f = np.where(m[int(a.height * .93):].any(0))[0]; cx = (f[0] + f[-1]) / 2 if n == 'carga' else a.width / 2
    c = a.resize((round(a.width * e * K), round(a.height * e * K)), Image.LANCZOS); J['remate_' + n] = [x, 0, c.width, c.height, round(-cx * e), round(-a.height * e) + 3, K, 'remate']; L.append((x, c)); x += c.width + 4
H = Image.new('RGBA', (x, max(V.height, *(c.height for _, c in L)))); H.paste(V.crop((0, 0, L[0][0] - 2, V.height)), (0, 0))
for x, c in L: H.paste(c, (x, 0))
H.save(P + 'remate.webp', quality=84, method=6); json.dump(J, open(P + 'charles.json', 'w'), separators=(',', ':'))
# 3. retrato del choque, con los ojos encendidos y mirando a Rodrigo
a = Image.open('client/assets/lucha/cara/charles.webp').convert('RGBA'); al = a.getchannel('A'); M = 4
OJOS = [[(16, 236), (60, 200), (130, 180), (230, 186), (350, 212), (378, 250), (386, 292), (350, 335), (290, 360), (210, 364), (130, 352), (80, 338), (40, 296)], [(782, 280), (800, 240), (850, 205), (960, 198), (1000, 222), (1012, 260), (1000, 318), (965, 355), (900, 372), (840, 362), (805, 330)]]  # dentro del contorno, en un recorte (400,220) ampliado x6
def forma(crece, m=1):
    l = Image.new('L', (a.width * M, a.height * M)); d = ImageDraw.Draw(l)
    for O in OJOS:
        Q = [(x / 6 + 400, y / 6 + 220) for x, y in O]; cx = sum(x for x, _ in Q) / len(Q); cy = sum(y for _, y in Q) / len(Q); d.polygon([((cx + (x - cx) * crece) * M, (cy + (y - cy) * crece) * M) for x, y in Q], fill=255)
    return l.resize(a.size, Image.LANCZOS)
r = a.convert('RGB'); halo = forma(1.5).filter(ImageFilter.GaussianBlur(13)); r = ImageChops.screen(r, ImageChops.multiply(Image.merge('RGB', [halo] * 3), Image.new('RGB', a.size, (40, 150, 255))))
r.paste((70, 205, 255), (0, 0), forma(1.0)); r.paste((232, 252, 255), (0, 0), forma(.62).filter(ImageFilter.GaussianBlur(2.5)))
r.putalpha(al); r.transpose(Image.FLIP_LEFT_RIGHT).save(P + 'cara-charles.webp', quality=88, method=6)
# 4. su cara en la fila de los doce
d = Image.open(P + 'doce.webp').convert('RGBA'); c = Image.open('client/assets/lucha/cara/charles-gana.webp').convert('RGBA').crop((95, -12, 705, 598)).resize((150, 150), Image.LANCZOS); d.paste(c, (600, 0)); d.save(P + 'doce.webp', quality=90, method=6)
print(S.size, H.size, {k: J[k] for k in J if 'remate' in k})
