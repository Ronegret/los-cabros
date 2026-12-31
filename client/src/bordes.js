// Lo que se puede coger lleva un borde dorado, y lo que hace daño, uno rojo: el decorado no lleva ninguno
// Vale para los tres modos. g: la escena; k: la textura (una imagen suelta); devuelve el nombre de la textura con borde, del mismo tamaño más 28 puntos por lado.
// Se usa con i.setTexture(borde(this, k, COGE)) sin tocar la escala. Conviene pedirlas al empezar: así no se fabrican en mitad de un golpe
export const COGE = '#ffd23a', PICA = '#ff3b1e';
export const borde = (g, k, col) => {
  const n = `${k}|${col}`, M = 28; if (g.textures.exists(n) || !g.textures.exists(k)) return n; const o = g.textures.get(k).getSourceImage(), W = o.width + M * 2, H = o.height + M * 2, s = document.createElement('canvas'); s.width = W; s.height = H; const q = s.getContext('2d'); for (let i = 0; i < 20; i++) q.drawImage(o, M + Math.cos(i * Math.PI / 10) * M * 0.9, M + Math.sin(i * Math.PI / 10) * M * 0.9); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, W, H);
  const t = g.textures.createCanvas(n, W, H), c = t.getContext(); c.drawImage(s, 0, 0); c.drawImage(o, M, M); t.refresh(); return n;
};
