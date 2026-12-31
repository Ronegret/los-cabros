// La fiesta en pantalla: cartel de cada prueba, la cuenta que va de mano en mano, los euros que suben y bajan, y el recuento
import { tablasEn } from '../../../shared/bronca/datos.js';
import { ANCHO, CALLES, RONDAS, orden, prueba } from '../../../shared/bronca/fiesta.js';
import { sfx } from '../audio.js';
import { vibra } from '../input.js';
import { esc } from '../comun.js';

const calma = matchMedia('(prefers-reduced-motion: reduce)').matches, AGUA = [0x3a9ade, 0xa8def8, 0xffffff], FUEGO = [0xff5a1e, 0xffc43a, 0xffffff], NUM = ['Primera', 'Segunda', 'Tercera'];
export class Fiesta {
  constructor(g) {
    this.g = g; this.t = 0; this.vista = ''; this.pita = 0; this.papel(); this.decorado(); this.luz = g.add.image(0, 0, 'e_luz').setTint(0xff5a2a).setBlendMode(1).setDepth(21.6).setVisible(false); this.nota = g.add.image(0, 0, 'o_cuenta').setDepth(21.8).setVisible(false);
    for (const [s, c] of [['-5 €', '#8dff7a'], ['-15 €', '#8dff7a'], ['+10 €', '#ff8a6a'], ['+20 €', '#ff8a6a'], ['¡TOMA, PAGA TÚ!', '#ffe08a'], ['¡TE TOCA!', '#ff8a6a'], ['-4 €', '#8dff7a'], ['-10 €', '#8dff7a'], ['+15 €', '#ff8a6a'], ['¡TE HE VISTO!', '#ff8a6a'], ['¡REMOJÓN!', '#9fdcff'], ['¡PREMIO GORDO!', '#ffe08a']]) g.letrero(s, c);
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
    // El cubo de la vecina: baja atado a una cuerda que llega hasta fuera de la pantalla
    hoja('o_cubo', 200, 190, (c, pinta) => {
      pinta('#4f93c8', () => { c.moveTo(34, 52); c.lineTo(166, 52); c.lineTo(148, 172); c.lineTo(52, 172); }); c.fillStyle = '#7fbce6'; c.fillRect(56, 66, 16, 92); pinta('#bfe9ff', () => c.ellipse(100, 52, 66, 17, 0, 0, 7)); c.beginPath(); c.moveTo(46, 122); c.lineTo(154, 122); c.stroke();
    });
    // El agua sale estrecha del cubo y cae con la punta redonda: ni arriba ni abajo se ve un corte
    hoja('o_chorro', 200, 256, (c, pinta) => { pinta('#5ab4ea', () => { c.moveTo(62, 4); c.quadraticCurveTo(20, 20, 18, 56); for (let y = 80; y <= 200; y += 30) c.lineTo((y - 80) / 30 % 2 ? 18 : 8, y); c.quadraticCurveTo(30, 250, 64, 232); c.quadraticCurveTo(100, 268, 138, 232); c.quadraticCurveTo(172, 250, 192, 200); for (let y = 170; y >= 80; y -= 30) c.lineTo((y - 80) / 30 % 2 ? 182 : 192, y); c.quadraticCurveTo(182, 20, 138, 4); }); c.fillStyle = '#a8def8'; for (const [x, w, a, b] of [[44, 20, 46, 214], [92, 10, 14, 236], [136, 26, 46, 214]]) { c.beginPath(); c.roundRect(x, a, w, b - a, 5); c.fill(); } c.fillStyle = '#ffffff'; for (const [x, a, b] of [[52, 60, 150], [148, 110, 205]]) { c.beginPath(); c.roundRect(x, a, 7, b - a, 3); c.fill(); } });
    // La tragaperras: tres rodillos, palanca y bandeja
    for (const n of [0, 1, 2]) hoja(`o_tragaperras${n}`, 230, 270, (c, pinta) => {
      pinta('#8a8f9c', () => c.roundRect(194, 92, 14, 78, 6)); pinta('#ff4a3a', () => c.arc(201, n === 1 ? 152 : 88, 17, 0, 7)); pinta('#c8321c', () => { c.moveTo(20, 262); c.lineTo(20, 62); c.quadraticCurveTo(104, -34, 188, 62); c.lineTo(188, 262); });
      pinta('#ffc43a', () => c.roundRect(40, 40, 128, 42, 10)); c.fillStyle = '#240f08'; c.font = '34px Anton, sans-serif'; c.textAlign = 'center'; c.fillText('PREMIO', 104, 74); pinta('#fff6e0', () => c.roundRect(32, 96, 144, 70, 8)); for (const x of [80, 128]) { c.beginPath(); c.moveTo(x, 98); c.lineTo(x, 164); c.stroke(); }
      const dib = [x => { pinta('#f2a21e', () => c.roundRect(x - 12, 118, 24, 32, 4)); pinta('#ffffff', () => c.roundRect(x - 14, 110, 28, 12, 6)); }, x => { c.fillStyle = '#d8331f'; c.font = '46px Anton, sans-serif'; c.fillText('7', x, 149); }, x => { pinta('#8a4a28', () => c.ellipse(x, 131, 15, 20, 0, 0, 7)); c.beginPath(); c.moveTo(x - 14, 131); c.lineTo(x + 14, 131); c.stroke(); }]; [56, 104, 152].forEach((x, i) => dib[(i * (n === 1 ? 1 : 2) + n) % 3](x));
      pinta('#3a1c14', () => c.roundRect(44, 196, 120, 46, 8)); for (let i = 0; i < 7; i++) { c.fillStyle = (i + n) % 2 ? '#fff0a8' : '#ff8a1f'; c.beginPath(); c.arc(38 + i * 22, 182, 6, 0, 7); c.fill(); }
    });
    const im = (k, d, s) => G.add.image(0, 0, k).setDepth(d).setScale(s).setVisible(false); this.cama = im('o_camarero0', -8.5, 0.5).setOrigin(0.5, 1).setPosition(180, 0); this.sal = [-1, 1].map(d => im('o_salida', -8.4, 0.5).setPosition(d * 412, -150)); this.res = im('o_reserva', 17, 0.5); this.brillo = im('e_luz', 16.8, 1).setTint(0xffc43a).setBlendMode(1); this.borde = G.add.rectangle(0, 0, 10, 12).setStrokeStyle(4, 0xffd23a).setDepth(17).setVisible(false);
    this.calles = Array.from({ length: CALLES }, (_, i) => { const x = (i - (CALLES - 1) / 2) * ANCHO / 100; return { x, roja: G.add.rectangle(x, 0, ANCHO / 100 - 4, 10, 0xff3a1e).setOrigin(0.5, 0).setDepth(-7).setVisible(false), pie: G.add.rectangle(x, 1, ANCHO / 100 - 6, 11, 0xff3a1e).setStrokeStyle(3, 0x240f08).setDepth(16.7).setVisible(false), agua: im('o_chorro', 24, 1).setOrigin(0.5, 0), cubo: im('o_cubo', 25, 0.62), cuerda: G.add.rectangle(x, 0, 7, 10, 0xd9b27c).setStrokeStyle(3, 0x240f08).setOrigin(0.5, 1).setDepth(24.9).setVisible(false) }; });
    // Flecha que dice adónde ir sin leer nada: apunta a la derecha y se gira
    hoja('o_flecha', 120, 110, (c, pinta) => { pinta('#ffd23a', () => { c.moveTo(8, 38); c.lineTo(56, 38); c.lineTo(56, 10); c.lineTo(112, 55); c.lineTo(56, 100); c.lineTo(56, 72); c.lineTo(8, 72); }); c.fillStyle = '#fff6d8'; c.fillRect(16, 43, 44, 7); });
    this.guia = im('o_flecha', 35, 0.4); this.meta = im('o_flecha', 35, 0.4).setRotation(Math.PI / 2);
    this.maq = im('o_tragaperras0', 16.9, 0.56).setOrigin(0.45, 1); this.golpeada = 0; this.caeAgua = 0;
  }
  // Calles rojas mientras avisan, cubo asomado arriba y chorro al caer
  regaderas(s) {
    const F = s.fi, on = prueba(s).k === 'agua' && s.fase === 'lucha', V = this.g.cameras.main.worldView; if (!on && !this.regaba) return; this.regaba = on; const alto = Math.max(this.techo(V) + 6, -500); // siempre por debajo de las cuentas
    this.calles.forEach((q, i) => {
      const va = on && !!(F.m && F.z >> i & 1), k = F.m === 1 ? Math.max(0, 1 - F.q / 50) : 1, cae = va && F.m === 2, p = cae ? Math.min(1, (20 - F.q) / 7) : 0; q.roja.setVisible(va && !cae).setPosition(q.x, V.y - 10).setSize(ANCHO / 100 - 4, Math.max(10, 10 - V.y)).setAlpha(0.16 + 0.2 * k + (calma ? 0 : 0.07 * Math.sin(this.t * 16))); q.pie.setVisible(va);
      q.cubo.setVisible(va).setPosition(q.x, alto + 62 - (F.m === 1 ? Math.max(0, F.q - 22) * 3 : 0)).setAngle(cae ? 168 : calma ? 0 : Math.sin(this.t * 22 + i) * 5 * k); q.agua.setVisible(cae).setPosition(q.x, alto + 60).setScale(ANCHO / 100 / 200, Math.max(0.05, (-alto - 60) * p / 256)); q.cuerda.setVisible(va).setPosition(q.x, q.cubo.y).setSize(7, Math.max(10, q.cubo.y - V.y + 40)).setOrigin(0.5, 1);
    });
  }
  maquina(s, dt) {
    const F = s.fi, on = prueba(s).k === 'tragaperras' && s.fase === 'lucha' && F.b > 0 && (F.m > 0 || F.q > 0); this.maq.setVisible(on); if (!on) return; this.golpeada = Math.max(0, this.golpeada - dt * 5); const g = this.golpeada, caer = F.q / 48, sq = Math.max(0, this.posada || 0); this.posada = sq - dt * 5;
    this.maq.setTexture(`o_tragaperras${g > 0.05 ? 1 + Math.floor(this.t * 20) % 2 : Math.floor(this.t * 2) % 2 * 2}`).setPosition(F.z + (calma ? 0 : Math.sin(this.t * 70) * g * 5), -caer * caer * 620).setScale(0.56 * (1 + g * 0.12 + sq * 0.12), 0.56 * (1 - g * 0.1 - sq * 0.16)).setRotation(calma ? 0 : Math.sin(this.t * 50) * g * 0.07);
  }
  // Medio ancho que tiene que verse siempre: las dos salidas del simpa o las seis calles del agua; con el móvil de pie, el escenario entero. 0: sigue a los cabros
  ancho(s, alto) { const k = prueba(s).k; return k === 'simpa' ? 482 : k === 'agua' ? 476 : !alto || k === 'mesa' ? 0 : k === 'barriles' ? 485 : s.esc === 'noria' ? 440 : 476; }
  // Hasta dónde llega por arriba la franja de las cuentas, en unidades del escenario (0 en ordenador: allí van abajo)
  techo(V) {
    if (this.t - (this.mira ?? -9) > 1) { this.mira = this.t; const b = Math.max(0, ...[...this.g.ui.hudEl.querySelectorAll('.cuentas .cuenta')].map(q => q.getBoundingClientRect().bottom)); this.franja = b < innerHeight * 0.5 ? b / innerHeight : 0; }
    return V.y + this.franja * V.height;
  }
  // Una flecha junto a tu cabro hacia su destino y otra encima del destino
  flechas(s) {
    const F = s.fi, P = prueba(s).k, f = s.a[this.g.ses.lado], v = this.g.v[this.g.ses.lado], b = calma ? 0 : Math.abs(Math.sin(this.t * 5)) * 10, n = 0.42 * (this.g.leer || 1); let x = null, y = 0;
    if (s.fase === 'lucha' && f && v && !['fuera', 'ko'].includes(f.e)) {
      if (P === 'simpa' && F.m === 0) { x = -f.la * 412; y = -178; } else if (P === 'mesa' && F.z >= 0 && f.g !== F.z + 2) { const [a, c, h] = tablasEn(s.esc, 0)[F.z]; x = (a + c) / 200; y = -h / 100 - 150; } else if (P === 'tragaperras' && F.m > 0 && F.q <= 0) { x = F.z; y = -166; }
      else if (P === 'cuenta' && F.de === f.i) { const r = s.a.map((q, i) => [q, this.g.v[i]]).filter(([q, w]) => q !== f && !w.fuera && !['fuera', 'ko', 'baja'].includes(q.e)).sort((p, q) => Math.abs(p[1].x - v.x) - Math.abs(q[1].x - v.x))[0]; if (r) { x = r[1].x; y = r[1].y - 150; } }
    }
    this.meta.setVisible(x !== null); this.guia.setVisible(x !== null && Math.abs(x - v.x) > 130); if (x === null) return; const d = x > v.x ? 1 : -1;
    this.meta.setPosition(x, y - 18 - b).setScale(n); this.guia.setPosition(v.x + d * (62 + b), v.y - 62).setScale(n).setRotation(d > 0 ? 0 : Math.PI);
  }
  sitios(s) {
    const F = s.fi, P = prueba(s).k, si = P === 'simpa' && ['intro', 'lucha', 'corte'].includes(s.fase), me = P === 'mesa' && F.z >= 0 && s.fase === 'lucha', yo = s.a[this.g.ses.lado], w = calma ? 0 : Math.sin(this.t * 7); this.cama.setVisible(si).setTexture(`o_camarero${si ? F.m : 0}`); this.sal.forEach((o, i) => { const mia = yo && s.fase === 'lucha' && yo.la === (i ? -1 : 1); o.setVisible(si).setAlpha(mia ? 1 : 0.8).setTint(mia ? 0xffffff : 0x8c8c9c).setScale(mia ? 0.62 + w * 0.03 : 0.46); });
    for (const o of [this.res, this.brillo, this.borde]) o.setVisible(me && !(F.q < 90 && F.q % 16 < 6)); if (me) { const [a, b, y] = tablasEn(s.esc, 0)[F.z], x = (a + b) / 200, h = -y / 100; this.res.setPosition(F.z === 2 ? b / 100 + 66 : x, h + (F.z === 2 ? 4 : 34)); this.brillo.setPosition(x, h - 20).setScale((b - a) / 100 / 150, 0.9).setAlpha(0.5 + w * 0.12); this.borde.setPosition(x, h + 5).setSize((b - a) / 100, 14); }
  }
  cartel(s) {
    const k = `${s.fase}${s.fi.i}${s.fi.l}`; if (k === this.vista) return; this.vista = k; const P = prueba(s), E = this.el;
    if (s.fase === 'intro') { E.className = 'prueba'; E.innerHTML = `<small>${NUM[s.fi.i]} prueba de ${RONDAS}</small><b class="cx">${P.nom}</b><p>${P.que}</p>`; E.hidden = false; }
    else if (s.fase === 'corte') { const L = orden(s), a = L.at(-1).deu; E.className = 'prueba recuento'; E.innerHTML = `<b class="cx">La cuenta va así</b><ol>${L.map(f => `<li class="${f.deu === a && a > L[0].deu ? 'peor' : ''}${f.i === this.g.ses.lado ? ' tuya' : ''}"><span>${esc(this.g.v[f.i].nom)}</span><i>${f.deu} €</i></li>`).join('')}</ol>${s.fi.i < RONDAS - 1 ? '' : '<p>Quien más debe, paga la ronda</p>'}`; E.hidden = false; }
    else E.hidden = true;
  }
  paso(s, dt) {
    this.t += dt; this.cartel(s); this.sitios(s); this.regaderas(s); this.maquina(s, dt); this.flechas(s); const F = s.fi, v = s.fase === 'lucha' && prueba(s).k === 'cuenta' && F.de >= 0 && this.g.v[F.de]; this.nota.setVisible(!!v && !v.fuera); this.luz.setVisible(this.nota.visible); if (!v) return;
    // Cuanto menos queda, más deprisa late y pita
    const k = Math.max(0, Math.min(1, 1 - F.q / 420)), w = Math.sin(this.t * (6 + k * 26)), n = 0.6 * Math.max(1, this.g.leer || 1) * (1 + (calma ? 0 : w * 0.08 * (1 + k))); const ny = v.nom && v.tag?.text.length > 1 ? v.tag.y - v.tag.displayHeight - 34 : v.y - 156; this.nota.setPosition(this.g.X.dentro(v.x, 96 * n), ny).setScale(n).setRotation(calma ? 0 : w * 0.12 * (0.4 + k)).setTint(k > 0.6 && w > 0 ? 0xff9a7a : 0xffffff); this.luz.setPosition(v.x, ny).setScale(0.6 + k * 0.6).setAlpha(0.25 + k * 0.4 + w * 0.1);
    if ((this.pita -= dt) <= 0) { this.pita = 0.75 - k * 0.6; sfx('block', 1.7 + k * 0.5, 0.18 + k * 0.3); }
  }
  // true: ya está contado aquí y la arena no tiene que decir nada
  suceso(e, v, x, y, yo) {
    const g = this.g, X = g.X, mio = e.p === yo;
    switch (e.t) {
      case 'ya': g.ui.big('¡YA!', 700); sfx('campana', 1, 0.6); return true;
      case 'euros': g.rotulo(x, y - 30, `${e.n > 0 ? '+' : '-'}${Math.abs(e.n)} €`, e.n > 0 ? '#ff8a6a' : '#8dff7a'); if (e.n < 0) { X.destello(x, y + 50, 90, [0xc87a10, 0xffc43a, 0xfff6d8]); sfx('drink', e.n < -5 ? 1.3 : 1, mio ? 0.7 : 0.3); } else { if (e.k === 'agua' && mio) g.rotulo(x, y - 66, '¡REMOJÓN!', '#9fdcff'); if (e.k === 'pillado') g.rotulo(x, y - 66, '¡TE HE VISTO!', '#ff8a6a'); sfx('arena-cobra', 1, mio ? 0.7 : 0.35); if (mio) vibra(60, 0.6); } return true;
      case 'mesa': X.onda(x, y, 110, 320, 0.5, [0xffd23a, 0xfff6d8, 0xffffff]); sfx('campana', 1.5, 0.35); return true;
      case 'camarero': if (e.n === 1) { g.ui.big('¡OJO!', 450); sfx('resbala', 1.2, 0.5); } else if (e.n === 2) { g.ui.big('¡QUIETOS!', 700); sfx('campana', 0.7, 0.6); vibra(60, 0.5); } else { g.ui.big('¡CORRE!', 500); sfx('jump2', 1.2, 0.5); } return true;
      case 'ojoagua': sfx('resbala', 1.3, 0.35); return true;
      case 'agua': sfx('water', 0.9, 0.7); g.sacude(4); for (const [i, q] of this.calles.entries()) if (e.n >> i & 1) g.time.delayedCall(110, () => { if (g.dead) return; X.salpica(q.x, -14, i % 2 ? 1 : -1, 74, AGUA); X.humo(q.x - 40, -4, 26, 0xc8ecff); X.humo(q.x + 40, -4, 26, 0xc8ecff); }); return true;
      case 'maquina': this.posada = 1; X.humo(x - 40, -4, 32, 0xe8d8cc); X.humo(x + 40, -4, 32, 0xe8d8cc); g.sacude(7); sfx('slam', 1, 0.7); sfx('campana', 1.6, 0.3); return true;
      case 'premio': this.golpeada = 1; X.estrella(x + g.v[e.p].face * -22, y + 30, 46, [0xc87a10, 0xffc43a, 0xffffff]); sfx('metal', 1.1, mio ? 0.7 : 0.4); sfx('arena-cobra', 1.4, mio ? 0.45 : 0.2); if (mio) vibra(30, 0.4); return true;
      case 'gordo': X.explota(x, y, 120, [0xe8641e, 0xffc43a, 0xffffff]); X.pixeles(x, y, 16, [0xffd040, 0xff5a3a, 0xfff6e0, 0x8aff6a]); g.rotulo(x, y - 70, '¡PREMIO GORDO!', '#ffe08a'); sfx('boom', 1.1, 0.8); sfx('win', 1.2, 0.5); g.son.aplaude(0.6); g.sacude(12); return true;
      case 'toca': g.rotulo(x, y - 60, '¡TE TOCA!', '#ff8a6a'); X.destello(x, y + 30, 130, FUEGO); sfx('resbala', 0.8, 0.5); if (mio) vibra(120, 0.8); return true;
      case 'pasa': g.rotulo(x, y - 150, '¡TOMA, PAGA TÚ!', '#ffe08a'); X.onda(x, y + 40, 60, 240, 1, FUEGO); sfx('puno', 1.3, 0.6); g.son.grita(0.3); if (e.q === yo) vibra(120, 0.8); return true;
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
