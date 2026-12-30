python3 modelo2.py rodrigo /tmp/glb/rod.npz /tmp/glb/rod_Image_0.png /tmp/art/rod2.npz
(timeout 100 python3 prueba2.py cuerpo ${1:-reposo:0 corre:0 corre:9 golpe:5 burla:19 carga:0 salto:0 dano:0 puno:3 doble:4} 2>&1 | grep -A8 "Trace" ) & (timeout 100 python3 prueba2.py cara ${2:-decidido furia grito susto dolor risa burla mareo} 2>&1 | grep -A8 Trace); wait
