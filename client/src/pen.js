// Lápiz: utilidades para dibujar texturas vectoriales en canvas (no hay ni una imagen externa en el juego).
export const INK = '#1a1420';
export const S = 3; // sobremuestreo para que se vea nítido en pantallas densas

export function tex(scene, key, w, h, draw, s = S) {
  if (scene.textures.exists(key)) return key;
  const t = scene.textures.createCanvas(key, Math.ceil(w * s), Math.ceil(h * s)), g = t.getContext();
  g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round';
  draw(new Pen(g), w, h); t.refresh();
  return key;
}
export class Pen {
  constructor(g) { this.g = g; }
  // d: ruta SVG. fill/line opcionales
  d(d, fill, lw = 3, line = INK) { const p = typeof d === 'string' ? new Path2D(d) : d; if (fill) { this.g.fillStyle = fill; this.g.fill(p); } if (lw) { this.g.strokeStyle = line; this.g.lineWidth = lw; this.g.stroke(p); } return this; }
  r(x, y, w, h, r, fill, lw = 3, line) { const p = new Path2D(); p.roundRect(x, y, w, h, r); return this.d(p, fill, lw, line); }
  c(x, y, r, fill, lw = 3, line) { return this.e(x, y, r, r, fill, lw, line); }
  e(x, y, rx, ry, fill, lw = 3, line, rot = 0) { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot, 0, 7); return this.d(p, fill, lw, line); }
  l(d, color, lw = 2) { return this.d(d, null, lw, color); }
  clip(d, fn) { this.g.save(); const p = typeof d === 'string' ? new Path2D(d) : d; this.g.clip(p); fn(this); this.g.restore(); return this; }
  a(alpha, fn) { this.g.save(); this.g.globalAlpha *= alpha; fn(this); this.g.restore(); return this; }
  t(s, x, y, size, color, { font = 'Bangers', align = 'center', rot = 0, line = 0, lc = INK } = {}) {
    const g = this.g; g.save(); g.translate(x, y); g.rotate(rot); g.font = `${size}px "${font}", Impact, sans-serif`; g.textAlign = align; g.textBaseline = 'middle';
    if (line) { g.strokeStyle = lc; g.lineWidth = line; g.strokeText(s, 0, 0); } g.fillStyle = color; g.fillText(s, 0, 0); g.restore(); return this;
  }
  grad(x0, y0, x1, y1, ...st) { const q = this.g.createLinearGradient(x0, y0, x1, y1); st.forEach((c, i) => q.addColorStop(i / (st.length - 1), c)); return q; }
  rad(x, y, r, ...st) { const q = this.g.createRadialGradient(x, y, 0, x, y, r); st.forEach((c, i) => q.addColorStop(i / (st.length - 1), c)); return q; }
}
