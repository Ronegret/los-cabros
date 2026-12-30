import sys; from estudio2 import *; import animaciones as A; from PIL import Image
import os; id_ = os.environ.get('CABRO', 'rodrigo'); e = Estudio2(id_, os.environ.get('MALLA', '/tmp/art/rod2.npz'), os.environ.get('TEXTURA', '/tmp/glb/rod_Image_0.png'), int(os.environ.get('TAM', 480)), 10); A.viste(id_); fs = []
def cara(gs):
    e.encuadra(1.5)
    for g in gs: a = np.radians(5); e.posa(dict(A.G0, cabeza=(0, 4, 0)), g); e.sc.camera.location = (.1, -10 * np.cos(a), 2.4 + 10 * np.sin(a)); f = f'/tmp/art/p_{g}.png'; e.foto(f); fs.append(f)
if sys.argv[1] == 'cara': cara(sys.argv[2:])
else:
    e.encuadra(4.8)
    for q in sys.argv[2:]: c, i = q.split(':'); P, g, m, b = A.pose(c, int(i)); e.posa(P, g, barril=b); f = f'/tmp/art/p_{c}{i}.png'; e.foto(f); fs.append(f)
T_ = int(os.environ.get('TAM', 480)); n = min(5, len(fs)); M = Image.new('RGB', (T_ * n, T_ * -(-len(fs) // n)), (58, 40, 36))
for i, f in enumerate(fs): a = Image.open(f); M.paste(a, (i % n * T_, i // n * T_), a)
M.save(f'/tmp/art/{sys.argv[1]}.png')
