import sys,os,json,subprocess,shutil; from PIL import Image
# entrega.py <id> <json>: fondo, velo, casa, piezas, video, extremos, texto, guiones
c=json.load(open(sys.argv[1])); D=f"/mnt/project-files/diseno/arenas/{c['id']}-real/"; os.makedirs(D+'piezas',exist_ok=True); os.makedirs(D+'guion',exist_ok=True)
i=Image.open(c['fondo']).convert('RGB'); Image.blend(i,Image.new('RGB',i.size,tuple(c['velo'][:3])),c['velo'][3]).save(D+'pintado.webp',quality=88,method=6)
Image.open(c['casa']).save(D+'casa.webp',quality=90,method=6)
for a,b in c['piezas'].items(): Image.open(b).save(D+f'piezas/{a}.webp',quality=90,method=6)
Image.open(c['foto']).save(D+f"{c['id']}-real.jpg",quality=90); Image.open(c['ext']).save(D+'extremos.jpg',quality=88)
subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','24','-i',c['cu']+'/%03d.jpg','-c:v','libx264','-pix_fmt','yuv420p','-crf','20','-movflags','+faststart',D+f"{c['id']}-en-movimiento.mp4"],check=True)
open(D+'LEEME.md','w').write(c['leeme']+f"\n- `{c['id']}-real.jpg`, `extremos.jpg` y `{c['id']}-en-movimiento.mp4`: montaje de muestra, no partida real.\n- `guion/`: escena en Blender, acabado y montaje.\n")
for g in c['guion']+['lib3.py','tinta.py','acaba_piezas.py','monta.py','templo.py','entrega.py',sys.argv[1]]:
    for d in(D+'guion/','/home/user/juego3/arte/escenas3d/'): shutil.copy(g,d)
