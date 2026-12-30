// La fiesta en pantalla: cartel de cada prueba, la cuenta que va de mano en mano, los euros que suben y bajan, y el recuento
import { tablasEn } from '../../../shared/bronca/datos.js';
import { RONDAS, orden, prueba } from '../../../shared/bronca/fiesta.js';
import { sfx } from '../audio.js';
import { vibra } from '../input.js';
import { esc } from '../comun.js';

const calma = matchMedia('(prefers-reduced-motion: reduce)').matches, FUEGO = [0xff5a1e, 0xffc43a, 0xffffff], NUM = ['Primera', 'Segunda', 'Tercera'];
export class Fiesta {
  constructor(g) {
    this.g = g; this.t = 0; this.vista = ''; this.pita = 0; this.papel(); this.decorado(); this.luz = g.add.image(0, 0, 'e_luz').setTint(0xff5a2a).setBlendMode(1).setDepth(21.6).setVisible(false); this.nota = g.add.image(0, 0, 'o_cuenta').setDepth(21.8).setVisible(false);
    for (const [s, c] of [['-5 €', '#8dff7a'], ['-15 €', '#8dff7a'], ['+10 €', '#ff8a6a'], ['+20 €', '#ff8a6a'], ['¡TOMA, PAGA TÚ!', '#ffe08a'], ['¡TE TOCA!', '#ff8a6a'], ['-4 €', '#8dff7a'], ['-10 €', '#8dff7a'], ['+15 €', '#ff8a6a'], ['¡TE HE VISTO!', '#ff8a6a']]) g.letrero(s, c);
    this.el = document.createElement('div'); this.el.className = 'prueba'; this.el.hidden = true; this.el.setAttribute('role', 'status'); g.ui.hudEl.append(this.el);
  }
  // El papel de la cuenta, dibujado una vez
  papel() {
    const G = this.g; if (G.textures.exists('o_cuenta')) return; const T = G.textures.createCanvas('o_cuenta', 96, 120), c = T.getContext(); c.lineJoin = 'round'; c.lineWidth = 7; c.strokeStyle = '#240f08'; c.fillStyle = '#fff6e0'; c.beginPath(); c.moveTo(12, 8); c.lineTo(84, 8); c.lineTo(84, 104); for (let i = 0; i < 6; i++) c.lineTo(84 - 12 * (i + 0.5), i % 2 ? 104 : 114); c.lineTo(12, 104); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#d8331f'; c.font = '56px Anton, sans-serif'; c.textAlign = 'center'; c.fillText('€', 48, 66); c.fillStyle = '#240f08'; c.fillRect(24, 78, 48, 5); c.fillRect(24, 89, 30, 5); T.refresh();
  }
  // El camarero en su puerta (de espaldas, asomado y mirando), las salidas del simpa y el cartel de mesa reservada
  decorado() {
    const G = this.g, T = '#240f08', hoja = (k, w, h, f) => { if (G.textures.exists(k)) return; const t = G.textures.createCanvas(k, w, h), c = t.getContext(); c.lineJoin = c.lineCap = 'round'; c.lineWidth = 6; c.strokeStyle = T; f(c, (col, q) => { c.beginPath(); q(); c.closePath(); c.fillStyle = col; c.fill(); c.stroke(); }); t.refresh(); };
    for (const n of [0, 1, 2]) hoja(`o_camarero${n}`, 220, 280, (c, pinta) => {
      const caja = (x, y, w, h, r = 8) => () => c.roundRect(x, y, w, h, r); pinta('#5b2f1c', caja(6, 6, 208, 290, 14)); pinta(n ? '#ffd98a' : '#3a1c14', caja(24, 24, 172, 270, 8));
      if (!n) { pinta('#8a4a28', caja(24, 24, 84, 270, 6)); pinta('#8a4a28', caja(112, 24, 84, 270, 6)); for (const x of [66, 154]) { pinta('#2a1a30', () => c.arc(x, 90, 24, 0, 7)); } c.fillStyle = '#ffc43a'; c.fillRect(94, 160, 7, 30); c.fillRect(119, 160, 7, 30); return; }
      const x = n === 1 ? 158 : 110, y = n === 1 ? 14 : 0; c.save(); c.beginPath(); c.rect(24, 24, 172, 256); c.clip();
      pinta('#f6f1e4', () => { c.moveTo(x - 62, 290); c.lineTo(x - 54, 186 + y); c.quadraticCurveTo(x, 160 + y, x + 54, 186 + y); c.lineTo(x + 62, 290); }); pinta('#241c2c', () => { c.moveTo(x - 60, 290); c.lineTo(x - 50, 184 + y); c.lineTo(x - 16, 176 + y); c.lineTo(x, 236 + y); c.lineTo(x + 16, 176 + y); c.lineTo(x + 50, 184 + y); c.lineTo(x + 60, 290); });
      pinta('#e2ac84', caja(x - 40, 74 + y, 80, 96, 34)); pinta('#2c1a12', () => { c.moveTo(x - 42, 104 + y); c.quadraticCurveTo(x - 44, 58 + y, x, 58 + y); c.quadraticCurveTo(x + 44, 58 + y, x + 42, 104 + y); c.quadraticCurveTo(x, 80 + y, x - 42, 104 + y); });
      for (const d of [-1, 1]) { pinta('#ffffff', () => c.ellipse(x + d * 18, 116 + y, n === 2 ? 14 : 10, n === 2 ? 14 : 7, 0, 0, 7)); c.fillStyle = T; c.beginPath(); c.arc(x + d * 18 - (n === 1 ? 4 : 0), 117 + y, 5, 0, 7); c.fill(); c.beginPath(); c.moveTo(x + d * 34, (n === 2 ? 92 : 100) + y); c.lineTo(x + d * 6, 104 + y); c.stroke(); }
      pinta('#2c1a12', () => { c.moveTo(x, 138 + y); c.quadraticCurveTo(x - 24, 134 + y, x - 32, 150 + y); c.quadraticCurveTo(x - 12, 154 + y, x, 146 + y); c.quadraticCurveTo(x + 12, 154 + y, x + 32, 150 + y); c.quadraticCurveTo(x + 24, 134 + y, x, 138 + y); }); pinta('#c8321c', () => { c.moveTo(x, 182 + y); c.lineTo(x - 22, 172 + y); c.lineTo(x - 22, 194 + y); c.lineTo(x, 184 + y); c.lineTo(x + 22, 194 + y); c.lineTo(x + 22, 172 + y); }); c.restore();
    });
    hoja('o_salida', 200, 84, (c, pinta) => { pinta('#2f9e4f', () => c.roundRect(5, 5, 190, 74, 10)); c.fillStyle = '#fff6e0'; c.font = '50px Anton, sans-serif'; c.textAlign = 'center'; c.fillText('SALIDA', 100, 61); });
    hoja('o_reserva', 250, 74, (c, pinta) => { pinta('#fff0d8', () => c.roundRect(5, 5, 240, 64, 10)); c.fillStyle = '#c8321c'; c.font = '44px Anton, sans-serif'; c.textAlign = 'center'; c.fillText('RESERVADO', 125, 53); });
    const im = (k, d, s) => G.add.image(0, 0, k).setDepth(d).setScale(s).setVisible(false); this.cama = im('o_camarero0', -8.5, 0.56).setOrigin(0.5, 1); this.sal = [-1, 1].map(d => im('o_salida', -8.4, 0.5).setPosition(d * 440, -150)); this.res = im('o_reserva', 17, 0.5); this.brillo = im('e_luz', 16.8, 1).setTint(0xffc43a).setBlendMode(1); this.borde = G.add.rectangle(0, 0, 10, 12).setStrokeStyle(4, 0xffd23a).setDepth(17).setVisible(false);
  }
  sitios(s) {
    const F = s.fi, P = prueba(s).k, si = P === 'simpa', me = P === 'mesa' && F.z >= 0 && s.fase === 'lucha', yo = s.a[this.g.ses.lado], w = calma ? 0 : Math.sin(this.t * 7); this.cama.setVisible(si).setTexture(`o_camarero${si ? F.m : 0}`); this.sal.forEach((o, i) => { const mia = yo && s.fase === 'lucha' && yo.la === (i ? -1 : 1); o.setVisible(si).setAlpha(mia ? 1 : 0.45).setScale(mia ? 0.56 + w * 0.03 : 0.46); });
    for (const o of [this.res, this.brillo, this.borde]) o.setVisible(me && !(F.q < 90 && F.q % 16 < 6)); if (me) { const [a, b, y] = tablasEn(s.esc, 0)[F.z], x = (a + b) / 200, h = -y / 100; this.res.setPosition(x, h + 34); this.brillo.setPosition(x, h - 20).setScale((b - a) / 100 / 150, 0.9).setAlpha(0.5 + w * 0.12); this.borde.setPosition(x, h + 5).setSize((b - a) / 100, 14); }
  }
  cartel(s) {
    const k = `${s.fase}${s.fi.i}${s.fi.l}`; if (k === this.vista) return; this.vista = k; const P = prueba(s), E = this.el;
    if (s.fase === 'intro') { E.className = 'prueba'; E.innerHTML = `<small>${NUM[s.fi.i]} prueba de ${RONDAS}</small><b class="cx">${P.nom}</b><p>${P.que}</p>`; E.hidden = false; }
    else if (s.fase === 'corte') { const L = orden(s), a = L.at(-1).deu; E.className = 'prueba recuento'; E.innerHTML = `<b class="cx">La cuenta va así</b><ol>${L.map(f => `<li class="${f.deu === a && a > L[0].deu ? 'peor' : ''}${f.i === this.g.ses.lado ? ' tuya' : ''}"><span>${esc(this.g.v[f.i].nom)}</span><i>${f.deu} €</i></li>`).join('')}</ol>${s.fi.i < RONDAS - 1 ? '' : '<p>Quien más debe, paga la ronda</p>'}`; E.hidden = false; }
    else E.hidden = true;
  }
  paso(s, dt) {
    this.t += dt; this.cartel(s); this.sitios(s); const F = s.fi, v = s.fase === 'lucha' && prueba(s).k === 'cuenta' && F.de >= 0 && this.g.v[F.de]; this.nota.setVisible(!!v && !v.fuera); this.luz.setVisible(this.nota.visible); if (!v) return;
    // Cuanto menos queda, más deprisa late y pita
    const k = Math.max(0, Math.min(1, 1 - F.q / 420)), w = Math.sin(this.t * (6 + k * 26)), n = 0.42 * (1 + (calma ? 0 : w * 0.08 * (1 + k))); this.nota.setPosition(v.x, v.y - 142).setScale(n).setRotation(calma ? 0 : w * 0.12 * (0.4 + k)).setTint(k > 0.6 && w > 0 ? 0xff9a7a : 0xffffff); this.luz.setPosition(v.x, v.y - 142).setScale(0.6 + k * 0.6).setAlpha(0.25 + k * 0.4 + w * 0.1);
    if ((this.pita -= dt) <= 0) { this.pita = 0.75 - k * 0.6; sfx('block', 1.7 + k * 0.5, 0.18 + k * 0.3); }
  }
  // true: ya está contado aquí y la arena no tiene que decir nada
  suceso(e, v, x, y, yo) {
    const g = this.g, X = g.X, mio = e.p === yo;
    switch (e.t) {
      case 'ya': g.ui.big('¡YA!', 700); sfx('campana', 1, 0.6); return true;
      case 'euros': g.rotulo(x, y - 30, `${e.n > 0 ? '+' : '-'}${Math.abs(e.n)} €`, e.n > 0 ? '#ff8a6a' : '#8dff7a'); if (e.n < 0) { X.destello(x, y + 50, 90, [0xc87a10, 0xffc43a, 0xfff6d8]); sfx('drink', e.n < -5 ? 1.3 : 1, mio ? 0.7 : 0.3); } else { if (e.k === 'pillado') g.rotulo(x, y - 66, '¡TE HE VISTO!', '#ff8a6a'); sfx('arena-cobra', 1, mio ? 0.7 : 0.35); if (mio) vibra(60, 0.6); } return true;
      case 'mesa': X.onda(x, y, 110, 320, 0.5, [0xffd23a, 0xfff6d8, 0xffffff]); sfx('campana', 1.5, 0.35); return true;
      case 'camarero': if (e.n === 1) { g.ui.big('¡OJO!', 450); sfx('resbala', 1.2, 0.5); } else if (e.n === 2) { g.ui.big('¡QUIETOS!', 700); sfx('campana', 0.7, 0.6); vibra(60, 0.5); } else { g.ui.big('¡CORRE!', 500); sfx('jump2', 1.2, 0.5); } return true;
      case 'toca': g.rotulo(x, y - 60, '¡TE TOCA!', '#ff8a6a'); X.destello(x, y + 30, 130, FUEGO); sfx('resbala', 0.8, 0.5); if (mio) vibra(120, 0.8); return true;
      case 'pasa': g.rotulo(x, y - 60, '¡TOMA, PAGA TÚ!', '#ffe08a'); X.onda(x, y + 40, 60, 240, 1, FUEGO); sfx('puno', 1.3, 0.6); g.son.grita(0.3); if (e.q === yo) vibra(120, 0.8); return true;
      case 'explota': X.explota(x, y, 130, FUEGO); X.onda(x, y, 170, 380, 1, FUEGO); for (let i = 0; i < 6; i++) X.pixeles(x, y - 20, 6, [0xfff6e0, 0xffe0a0, 0xd8331f]); sfx('boom', 1, 0.9); g.son.aplaude(0.5); g.sacude(12); if (mio) vibra(250, 1); return true;
      case 'ko': g.son.fuera(y > 300, false); g.ui.feed(mio ? 'Te caes a la calle: +10 €' : `${v.nom} se cae a la calle: +10 €`); g.sacude(8); return true;
      case 'corte': g.ui.big('¡TIEMPO!', 900); sfx('campana', 0.9, 0.7); g.son.aplaude(0.6); return true;
      case 'llueve': case 'prueba': return true;
      case 'final': sfx('win'); g.ui.big('¡A PAGAR!', 1300); return true;
      default: return false;
    }
  }
  fin() { this.el.remove(); }
}
