python3 modelo2.py rodrigo /tmp/glb/rod.npz /tmp/glb/rod_Image_0.png /tmp/art/rod2.npz; (timeout 60 python3 prueba2.py cuerpo reposo:0 corre:6 2>&1 | grep -A8 Traceback)& (timeout 60 python3 prueba2.py cara decidido 2>&1 | grep -A8 Traceback); wait
python3 -c "
from PIL import Image
M=Image.new('RGB',(1900,620),(58,40,36));p=lambda f,x,w=620:(lambda a:M.paste(a,(x,0),a))(Image.open(f).convert('RGBA').resize((w,620)))
p('/tmp/art/p_decidido.png',0);p('/tmp/art/p_reposo0.png',480);p('/tmp/art/p_corre6.png',800);p('/tmp/art/e1.png',1300,383);p('/tmp/art/e2.png',1580,383);M.save('/tmp/art/cmp.png')"
