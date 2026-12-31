// Rodrigo (31-12-2026): sin línea de color alrededor de los objetos. Se queda solo el margen transparente, para que las medidas no cambien
// Vale para los tres modos. g: la escena; k: la textura (una imagen suelta); devuelve el nombre de la textura con borde, del mismo tamaño más 28 puntos por lado.
// Se usa con i.setTexture(borde(this, k, COGE)) sin tocar la escala. Conviene pedirlas al empezar: así no se fabrican en mitad de un golpe
export const COGE = '#ffd23a', PICA = '#ff3b1e';
export const borde = (g, k, col) => {
  const n = `${k}|${col}`, M = 28; if (g.textures.exists(n) || !g.textures.exists(k)) return n; const o = g.textures.get(k).getSourceImage(), W = o.width + M * 2, H = o.height + M * 2;
  const t = g.textures.createCanvas(n, W, H), c = t.getContext(); c.drawImage(o, M, M); t.refresh(); return n;
};
