"""Fotogramas dibujados a mano (o con un generador) en lugar de los del esqueleto 3D.

  python3 dibujados.py guias <id> <fotogramas 3D> <salida>             siluetas y posturas de referencia, con la lista de lo que hace falta
  python3 dibujados.py encaja <id> <fotogramas 3D> <dibujos> <salida>  ajusta escala y pies de cada dibujo a su guía y deja una carpeta lista para empaqueta.py

Cada dibujo se llama como su guía (jab_01.png), con fondo transparente y mirando a la derecha. Las reglas del combate no miran el
dibujo: cajas y tiempos salen de shared/lucha/golpes.js, así que un clip puede tener los fotogramas que haga falta.
Un clip se cambia solo si están todos sus dibujos; los demás siguen con los del 3D.
"""
import json, glob, os, sys, numpy as np
from PIL import Image, ImageDraw
import animaciones as A, lucha

# De cada clip, qué posturas del 3D se dibujan. En los golpes van por tramos: preparar | dar | recoger
CLAVES = {
    'reposo': [0, 3, 6, 9], 'anda': [0, 2, 4, 5, 7, 9], 'dash': [0, 1, 3, 4, 5, 7], 'atras': [0], 'cubre': [1], 'cubregolpe': [0, 2], 'cubrebajo': [0],
    'salto': [0, 3, 5, 7], 'aterriza': [0, 2], 'doble': [0, 2, 3, 4, 5, 7], 'impulso': [1], 'dano': [0, 2], 'danobajo': [0, 2], 'vuela': [0, 2, 3, 5], 'tirado': [1],
    'levanta': [0, 1, 2, 4], 'mareo': [0, 2, 4, 6], 'trago': [0, 2, 4, 7], 'carga': [0, 2], 'suelta': [0, 2, 5], 'embiste': [1], 'golpe': [0, 2, 5], 'golpeup': [0, 3, 5],
    'puno': [0, 2, 4], 'victoria': [0, 3, 6, 9], 'burla': [0, 4, 9, 13, 17],
    'jab': '0|1|3', 'gancho': '0|2|5', 'barrido': '0|2|5', 'lanza': '0|2|5', 'directo': '0|2|4', 'aire1': '0|1|3', 'aire2': '1|2|4', 'aire3': '0|3|6', 'agarre': '0|1 2 3|5',
    'pesazo': '0 2|3 5|7', 'lanzapesa': '0 2|4|7', 'balanceo': '0|3 5 7|10', 'arranque': '0|2 4|6', 'plomo': '0|3|6',
    'barrigazo': '0 2|4|7', 'pausa': '0 2|3|6', 'machaca': '0|2 4 7|11', 'panzazo': '1|3|7'}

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

def encaja(im, guia):
    """Escala y coloca el dibujo para que tape lo mejor posible la silueta de la guía. Los pies mandan: la base no se mueve"""
    N = guia.shape[0]; gx0, gy0, gx1, gy1 = caja(guia); im = im.convert('RGBA').crop(caja(alfa(im))); q0 = (gy1 - gy0) / im.height; mejor = (-1,)
    for e in np.linspace(.88, 1.12, 13):
        q = q0 * e; w, h = max(1, round(im.width * q)), max(1, round(im.height * q)); m = alfa(im.resize((w, h), Image.BILINEAR)); cx = (gx0 + gx1) / 2 - w / 2
        for dx in range(-48, 49, 6):
            x, y = round(cx + dx), gy1 - h; f = np.zeros_like(guia); a, b = max(0, x), max(0, y); f[b:y + h, a:x + w] = m[b - y:b - y + N - b, a - x:a - x + N - a]
            s = (f & guia).sum() / (f | guia).sum()
            if s > mejor[0]: mejor = (s, x, y, w, h)
    s, x, y, w, h = mejor; out = Image.new('RGBA', (N, N)); pre = np.array(im).astype('f4'); pre[..., :3] *= pre[..., 3:] / 255  # sin halo del color de fondo
    r = np.array(Image.merge('RGBA', [Image.fromarray(pre[..., i].astype('u1')) for i in range(4)]).resize((w, h), Image.LANCZOS)).astype('f4'); r[..., :3] = (r[..., :3] * 255 / np.maximum(r[..., 3:], 1)).clip(0, 255)
    out.paste(Image.fromarray(r.astype('u1')), (x, y)); return out, s

if __name__ == '__main__':
    que, id_, src = sys.argv[1:4]; lucha.instala(id_)
    if que == 'guias': guias(src, sys.argv[4]); sys.exit()
    dib, sale = sys.argv[4:6]; os.makedirs(sale, exist_ok=True); meta = {}; [meta.update(json.load(open(f))) for f in glob.glob(f'{src}/meta*.json')]; nuevo = {}; clips = {}
    for f in glob.glob(f'{sale}/*'): os.remove(f)
    for c, (n, *_r) in A.CLIPS.items():
        K, p = claves(c) if c in CLAVES else (list(range(n)), None); F = [f'{dib}/{c}_{i:02d}.png' for i in K]; hay = [os.path.exists(f) for f in F]
        if c not in CLAVES or not all(hay):
            if any(hay): print(f'{c}: faltan', [os.path.basename(f) for f, h in zip(F, hay) if not h])
            for i in range(n): os.symlink(os.path.abspath(f'{src}/{c}_{i:02d}.png'), f'{sale}/{c}_{i:02d}.png'); nuevo[f'{c}_{i:02d}'] = meta[f'{c}_{i:02d}']
            continue
        for j, (i, f) in enumerate(zip(K, F)):
            im = Image.open(f)
            if alfa(im).mean() > .9: sys.exit(f'{f}: no tiene el fondo transparente')
            o, s = encaja(im, alfa(Image.open(f'{src}/{c}_{i:02d}.png'))); o.save(f'{sale}/{c}_{j:02d}.png'); nuevo[f'{c}_{j:02d}'] = meta[f'{c}_{i:02d}']; print(f'{c}_{i:02d} coincide {s:.0%}', '' if s > .6 else ' <- revisar la postura')
        clips[c] = dict(n=len(K), p=p)
    json.dump(nuevo, open(f'{sale}/meta0.json', 'w')); json.dump(clips, open(f'{sale}/clips.json', 'w'))
