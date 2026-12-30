// La fiesta en pantalla: cartel de cada prueba, la cuenta que va de mano en mano, los euros que suben y bajan, y el recuento
import { PRUEBAS, CORTE, orden, prueba } from '../../../shared/bronca/fiesta.js';
import { sfx } from '../audio.js';
import { vibra } from '../input.js';
import { esc } from '../comun.js';

const calma = matchMedia('(prefers-reduced-motion: reduce)').matches, FUEGO = [0xff5a1e, 0xffc43a, 0xffffff], NUM = ['Primera', 'Segunda', 'Tercera'];
export class Fiesta {
  constructor(g) {
    this.g = g; this.t = 0; this.vista = ''; this.pita = 0; this.papel(); this.luz = g.add.image(0, 0, 'e_luz').setTint(0xff5a2a).setBlendMode(1).setDepth(21.6).setVisible(false); this.nota = g.add.image(0, 0, 'o_cuenta').setDepth(21.8).setVisible(false);
    for (const [s, c] of [['-5 €', '#8dff7a'], ['-15 €', '#8dff7a'], ['+10 €', '#ff8a6a'], ['+20 €', '#ff8a6a'], ['¡TOMA, PAGA TÚ!', '#ffe08a'], ['¡TE TOCA!', '#ff8a6a']]) g.letrero(s, c);
    this.el = document.createElement('div'); this.el.className = 'prueba'; this.el.hidden = true; this.el.setAttribute('role', 'status'); g.ui.hudEl.append(this.el);
  }
  // El papel de la cuenta, dibujado una vez
  papel() {
    const G = this.g; if (G.textures.exists('o_cuenta')) return; const T = G.textures.createCanvas('o_cuenta', 96, 120), c = T.getContext(); c.lineJoin = 'round'; c.lineWidth = 7; c.strokeStyle = '#240f08'; c.fillStyle = '#fff6e0'; c.beginPath(); c.moveTo(12, 8); c.lineTo(84, 8); c.lineTo(84, 104); for (let i = 0; i < 6; i++) c.lineTo(84 - 12 * (i + 0.5), i % 2 ? 104 : 114); c.lineTo(12, 104); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#d8331f'; c.font = '56px Anton, sans-serif'; c.textAlign = 'center'; c.fillText('€', 48, 66); c.fillStyle = '#240f08'; c.fillRect(24, 78, 48, 5); c.fillRect(24, 89, 30, 5); T.refresh();
  }
  cartel(s) {
    const k = `${s.fase}${s.fi.i}`; if (k === this.vista) return; this.vista = k; const P = prueba(s), E = this.el;
    if (s.fase === 'intro') { E.className = 'prueba'; E.innerHTML = `<small>${NUM[s.fi.i]} prueba de ${PRUEBAS.length}</small><b class="cx">${P.nom}</b><p>${P.que}</p>`; E.hidden = false; }
    else if (s.fase === 'corte') { const L = orden(s), a = L.at(-1).deu; E.className = 'prueba recuento'; E.innerHTML = `<b class="cx">La cuenta va así</b><ol>${L.map(f => `<li class="${f.deu === a && a > L[0].deu ? 'peor' : ''}${f.i === this.g.ses.lado ? ' tuya' : ''}"><span>${esc(this.g.v[f.i].nom)}</span><i>${f.deu} €</i></li>`).join('')}</ol>${s.fi.i < PRUEBAS.length - 1 ? '' : '<p>Quien más debe, paga la ronda</p>'}`; E.hidden = false; }
    else E.hidden = true;
  }
  paso(s, dt) {
    this.t += dt; this.cartel(s); const F = s.fi, v = s.fase === 'lucha' && F.de >= 0 && this.g.v[F.de]; this.nota.setVisible(!!v && !v.fuera); this.luz.setVisible(this.nota.visible); if (!v) return;
    // Cuanto menos queda, más deprisa late y pita
    const k = Math.max(0, Math.min(1, 1 - F.q / 420)), w = Math.sin(this.t * (6 + k * 26)), n = 0.42 * (1 + (calma ? 0 : w * 0.08 * (1 + k))); this.nota.setPosition(v.x, v.y - 142).setScale(n).setRotation(calma ? 0 : w * 0.12 * (0.4 + k)).setTint(k > 0.6 && w > 0 ? 0xff9a7a : 0xffffff); this.luz.setPosition(v.x, v.y - 142).setScale(0.6 + k * 0.6).setAlpha(0.25 + k * 0.4 + w * 0.1);
    if ((this.pita -= dt) <= 0) { this.pita = 0.75 - k * 0.6; sfx('block', 1.7 + k * 0.5, 0.18 + k * 0.3); }
  }
  // true: ya está contado aquí y la arena no tiene que decir nada
  suceso(e, v, x, y, yo) {
    const g = this.g, X = g.X, mio = e.p === yo;
    switch (e.t) {
      case 'ya': g.ui.big('¡YA!', 700); sfx('campana', 1, 0.6); return true;
      case 'euros': g.rotulo(x, y - 30, `${e.n > 0 ? '+' : '-'}${Math.abs(e.n)} €`, e.n > 0 ? '#ff8a6a' : '#8dff7a'); if (e.n < 0) { X.destello(x, y + 50, 90, [0xc87a10, 0xffc43a, 0xfff6d8]); sfx('drink', e.n < -5 ? 1.3 : 1, mio ? 0.7 : 0.3); } else { sfx('arena-cobra', 1, mio ? 0.7 : 0.35); if (mio) vibra(60, 0.6); } return true;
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
