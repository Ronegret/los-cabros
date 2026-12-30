"""Animaciones del esqueleto. Cada clip: (fotogramas, duración s, bucle, función t 0..1 -> dict de pose)."""
import numpy as np
sin, cos, pi = np.sin, np.cos, np.pi
suave = lambda t: t * t * (3 - 2 * t)
def entre(a, b, t, k=''):
    if isinstance(a, dict): return {k: (entre(a[k], b[k], t) if k != 'lleva' else (a if t < .5 else b)[k]) if k in a and k in b else (a.get(k, b.get(k))) for k in {*a, *b}}
    if isinstance(a, (tuple, list)): return tuple(entre(x, y, t) for x, y in zip(a, b))
    if isinstance(a, str) or a is None: return a if t < .5 else b
    return a + (b - a) * t
def claves(t, ks, e=suave):  # ks: [(tiempo, pose), ...]
    for (a, A), (b, B) in zip(ks, ks[1:]):
        if t <= b: return entre(A, B, e(np.clip((t - a) / (b - a), 0, 1)))
    return dict(ks[-1][1])
def con(P, **k): return {**P, **k}
def catmull(t, pts):  # pts periódicos [(t, vector)]
    n = len(pts); T = [p[0] for p in pts]; i = max([j for j in range(n) if T[j] <= t], default=n - 1); g = lambda j: (T[j % n] + (j // n), np.array(pts[j % n][1], float)); t0 = t if T[i] <= t else t + 1
    (a, A), (b, B), (c, C), (d, D) = g(i - 1), g(i), g(i + 1), g(i + 2); u = (t0 - b) / (c - b); m1 = (C - A) / (c - a) * (c - b); m2 = (D - B) / (d - b) * (c - b); u2, u3 = u * u, u ** 3; return (2 * u3 - 3 * u2 + 1) * B + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * C + (u3 - u2) * m2

# Guardia: peso repartido, puños arriba, pecho fuera
G0 = dict(pelvis=(2, 0, 0), pecho=(2, 6, 0), cabeza=(0, -4, 0), z=-.07, x=0, sueloC=(-.16, 0, 0, .34), sueloL=(.20, 0, 0, .30), brazoC=(-8, 24, 0), codoC=62, brazoL=(24, 20, 0), codoL=78, munecaC=(0, 0), munecaL=(0, 0), gesto='decidido')
def reposo(t):
    b = sin(2 * pi * t); b2 = sin(2 * pi * t - .8); g = 'cerrado' if .80 < t < .90 else 'decidido'
    return con(G0, giro=-12, z=-.075 + .022 * b, pecho=(2 - 2.2 * b, 6, 0), cabeza=(1.5 * b2, -4 + 2 * sin(2 * pi * t), 0), brazoC=(-8 + 4 * b2, 24 + 3 * b2, 0), brazoL=(14 + 4 * b2, 26 + 3 * b2, 0), codoC=62 - 5 * b2, codoL=70 - 5 * b2, aplasta=1 + .008 * b, gesto=g)

APOYO = .26; PASO = .56  # fracción de ciclo con el pie clavado y medio paso; de aquí sale la velocidad sin patinar
def pie_corre(f):  # f=0 contacto del talón
    if f <= APOYO: u = f / APOYO; return (PASO - 2 * PASO * u, 0, 16 * max(0, 1 - u * 5) - 38 * max(0, (u - .6) / .4) ** 1.4)
    return tuple(catmull(f, [(0, (PASO, 0, 16)), (APOYO, (-PASO, 0, -38)), (.36, (-.74, .27, -78)), (.48, (-.50, .52, -84)), (.62, (.06, .47, -44)), (.76, (.55, .36, -8)), (.90, (.74, .14, 20))]))
def corre(t):
    c, l = pie_corre(t % 1), pie_corre((t + .5) % 1); w = cos(2 * pi * (t - .02)); h = cos(4 * pi * (t - .13))
    return dict(pelvis=(8, 9 * w, 3 * sin(2 * pi * t)), pecho=(13 - 2 * h, -21 * w, -3 * sin(2 * pi * t)), cabeza=(-15 + 3 * h, 10 * w, 0), x=-.02, z=-.155 - .075 * h,
        sueloC=(*c, .15), sueloL=(*l, .15), brazoC=(-4 - 58 * w, 18 + 5 * w, 0), codoC=92 - 14 * w, brazoL=(-4 + 58 * w, 18 - 5 * w, 0), codoL=92 + 14 * w, gesto='furia' if .0 <= t % 1 < .5 else 'decidido')

SUBE = dict(pelvis=(4, 0, 0), pecho=(6, -10, 0), cabeza=(-14, 6, 0), musloC=(-22, 6), rodillaC=48, pieC=-35, musloL=(92, 8), rodillaL=96, pieL=-15, brazoC=(150, 22, 0), codoC=30, brazoL=(-38, 34, 0), codoL=60, gesto='grito')
CIMA = dict(pelvis=(8, 0, 0), pecho=(12, 0, 0), cabeza=(-8, 0, 0), musloC=(70, 14), rodillaC=112, pieC=-20, musloL=(98, 12), rodillaL=118, pieL=-15, brazoC=(62, 58, 0), codoC=52, brazoL=(62, 58, 0), codoL=52, gesto='decidido')
CAE = dict(pelvis=(-4, 0, 0), pecho=(2, 8, 0), cabeza=(14, 0, 0), musloC=(34, 14), rodillaC=52, pieC=-22, musloL=(-10, 12), rodillaL=40, pieL=-28, brazoC=(128, 52, 0), codoC=34, brazoL=(112, 60, 0), codoL=36, gesto='susto')
def salto(t): return claves(t, [(0, SUBE), (.28, con(SUBE, brazoC=(158, 20, 0))), (.55, CIMA), (.82, CAE), (1, con(CAE, brazoC=(142, 50, 0), brazoL=(126, 58, 0), musloL=(-2, 12)))])
def aterriza(t):
    A = con(G0, z=-.42, pelvis=(14, 0, 0), pecho=(18, 4, 0), cabeza=(-20, 0, 0), sueloC=(-.20, 0, 0, .42), sueloL=(.22, 0, 0, .42), brazoC=(-34, 46, 0), codoC=36, brazoL=(10, 50, 0), codoL=30, aplasta=.90, gesto='dolor'); return claves(t, [(0, A), (.35, con(A, z=-.36, aplasta=.95)), (1, con(G0, z=-.10))])
def doble(t):
    B = con(CIMA, musloC=(118, 10), rodillaC=138, musloL=(122, 10), rodillaL=140, pecho=(34, 0, 0), cabeza=(26, 0, 0), brazoC=(74, 12, 0), codoC=86, brazoL=(74, 12, 0), codoL=86, gesto='furia')
    P = claves(t, [(0, SUBE), (.18, B), (.78, B), (1, con(CIMA, brazoC=(30, 82, 0), brazoL=(100, 70, 0), codoC=15, codoL=15, gesto='risa'))]); P['vuelta'] = 360 * suave(np.clip(t * 1.04, 0, 1)); return P
def impulso(t):  # cuerpo tumbado, un puño por delante
    A = dict(pelvis=(20, 0, 0), pecho=(4, 14, 0), cabeza=(-58, -16, 0), musloC=(-14, 5), rodillaC=22, pieC=-48, musloL=(16, 5), rodillaL=58, pieL=-40, brazoL=(168, 8, 0), codoL=6, brazoC=(-28, 14, 0), codoC=20, vuelta=50, gesto='grito'); return claves(t, [(0, con(A, vuelta=20, brazoL=(110, 14, 0), codoL=70)), (.3, A), (1, con(A, vuelta=44))])
def vuelo(t):
    b = sin(2 * pi * t); d = cos(2 * pi * t); return dict(pelvis=(16, 0, 3 * d), pecho=(6, 0, -3 * d), cabeza=(-36, 0, 0), musloC=(-16 + 9 * b, 8), rodillaC=34 + 9 * d, pieC=-42, musloL=(14 - 9 * b, 8), rodillaL=48 - 9 * d, pieL=-38, brazoC=(12 + 7 * d, 82 + 9 * b, 0), codoC=16, brazoL=(12 + 7 * d, 82 + 9 * b, 0), codoL=16, vuelta=14, gesto='risa')
def carga(t):  # sostiene el barril gigante que crece sobre su cabeza
    b = sin(4 * pi * t); c = sin(6 * pi * t + 1); return con(G0, pelvis=(0, 0, 0), pecho=(-7 + c, 0, 0), cabeza=(-6, 4 * b, 0), z=-.31 + .018 * b, sueloC=(-.18, 0, 0, .50), sueloL=(.22, 0, 0, .50), brazoC=(166 + 2 * b, 26, 0), codoC=24 + 4 * c, brazoL=(166 - 2 * b, 26, 0), codoL=24 - 4 * c, munecaC=(-50, 0), munecaL=(-50, 0), gesto='furia', manos=('abierta', 'abierta'))
def suelta(t):
    A = con(carga(0), pecho=(-20, 0, 0), brazoC=(186, 24, 0), brazoL=(186, 24, 0), codoC=40, codoL=40, z=-.22)
    B = con(carga(0), pelvis=(16, 0, 0), pecho=(30, 0, 0), cabeza=(-30, 0, 0), z=-.30, x=.10, sueloC=(-.46, 0, -26, .36), sueloL=(.42, 0, 0, .36), brazoC=(84, 14, 0), brazoL=(84, 14, 0), codoC=8, codoL=8, munecaC=(30, 0), munecaL=(30, 0), gesto='grito'); return claves(t, [(0, A), (.12, A), (.32, B), (.62, con(B, z=-.33)), (1, con(G0, manos=('abierta', 'abierta')))])
def puno(t):
    A = con(G0, pelvis=(0, -16, 0), pecho=(-4, -30, 0), cabeza=(0, 34, 0), brazoC=(-56, 26, 0), codoC=112, brazoL=(50, 14, 0), codoL=80, x=-.06, gesto='furia')
    B = con(G0, pelvis=(8, 24, 0), pecho=(14, 34, 0), cabeza=(-14, -46, 0), brazoC=(116, 2, 0), codoC=2, brazoL=(-30, 26, 0), codoL=105, x=.16, z=-.16, sueloC=(-.42, 0, -34, .30), sueloL=(.40, 0, 0, .30), escala={'manoC': 1.45}, gesto='grito'); return claves(t, [(0, con(A, escala={'manoC': 1})), (.17, con(A, escala={'manoC': 1})), (.36, B), (.60, con(B, x=.19)), (1, con(G0, escala={'manoC': 1}))])
def golpe(t):  # barrilazo de arriba abajo
    A = con(G0, pelvis=(-4, -12, 0), pecho=(-16, -22, 0), cabeza=(6, 24, 0), brazoC=(176, 20, 0), codoC=60, munecaC=(-20, 0), brazoL=(66, 20, 0), codoL=60, x=-.08, z=-.05, gesto='furia')
    B = con(G0, pelvis=(16, 14, 0), pecho=(26, 26, 0), cabeza=(-28, -34, 0), brazoC=(104, 6, 0), codoC=6, munecaC=(-34, 0), brazoL=(-34, 34, 0), codoL=70, x=.14, z=-.26, sueloC=(-.44, 0, -32, .32), sueloL=(.42, 0, 0, .32), gesto='grito'); return claves(t, [(0, A), (.20, con(A, pecho=(-22, -26, 0))), (.45, B), (.72, con(B, z=-.29)), (1, con(G0, brazoC=(20, 20, 0), codoC=60))])
def golpeup(t):
    A = con(G0, pelvis=(12, -10, 0), pecho=(18, -24, 0), cabeza=(-24, 20, 0), brazoC=(-46, 22, 0), codoC=20, z=-.32, gesto='furia'); B = con(G0, pelvis=(-4, -4, 0), pecho=(-14, -14, 0), cabeza=(-14, 0, 0), brazoC=(180, 20, 0), codoC=4, munecaC=(0, 0), brazoL=(-30, 34, 0), codoL=60, z=.0, sueloC=(-.24, 0, -36, .32), sueloL=(.24, 0, -18, .32), gesto='grito'); return claves(t, [(0, A), (.18, A), (.46, B), (.74, B), (1, con(G0, brazoC=(60, 20, 0)))])
def dano(t):
    A = con(G0, pelvis=(-10, 0, 0), pecho=(-26, 14, 4), cabeza=(8, -14, 10), brazoC=(10, 74, 0), codoC=24, brazoL=(78, 62, 0), codoL=24, x=-.10, z=-.10, sueloC=(-.34, 0, 0, .32), sueloL=(.34, .16, 30, .32), gesto='dolor', manos=('abierta', 'abierta')); return claves(t, [(0, A), (.5, con(A, pecho=(-20, 8, -3), cabeza=(14, -18, -8), z=-.13)), (1, con(A, pecho=(-10, 4, 0), cabeza=(2, 0, 0), brazoC=(40, 46, 0), brazoL=(48, 46, 0), sueloL=(.28, .02, 6, .32), z=-.16))])
def bloqueo(t): return con(G0, pelvis=(6, -6, 0), pecho=(14, -8, 0), cabeza=(8, 8, 0), z=-.24 + .01 * sin(2 * pi * t), brazoC=(34, 16, 0), codoC=96, brazoL=(66, 2, 0), codoL=92, sueloC=(-.26, 0, 0, .36), sueloL=(.24, 0, 0, .36), gesto='dolor')
def embiste(t): return dict(pelvis=(26, -14, 0), pecho=(26, -26, 0), cabeza=(-38, 34, 0), z=-.30, x=.12, sueloC=(-.74 - .04 * t, .10, -52, .2), sueloL=(.40, .20 + .05 * t, -6, .2), brazoC=(52, 24, 0), codoC=112, brazoL=(-66, 26, 0), codoL=30, gesto='furia')
def frena(t): return con(G0, pelvis=(-14, 8, 0), pecho=(-12, 10, 0), cabeza=(18, -12, 0), z=-.26, x=-.26, sueloC=(.10, 0, 0, .30), sueloL=(.56, 0, 20 - 4 * t, .26), brazoC=(6, 78, 0), codoC=24, brazoL=(-30, 66, 0), codoL=24, gesto='susto', manos=('abierta', 'abierta'))
CUELGA = dict(brazoC=(-14, 40, 0), codoC=26, munecaC=(0, 0), lleva={'pesa': 'C'})  # pesa colgando a un lado
def victoria(t):
    s = abs(sin(2 * pi * t)); b = sin(2 * pi * t); return con(G0, pelvis=(-4, 0, 0), pecho=(-8 - 3 * s, 6 * b, 0), cabeza=(-2, -6 * b, 0), z=-.14 + .10 * s, dz=.24 * s, sueloC=(-.12, .24 * s * 0, -20 * s, .36), sueloL=(.16, 0, -20 * s, .36), brazoC=(176, 24 + 4 * b, 0), codoC=10 + 40 * (1 - s), munecaC=(0, 0), brazoL=(40, 66, 0), codoL=112, lleva={'pesa': 'C'}, gesto='risa')
def burla(t):  # la pesa colgando, trago de petaca, se seca, saca la lengua y llama con la mano
    H = con(G0, **CUELGA, giro=12, pecho=(-2, 0, 0), brazoL=(-10, 40, 0), codoL=96); p = {'pesa': 'C', 'petaca': 'L'}
    S = con(H, lleva=p, brazoL=(30, 40, 0), codoL=110); D = con(H, lleva=p, pecho=(-10, 0, 0), cabeza=(-16, 14, -4), brazoL=(84, 40, 0), codoL=84, munecaL=(0, 0), gesto='cerrado', z=-.10); D2 = con(D, cabeza=(-21, 14, -4), brazoL=(89, 40, 0), z=-.07)
    L = con(H, cabeza=(6, -4, 0), brazoL=(6, 52, 0), codoL=70, gesto='risa'); V1 = con(H, pecho=(8, 6, 0), cabeza=(-2, -6, 6), brazoL=(58, 50, 0), codoL=30, munecaL=(-10, 0), gesto='burla'); V2 = con(V1, codoL=84, munecaL=(40, 0), cabeza=(4, -6, 11))
    return claves(t, [(0, con(G0, **CUELGA, giro=0)), (.08, S), (.18, D), (.26, D2), (.32, D), (.38, D2), (.46, L), (.56, con(L, cabeza=(0, -4, 6), z=-.03)), (.64, V1), (.70, V2), (.76, V1), (.82, V2), (.88, V1), (1, con(G0, **CUELGA, giro=0))])

CLIPS = dict(reposo=(12, 1.6, 1, reposo), corre=(16, .50, 1, corre), salto=(9, 1, 0, salto), aterriza=(4, .16, 0, aterriza), doble=(11, .36, 0, doble), impulso=(4, .22, 0, impulso), vuelo=(8, .7, 1, vuelo), carga=(8, .55, 1, carga), suelta=(8, .42, 0, suelta), puno=(8, .28, 0, puno), golpe=(9, .32, 0, golpe), golpeup=(8, .30, 0, golpeup), dano=(5, .30, 0, dano), bloqueo=(3, .6, 1, bloqueo), embiste=(3, .2, 0, embiste), frena=(2, .2, 0, frena), victoria=(12, 1.0, 1, victoria), burla=(28, 1.9, 0, burla))
BARRIL = {'golpe', 'golpeup'}
# Cada cabro cambia los clips que quiera en cabros3d/<id>.py: CLIPS propios; los objetos 'pesa' y 'petaca' pasan a ser su ARMA y su VASO
def viste(id_):
    import importlib; C = importlib.import_module('cuerpos.' + id_)
    if id_ == 'rodrigo': return
    import propias; global CAMBIA; CAMBIA = {'pesa': C.ARMA, 'petaca': C.VASO}; CLIPS.update(propias.CLIPS.get(id_, {})); CLIPS.update({k: v for k, v in propias.COMUN.items() if k not in propias.CLIPS.get(id_, {})})
CAMBIA = {}
def pose(clip, i):
    n, _, bucle, f = CLIPS[clip]; P = dict(f(i / n if bucle else i / max(1, n - 1))); g = P.pop('gesto', 'normal'); m = P.pop('manos', ('puno', 'puno')); b = P.pop('lleva', {'pesa': 'C'} if clip in BARRIL else None); return P, g, m, b and {CAMBIA.get(n, n): k for n, k in b.items()}
