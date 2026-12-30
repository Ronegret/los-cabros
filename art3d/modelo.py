"""Pasa la escultura a mallas con color y pesos. Guarda modelo_<id>.npz (se rehace en ~20 s)."""
import sys, numpy as np, importlib
from concurrent.futures import ProcessPoolExecutor
from escultor import *
import rodrigo as M
ss, mez = M.ss, M.mez

def pieza(n):
    J = M.J
    if n == 'camiseta':
        v, t = malla(M.camiseta, (-.5, -.98, .98), (.52, .98, 2.2), .015); c = np.tile(M.NEGRO, (len(v), 1)); w = {}
        for k in 'CL':
            a, e = J['brazo' + k], (J['antebrazo' + k] - J['brazo' + k]) / M.LARGO['brazo']; u = (v - a) @ e; ra = norm(v - a - u[:, None] * e); w['brazo' + k] = ss(-.12, .14, u) * ss(.30, .20, ra) * ss(.30, .50, np.abs(v[:, 1]))
        r = 1 - w['brazoC'] - w['brazoL']; q = ss(1.02, 1.55, v[:, 2]); w['pecho'] = r * q; w['pelvis'] = r * (1 - q); return v, t, c, 'tela', w
    if n[:5] == 'brazo':
        k = n[-1]; a, b = J['brazo' + k], J['antebrazo' + k]; e = (b - a) / M.LARGO['brazo']; f = M.brazo(k); lo = np.minimum(a, J['mano' + k]) - .22; hi = np.maximum(a, J['mano' + k]) + .22
        v, t = malla(f, lo, hi, .0125); u = (v - a) @ e; tt = M.tatuaje(v) * ss(.20, .22, u) * ss(.80, .76, u); c = mez(np.tile(M.PIEL, (len(v), 1)), V(.035, .04, .05), tt * .9)
        q = ss(-.075, .075, (v - b) @ e); return v, t, c, 'piel', {'brazo' + k: 1 - q, 'antebrazo' + k: q}
    if n[:4] == 'mano':
        _, tipo, k = n.split('_'); v, t = malla(M.mano(tipo), (-.2, -.2, -.5), (.32, .22, .14), .0085); s = -1 if k == 'L' else 1
        c = mez(np.tile(M.PIEL, (len(v), 1)), M.PIEL2, ss(-.17, -.24, v[:, 2]) * .35)
        v = v * V(1, -s, 1); t = t[:, ::-1] if s > 0 else t  # palma hacia el cuerpo
        v = v * 1.12 @ rot('x', (45 if k == 'L' else -45)).T + J['mano' + k]; return v, t, c, 'piel', {'mano' + k: np.ones(len(v))}
    if n == 'pantalon':
        v, t = malla(M.pantalon, (-.45, -.55, .1), (.42, .55, 1.4), .0165); c = np.tile(M.OLIVA, (len(v), 1)) * (0.86 + .28 * ruido(v, 5)[:, None]); w = {}; tot = 0
        for k, s in (('C', -1), ('L', 1)):
            lado = ss(-.05, .05, v[:, 1] * s); z = v[:, 2]; m = ss(1.18, .98, z) * lado; q = ss(J['pierna' + k][2] + .085, J['pierna' + k][2] - .085, z); w['muslo' + k] = m * (1 - q); w['pierna' + k] = m * q; tot = tot + m
        w['pelvis'] = 1 - tot; return v, t, c, 'tela', w
    if n[:6] == 'zapato':
        k = n[-1]; v, t = malla(M.zapato, (-.25, -.2, -.22), (.42, .2, .2), .0105); c = np.tile(M.BLANCO, (len(v), 1)); x, y, z = v.T
        for i in range(4): c = mez(c, V(.42, .41, .40), ss(.012, .004, np.abs(x - .045 - i * .036 + z * .35)) * ss(.075, .06, np.abs(y)) * ss(-.075, -.05, z))
        c = mez(c, V(.55, .53, .5), ss(.006, .002, np.abs(z + .148))); c = mez(c, V(.35, .33, .3), ss(-.181, -.186, z)); return v * V(1.16, 1.16, 1) + J['pie' + k], t, c, 'goma', {'pie' + k: np.ones(len(v))}
    if n == 'cabeza':
        v, t = malla(M.cabeza, (-.45, -.52, -.3), (.58, .52, .95), .0125); x, y, z = v.T
        rojo = ss(.13, .02, norm(v - V(.40, 0, .37))) * .55 + ss(.13, .03, norm(np.stack([x - .27, np.abs(y) - .19, z - .34], -1))) * .38 + ss(.10, .03, norm(np.stack([x + .03, np.abs(y) - .37, z - .41], -1))) * .5
        c = mez(np.tile(M.PIEL, (len(v), 1)), M.PIEL2, rojo); s = ss(.45, .50, z) * ss(.62, .56, z) * ss(.22, .10, x) * ss(.2, .28, np.abs(y)); c = mez(c, c * .8, s * .5); return v, t, c, 'piel', {'cabeza': np.ones(len(v))}
    if n[:5] == 'barba':
        v, t = malla(M.barba(M.GESTOS[n[6:]]['boca']), (-.35, -.45, -.45), (.52, .45, .52), .0115); c = np.tile(M.BARBA, (len(v), 1)) * (.45 + 1.25 * ruido(v * V(1, 1, .22), 26)[:, None] ** 1.3); h = M.hueco(M.GESTOS[n[6:]]['boca'], v); c = mez(c, M.PIEL2 * V(.75, 1.1, 1.1), ss(.024, .010, h) * ss(.27, .32, v[:, 0])); c = mez(c, V(.05, .006, .006), ss(.008, .0, h)); return v, t, c, 'pelo', {'cabeza': np.ones(len(v))}

NOMBRES = ['camiseta', 'brazoC', 'brazoL', 'pantalon', 'zapatoC', 'zapatoL', 'cabeza'] + [f'mano_{t}_{k}' for t in ('puno', 'abierta', 'senala') for k in 'CL'] + ['barba_' + g for g in M.GESTOS]
def uno(n): v, t, c, m, w = pieza(n); return n, v.astype('f4'), t.astype('i4'), c.astype('f4'), m, w
if __name__ == '__main__':
    out = {}
    with ProcessPoolExecutor(4) as ex:
        for n, v, t, c, m, w in ex.map(uno, NOMBRES):
            out |= {n + '|v': v, n + '|t': t, n + '|c': c, n + '|m': np.array(m)}; out |= {f'{n}|w|{b}': x.astype('f4') for b, x in w.items()}; print(n, len(v), end='; ')
    np.savez('/tmp/art/rodrigo3d.npz', **out)
