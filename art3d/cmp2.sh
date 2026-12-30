bash cmp.sh | grep -A5 Trace; timeout 100 python3 prueba2.py cara ${*:-grito risa susto dolor burla} 2>&1 | grep -A5 Trace
python3 -c "
from PIL import Image
M=Image.new('RGB',(1900,1000));M.paste(Image.open('/tmp/art/cmp.png'),(0,0));M.paste(Image.open('/tmp/art/cara.png').crop((0,0,2400,480)).resize((1900,380)),(0,620));M.save('/tmp/art/cmp2.png')"
