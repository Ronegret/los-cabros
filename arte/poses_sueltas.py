"""Poses sueltas (characters/<id>/*.webp) de un cabro ya dibujado, sacadas de sus dibujos: python3 arte/poses_sueltas.py carreno
Las usan las viñetas y las etapas; así nadie sale con dos caras distintas."""
import sys
from pathlib import Path
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
POSES = {'carreno': dict(idle='reposo_00', run1='anda_02', run2='anda_07', jump='salto_03', attack='directo_02', special='selfi_01', hurt='dano_00', win='victoria_03'),
         'isa': dict(idle='reposo_00', run1='anda_02', run2='anda_07', jump='salto_03', attack='directo_02', special='sueltagato_01', hurt='dano_00', win='victoria_03'),
         'tono': dict(idle='reposo_00', run1='anda_02', run2='anda_07', jump='salto_03', attack='directo_02', special='juguete_02', hurt='dano_00', win='victoria_03'),
         'migue': dict(idle='reposo_00', run1='anda_02', run2='anda_07', jump='salto_03', attack='directo_02', special='rasguea_01', hurt='dano_00', win='victoria_03'),
         'luis': dict(idle='reposo_00', run1='anda_02', run2='anda_07', jump='salto_03', attack='directo_02', special='chupito_01', hurt='dano_00', win='victoria_03'),
         'vegano': dict(idle='reposo_00', run1='anda_02', run2='anda_07', jump='salto_03', attack='directo_02', special='lanzalechuga_01', hurt='dano_00', win='victoria_03'),
         'sammy': dict(idle='reposo_00', run1='anda_02', run2='anda_07', jump='salto_03', attack='directo_02', special='vueltaymedia_01', hurt='dano_00', win='victoria_03'),
         'jano': dict(idle='reposo_00', run1='anda_02', run2='anda_07', jump='salto_03', attack='directo_02', special='derecha_01', hurt='dano_00', win='victoria_03'),
         'polonio': dict(idle='reposo_00', run1='anda_02', run2='anda_07', jump='salto_03', attack='directo_02', special='teclea_01', hurt='dano_00', win='victoria_03'),
         'peter': dict(idle='reposo_00', run1='anda_02', run2='anda_07', jump='salto_03', attack='directo_02', special='lanzaconsulta_01', hurt='dano_00', win='victoria_03'),
         'marcial': dict(idle='reposo_00', run1='anda_02', run2='anda_07', jump='salto_03', attack='directo_02', special='camara_01', hurt='dano_00', win='victoria_03'),
         'luchin': dict(idle='reposo_00', run1='anda_02', run2='anda_07', jump='salto_03', attack='directo_02', special='podcast_01', hurt='dano_00', win='victoria_03')}
LADO, PIES, ALTO = 512, 496, 440


def haz(quien):
    lee = lambda n: (lambda m: m.crop(m.getchannel('A').getbbox()))(Image.open(RAIZ / f'arte/dibujos/{quien}/{n}.png').convert('RGBA'))
    k = ALTO / lee(POSES[quien]['idle']).height  # la misma escala para todas
    for pose, n in POSES[quien].items():
        m = lee(n); q = min(k, (LADO - 8) / m.width, PIES / m.height); m = m.resize((round(m.width * q), round(m.height * q)), Image.LANCZOS)
        L = Image.new('RGBA', (LADO, LADO)); L.paste(m, ((LADO - m.width) // 2, PIES - m.height), m); L.save(RAIZ / f'client/assets/characters/{quien}/{pose}.webp', quality=90, method=6)


for quien in sys.argv[1:]:
    haz(quien)
