# nuevo.sh <id>: de la malla importada (/tmp/glb/<id>.npz) al modelo, su textura limpia y sus caras
set -e; id=$1; C=/tmp/3d/$id/esqueleto/$id; corte=$(python3 -c "import importlib;print(importlib.import_module('cuerpos.$id').CORTE)")
python3 modelo2.py $id /tmp/glb/$id.npz /tmp/glb/${id}_Image_0.png /tmp/art/$id-3d.npz; python3 repara.py $id /tmp/art/$id-3d.npz /tmp/glb/${id}_Image_0.png /tmp/art/$id-tex.png
[ -f /tmp/art/caras-$id/mareo.png ] || python3 caras2.py /tmp/glb/$id.npz /tmp/glb/${id}_Image_0.png $C /tmp/art/caras-$id $corte
