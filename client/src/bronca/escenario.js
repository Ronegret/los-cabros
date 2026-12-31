// Los escenarios de la arena: cielo quieto, fondo que se mueve poco y el suelo con sus tablas. Dibujos: arte/azotea.py y arte/escenarios.py
import { cima, entera, piezas, pintada } from './plantas.js';
import { assets, has } from '../assets.js';
import { Detalles } from './detalles.js';
import { dibuja, VIA } from './mirador.js';
import { PINTA_MUNDOS, dibujaMundo } from './mundos.js';
import { dibujaLugar } from './lugares.js';
import { MUNDOS } from '../../../shared/bronca/mundos.js';
import { ESCENARIOS, tablasEn } from '../../../shared/bronca/datos.js';
// Fondos pintados (opcionales, en client/assets/lucha/<escenario>/): si está pintado.webp sustituye a cielo y fondo; medio.webp (algo entre la lejanía y la pelea)
// y delante.webp (siluetas del primer plano) tienen fondo transparente. Todos miden 2400x1350 y se mueven a su ritmo: 0,08, 0,35 y 1,25 veces la cámara
// lejos: alto y escala mínima del fondo, su tinte y el color que lo cierra por debajo. luz: [x, radio] de las luces cálidas sobre la pelea
const PINTA = {
  azotea: { capas: ['cielo', 'ciudad', 'azotea'], tinte: 0x8c84ad, y: 130, bajo: 0x2d243c, luz: [[-240, 300], [0, 380], [240, 300]] },
  noria: { capas: ['cielo', 'fondo', 'casa', 'rueda', 'cabina'], tinte: 0x9a90b8, apaga: 0xcfc6da, y: 60, bajo: 0x1c1528, luz: [[-230, 300], [0, 360], [230, 300]] },
  bodega: { capas: ['cielo', 'fondo', 'casa'], tinte: 0xa598b0, y: 40, bajo: 0x1d1520, luz: [[-300, 280], [0, 360], [300, 280]] },
  mirador: { capas: ['cielo', 'fondo', 'casa', 'cabina'], y: 40, bajo: 0x27405f, luz: [[-330, 240], [0, 360], [330, 240]], obra: true }, // obra: aún sin láminas, lo dibuja mirador.js
};
for (const id in PINTA_MUNDOS) PINTA[id] = pintada(id) ? { ...PINTA_MUNDOS[id], capas: ['cielo', 'fondo', 'casa'], y: 40 } : { ...PINTA_MUNDOS[id], obra: true };
const CALIDA = { club: 0xffa850, santiago: 0xffa850, isla: 0xffe0a0, neon: 0xff5ac8, obra: 0xffa850, templo: 0xffe0a0 }; for (const id in CALIDA) PINTA[id] = { capas: ['cielo', 'fondo', 'casa'], y: 40, luz: [[-240, 260], [0, 340], [240, 260]], col: CALIDA[id] };

const EXTRAS = ['pintado', 'medio', 'delante'], hay = (e, c) => has(`lucha/${e}/${c}.webp`), VUELTA = Math.PI * 2 / 6400;
export const preload = (g, esc) => { if (MUNDOS[esc]?.laminas) dibujaLugar(g, esc); else if (MUNDOS[esc] && !PINTA[esc].obra) dibujaMundo(g, esc); if (PINTA[esc].obra && hay(esc, 'pintado')) g.load.image(`${esc}_pintado`, assets.url(`lucha/${esc}/pintado.webp`)); if (PINTA[esc].obra) return MUNDOS[esc] ? dibujaMundo(g, esc) : dibuja(g); for (const c of [...PINTA[esc].capas.slice(hay(esc, 'pintado') ? 2 : 0), ...EXTRAS.filter(c => hay(esc, c)), ...piezas(esc)]) if (!(c === 'casa' && entera(esc)) && !g.textures.exists(`${esc}_${c}`)) g.load.image(`${esc}_${c}`, assets.url(`lucha/${esc}/${c}.webp`)); };
const lim = (v, m) => (v < -m ? -m : v > m ? m : v);
export class Escenario {
  constructor(g, esc) {
    const P = PINTA[esc], [a, b, c] = P.capas; Object.assign(this, { g, P, esc, t: 0, avisa: 0, lado: 0, animo: 0 });
    const pone = (n, d) => hay(esc, n) ? g.add.image(0, 0, `${esc}_${n}`).setDepth(d) : null; this.pintado = pone('pintado', -30); if (P.apaga) this.pintado?.setTint(P.apaga); this.medio = pone('medio', -20); this.delante = pone('delante', 30);
    if (!this.pintado) { this.cielo = g.add.image(0, 0, `${esc}_${a}`).setDepth(-30); this.lejos = g.add.image(0, 0, `${esc}_${b}`).setDepth(-25).setTint(P.tinte ?? 0xffffff); } if (P.bajo && !this.pintado) this.bajo = g.add.rectangle(0, 0, 10, 10, P.bajo).setOrigin(0.5, 0).setDepth(-25); const alta = cima(esc); this.casa = g.add.image(0, -alta, `${esc}_${c}`, '__BASE').setOrigin(0.5, 0).setScale(0.5).setDepth(-10);
    // El edificio sigue hacia abajo (sus últimas filas, estiradas): en pantallas altas no se ve dónde acaba el dibujo. Solo el centro de la cuarta fila por abajo, que en los tres es pared lisa.
    // La casa pide '__BASE' a propósito: al añadir un trozo, Phaser lo toma por el dibujo entero la próxima vez
    const T = g.textures.get(`${esc}_${c}`), W = this.casa.width, H = this.casa.height; if (!T.has('pie')) T.add('pie', 0, 0, H - 3.55, W, 0.1); this.pie = g.add.image(0, -alta + H / 2 - 1.75, `${esc}_${c}`, 'pie').setOrigin(0.5, 0).setScale(0.5, 12000).setDepth(-10.01);
    // Luz cálida sobre el suelo: separa la pelea del fondo
    this.luz = P.luz.map(([q, r]) => g.add.image(q, -120, 'e_luz').setTint(P.col ?? 0xffa850).setBlendMode(1).setAlpha(0.3).setScale(r / 128, r / 190).setDepth(-11));
    const N = this.N = ESCENARIOS[esc].noria; if (N) { this.rueda = g.add.image(0, -N.y, 'noria_rueda').setScale(0.5).setDepth(-10.5); this.cabinas = Array.from({ length: N.n }, () => g.add.image(0, 0, 'noria_cabina').setOrigin(0.5, 24 / 170).setScale(0.5).setDepth(-9)); this.brillo = g.add.image(0, -N.y, 'e_luz').setTint(0xffc060).setBlendMode(1).setScale(3.4).setAlpha(0).setDepth(-11); }
    if (ESCENARIOS[esc].funi) { this.via = g.add.image(0, -VIA.arriba, `${esc}_via`).setOrigin(0.5, 0).setScale(1 / VIA.e).setDepth(-10.6); this.coches = [1, 2].map(n => Object.assign(g.add.image(0, 0, `${esc}_cabina`).setOrigin(0.5, 12 / 170).setScale(0.52).setDepth(-9), { n })); }
    const B = this.B = ESCENARIOS[esc].barriles; if (B) this.foco = g.add.image(0, -B.y - 60, 'e_luz').setTint(0xff4030).setBlendMode(1).setScale(1.3).setAlpha(0).setDepth(-9); this.vida = new Detalles(g, esc, this.pintado);
  }
  // Lo que vive en el escenario: golpes, caídas y final
  sacude(k, x) { this.vida.golpe(k, x); }
  caido(x) { this.vida.caido(x); }
  gana() { this.vida.gana(); }
  fin() { this.vida.fin(); for (const o of [this.pintado, this.medio, this.delante, this.cielo, this.lejos, this.bajo, this.casa, this.pie, this.rueda, this.brillo, this.foco, this.via, ...(this.coches || []), ...this.luz, ...(this.cabinas || [])]) o?.destroy(); }
  aviso(k, lado) { this.avisa = k === 'noria' ? 6 : 1.6; this.lado = lado; }
  // Lo que se mueve en la pelea: k es lo que falta para el siguiente paso, igual que en los cabros
  mueve(s, k) {
    if (this.coches) { const A = tablasEn(this.esc, s.ga), Z = tablasEn(this.esc, s.gn), q = s.pausa ? 1 : k; for (const c of this.coches) { const a = A[c.n], z = Z[c.n]; c.setPosition((a[0] + a[1] + (z[0] - a[0]) * 2 * q) / 200, -(a[2] + (z[2] - a[2]) * q) / 100); } return; }
    if (!this.N) return; const d = (s.gn - s.ga + 6400) % 6400, v = s.pausa ? s.gn : s.ga + d * k, T = tablasEn(this.esc, s.ga), Z = tablasEn(this.esc, s.gn), q = s.pausa ? 1 : k; this.rueda.setRotation(-v * VUELTA);
    this.cabinas.forEach((c, i) => c.setPosition((T[i][0] + 5800 + (Z[i][0] - T[i][0]) * q) / 100, -(T[i][2] + (Z[i][2] - T[i][2]) * q) / 100).setRotation(Math.sin(this.t * 1.7 + i * 1.6) * 0.012));
  }
  // x, y: centro de la cámara; vw, vh: lo que se ve. Cielo y fondo cubren siempre la vista, por ancha que sea
  paso(dt, x, y, vw, vh) {
    this.t += dt; const k = Math.max(vw / 1920, vh / 1080) * 1.08; this.cielo?.setPosition(x - x * 0.03, y - (y + 120) * 0.03).setScale(k);
    // Lo pintado cubre siempre la vista: se corre como mucho lo que sobra por cada lado
    const capa = (i, r, m) => { if (!i) return; const e = Math.max(vw / i.width, vh / i.height) * m, sx = (i.width * e - vw) / 2, sy = (i.height * e - vh) / 2; i.setScale(e).setPosition(x - lim(x * r, sx), y - lim((y + 120) * r, sy)); }; capa(this.pintado, 0.08, 1.16); capa(this.medio, 0.35, 1.5); capa(this.delante, 1.25, 2.1); this.vida.paso(dt);
    const al = this.lejos?.width || 2400, q = Math.max(0.78, vw * 1.12 / al, (vw / 2 + Math.abs(x) * 0.28) * 2.09 / al), ly = y * 0.6 + this.P.y + (q - 0.78) * 300; this.lejos?.setPosition(x * 0.72, ly).setScale(q); this.bajo?.setPosition(x, ly + 450 * q - 2).setSize(vw * 1.3, Math.max(10, vh));
    this.avisa = Math.max(0, this.avisa - dt); const on = this.avisa > 0 ? 0.35 + 0.35 * Math.sin(this.t * 14) : 0; this.brillo?.setAlpha(on * 0.7); this.foco?.setAlpha(on * 1.3).setX(this.lado * (this.B?.x || 0));
  }
}
