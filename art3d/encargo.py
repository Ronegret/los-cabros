"""Personajes que nacen dibujados, sin figura 3D debajo: el encargo para el dibujante y el montaje en el juego.

  python3 encargo.py pide  <id|todos> <salida>                hoja del encargo (ENCARGO.md y encargo.json): un texto por dibujo, por orden
  python3 encargo.py monta <id> <originales> <dibujos>        quita el fondo, iguala tamaños y coloca cada original en sus fotogramas
  python3 encargo.py hoja  <id> <dibujos> <salida>            carpeta lista para: python3 empaqueta.py <id> <salida>

Los originales se llaman como el dibujo del encargo (guardia.png, jab.png, rasca_1.png...). Alturas y huecos se toman de los dibujos de
Charles (arte/dibujos/charles), así que los doce caen en el mismo sitio. Datos: arte/encargos/comunes.json y arte/encargos/<id>.json
(ahí, "escala": {"gancho_c": 1.17} corrige un original que salió pequeño y "guardia_alto" descuenta el sombrero).
Al terminar: importar anim-<id>.js en client/src/lucha/anim.js (TODOS), poner los dos retratos en client/assets/lucha/cara y quitar prov en shared/lucha/nueve.js.
"""
import json, os, re, sys, subprocess
import numpy as np
from PIL import Image
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(AQUI); ENC = f'{RAIZ}/arte/encargos'; GUIA = f'{RAIZ}/arte/dibujos/charles'
NUEVE = 'migue polonio vegano carreno luis isa jano peter sammy marcial luchin'.split()
COM = json.load(open(f'{ENC}/comunes.json')); L, SUELO, ALTO = 1440, 1258, 700
CLAVES = {'dosmanos': [1, 3, 4], 'dospies': [0, 1, 3, 4], 'cabezazo': [0, 2, 3], 'trago': [0, 2, 4, 7], 'victoria': [0, 3, 6, 9], 'burla': [0, 4, 9, 13, 17]}  # los que ya existían conservan su número
SELLO = ['dosmanos', 'dospies', 'cabezazo']; GESTO = ['trago', 'burla', 'victoria', 'baile', 'llora']
AIRE = {'taconazo', 'portatilazo', 'zanahoria', 'panzazo', 'remateaire', 'siesta', 'girosalsa', 'crujido', 'plancha', 'volador'}  # golpes que se dan saltando
MEZCLA = {'gancho': 'gancho_00|gancho_02|agarre_05 gancho_05', 'lanza': 'lanza_00|lanza_02|agarre_05 lanza_05', 'agarre': 'agarre_00|agarre_02 agarre_03|agarre_05', 'patada': 'patada_00|patada_02|patadafrontal_04 patada_03',
          'deslizada': 'deslizada_00|deslizada_02|deslizada_04 agachado_01', 'picado': 'picado_00|picado_02|picado_03 aterriza_02', 'suelta': 'suelta_00|suelta_02|agarre_05 suelta_05', 'barrido': 'barrido_00|barrido_02|barrido_05 agachado_01'}
NUEVOS = {'frenazo': ('aterriza_00', .12), 'lleva': ('agarre_02', 1), 'tira': ('agarre_02|agarre_03|agarre_05', .4)}  # coger y tirar cosas, con los dibujos de su agarre
SUYO = {'isa': {'escudazo': 'escudazo_00|dosmanos_03|escudazo_02'}}  # golpes propios con otro reparto de sus dibujos
dato = lambda i: json.load(open(f'{ENC}/{i}.json'))

def suple():  # qué dibujo de Charles da la altura de cada golpe propio: está en el navegador, en nueve/clips.js
    t = open(f'{RAIZ}/client/src/lucha/nueve/clips.js').read(); return dict(re.findall(r"(\w+): '(\w+)'", t.split('SUPLE')[1].split('};')[0]))
def tabla(i):
    """fotograma -> [dibujo, modo, escala, dx, giro]"""
    T = dict(COM['montaje'])
    for c, P in dato(i)['clips'].items():
        K = CLAVES.get(c, range(len(P)))
        for j, k in enumerate(K): T[f'{c}_{k:02d}'] = [f'{c}_{j}', ('guia' if j == 3 else 'aire') if c == 'dospies' else 'aire' if c in AIRE else 'fijo']
    return T
def tramos(c, n): return None if c in GESTO else (2, 1, 1) if c == 'dospies' else (1, 1, 1)

# ---------- El encargo ----------
def pide(i, sale):
    d = dato(i); f = d['fondo']; fondo = f'flat plain {"magenta" if f == "#FF00FF" else "green"} background {f}, no floor, no shadow, no text, no logos'
    cuerpo = 'Full body with both feet visible and empty margin all around, side three-quarter view FACING RIGHT, same size and scale'; fijo = 'Same character as image 1, exactly the same face, hair, clothes, proportions, ink line and flat colours. Fists straight in line with the forearm, never hanging.'
    P = [dict(dibujo='guardia', refs=['los-doce-comic.jpg (recorte del personaje)', 'rodrigo/reposo_00.png'], texto=f'Image 1 is the character. Image 2 gives ONLY THE POSE, the ink line and the finish. Drawing of one character for a 2D fighting game, comic style, thick dark ink line, flat colours with one flat shadow. {d["aspecto"]} {cuerpo} as image 2, mouth closed, {fondo}.', bloque='1. Guardia: enseñarla a Rodrigo antes de seguir')]
    pon = lambda n, t, b, r=None: P.append(dict(dibujo=n, refs=['guardia'] + ([r] if r else []), texto=f'{fijo} {"Image 2 gives ONLY THE POSE, never the face, body or clothes. " if r else ""}Change only the pose: {t} {cuerpo}, {fondo}.', bloque=b))
    for n, (r, t) in COM['poses'].items(): pon(n, t, '2. Pelea común: misma postura que Rodrigo', f'{"rodrigo" if os.path.exists(f"{RAIZ}/arte/dibujos/rodrigo/{r}.png") else "charles"}/{r}.png')
    orden = [c for c in d['clips'] if c not in SELLO + GESTO] + SELLO + GESTO
    for c in orden:
        for j, t in enumerate(d['clips'][c]): pon(f'{c}_{j}', t, '3. Golpes propios' if c not in SELLO + GESTO else '4. Golpes sello' if c in SELLO else '5. Trago, burla, victoria y baile')
    for n, t in (('retrato', 'calm, serious and confident look, mouth closed'), ('retrato-gana', 'happy winner look, proud smile, one eyebrow raised')): P.append(dict(dibujo=n, refs=['guardia'], texto=f'{fijo.split(" Fists")[0]} Bust portrait from the chest up, head and hat complete with margin above, three-quarter view facing right, {t}, {fondo}.', bloque='6. Retratos'))
    os.makedirs(f'{sale}/{i}', exist_ok=True); json.dump(dict(id=i, fondo=f, dibujos=P, montaje=tabla(i)), open(f'{sale}/{i}/encargo.json', 'w'), ensure_ascii=False, indent=1)
    M = [f'# Encargo de {i}', '', f'{len(P)} dibujos. Fondo {f}. Formato 1:1. Cada archivo se llama como su dibujo y va a `originales/`.', '']; b = ''
    for q in P:
        if q['bloque'] != b: b = q['bloque']; M += [f'## {b}', '']
        M += [f'**{q["dibujo"]}** (referencias: {", ".join(q["refs"])})', '', f'> {q["texto"]}', '']
    open(f'{sale}/{i}/ENCARGO.md', 'w').write('\n'.join(M)); print(i, len(P), 'dibujos,', len(tabla(i)), 'fotogramas'); return len(P)

# ---------- De originales a fotogramas ----------
def recorta(f):
    """Quita el fondo liso, verde o magenta (lo mira en la esquina), y se queda con la figura"""
    from scipy import ndimage as nd
    im = Image.open(f)
    if im.mode == 'RGBA' and np.asarray(im)[..., 3].min() < 10: return np.asarray(im).astype(float)
    a = np.asarray(im.convert('RGB')).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]; E = a[10:80, 10:80].reshape(-1, 3).mean(0); mag = min(E[0], E[2]) > E[1]
    ex = np.minimum(r, b) - g if mag else g - np.maximum(r, b); m = np.median(ex[10:80, 10:80])
    if m < 60: sys.exit(f'{f}: el fondo no es liso verde ni magenta')
    al = np.clip(1 - (ex - 12) / (m * .7 - 12), 0, 1); lab, n = nd.label(al > .3); s = nd.sum(al > .3, lab, range(1, n + 1)); al *= nd.binary_dilation(np.isin(lab, 1 + np.flatnonzero(s > s.max() * .02)), iterations=2)
    q = np.maximum(ex - 3, 0); return np.dstack([r - q, g, b - q, al * 255] if mag else [r, np.minimum(g, np.maximum(r, b) + 3), b, al * 255])
def caja(a): y, x = np.where(a[..., 3] > 128); return x.min(), x.max() + 1, y.min(), y.max() + 1
def pega(a, e, x, y, cx, cy):
    """El punto (cx, cy) del original cae en (x, y) del lienzo, a escala e"""
    import cv2
    p = a.astype('f4').copy(); p[..., :3] *= p[..., 3:] / 255; o = cv2.warpAffine(p, np.float32([[e, 0, x - e * cx], [0, e, y - e * cy]]), (L, L), flags=cv2.INTER_AREA if e < 1 else cv2.INTER_CUBIC)
    o[..., :3] = o[..., :3] * 255 / np.maximum(o[..., 3:], 1); o[o[..., 3] < 6] = 0; return Image.fromarray(o.clip(0, 255).astype('u1'), 'RGBA')
def respira(im, s):  # pecho y cabeza suben o bajan 11 px; los pies, quietos
    import cv2
    y = np.arange(L, dtype='f4'); t = np.clip((y - (SUELO - .58 * ALTO)) / (.48 * ALTO), 0, 1); my = y + s * 11 * (1 - t * t * (3 - 2 * t)); a = np.asarray(im).astype('f4'); a[..., :3] *= a[..., 3:] / 255
    o = cv2.remap(a, np.tile(y, (L, 1)), np.tile(my[:, None], (1, L)).astype('f4'), cv2.INTER_LINEAR); o[..., :3] = o[..., :3] * 255 / np.maximum(o[..., 3:], 1); return Image.fromarray(o.clip(0, 255).astype('u1'), 'RGBA')

def monta(i, orig, sale):
    os.makedirs(sale, exist_ok=True); S = suple(); hay = {os.path.splitext(f)[0]: f'{orig}/{f}' for f in os.listdir(orig)}; memo = {}
    if 'guardia' not in hay: sys.exit('Falta guardia: de ella sale el tamaño de todos')
    def lee(n, g=0):
        if (n, g) not in memo:
            a = recorta(hay[n])
            if g: im = Image.fromarray(a.clip(0, 255).astype('u1'), 'RGBA'); a = np.asarray(im.rotate(-g, Image.BICUBIC, expand=True)).astype(float)
            memo[n, g] = (a, caja(a))
        return memo[n, g]
    g = lee('guardia')[1]; e0 = ALTO / (g[3] - g[2]); cx0 = (g[0] + g[1]) / 2; falta = {}; n = 0
    if 'guardia_alto' in dato(i): e0 *= dato(i)['guardia_alto']  # sombreros y tupés: qué parte del alto es cuerpo
    def guia(k):
        c, j = k.rsplit('_', 1)
        if not os.path.exists(f'{GUIA}/{k}.png'):
            F = sorted(f for f in os.listdir(GUIA) if re.fullmatch(S.get(c, c) + r'_\d+\.png', f)); k = F[min(int(j) * (len(F) - 1) // 2, len(F) - 1)][:-4]
        return caja(np.asarray(Image.open(f'{GUIA}/{k}.png').convert('RGBA')))
    def uno(k, d, modo, r):
        if modo == 'respira': im = respira(pega(lee(d)[0], e0, L / 2, SUELO, cx0, g[3]), r[0])
        else:
            esc, dx, gi = (r + [1, 0, 0][len(r):]); esc *= dato(i).get('escala', {}).get(d, 1); a, b = lee(d, gi)
            if modo == 'fijo': im = pega(a, e0 * esc, L / 2 + dx, SUELO, cx0, b[3])
            elif modo == 'carrera': im = pega(a, e0 * esc, L / 2 + dx, guia(k)[3], cx0, b[3])
            else: q = guia(k); im = pega(a, e0 * esc, (q[0] + q[1]) / 2 + dx, q[3] if modo == 'aire' else SUELO, (b[0] + b[1]) / 2, b[3])
        im.save(f'{sale}/{k}.png', compress_level=1); z = im.getchannel('A').getbbox()
        if z[0] < 2 or z[1] < 2 or z[2] > L - 2 or z[3] > L - 2: print('se sale del lienzo:', k)
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(os.cpu_count()) as H:
        list(H.map(lee, {d for d, *_ in tabla(i).values() if d in hay})); T = []
        for k, (d, modo, *r) in tabla(i).items():
            if d in hay: T.append(H.submit(uno, k, d, modo, r)); n += 1
            else: falta.setdefault(d, []).append(k)
        [t.result() for t in T]
    print(n, 'fotogramas;', 'completo' if not falta else 'faltan ' + ', '.join(sorted(falta))); return falta

# ---------- De fotogramas a hoja ----------
def hoja(i, dib, sale):
    from dibujados import encaja, entre, pasos, carrera, frena, N, claves, CLAVES as CD
    from llevando import carga, cose, mas
    from estudio_medidas import PIE
    os.makedirs(sale, exist_ok=True); [os.remove(f'{sale}/{f}') for f in os.listdir(sale)]; S = suple(); t = open(f'{RAIZ}/client/src/lucha/anim-charles.js').read(); C = json.loads(t[t.index('{'):t.rindex('}') + 1])['clips']; T = tabla(i)
    aj = json.load(open(f'{dib}/ajustes.json')) if os.path.exists(f'{dib}/ajustes.json') else {}  # {"dash_00": [dx, dy, grados]}: mueve o inclina un dibujo sin tocar el original
    def lee(k):
        im = Image.open(f'{dib}/{k}.png'); q = aj.get(k)
        if q and len(q) > 2: im = im.convert('RGBa').rotate(-q[2], Image.BICUBIC, center=(im.width / 2, im.height * .7)).convert('RGBA')
        return encaja(im, *q[:2]) if q else encaja(im)
    fx, fy = N / 2, PIE * N / 480; meta = {}; clips = {}; mal = []
    for c in dict.fromkeys(k.rsplit('_', 1)[0] for k in T):
        F = sorted(k for k in T if k.rsplit('_', 1)[0] == c); no = [k for k in F if not os.path.exists(f'{dib}/{k}.png')]
        if no: mal += no; continue
        propio = c in dato(i)['clips']; p = tramos(c, len(F)) if propio else claves(c)[1] if c in CD else None; p = (1, 1, 1) if p and sum(p) != len(F) == 3 else p; q = C.get(c) or C.get(S.get(c, ''), C['directo'])
        for j, k in enumerate(F):
            lee(k).save(f'{sale}/{c}_{j:02d}.png'); m = q['f'][min(j, len(q['f']) - 1)]; meta[f'{c}_{j:02d}'] = [m[6] + fx, m[7] + fy]
        clips[c] = dict(n=len(F), p=p, d=1.6 if c == 'baile' else q['d'], l=1 if c == 'baile' else q['l'])
    # Golpes comunes con más dibujos, juntando los que ya hay (como EXTRA en dibujados.py, sin tocar los golpes propios)
    for c, q in MEZCLA.items():
        if c in dato(i)['clips'] or c not in clips: continue
        P = [t.split() for t in q.split('|')]; q0 = C.get(c) or C['directo']; m = q0['f'][-1]
        for j, k in enumerate(sum(P, [])): lee(k).save(f'{sale}/{c}_{j:02d}.png'); m = q0['f'][min(j, len(q0['f']) - 1)]; meta[f'{c}_{j:02d}'] = [m[6] + fx, m[7] + fy]
        clips[c].update(n=sum(map(len, P)), p=tuple(map(len, P)))
    pone = lambda c, j, k: (lee(k).save(f'{sale}/{c}_{j:02d}.png'), meta.__setitem__(f'{c}_{j:02d}', [fx, fy]))
    for c, q in SUYO.get(i, {}).items(): [pone(c, j, k) for j, k in enumerate(q.split('|'))]
    for c, (q, d) in NUEVOS.items():
        if c not in clips: L = q.split('|'); [pone(c, j, k) for j, k in enumerate(L)]; clips[c] = dict(n=len(L), p=(1, 1, 1) if len(L) == 3 else None, d=d, l=0)
    if mal: sys.exit('Faltan fotogramas: ' + ' '.join(mal))
    mas(dib, sale, clips, meta, meta['reposo_00'], encaja); entre(dib, sale, clips, meta); pasos(dib, sale, clips, meta, meta['reposo_00']); carrera(dib, sale, clips, meta, meta['reposo_00']); frena(dib, sale, clips, meta, meta['reposo_00']); carga(dib, sale, i, clips, meta, encaja) or cose(sale, i, clips, meta); json.dump(meta, open(f'{sale}/meta0.json', 'w')); json.dump(dict(solo=True, clips=clips), open(f'{sale}/clips.json', 'w')); print(len(meta), 'fotogramas,', len(clips), 'clips')

if __name__ == '__main__':
    que, i, *r = sys.argv[1:]
    if que == 'pide': print(sum(pide(c, r[0]) for c in (NUEVE if i == 'todos' else [i])), 'dibujos en total')
    else: {'monta': monta, 'hoja': hoja}[que](i, *r)
