"""Dibuja en cómic todos los clips de la pelea. uso: CABRO=id CARAS=carpeta hornea.py <proceso> <de> <tam> <modelo.npz> <textura> <destino> [clip ...]"""
import sys, json, os; from comic import *; import animaciones as A, lucha
yo, de, tam = map(int, sys.argv[1:4]); ma, tx, dst = sys.argv[4:7]; id_ = os.environ['CABRO']; os.makedirs(dst, exist_ok=True); lucha.instala(id_); pide = sys.argv[7:] or list(A.CLIPS)
e = Comic(id_, ma, tx, tam); e.encuadra(6); meta = {}
for c, i in [(c, i) for c in pide for i in range(A.CLIPS[c][0])][yo::de]:
    P, g, m, b = A.pose(c, i); e.posa(P, g, manos=m, barril=b); f = f'{dst}/{c}_{i:02d}.png'; e.foto(f); meta[f'{c}_{i:02d}'] = [*e.mano('C'), *e.mano('L')]
json.dump(meta, open(f'{dst}/meta{yo}.json', 'w'))
