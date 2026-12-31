# Aviso de dibujos cortados: python3 scripts/cortes.py (desde la raíz). Fondos, bustos y piezas que se apoyan en el suelo salen aquí y están bien; un objeto suelto o un título, no
# imágenes cuyo dibujo toca el borde del archivo: posible corte. lado: % de ese borde con tinta opaca
import glob,sys;from PIL import Image;import numpy as np
for f in sorted(glob.glob('client/assets/**/*.webp',recursive=True)+glob.glob('client/assets/**/*.png',recursive=True)):
    im=Image.open(f)
    if im.mode not in('RGBA','LA','P'):continue
    a=np.asarray(im.convert('RGBA'))[...,3]
    if (a>128).mean()>.97 or (a<20).sum()==0:continue
    L=dict(ar=a[0],ab=a[-1],iz=a[:,0],de=a[:,-1]);t={k:round((v>100).mean()*100) for k,v in L.items() if (v>100).mean()>.04}
    if t:print(f[14:],im.size,t)
