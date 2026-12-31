// Lo que se ve de los cuatro escondidos: quién es, su juego y lo que lleváis hecho. Las reglas están en shared/aventura/secretos.js.
import { CHARACTERS } from '../../../shared/config.js';
import { NOTA, PASO, ensena, lechugas, melodia, sueno, toca } from '../../../shared/aventura/secretos.js';
import { has } from '../assets.js';
import { cosa } from './vistas.js';

const TRASTO = { migue: ['migue_sombrero', 'su sombrero', 44], polonio: ['polonio_portatil', 'su portátil', 40], vegano: ['vegano_maceta', 'su maceta', 56], peter: ['peter_sillon', 'su sillón', 78] }, COL = [0xff5b45, 0xffcd46, 0x2ad8ff], TONO = [1, 1.26, 1.5];
const DICE = { salta: '¡SALTA!', agacha: '¡AGÁCHATE!', pega: '¡PEGA!' }, POSE = { salta: 'jump', agacha: 'hurt', pega: 'special' }, nom = id => CHARACTERS.find(c => c.id === id).name.toUpperCase();
export function precarga(g, E, L) {
  const q = E.sec; if (!q) return; for (const p of ['idle', 'win', 'jump', 'hurt', 'special']) if (has(`characters/${q.c}/${p}.webp`)) L(`p_${q.c}_${p}`, `characters/${q.c}/${p}.webp`);
  for (const n of [TRASTO[q.c][0], ...({ campanas: ['cabro_campana', 'migue_notas'], lechugas: ['vegano_lechuga'] }[q.k] || [])]) L(`o_${n}`, `poderes/obj/${n}.webp`); if (q.k === 'siesta') L('av_hamaca', 'aventura/hamaca.webp');
}
export class Escondite {
  // El cabro ya puede ir en el grupo (de prestado): entonces lo que está escondido es su trasto
  constructor(g, E) {
    this.g = g; this.q = E.sec; const { q } = this, [x, y] = [q.x, -q.y], O = (n, a, b, h, d = 14) => { const i = g.add.image(a, b, `o_${n}`); return i.setScale(h / i.height).setDepth(d); }; this.doble = g.quien.includes(q.c); this.t = 0; this.k0 = 100 / 440;
    this.im = this.doble ? O(TRASTO[q.c][0], x, y - TRASTO[q.c][2] / 2, TRASTO[q.c][2]) : g.add.image(x, y, `p_${q.c}_idle`).setOrigin(0.5, 496 / 512).setScale(this.k0).setDepth(14); this.s0 = this.im.scaleX; this.y0 = this.im.y;
    if (q.k === 'campanas') this.C = q.o.map((o, i) => { const s = g.add.graphics().setDepth(13.8); s.fillStyle(0x1c0d10).fillRect(o - 24, y - 92, 48, 7).fillRect(o + 17, y - 92, 7, 92).fillStyle(COL[i]).fillRect(o - 22, y - 90, 44, 3).fillRect(o + 19, y - 88, 3, 88).fillStyle(0x1c0d10).fillEllipse(o + 20, y, 26, 7); return { b: O('cabro_campana', o, y - 86, 46, 14).setOrigin(0.5, 0.04).setTint(COL[i] === 0xffcd46 ? 0xffffff : COL[i] === 0xff5b45 ? 0xff9a8a : 0x9ae8ff), g: 0 }; });
    if (q.k === 'lechugas') { this.L = q.o.map(([a, b]) => O('vegano_lechuga', a, -b, 30, 15)); this.hielo = cosa(g, 'hielo', x, y + 2, 14.2).setAlpha(0.82); }
    if (q.k === 'siesta') { const T = g.textures.get('av_hamaca').source[0]; g.add.image(x, y + 1, 'av_hamaca').setOrigin(0.5, 1).setScale(1 / 3).setDepth(13.8); if (!this.doble) { this.im.setOrigin(0.5, 0.55).setAngle(-82); this.y0 = this.im.y = y - T.height / 6 - 12; this.im.x = x + 4; } this.Z = [0, 1, 2].map(i => g.add.text(0, 0, 'Z', { fontFamily: 'Anton', fontSize: 14 + i * 5, color: '#fff6e2', stroke: '#1c0d10', strokeThickness: 5, resolution: 3 }).setOrigin(0.5).setDepth(23).setVisible(false)); }
    // Bocadillo fijo: se dibuja una vez y solo cambia el texto; la barra va debajo
    this.caja = g.add.rectangle(0, 0, 10, 28, 0xfff6e2).setStrokeStyle(3, 0x1c0d10).setDepth(22.6); this.pico = g.add.triangle(0, 0, 0, 0, 16, 0, 8, 12, 0xfff6e2).setStrokeStyle(3, 0x1c0d10).setDepth(22.5); this.txt = g.add.text(0, 0, '', { fontFamily: 'Anton', fontSize: 16, color: '#1c0d10', resolution: 3 }).setOrigin(0.5).setDepth(22.7);
    this.f = g.add.rectangle(0, 0, 94, 11, 0x1c0d10).setDepth(22.6); this.b = g.add.rectangle(0, 0, 88, 6, 0xffcd46).setOrigin(0, 0.5).setDepth(22.7); this.libre = 0; this.dice('');
  }
  dice(s, k = -1, col = 0xffcd46) { const { q } = this, y = -q.y - 152 + Math.sin(this.t * 3) * 2, si = !!s, T = this.txt; let X = q.x; if (si && T.text !== s) { T.setText(s); this.caja.setSize(T.width + 22, 28).setOrigin(0.5); } if (si && this.g.cam) X = this.g.cabe(q.x, T.width + 24); this.caja.setVisible(si).setPosition(X, y); T.setVisible(si).setPosition(X, y); this.pico.setVisible(si).setPosition(q.x, y + 20); const b = k >= 0; this.f.setVisible(b).setPosition(X, y + 31); this.b.setVisible(b).setPosition(X - 44, y + 31).setScale(Math.max(0.001, Math.min(1, k)), 1).setFillStyle(col); }
  pose(p) { if (!this.doble && this.g.textures.exists(`p_${this.q.c}_${p}`)) this.im.setTexture(`p_${this.q.c}_${p}`); }
  paso(s, dt, x, w) {
    this.t += dt; const { q, t } = this; if (this.L) this.L.forEach((o, i) => o.setVisible(!(s.sr & (1 << i)) && s.se < 2).setY(-q.o[i][1] + Math.sin(t * 3 + i) * 4).setRotation(Math.sin(t * 2 + i) * 0.15));
    if (Math.abs(q.x - x) > w / 2 + 320) return; const cerca = Math.abs(q.x - x) < w / 2 + 40;
    if (this.C) for (const c of this.C) { c.g *= Math.exp(-dt * 2.6); c.b.setRotation(Math.sin(t * 17) * c.g); }
    if (s.se === 2) { this.dice(''); if (!this.libre) { this.libre = 1; this.pose('win'); this.im.setAngle(0).setDepth(17); if (!this.doble) this.im.setOrigin(0.5, 496 / 512); this.y0 = this.doble ? this.y0 : -q.y; this.hielo?.setVisible(false); this.Z?.forEach(z => z.setVisible(false)); } this.im.setY(this.y0 - Math.abs(Math.sin(t * 5)) * 20); return; }
    this.Z?.forEach(z => z.setVisible(cerca)); if (!cerca) { this.dice(''); return; }
    if (q.k === 'campanas') { const n = melodia(s).length, i = s.sp & 7, yo = s.su > ensena(s); if (!s.se) this.dice('¿SABES SEGUIR EL RITMO?'); else if (s.su <= 0) this.dice('¡OTRA MÁS LARGA!'); else this.dice(yo ? `¡AHORA TÚ! ${i} DE ${n}` : '¡ESCUCHA!', yo ? i / n : s.su / (n * NOTA), yo ? 0x2fd07a : 0xffcd46); this.pose(s.se && !yo && s.su % NOTA > 6 && s.su % NOTA < 28 ? 'special' : 'idle'); }
    else if (q.k === 'lechugas') { const n = lechugas(s); this.dice(n < q.o.length ? `¡BRRR! LECHUGAS: ${n} DE ${q.o.length}` : '¡VEN, QUE ME DESHIELO!', n / q.o.length, 0x2fd07a); this.im.setX(q.x + (this.doble ? 0 : Math.sin(t * 38) * 1.1)); }
    else if (q.k === 'siesta') { const k = s.sp / sueno(s); this.dice(k < 0.02 ? 'ZZZ… HAZ RUIDO' : k < 0.34 ? 'CINCO MINUTITOS…' : k < 0.67 ? '¿QUIÉN GRITA?' : '¡QUE YA VOY!', k, k > 0.66 ? 0xff5b45 : 0xffcd46); this.im.setY(this.y0 + Math.sin(t * (2 + k * 26)) * (1.4 + k * 2)); this.Z.forEach((z, i) => { const u = (t * 0.45 + i / 3) % 1; z.setPosition(q.x - 46 - u * 26 + Math.sin(u * 7) * 6, -q.y - 58 - u * 60).setAlpha(k > 0.67 ? 0 : 1 - u); }); }
    else { const v = s.se && s.su > 0, k = toca(s), ya = v && s.su > PASO.ve - 14; this.dice(!s.se ? '¿BAILAS?' : !v ? 'ACÉRCATE' : DICE[k], v ? 1 - s.su / PASO.ciclo : -1, s.su > PASO.fin ? 0x8a7a80 : 0x2ad8ff); this.pose(ya ? POSE[k] : 'idle'); const u = ya ? Math.min(1, (s.su - PASO.ve + 14) / 34) : 0; this.im.setY(this.y0 - (k === 'salta' ? Math.sin(u * Math.PI) * 46 : 0)); if (!this.doble) this.im.setScale(this.s0, this.s0 * (ya && k === 'agacha' ? 0.66 : 1)); }
  }
  // Lo que suena y salta al jugar. Devuelve verdadero si el suceso era suyo
  suceso(e, sfx) {
    const g = this.g, X = g.X, x = (e.x || 0) / 100, y = -(e.y || 0) / 100, ORO = [0xe07a0c, 0xffcd46, 0xfff6c8], VERDE = [0x2fa84f, 0x8dff7a, 0xffffff], q = this.q;
    switch (e.t) {
      case 'escucha': g.rotulo(x, y - 190, '¡UN GÜIRO!', '#ffcd46'); break;
      case 'nota': case 'campana': { const c = this.C[e.k]; c.g = e.t === 'nota' ? 0.5 : 0.8; X.destello(x, y - 64, 130, [COL[e.k], COL[e.k], 0xffffff]); sfx('campana', TONO[e.k], 0.8); if (e.t === 'nota') { const o = g.add.image(x, y - 100, 'o_migue_notas').setDepth(23); o.setScale(26 / o.height); g.tweens.add({ targets: o, y: y - 150, alpha: 0, duration: 620, onComplete: () => o.destroy() }); } else if (e.n) g.rotulo(x, y - 116, '¡ESA!', '#8dff7a'); else { g.rotulo(x, y - 116, '¡DESAFINAS!', '#ff8a6a'); sfx('down', 1.3, 0.6); } break; }
      case 'ronda': g.rotulo(x, y - 190, '¡MUY BIEN!', '#8dff7a'); X.estrella(x, y - 60, 110, ORO); sfx('ovacion', 1, 0.5); break;
      case 'lechuga': X.destello(x, y, 130, VERDE); X.estrella(x, y, 70, VERDE); g.rotulo(x, y - 40, `¡LECHUGA! ${e.n} DE ${q.o.length}`, '#8dff7a'); sfx('seed', 1 + e.n * 0.08); break;
      case 'ronca': X.onda(x, y - 40, 90, 320, 0.7, ORO); sfx('rage', 1.7, 0.4); break;
      case 'pide': sfx('swing', { salta: 1.5, agacha: 0.7, pega: 1.1 }[e.k], 0.5); sfx('campana', { salta: 1.5, agacha: 1, pega: 1.26 }[e.k], 0.35); break;
      case 'clavado': g.rotulo(x, y - 112, '¡ESO ES!', '#8dff7a'); X.estrella(x, y - 50, 60, VERDE); sfx('check', 1.3); break;
      case 'pisoton': g.rotulo(x, y - 190, '¡ME HAS PISADO!', '#ff8a6a'); sfx('down', 1.5, 0.4); break;
      case 'amigo': { const n = nom(e.k); X.ui.blanco(180, 0xffffff, 0.5); X.golpe(x, y - 50, 1, 3, ORO); X.explota(x, y - 50, 90, ORO); if (this.hielo) g.rompe('esquirla', x, y - 50, 14); g.ui.big(this.doble ? `¡${n} RECUPERA ${TRASTO[e.k][1].toUpperCase()}!` : `¡${n}!`, 2000); g.dice(this.doble ? 'Ahora sí: ya es de la pandilla' : `${n[0] + CHARACTERS.find(c => c.id === e.k).name.slice(1)} se une a la pandilla cuando acabéis la etapa`); sfx('win'); sfx('ovacion', 1, 0.7); g.sacude(6); break; }
      default: return false;
    } return true;
  }
}
