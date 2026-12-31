"""Fotogramas dibujados a mano (o con un generador) en lugar de los del esqueleto 3D.

  python3 dibujados.py guias <id> <fotogramas 3D> <salida>             siluetas y posturas de referencia, con la lista de lo que hace falta
  python3 dibujados.py encaja <id> <fotogramas 3D> <dibujos> <salida>  reduce los dibujos al tamaño de la hoja y deja una carpeta lista para empaqueta.py

Cada dibujo se llama como su guía (jab_01.png), con fondo transparente y mirando a la derecha. Las reglas del combate no miran el
dibujo: cajas y tiempos salen de shared/lucha/golpes.js, así que un clip puede tener los fotogramas que haga falta.
Un clip se cambia solo si están todos sus dibujos; los demás siguen con los del 3D.
"""
import json, glob, os, sys, cv2, numpy as np
from PIL import Image, ImageDraw
import animaciones as A, lucha
from llevando import carga, cose, mas

# De cada clip, qué posturas del 3D se dibujan. En los golpes van por tramos: preparar | dar | recoger
CLAVES = {
    'reposo': [0, 3, 6, 9], 'anda': [0, 2, 4, 5, 7, 9], 'dash': [0, 1, 3, 4, 5, 7], 'atras': [0], 'cubre': [1], 'cubregolpe': [0, 2], 'cubrebajo': [0],
    'salto': [0, 3, 5, 7], 'aterriza': [0, 2], 'doble': [0, 2, 3, 4, 5, 7], 'impulso': [1], 'dano': [0, 2], 'danobajo': [0, 2], 'vuela': [0, 2, 3, 5], 'tirado': [1],
    'levanta': [0, 1, 2, 4], 'mareo': [0, 2, 4, 6], 'trago': [0, 2, 4, 7], 'carga': [0, 2], 'suelta': [0, 2, 5], 'embiste': [1], 'golpe': [0, 2, 5], 'golpeup': [0, 3, 5],
    'puno': [0, 2, 4], 'victoria': [0, 3, 6, 9], 'burla': [0, 4, 9, 13, 17],
    'jab': '0|1|3', 'gancho': '0|2|5', 'barrido': '0|2|5', 'lanza': '0|2|5', 'directo': '0|2|4', 'aire1': '0|1|3', 'aire2': '1|2|4', 'aire3': '0|3|6', 'agarre': '0|1 2 3|5',
    'patada': '0|2|3', 'patadafrontal': '1|3|4', 'patadagiro': '1 2|4|5', 'agachado': [0, 1], 'punobajo': '0|2|3', 'patadabaja': '0|2|3', 'rueda': [0, 1, 3, 5, 6], 'deslizada': '0|2|4', 'hombro': '0|3|4',
    'airepuno': '0|2|3', 'picado': '0|2|3', 'dosmanos': '1|3|4', 'dospies': '0 1|3|4', 'cabezazo': '0|2|3', 'lanzalata': '0|2|2 3',
    'pesazo': '0|3 5|7', 'lanzapesa': '0|4|4 7', 'balanceo': '0|3 5 7|10', 'arranque': '0|2 4|6', 'plomo': '0|3|6',
    'barrigazo': '0 2|4|7', 'pausa': '0 2|3|6', 'machaca': '0|2 4 7|11', 'panzazo': '1|3|7',
    'guantazo': '0|2|5', 'soplahumo': '0 2|4|6', 'juguete': '1|2|4'}

# Dibujos de más, en la carpeta extra/: van entre los otros (con +) o hacen clips nuevos. Solo se usan si ese cabro los tiene todos.
# clip: (fotogramas por tramos, segundos, bucle). La mano se toma del último dibujo normal del que se parte (=)
EXTRA = {
    'directo': ('directo_00 +directo_impulso=directo_00|directo_02|+directo_final=directo_02 directo_04', None, None),
    'cabezazo': ('cabezazo_00|cabezazo_02|+cabezazo_final=cabezazo_02 cabezazo_03', None, None),
    'levanta': ('+levanta_sentado=levanta_01 +levanta_rodilla=levanta_02 levanta_04', None, None),
    'danocara': ('+dano_cara=dano_00 dano_02', .3, 0), 'danobarriga': ('+dano_barriga=dano_00 dano_02', .3, 0), 'danobajo': ('+dano_agachado=danobajo_00 danobajo_02', None, None),
    'frenazo': ('+dash_frenazo=dano_02', .12, 0), 'empuja': ('+dosmanos_impulso=dosmanos_04|+dosmanos_final=dosmanos_03|dosmanos_04', .4, 0),
    'baile': ('+baile_1=dano_02 +baile_2=dano_02', 1, 1), 'lleva': ('+objeto_llevar=dano_02', 1, 0), 'tira': ('+objeto_llevar=dano_02|+objeto_lanzar=dosmanos_03|dosmanos_04', .4, 0),
    # Golpes con más dibujos, juntando los que ya hay: agacharse antes de subir, recoger la pierna, dejar caer los brazos
    'gancho': ('gancho_00|gancho_02|cabezazo_03 gancho_05', None, None), 'lanza': ('agachado_01 lanza_00|lanza_02|cabezazo_03 lanza_05', None, None),
    'dosmanos': ('carga_00 dosmanos_01|dosmanos_03|agachado_00 dosmanos_04', None, None), 'agarre': ('agarre_00|agarre_02 agarre_03|agarre_05', None, None),
    'patada': ('patada_00|patada_02|+patada_final=patada_03 patada_00', None, None), 'patadafrontal': ('patadafrontal_01|patadafrontal_03|+patada_final=patada_03 patadafrontal_04', None, None),
    'patadagiro': ('patadagiro_01 patadagiro_02|patadagiro_04|patadagiro_05 patadafrontal_04', None, None), 'barrido': ('barrido_00|barrido_02|barrido_05 agachado_01', None, None),
    'hombro': ('hombro_00|hombro_03|+dash_frenazo=dano_02 hombro_04', None, None), 'deslizada': ('deslizada_00|deslizada_02|deslizada_04 +levanta_rodilla=levanta_02', None, None),
    'picado': ('picado_00|picado_02|picado_03 aterriza_02', None, None), 'suelta': ('suelta_00|suelta_02|cabezazo_03 suelta_05', None, None)}
# Los que solo son de uno
DE = {'rodrigo': {
    'baile': ('+baile_1=dano_02 +baile_2=dano_02 +baile_3=dano_02 +baile_4=dano_02', 1, 1), 'lanzapesa': ('lanzapesa_00 balanceo_07|lanzapesa_04|lanzapesa_04 lanzapesa_07', None, None),
    'balanceo': ('balanceo_00|balanceo_03 balanceo_03 balanceo_05 balanceo_05 balanceo_07 balanceo_07 balanceo_07|balanceo_10 pesazo_07', None, None),
    'arranque': ('arranque_00|arranque_02 arranque_04|arranque_06 pesazo_07', None, None), 'plomo': ('plomo_00|plomo_03|plomo_03 pesazo_07', None, None)},
  'charles': {
    'barrigazo': ('barrigazo_00 barrigazo_02|barrigazo_04|dosmanos_04 barrigazo_07', None, None), 'pausa': ('pausa_00 pausa_02|pausa_03|pausa_02 pausa_06', None, None),
    'machaca': ('machaca_02|machaca_04 machaca_02 machaca_04 machaca_02 gancho_02 gancho_00 machaca_04 machaca_02 gancho_02 gancho_00 machaca_02 machaca_07 machaca_07|dosmanos_04 machaca_11', None, None),
    'panzazo': ('agachado_01 panzazo_01|panzazo_03|panzazo_07 levanta_02', None, None), 'panzaire': ('panzazo_01|panzazo_03|panzazo_07 levanta_02', .8, 0)},
  'tono': {}}
# Los dibujados sin carpeta extra/: los mismos gestos con sus dibujos de siempre
SIN = {'baile': ('+baile_00=dano_02 +baile_01=dano_02 +baile_02=dano_02 +baile_03=dano_02', 1.6, 1), 'frenazo': ('aterriza_00', .12, 0), 'lleva': ('agarre_02', 1, 0), 'tira': ('agarre_02|agarre_03|agarre_05', .4, 0),
    'lanzalata': ('+lanzalata_00=lanza_00|+lanzalata_02=lanza_02|+lanzalata_03=lanza_05', .4, 0), 'patada': ('patada_00|patada_02|patadafrontal_04 patada_03', None, None), 'deslizada': ('deslizada_00|deslizada_02|deslizada_04 agachado_01', None, None)}
for i in ('charles', 'tono'): DE[i] = {**{k: q for k, q in SIN.items() if k not in ('frenazo', 'patada')}, 'jab': ('+jab_impulso=jab_00 jab_00|jab_01|jab_03', None, None), 'patadagiro': ('+giro_prep=patadagiro_01|+giratoria=patadagiro_04|+giro_final=patadagiro_05 patadafrontal_04', None, None), **DE[i]}
DE['rodrigo'].update(burla=('+burla0=burla_00 +burla0=burla_04 burla_09 +burla1=burla_13 +burla2=burla_17', None, None), victoria=('+victoria0=victoria_00 +victoria1=victoria_03 +victoria2=victoria_06 +victoria3=victoria_09', None, None),
    pesazo=('+pesa0=pesazo_00 +pesa1=pesazo_00|+pesa2=pesazo_03|+pesa3=pesazo_07 pesazo_07', None, None), mareo=('+tambaleo0=mareo_00 +tambaleo2=mareo_02 +tambaleo3=mareo_04 +tambaleo1=mareo_06', None, None))

N = 720
def claves(c):
    v = CLAVES[c]
    if isinstance(v, list): return v, None
    t = [[int(i) for i in q.split()] for q in v.split('|')]; return sum(t, []), tuple(map(len, t))

def alfa(im): return np.array(im.convert('RGBA'))[..., 3] > 40
def caja(m): ys, xs = np.nonzero(m); return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1

def guias(src, sale):
    os.makedirs(sale, exist_ok=True); L = 1440; fichas = []; lista = {}
    for c in A.CLIPS:
        if c not in CLAVES: print('sin claves:', c); continue
        K, p = claves(c); lista[c] = dict(dibujos=[f'{c}_{i:02d}' for i in K], segundos=A.CLIPS[c][1], bucle=bool(A.CLIPS[c][2]), **({'preparar_dar_recoger': p} if p else {}))
        for i in K:
            k = f'{c}_{i:02d}'; im = Image.open(f'{src}/{k}.png').convert('RGBA'); g = Image.new('RGBA', (L, L), '#8a8f8a'); g.alpha_composite(im.resize((L, L), Image.LANCZOS)); g.convert('RGB').save(f'{sale}/{k}.png'); fichas.append((k, g))
    json.dump(dict(lienzo=L, alto_de_pie=700, suelo_y=1258, centro_x=720, mira='derecha', clips=lista), open(f'{sale}/lista.json', 'w'), indent=1, ensure_ascii=False)
    n = 12; T = 200; H = Image.new('RGB', (n * T, -(-len(fichas) // n) * (T + 16)), '#8a8f8a'); D = ImageDraw.Draw(H)
    for j, (k, g) in enumerate(fichas): x, y = j % n * T, j // n * (T + 16); H.paste(g.convert('RGB').resize((T, T)), (x, y)); D.text((x + 6, y + T), k, fill='#1a0508')
    H.save(f'{sale}/hoja.jpg', quality=88); print(len(fichas), 'dibujos,', len(lista), 'clips')

def encaja(im, dx=0, dy=0):
    """El lienzo de los dibujos y el del 3D son el mismo a otro tamaño: solo se reduce, igual para todos, y así nada salta entre fotogramas"""
    pre = np.array(im.convert('RGBA')).astype('f4'); pre[..., :3] *= pre[..., 3:] / 255; r = cv2.resize(pre, (N, N), interpolation=cv2.INTER_AREA)  # premultiplicado: sin halo del fondo
    r[..., :3] = r[..., :3] * 255 / np.maximum(r[..., 3:], 1); r[r[..., 3] < 6] = 0; q = N / im.width; return Image.fromarray(np.roll(r.clip(0, 255).astype('u1'), (round(dy * q), round(dx * q)), (0, 1)))

def prestado(q, dib, obj):
    """Un movimiento sin dibujo propio, hecho con otro que ya existe. q (en prestados.json): d dibujo, g giro sobre los pies, dx y dy, y o un objeto
    (o nombre, h alto, a giro, centro x y o punto del asa, detras) con el polígono de la mano que le pasa por encima. Todo en píxeles del dibujo."""
    im = Image.open(f'{dib}/{q["d"]}.png').convert('RGBA'); L = im.width; o = q.get('o')
    if o:
        i = Image.open(f'{obj}/{o["o"]}.webp').convert('RGBA'); i = i.resize((round(i.width * o['h'] / i.height), o['h']), Image.LANCZOS); a = np.radians(o['a']); k = .42 * o['h']
        x, y = (o['asa'][0] - k * np.sin(a), o['asa'][1] + k * np.cos(a)) if 'asa' in o else (o['x'], o['y']); i = i.rotate(-o['a'], Image.BICUBIC, expand=True); c = Image.new('RGBA', im.size); c.paste(i, (round(x - i.width / 2), round(y - i.height / 2)))
        if o.get('detras'): c.alpha_composite(im); im = c
        else:
            orig = im.copy(); im.alpha_composite(c)
            if 'encima' in q: m = Image.new('L', im.size); ImageDraw.Draw(m).polygon([tuple(p) for p in q['encima']], fill=255); im.paste(orig, (0, 0), Image.composite(orig.getchannel('A'), Image.new('L', im.size), m))
    if q.get('g'): im = im.rotate(-q['g'], Image.BICUBIC, center=(L / 2, 1258))
    return encaja(im, q.get('dx', 0), q.get('dy', 0))

def entre(dib, sale, clips, meta):
    """Dibujos intermedios (extra/anda_00m02.png va entre anda_00 y anda_02): solo en los bucles suaves y si están todos los del clip. Mismo tiempo, más dibujos"""
    for c in ('reposo', 'anda', 'dash'):
        K = CLAVES[c]; F = [f'{dib}/extra/{c}_{a:02d}m{b:02d}.png' for a, b in zip(K, K[1:] + K[:1])]; n = len(K)
        if c not in clips or clips[c]['n'] != n or not all(map(os.path.exists, F)): continue
        for j in reversed(range(n)): os.rename(f'{sale}/{c}_{j:02d}.png', f'{sale}/{c}_{2 * j:02d}.png'); meta[f'{c}_{2 * j:02d}'] = meta[f'{c}_{j:02d}']
        for j, f in enumerate(F): a, b = meta[f'{c}_{2 * j:02d}'], meta[f'{c}_{2 * j + 2 if j < n - 1 else 0:02d}']; encaja(Image.open(f)).save(f'{sale}/{c}_{2 * j + 1:02d}.png'); meta[f'{c}_{2 * j + 1:02d}'] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
        clips[c]['n'] = 2 * n; print(c, 'con intermedios:', 2 * n)

def pisa(f, lado, L):
    """Talón del pie que apoya, en píxeles del dibujo: el de delante (d) por su borde izquierdo, el de detrás (i) por la punta menos lo que mide el zapato"""
    a = np.array(Image.open(f).convert('RGBA'))[1222:1262, :, 3] > 128; x = np.nonzero(a.any(0))[0]; T = [t for t in np.split(x, np.nonzero(np.diff(x) > 6)[0] + 1) if len(t) > 12]; t = T[-1] if lado == 'd' else T[0]
    return (t[0] if lado == 'd' else t[-1] - L), t[-1] - t[0]

def limpia(im):
    """Los intermedios dejan a veces restos medio transparentes junto a los pies: fuera lo que es más ancho que el borde suave de la línea"""
    a = np.array(im); A3 = a[..., 3]; m = ((A3 > 0) & (A3 < 190)).astype('u1'); k = np.ones((4, 4), 'u1'); a[(cv2.dilate(cv2.erode(m, k), np.ones((9, 9), 'u1')) & m) > 0] = 0; return Image.fromarray(a)

def altura(a, suelo):
    """Lo que levanta la figura desde el suelo, en píxeles"""
    return suelo - int(np.nonzero((a[..., 3] > 128).sum(1) > 6)[0][0])

def cabeceo(H, tope):
    """Cuánto hay que estirar cada dibujo a lo alto para que la cabeza no bote más de `tope` píxeles en todo el ciclo. Nunca más de un 5 %"""
    m = float(np.median(H)); q = min(1, tope / max(1, max(H) - min(H))); return [min(1.05, max(.95, (m + (h - m) * q) / h)) for h in H]

def estira(im, q, suelo):
    """A lo alto y sin mover los pies del suelo"""
    if abs(q - 1) < .004: return im
    a = np.array(im).astype('f4'); a[..., :3] *= a[..., 3:] / 255; o = cv2.warpAffine(a, np.float32([[1, 0, 0], [0, q, suelo * (1 - q)]]), (a.shape[1], a.shape[0]), flags=cv2.INTER_LINEAR)
    o[..., :3] = o[..., :3] * 255 / np.maximum(o[..., 3:], 1); return Image.fromarray(o.clip(0, 255).astype('u1'))

def reparte(P, z, cuanto=.4):
    """Entre dibujo y dibujo hay huecos muy desiguales: con uno largo se ve al cabro deslizarse quieto, y uno de cero no sale nunca. Se acercan al reparto igual"""
    n = len(P); h = [(P[(k + 1) % n] - P[k]) % z for k in range(n)]; h = [x * (1 - cuanto) + z / n * cuanto for x in h]; t = z / sum(h); return [P[0] + sum(h[:k]) * t for k in range(n)]

def frena(dib, sale, clips, meta, ref):
    """Frenar en seco al dejar de correr, para quien no tiene dibujo propio: la zancada con el talón delante, echada hacia atrás hasta que apoya también el otro pie"""
    f = f'{dib}/corre/corre_00.png'
    if glob.glob(f'{dib}/**/dash_frenazo.png', recursive=True) or not os.path.exists(f): return
    im = Image.open(f).convert('RGBA'); a = np.array(im)[..., 3] > 128; ys, xs = np.nonzero(a); y = ys.max(); x = int(xs[ys > y - 20].min()); g = 8
    for g in range(8, 21, 2):
        o = im.rotate(g, Image.BICUBIC, center=(x, int(y))); m = np.array(o)[..., 3] > 128
        if np.nonzero(m[:, :x - 60])[0].max() >= y - 4: break
    b = np.nonzero(m)[0].max(); encaja(o, 0, 1258 - b).save(f'{sale}/frenazo_00.png'); meta['frenazo_00'] = ref; clips['frenazo'] = dict(n=1, p=None, d=.12, l=0); print('frenazo', g, 'grados')

def pasos(dib, sale, clips, meta, ref):
    """Andar con cruce de piernas (paso/, ver pasos.py): sustituye a anda y añade retro (hacia atrás). Cada dibujo sale cuando toca según dónde está
    el pie que apoya (ph, de 0 a 1), no a intervalos iguales: así el pie no patina. z: lo que avanza un ciclo, 100 = la altura de un cabro"""
    d = f'{dib}/paso'
    for c, cl, n, lados in (('anda', 'paso', 8, 'dddiidddii'), ('retro', 'atras', 4, 'iididd')):
        if not all(os.path.exists(f'{d}/{cl}_{k:02d}.png') for k in range(n)): continue
        F = lambda k: f'{d}/{cl}_{k % n:02d}.png'; m = n // 2; L = pisa(f'{d}/paso_01.png', 'd', 0)[1]; X = [[pisa(F(h * m + j), lados[h * (m + 1) + j], L)[0] for j in range(m + 1)] for h in (0, 1)]
        X = [[abs(x - h[0]) for x in np.maximum.accumulate(h[::-1])[::-1]] if cl == 'paso' else [x - h[0] for x in np.maximum.accumulate(h)] for h in X]; z = X[0][-1] + X[1][-1]; P = X[0][:-1] + [X[0][-1] + x for x in X[1][:-1]]
        S = []
        for k in range(n):
            S.append((F(k), P[k])); g = f'{d}/{cl}_{k:02d}m{(k + 1) % n:02d}.png'
            if os.path.exists(g): S.append((g, (P[k] + (P[k + 1] if k < n - 1 else z)) / 2))
        for f in glob.glob(f'{sale}/{c}_??.png'): os.remove(f)
        Q = cabeceo([altura(np.array(Image.open(f).convert('RGBA')), 1258) for f, _ in S], 38) if c == 'anda' else [1] * len(S); E = lambda im, q: estira(im, q, 1258 * N / 1440); print(c, 'bote', round(min(Q), 3), round(max(Q), 3))
        for j, (f, _) in enumerate(S): E((limpia if 'm' in os.path.basename(f)[-7:-4] else lambda i: i)(encaja(Image.open(f))), Q[j]).save(f'{sale}/{c}_{j:02d}.png'); meta[f'{c}_{j:02d}'] = ref
        S = list(zip([f for f, _ in S], reparte([p for _, p in S], z)))
        fijo = json.load(open(f'{d}/medidas.json')).get(c) if os.path.exists(f'{d}/medidas.json') else None  # paso de lado, sin cruzar los pies: no hay pie que medir
        if fijo and 'p' in fijo: z = fijo['z'] * 7; S = list(zip([f for f, _ in S], reparte([p * 7 for p in fijo['p']], z)))  # medido a mano siguiendo el pie que apoya, que aquí llega más atrás de lo que ve pisa()
        elif fijo: z = fijo['z'] * 7; S = [(f, z * i / len(S)) for i, (f, _) in enumerate(S)]
        clips[c] = dict(n=len(S), p=None, d=.55, l=1, z=round(z / 7), ph=[round(p / z % 1, 3) for _, p in S]); print(c, len(S), 'dibujos; avanza', clips[c]['z'], clips[c]['ph'])

def carrera(dib, sale, clips, meta, ref, vuelo=1.7):
    """Correr con las dos piernas (corre/): 0 y 4 cae el pie de delante, 1 y 5 el peso encima, 2 y 6 empuja el de detrás, 3 y 7 en el aire. Sustituye a dash, con ph y z como pasos().
    vuelo: lo que avanza una zancada entera entre lo que recorre el pie mientras apoya"""
    F = [f'{dib}/corre/corre_{k:02d}.png' for k in range(8)]
    if not all(map(os.path.exists, F)): return
    L = pisa(F[1], 'd', 0)[1]; P = []; o = 0
    for h in (0, 4):
        x = [pisa(F[h], 'd', L)[0], pisa(F[h + 1], 'd', L)[0], pisa(F[h + 2], 'i', L)[0]]; a = x[0] - x[2]; b = min(max(x[0] - x[1], a * .36), a * .6); P += [o, o + b, o + a, o + a * (1 + vuelo) / 2]; o += a * vuelo
    for f in glob.glob(f'{sale}/dash_??.png'): os.remove(f)
    I = [np.array(encaja(Image.open(f))) for f in F]; alto = lambda a: int(np.nonzero((a[..., 3] > 128).any(1))[0][0])
    for k in (3, 7):  # en el aire la cabeza no baja de golpe: a la altura de los dibujos de al lado
        q = alto(I[k]) - (alto(I[k - 1]) + alto(I[(k + 1) % 8])) // 2
        if q > 8: I[k] = np.roll(I[k], -q, 0); print('carrera', k, 'sube', q)
    s = round(1258 * N / 1440); Q = cabeceo([altura(a, s) for a in I], 42 * N / 1440); print('carrera bote', round(min(Q), 3), round(max(Q), 3)); I = [np.array(estira(Image.fromarray(a), q, s)) for a, q in zip(I, Q)]
    for j, a in enumerate(I): Image.fromarray(a).save(f'{sale}/dash_{j:02d}.png'); meta[f'dash_{j:02d}'] = ref
    if o < 840: o, P = 1190, [p / o * 1190 for p in P]  # con las piernas cortas no se encuentra bien el pie: la zancada, a ojo
    clips['dash'] = dict(n=8, p=None, d=.36, l=1, z=min(190, round(o / 7)), ph=[round(p / o, 3) for p in P]); print('carrera avanza', clips['dash']['z'], clips['dash']['ph'])

if __name__ == '__main__':
    que, id_, src = sys.argv[1:4]; lucha.instala(id_)
    if que == 'guias': guias(src, sys.argv[4]); sys.exit()
    dib, sale = sys.argv[4:6]; os.makedirs(sale, exist_ok=True); meta = {}; [meta.update(json.load(open(f))) for f in glob.glob(f'{src}/meta*.json')]; nuevo = {}; clips = {}
    ajuste = json.load(open(f'{dib}/ajustes.json')) if os.path.exists(f'{dib}/ajustes.json') else {}  # {"directo_02": [dx, dy]} en píxeles del dibujo
    presta = json.load(open(f'{dib}/prestados.json')) if os.path.exists(f'{dib}/prestados.json') else {}; obj = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../client/assets/poderes/obj')
    for f in glob.glob(f'{sale}/*'): os.remove(f)
    for c, (n, *_r) in A.CLIPS.items():
        K, p = claves(c) if c in CLAVES else (list(range(n)), None); F = [f'{dib}/{c}_{i:02d}.png' for i in K]; hay = [os.path.exists(f) for f in F]
        if c not in CLAVES or not all(hay):
            if any(hay): print(f'{c}: faltan', [os.path.basename(f) for f, h in zip(F, hay) if not h])
            if c in presta:  # mientras no lleguen los suyos
                for j, q in enumerate(presta[c]['f']): prestado(q, dib, obj).save(f'{sale}/{c}_{j:02d}.png'); nuevo[f'{c}_{j:02d}'] = meta[q['d']]
                clips[c] = dict(n=len(presta[c]['f']), p=presta[c].get('p')); print(c, 'con dibujos prestados'); continue
            print(c, 'SIGUE EN 3D')
            for i in range(n): os.symlink(os.path.abspath(f'{src}/{c}_{i:02d}.png'), f'{sale}/{c}_{i:02d}.png'); nuevo[f'{c}_{i:02d}'] = meta[f'{c}_{i:02d}']
            continue
        for j, (i, f) in enumerate(zip(K, F)):
            im = Image.open(f)
            if alfa(im).mean() > .9: sys.exit(f'{f}: no tiene el fondo transparente')
            k = f'{c}_{i:02d}'; dx, dy = ajuste.get(k, (0, 0)); o = encaja(im, dx, dy); o.save(f'{sale}/{c}_{j:02d}.png'); nuevo[f'{c}_{j:02d}'] = meta[k]
            if not os.path.exists(f'{src}/{k}.png'): continue  # arte/guias/<id> solo trae las medidas: basta para montar
            g = caja(alfa(Image.open(f'{src}/{k}.png'))); d = caja(alfa(o)); print(k, 'guía', *g, '| dibujo', *d)
        clips[c] = dict(n=len(K), p=p)
    for c, (q, d, l) in {**EXTRA, **DE.get(id_, {})}.items():
        T = [t.split() for t in q.split('|')]; F = sum(T, []); ruta = lambda f: next((p for p in (f'{dib}/extra/{f[1:].split("=")[0]}.png', f'{dib}/{f[1:].split("=")[0]}.png') if os.path.exists(p)), '') if f[0] == '+' else f'{dib}/{f}.png'
        if not all(os.path.exists(ruta(f)) for f in F): print(c, 'sin todos los extra'); continue
        L = []
        for f in F: k = f.split('=')[-1]; n = f[1:].split('=')[0] if f[0] == '+' else f; L.append((encaja(Image.open(ruta(f)), *ajuste.get(n, (0, 0))), meta[k]))
        for f in glob.glob(f'{sale}/{c}_??.png'): os.remove(f)
        for j, (im, m) in enumerate(L): im.save(f'{sale}/{c}_{j:02d}.png'); nuevo[f'{c}_{j:02d}'] = m
        clips[c] = dict(n=len(L), p=tuple(map(len, T)) if len(T) > 1 else None, **(dict(d=d, l=l) if d else {})); print(c, 'con extra:', len(L))
    mas(dib, sale, clips, nuevo, nuevo['reposo_00'], encaja); entre(dib, sale, clips, nuevo); pasos(dib, sale, clips, nuevo, nuevo['reposo_00']); carrera(dib, sale, clips, nuevo, nuevo['reposo_00']); frena(dib, sale, clips, nuevo, nuevo['reposo_00']); carga(dib, sale, id_, clips, nuevo, encaja) or cose(sale, id_, clips, nuevo); json.dump(nuevo, open(f'{sale}/meta0.json', 'w')); json.dump(clips, open(f'{sale}/clips.json', 'w'))
