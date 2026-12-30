import time, sys; from estudio import *
e = Estudio('/tmp/art/rodrigo3d.npz', 640, 24); t = time.time()
e.posa({'brazoC': (-12, 20), 'codoC': 35, 'brazoL': (20, 22), 'codoL': 60, 'musloC': (4,12), 'musloL': (4,12)}, 'decidido', giro=-48); e.foto('/tmp/art/r1.png'); print(time.time() - t)
e.posa({'pelvis': (12, -8, 0), 'pecho': (8, 16, 0), 'cabeza': (-16, 0, 0), 'brazoC': (55, 14), 'codoC': 95, 'brazoL': (-60, 18), 'codoL': 85, 'musloC': (-28, 3), 'rodillaC': 60, 'musloL': (62, 3), 'rodillaL': 70, 'pieL': 10}, 'furia', giro=-36); e.foto('/tmp/art/r2.png'); print(time.time() - t)
