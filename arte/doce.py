# Fila de los doce de la portada, con las caras aprobadas de la sala: python3 arte/doce.py
from PIL import Image
S = Image.new('RGBA', (1800, 150))
for i, n in enumerate('rodrigo migue isa vegano charles polonio jano tono carreno peter luis sammy'.split()):  # mismo orden que los colores de CARAS en portada.js
    a = Image.open(f'client/assets/sala/cab-{n}.webp').convert('RGBA'); x, y, l = {'migue': (0, 0, 260), 'jano': (22, 6, 222), 'tono': (18, 10, 220), 'vegano': (30, 8, 214), 'peter': (14, 4, 226)}.get(n, (18, 8, 218))
    S.paste(a.crop((x, y, x + l, y + l)).resize((150, 150), Image.LANCZOS), (i * 150, 0))
S.save('client/portada/a/doce.webp', quality=92, method=6)
