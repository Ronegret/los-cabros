"""Andar nuevo: paso_0..7 (adelante) y atras_0..3 (retirada), con un intermedio (RIFE) entre cada dos.
  PYTHONPATH=/tmp/rife python3 pasos.py <id> <carpeta con los dibujos> <carpeta de intermedios.py> [paso_00m01,atras_00m01...]     deja todo en arte/dibujos/<id>/paso/
Los intermedios se miran a ojo en /tmp/pasos-<id> y se dicen los buenos; los que funden una mano no valen (dibujados.py sigue sin ellos)."""
import sys, os, shutil, json
if __name__ == '__main__':
    id_, src, inter = sys.argv[1:4]; ok = sys.argv[4].split(',') if len(sys.argv) > 4 else []; sys.path.insert(0, inter); import intermedios as R; from multiprocessing import Pool
    d = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../arte/dibujos', id_, 'paso'); t = f'/tmp/pasos-{id_}'; os.makedirs(d, exist_ok=True); os.makedirs(t, exist_ok=True); T = []
    for c, n in (('paso', 8), ('atras', 4)):
        K = [k for k in range(n) if os.path.exists(f'{src}/{c}_{k}.png')]
        for k in K: shutil.copy(f'{src}/{c}_{k}.png', f'{d}/{c}_{k:02d}.png')
        T += [(d, t, c, a, b, (.45, 60, 60)) for a, b in zip(K, K[1:] + K[:1])]
    with Pool(2) as p:
        for n, q in p.imap(R.uno, T):
            print(n, q)
            if n in ok: shutil.copy(f"{t}/{'' if q['vale'] else 'descartados/'}{n}.png", f'{d}/{n}.png')
