# hojas.sh clip:n ... : fotografía en 4 procesos y monta una hoja
i=0; for q in "$@"; do L[$((i%4))]="${L[$((i%4))]} $q"; i=$((i+1)); done
for k in 0 1 2 3; do [ -n "${L[$k]}" ] && (timeout 170 python3 prueba2.py h$k ${L[$k]} 2>&1 | grep -A8 Trace)& done; wait
python3 - "$@" <<'P'
import sys; from PIL import Image
q=sys.argv[1:]; n=6; M=Image.new('RGB',(330*n,330*-(-len(q)//n)),(58,40,36))
for i,c in enumerate(q): a=Image.open('/tmp/art/p_'+c.replace(':','')+'.png').resize((400,400)).crop((35,60,365,390)); M.paste(a,(i%n*330,i//n*330),a)
M.save('/tmp/art/hoja.png')
P
