"""Fotografía los clips. uso: hornea.py <proceso> <de> <tam> <muestras> [clip:paso ...]"""
import sys, json, os; from estudio2 import *; import animaciones as A
yo, de, tam, mu = map(int, sys.argv[1:5]); pide = dict((c.split(':') + ['1'])[:2] for c in sys.argv[5:]) or {c: '1' for c in A.CLIPS}; id_ = os.environ.get('CABRO', 'rodrigo'); MA = os.environ.get('MALLA', '/tmp/art/rod2.npz'); TX = os.environ.get('TEXTURA', '/tmp/glb/rod_Image_0.png'); dst = os.environ.get('DST', '/tmp/art/hor'); os.makedirs(dst, exist_ok=True)
e = Estudio2(id_, MA, TX, tam, mu); A.viste(id_); e.encuadra(6); L = [(c, i) for c in pide for i in range(0, A.CLIPS[c][0], int(pide[c]))]; meta = {}
for c, i in L[yo::de]:
    P, g, m, b = A.pose(c, i); e.posa(P, g, manos=m, barril=b); f = f'{dst}/{c}_{i:02d}.png'; e.foto(f); meta[f'{c}_{i:02d}'] = [*e.mano('C'), *e.mano('L')]
json.dump(meta, open(f'{dst}/meta{yo}.json', 'w'))
