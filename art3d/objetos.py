"""Objetos de mano hechos a medida, en ejes de la mano: el puño en (0,0,-.22), +X sale por el pulgar y -Z sigue el antebrazo. Cada uno: (v, caras, color, metal, rugosidad)."""
import numpy as np
from escultor import V, ruido
def rejilla(nu, nv): return np.array([[i * nv + j, i * nv + j + 1, (i + 1) * nv + j + 1, (i + 1) * nv + j] for i in range(nu - 1) for j in range(nv - 1)])
def une(*P):
    v, t, c, n = [], [], [], 0
    for a, b, d in P: v.append(a); t.append(b + n); c.append(d); n += len(a)
    return np.concatenate(v), np.concatenate(t), np.concatenate(c)
A = np.linspace(0, 2 * np.pi, 41)
def torno(pf, eje=2, col=None): P = np.array([[(r * np.cos(a), r * np.sin(a), z) for a in A] for z, r in pf]).reshape(-1, 3); return P, rejilla(len(pf), 41), np.tile(col, (len(P), 1))
def tubo(c, r, col):
    c = np.asarray(c, float); d = np.gradient(c, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]; P = []
    for p, q, rr in zip(c, d, np.broadcast_to(r, len(c))): n = V(0, 1, 0); m = np.cross(q, n); P.append([p + rr * (np.cos(a) * n + np.sin(a) * m) for a in A])
    return np.array(P).reshape(-1, 3), rejilla(len(c), 41), np.tile(col, (len(c) * 41, 1))
def pesa(R=.30):  # pesa rusa de hierro con franja dorada y base plana
    cz = -.22 - .23 - R * .92; h = np.linspace(-np.pi * .36, np.pi / 2, 40); pf = [(-R * .90, .001), (-R * .90, R * .40)] + [(R * np.sin(a), max(.001, R * np.cos(a))) for a in h]; v, t, _ = torno(pf, col=V(1, 1, 1)); oro = (abs(v[:, 2]) < R * .20) & (np.hypot(v[:, 0], v[:, 1]) > R * .5); g = .75 + .5 * ruido(v, 14); c = np.where(oro[:, None], V(.80, .36, .03), V(.055, .052, .055)) * g[:, None]; v = v + V(0, 0, cz)
    u = np.linspace(0, 1, 40); a = np.pi * (1 - u); x = .185 * np.sign(np.cos(a)) * abs(np.cos(a)) ** .55; z = -.22 - .27 + .27 * np.sin(a) ** .5; return (*une((v, t, c), tubo(np.stack([x, 0 * x, z], -1), .050, V(.075, .07, .07))), .55, .36)
def petaca():  # petaca de acero, el tapón hacia el pulgar
    pf = [(-.17, .001), (-.17, .115), (-.155, .13), (.10, .13), (.135, .10), (.15, .045), (.17, .045), (.17, .052), (.215, .052), (.22, .001)]; v, t, c = torno(pf, col=V(.62, .60, .56)); cu = (v[:, 2] > -.10) & (v[:, 2] < .06); c = np.where(cu[:, None], V(.20, .075, .025), c); v = np.stack([v[:, 2] * 1.3 + .20, v[:, 0] * .62, v[:, 1] * 1.2 - .24], -1); return v, t, c, .6, .28
def _mueve(p, d): v, t, c = p; return v + V(*d), t, c
def _bola(R, col, n=24, esc=(1, 1, 1)): h = np.linspace(-np.pi / 2, np.pi / 2, n); v, t, c = torno([(R * np.sin(a), max(.0005, R * np.cos(a))) for a in h], col=col); return v * V(*esc), t, c
def lata():  # energética verde sin marca, el tapón hacia el pulgar
    v, t, c = torno([(-.20, .001), (-.20, .085), (-.17, .105), (.17, .105), (.20, .085), (.20, .001)], col=V(.02, .22, .10)); a = np.arctan2(v[:, 1], v[:, 0]); r = abs(((a / .8 + v[:, 2] * 7) % 2) - 1) < .28; c = np.where(r[:, None] & (abs(v[:, 2]) < .15)[:, None], V(.75, .62, .03), c); c = np.where((abs(v[:, 2]) > .175)[:, None], V(.6, .6, .58), c); return np.stack([v[:, 2] * 1.15 + .06, v[:, 0], v[:, 1] - .24], -1), t, c, .5, .3
def mando():  # mando de consola genérico en el puño y cable colgando
    cuerpo = _bola(.13, V(.045, .05, .075), esc=(1.15, .5, 2.0)); g1, g2 = (_bola(.085, V(.035, .04, .06), esc=(1.0, .8, 1.6)) for _ in '12'); b = [_mueve(_bola(.026, V(*q), 12), p) for q, p in (((.8, .05, .03), (.13, .03, -.10)), ((.9, .5, .02), (.13, -.03, -.13)), ((.06, .5, .1), (.13, .03, -.16)), ((.05, .3, .8), (.13, -.03, -.07)))]; j = [_mueve(_bola(.04, V(.012, .012, .016), 12), (.13, 0, z)) for z in (.10, -.22)]
    u = np.linspace(0, 1, 30); cab = tubo(np.stack([-.10 - .25 * u + .05 * np.sin(u * 9), .03 * np.sin(u * 7), -.05 - .55 * u ** 1.4], -1), .014, V(.012, .012, .014)); v, t, c = une(cuerpo, _mueve(g1, (-.06, 0, .20)), _mueve(g2, (-.06, 0, -.20)), *b, *j); return (*une((v + V(.10, 0, -.26), t, c), (cab[0] + V(.05, 0, -.24), cab[1], cab[2])), 0, .38)
def apio():  # manojo de apio con hojas
    P = []; rng = np.random.default_rng(3)
    for i in range(5): a = i * 1.257; o = V(0, .05 * np.cos(a), .05 * np.sin(a)); u = np.linspace(0, 1, 14); P.append(tubo(np.stack([-.22 + 1.0 * u, o[1] * (1 + 1.3 * u), o[2] * (1 + 1.3 * u)], -1), .050 * (1 - .45 * u), V(.36, .60, .13)))
    for i in range(22): a = rng.uniform(0, 6.28); r = rng.uniform(.02, .16); P.append(_mueve(_bola(rng.uniform(.06, .10), V(.07, .32, .03) * rng.uniform(.7, 1.6), 8, (1.25, .8, .8)), (rng.uniform(.70, .98), r * np.cos(a), r * np.sin(a))))
    v, t, c = une(*P); return v + V(0, 0, -.22), t, c, 0, .5
def batido():  # vaso de batido verde con pajita
    v, t, c = torno([(-.17, .001), (-.17, .085), (.17, .125), (.18, .125), (.17, .11), (.13, .10), (.13, .001)], col=V(.16, .42, .04)); c = np.where((v[:, 2] > .135)[:, None], V(.75, .85, .75), c); p = tubo(np.stack([np.linspace(.0, .42, 12), np.linspace(.02, .07, 12), np.linspace(0, .02, 12)], -1), .017, V(.85, .08, .25)); b = np.stack([v[:, 2], v[:, 0], v[:, 1]], -1); q = une((b, t, c), p); return q[0] * 1.15 + V(.06, 0, -.24), q[1], q[2], 0, .3
def raqueta():  # aro ovalado con cuerdas y mango
    a = np.linspace(0, 2 * np.pi, 48); C = V(.80, 0, 0); aro = tubo(np.stack([C[0] + .33 * np.cos(a), 0 * a, .25 * np.sin(a)], -1), .024, V(.03, .12, .55)); P = [aro, tubo([(-.16, 0, 0), (0, 0, 0), (.20, 0, 0)], .034, V(.02, .02, .025)), tubo([(.18, 0, 0), (.34, 0, .05), (.52, 0, .13)], .018, V(.85, .85, .85)), tubo([(.18, 0, 0), (.34, 0, -.05), (.52, 0, -.13)], .018, V(.85, .85, .85))]
    for x in np.linspace(-.27, .27, 9): h = .25 * np.sqrt(1 - (x / .33) ** 2); P.append(tubo([(C[0] + x, 0, -h), (C[0] + x, 0, 0), (C[0] + x, 0, h)], .006, V(.9, .9, .82)))
    for z in np.linspace(-.20, .20, 7): h = .33 * np.sqrt(1 - (z / .25) ** 2); P.append(tubo([(C[0] - h, 0, z), (C[0], 0, z), (C[0] + h, 0, z)], .006, V(.9, .9, .82)))
    v, t, c = une(*P); return v * 1.1 + V(0, 0, -.22), t, c, 0, .35
def pelota(): v, t, c = _bola(.10, V(.62, .80, .03)); r = abs(np.hypot(v[:, 0] - .09, v[:, 1]) - .085) < .012; return v + V(.09, 0, -.30), t, np.where(r[:, None], V(.9, .9, .85), c), 0, .8
def cigarro():  # liado, con la brasa en la punta; el filtro en el origen y sale hacia +X
    P = [tubo([(0, 0, 0), (.02, 0, 0), (.10, 0, -.012)], .024, V(.62, .36, .12)), tubo([(.10, 0, -.012), (.20, 0, -.03), (.31, 0, -.055)], .024, V(.92, .90, .84)), _mueve(_bola(.030, V(1, .22, .02), 12), (.325, 0, -.058))]; return *une(*P), 0, .8
def botellin():  # botellín pequeño de cristal marrón, sin marca, el cuello hacia el pulgar
    v, t, c = torno([(-.22, .001), (-.22, .085), (-.20, .095), (.06, .095), (.14, .045), (.26, .038), (.27, .046), (.30, .046), (.30, .001)], col=V(.20, .075, .015)); c = np.where(((v[:, 2] > -.13) & (v[:, 2] < .02))[:, None], V(.80, .72, .50), c); return v + V(0, 0, -.22), t, c, 0, .3
OBJ = dict(cigarro=cigarro, botellin=botellin, pesa=pesa, petaca=petaca, lata=lata, mando=mando, apio=apio, batido=batido, raqueta=raqueta, pelota=pelota)
