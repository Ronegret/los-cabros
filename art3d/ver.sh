# modelo + retrato rápido
python3 modelo.py >/dev/null && timeout 100 python3 prueba.py 2>&1 | grep -i "error\|Trace" ; python3 -c "
from PIL import Image
M=Image.new('RGB',(1280,640),(40,24,20))
for i in (1,2):
    a=Image.open(f'/tmp/art/r{i}.png'); M.paste(a,((i-1)*640,0),a)
M.crop((120,60,1180,600)).resize((1590,810)).save('/tmp/art/r.png')"
