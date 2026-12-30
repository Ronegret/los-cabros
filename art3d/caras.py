"""Retratos de cada gesto: tira de caras para la demo y los marcadores."""
import sys; from estudio2 import *; import animaciones as A; from PIL import Image
e = Estudio2('rodrigo', '/tmp/art/rod2.npz', '/tmp/glb/rod_Image_0.png', 300, 32); e.encuadra(1.45); c = e.sc.camera; import math; fs = []
for i, g in enumerate(sys.argv[1:]):
    P = dict(A.G0, cabeza={'risa': (-8, 0, 6), 'burla': (0, 0, 10), 'dolor': (10, 0, -8), 'susto': (-6, 0, 0), 'grito': (-4, 0, -4)}.get(g, (0, -4, 0))); P.pop('gesto'); e.posa(P, g); a = np.radians(5); h = 2.52; c.location = (.10, -10 * np.cos(a), h + 10 * np.sin(a)); f = f'/tmp/art/cara_{g}.png'; e.foto(f); fs.append(f)
M = Image.new('RGBA', (300 * len(fs), 300)); [M.paste(Image.open(f), (300 * i, 0)) for i, f in enumerate(fs)]; M.save('/tmp/art/caras.webp', quality=88)
