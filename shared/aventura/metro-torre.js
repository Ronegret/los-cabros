// Enemigos y jefes de la quinta y la sexta etapa: el metro y la torre. Mismas medidas y mismos estados que en enemigos.js.
import { anda, cansa, cerco, grita, jefe, libre, llama } from './costa-feria.js';
import { tren } from './decorado.js';
import { pideCoche } from './calle.js';
import { etapa } from './etapas.js';

export const FICHAS = {
  // El metro. caja: hasta dónde llega el golpe
  maleta: { nombre: 'Maleta sin dueño', vida: 105, an: 21, al: 46, peso: 0.9, vel: 2.2, d: 52, avisa: 26, ataca: 96, recoge: 44, chapas: 2, flojo: 1, caja: [-14, 28, 0, 42] },
  senora: { nombre: 'Señora del asiento', vida: 175, an: 21, al: 76, peso: 1.1, vel: 1.6, d: 85, avisa: 30, ataca: 90, recoge: 50, chapas: 3, caja: [-18, 44, 4, 70], pega: [['ataca', 6, 99], ['bolsazo', 5, 14]] },
  musico: { nombre: 'Músico de vagón', vida: 150, an: 20, al: 82, peso: 1, vel: 1.6, d: 0, avisa: 34, ataca: 150, recoge: 60, chapas: 4 },
  mochila: { nombre: 'Mochilero', vida: 500, an: 30, al: 100, peso: 1.7, vel: 1.15, d: 120, avisa: 40, ataca: 64, recoge: 84, dura: 200, guardia: 1, espalda: 1, chapas: 6, grande: 1, caja: [-52, 52, 8, 86] },
  revisor: { nombre: 'EL REVISOR', sub: 'Su billete. Y el de su madre', vida: 4700, an: 30, al: 156, peso: 3, vel: 1.8, d: 125, dura: 500, jefe: 1, grande: 1, chapas: 0, caja: [-22, 74, -4, 116], pega: [['pica', 34, 54], ['cuelga', 44, 999]], ko: '¡FIN DE TRAYECTO!' },
  // La torre
  moneda: { nombre: 'Moneda suelta', vida: 85, an: 18, al: 42, peso: 0.8, vel: 2.1, d: 60, avisa: 26, ataca: 170, recoge: 40, chapas: 3, salta: 1, caja: [-16, 20, 0, 40] },
  datafono: { nombre: 'Datáfono', vida: 165, an: 20, al: 82, peso: 1.1, vel: 1.4, d: 90, avisa: 36, ataca: 30, recoge: 62, chapas: 3, caja: [10, 178, 69, 88], pega: [['ataca', 2, 16]] },
  corbata: { nombre: 'Asesor financiero', vida: 430, an: 25, al: 104, peso: 1.6, vel: 1.25, d: 115, avisa: 34, ataca: 26, recoge: 72, dura: 200, guardia: 1, chapas: 6, grande: 1, caja: [-4, 62, 10, 90], pega: [['ataca', 2, 18]] },
  hucha: { nombre: 'Hucha cabreada', vida: 540, an: 34, al: 84, peso: 1.8, vel: 1, d: 135, avisa: 44, ataca: 120, recoge: 88, dura: 190, chapas: 16, grande: 1, caja: [-30, 32, -6, 66] },
  dron: { nombre: 'Dron de seguridad', vida: 90, an: 22, al: 34, peso: 0.8, vel: 2.4, vuela: 1, d: 80, avisa: 48, ataca: 16, recoge: 96, chapas: 3, flojo: 1 },
  dolorosa: { nombre: 'LA DOLOROSA', sub: 'La cuenta de seis etapas, IVA incluido', vida: 5900, an: 34, al: 162, peso: 3, vel: 1.6, d: 130, dura: 620, jefe: 1, grande: 1, chapas: 0, caja: [-24, 84, 0, 118], pega: [['cajonazo', 34, 50], ['sello', 40, 999]], ko: '¡PAGADA!' },
};
export const FRASES = {
  dolorosa: ['¿Quién invita?', '¡El pan se cobra aparte!', '¡No admitimos tarjeta!', '¡Cubierto, cinco euros!', '¡La casa no fía!'],
  revisor: ['¡Billete, por favor!', '¡Eso es de otra zona!', '¡Son cien euros!', '¡Próxima estación: el suelo!', '¡Dejen salir antes de entrar!'],
};
const c2 = v => Math.round(v * 100), ent = Math.trunc, sg = Math.sign, lim = (v, a, b) => (v < a ? a : v > b ? b : v);

// La lengua de papel: cada tirón dura «paso» y sale en «sale», una vez alta y otra baja. El escote: lo que se tarda en llegar al círculo
export const LENGUA = { paso: 52, sale: 32, largo: 470 }, ESCOTE = { dura: 170, radio: 78 };
export const lenguaAlta = e => ((ent(e.t / LENGUA.paso) + e.u + ((e.vz || 0) >> 1)) % 2 ? 1 : 0);

export const NUEVOS = {
  // Pasa rodando, da media vuelta y vuelve a pasar: se salta
  maleta(s, e, p, D, M, N, aviso) {
    if (anda(s, e, p, D, M, N, 13000, 26000, 3000)) return; const d = sg(p.x - e.x) || 1;
    if (e.e === 'avisa') { e.vx = -30 * e.f; if (e.t < aviso - 8) e.f = d; if (e.t >= aviso) { M.pasa(e, 'ataca'); e.n = 0; grita(e, M); } }
    else if (e.e === 'ataca') { if (e.t < 40) e.vx = 720 * e.f; else if (e.t < 54) e.vx = ent(e.vx * 0.8); else { if (e.t === 54) e.f = d; e.vx = 720 * e.f; } if (e.gr && !M.suelo(s, e.x + e.f * 2600, e.y)) e.vx = 0; if (e.t >= D.ataca) M.pasa(e, 'recoge'); }
    else M.pasa(e, 'anda');
  },
  // Ha visto un asiento y es el tuyo: salta encima y, al caer, bolsazo
  senora(s, e, p, D, M, N, aviso) {
    if (anda(s, e, p, D, M, N, 15000, 23000)) return; const dx = p.x - e.x, d = sg(dx) || 1;
    if (e.e === 'avisa') { e.vx = 0; e.f = d; if (e.t >= aviso) { M.pasa(e, 'ataca'); e.gr = 0; e.vy = 1000; e.vx = lim(ent(dx / 35), -680, 680); grita(e, M); } }
    else if (e.e === 'ataca') { if (e.gr && e.t > 3) { e.vx = 0; e.f = d; M.pasa(e, 'bolsazo'); M.ev({ t: 'planta', x: e.x, y: e.y, g: 1 }); } }
    else if (e.e === 'bolsazo') { e.vx = e.t < 10 ? 320 * e.f : 0; if (e.t > 24) M.pasa(e, 'recoge'); }
    else M.pasa(e, 'anda');
  },
  // Se queda lejos y toca: cura a los suyos y suelta notas que persiguen despacio. Es el primero al que hay que callar
  musico(s, e, p, D, M, N, aviso) {
    if (anda(s, e, p, D, M, N, 21000, 42000)) return; e.f = sg(p.x - e.x) || 1; e.vx = 0;
    if (e.e === 'avisa') { if (e.t >= aviso) { M.pasa(e, 'ataca'); e.n = 0; } }
    else if (e.e === 'ataca') {
      if (e.t % 50 === 10) { let n = 0; for (const q of s.en) if (q !== e && q.hp > 0 && q.hp < q.mx && Math.abs(q.x - e.x) < 34000 && !M.zona(s)?.jefe) { q.hp = Math.min(q.mx, q.hp + 45); n++; } M.ev({ t: 'acorde', e: e.id, x: e.x, y: e.y + 5200, k: ++e.n, n }); const t = 80; M.tira(s, e, 'nota', e.f * 2600, 5400, lim(ent((p.x - e.x - e.f * 2600) / t), -360, 360), lim(ent((p.y + 4400 - e.y - 5400) / t), -160, 160)); }
      if (e.t >= D.ataca) M.pasa(e, 'recoge');
    } else M.pasa(e, 'anda');
  },
  // La mochila para los golpes por la espalda. Se gira sin mirar y barre a los dos lados; luego le puede el peso
  mochila(s, e, p, D, M, N, aviso) {
    if (anda(s, e, p, D, M, N, 5400, 9000)) return; const d = sg(p.x - e.x) || 1;
    if (e.e === 'avisa') { e.vx = 0; if (e.t < aviso - 10) e.f = d; if (e.t >= aviso) { M.pasa(e, 'ataca'); grita(e, M); } }
    else if (e.e === 'ataca') { e.vx = 300 * e.f; if (!M.suelo(s, e.x + e.f * 3000, e.y)) e.vx = 0; if (e.t >= D.ataca) { e.vx = 0; M.pasa(e, 'recoge'); } }
    else M.pasa(e, 'anda');
  },

  // El Revisor: multas altas y bajas, picotazo con la taladradora, silbato y un viaje colgado de la barra (agáchate). Cuando viene el tren se sube a la barra, salvo que lo pilles cansado: entonces el tren se lo lleva por delante
  revisor(s, e, p, D, M, N) {
    const Z = M.zona(s), dx = p.x - e.x, d = sg(dx) || 1, rabia = e.hp < e.mx / 2, i = Z ? etapa(s.et).pisos.findIndex(q => q.k === 'tren' && q.mv.a === Z.x0) : -1, T = i >= 0 ? tren(s, etapa(s.et).pisos[i]) : null;
    if (T && e.e === 'anda' && (T.t > T.sale - 50 && T.t < T.sale || T.on)) { M.pasa(e, 'esquiva'); e.vx = 0; M.ev({ t: 'jefe', e: e.id, k: 'esquiva' }); }
    if (jefe(s, e, p, D, M, N, 'plantilla', ad => { const L = ad < 11000 ? ['pica', 'multas', 'silbato', 'cuelga'] : ['multas', 'cuelga', 'pica', 'silbato']; return M.hondo() ? L.map(k => (k === 'cuelga' ? 'expreso' : k)) : L; })) return;
    const alza = y => { e.gr = 0; e.vy = 56; e.y += ent((y - e.y) / 5); };
    switch (e.e) {
      case 'multas': { e.vx = 0; const n = rabia ? 6 : 4; if (e.t < 32) e.f = d; if (e.t >= 34 && (e.t - 34) % 20 === 0 && e.n < n) { M.tira(s, e, 'multa', e.f * 4600, (e.n + e.u) % 2 ? 2300 : 8200, (rabia ? 760 : 640) * e.f, 0); e.n++; M.ev({ t: 'scratch', e: e.id, x: e.x, y: e.y + 6000, k: e.n }); } if (e.t > 60 + n * 20) cansa(e, M, 72); break; }
      case 'pica': if (e.t < 32) { e.f = d; e.vx = -50 * e.f; } else if (e.t < 48) e.vx = 1050 * e.f; else e.vx = ent(e.vx * 0.8); if (e.t === 38) M.ev({ t: 'clac', e: e.id, x: e.x + e.f * 6000, y: e.y + 6000 }); if (e.t > 62) { if (rabia && e.n < 1) { M.pasa(e, 'pica'); e.n = 1; e.t = 16; } else cansa(e, M, 86); } cerco(e, Z); break;
      case 'silbato': { e.vx = 0; e.f = d; const n = rabia ? 3 : 2; if (e.t >= 42 && (e.t - 42) % 40 === 0 && e.n < n) { e.n++; for (const q of [-1, 1]) M.tira(s, e, 'onda', q * 3400, 1400, q * (rabia ? 580 : 480), 0); M.ev({ t: 'pita', e: e.id, x: e.x, y: e.y + 11000, k: e.n }); } if (e.t > 50 + n * 40) cansa(e, M, 78); break; }
      case 'cuelga': if (e.t < 30) { e.vx = 0; e.f = d; } else if (e.t < 44) { e.vx = 0; alza(8300); } else { e.gr = 0; e.vy = 56; e.y = 8300; e.vx = (rabia ? 820 : 690) * e.f; if (e.f > 0 ? e.x > (Z.x1 - 60) * 100 : e.x < (Z.x0 + 60) * 100) { if (rabia && !e.n) { e.n = 1; e.f = -e.f; } else { e.vy = 0; cansa(e, M, 90); } } } cerco(e, Z); break;
      // En el andén ancho pita y pasa el expreso por la línea de cada uno, y si se queda en medio también se lo lleva
      case 'expreso': { e.vx = 0; e.f = d; const n = rabia ? 3 : 2, G = s.a.filter(M.vivo); if (e.t >= 30 && (e.t - 30) % 58 === 0 && e.n < n && G.length) { const q = G[e.n % G.length]; pideCoche(s, e, M, q.x, q.ho, e.n % 2 ? 1 : -1, undefined, 'convoy'); e.n++; M.ev({ t: 'pita', e: e.id, x: e.x, y: e.y + 11000, k: e.n }); } if (e.t > 40 + n * 58) cansa(e, M, 96); break; }
      case 'esquiva': e.inv = 3; e.vx = 0; if (T && (T.on || T.t > T.sale - 60) && e.t < 260) alza(21000); else if (e.gr) { for (const q of [-1, 1]) M.tira(s, e, 'onda', q * 4200, 1400, q * 480, 0); M.ev({ t: 'planta', x: e.x, y: e.y, g: 2 }); cansa(e, M, 64); } break;
      case 'plantilla': llama(s, e, M, e.u === 1 ? ['maleta', 'senora'] : ['mochila', 'maleta', 'musico']); break;
      default: M.pasa(e, 'anda');
    }
  },
  // Rebota tres veces hacia ti como la calderilla que se cae del bolsillo
  moneda(s, e, p, D, M, N, aviso) {
    if (anda(s, e, p, D, M, N, 14000, 25000, 2500)) return; const dx = p.x - e.x, d = sg(dx) || 1;
    const bota = () => { e.f = d; e.gr = 0; e.vy = 760; e.vx = M.suelo(s, e.x + d * 9000, e.y) ? 520 * d : 0; };
    if (e.e === 'avisa') { e.vx = 0; e.f = d; if (e.t >= aviso) { M.pasa(e, 'ataca'); e.n = 0; bota(); grita(e, M); } }
    else if (e.e === 'ataca') { if (e.gr && e.t > 2) { if (++e.n < 3) { bota(); M.ev({ t: 'clin', x: e.x, y: e.y, k: e.id, n: e.n }); } else { e.vx = 0; M.pasa(e, 'recoge'); } } if (e.t >= D.ataca) M.pasa(e, 'recoge'); }
    else M.pasa(e, 'anda');
  },
  // Dispara el recibo a la altura de la cara: agachado pasa por encima
  datafono(s, e, p, D, M, N, aviso) {
    if (anda(s, e, p, D, M, N, 12500, 16500)) return; e.vx = 0;
    if (e.e === 'avisa') { if (e.t < aviso - 12) e.f = sg(p.x - e.x) || 1; if (e.t >= aviso) { M.pasa(e, 'ataca'); M.ev({ t: 'recibo', e: e.id, x: e.x, y: e.y + 7600 }); } }
    else if (e.e === 'ataca') { if (e.t >= D.ataca) M.pasa(e, 'recoge'); }
    else M.pasa(e, 'anda');
  },
  // El maletín para lo que venga de frente, y le cuesta girarse. De lejos reparte tarjetas; de cerca, maletinazo
  corbata(s, e, p, D, M, N, aviso) {
    const dx = p.x - e.x, d = sg(dx) || 1; if (e.e === 'anda' && d !== e.f && e.u < 38) { e.u++; e.vx = 0; return; } if (e.e === 'anda') e.u = 0;
    if (anda(s, e, p, D, M, N, 9000, 24000)) return;
    if (e.e === 'avisa') { e.vx = 0; if (e.t >= aviso) { M.pasa(e, Math.abs(dx) < 9500 ? 'ataca' : 'tarjetas'); e.n = 0; if (e.e === 'ataca') e.vx = 560 * e.f; grita(e, M); } }
    else if (e.e === 'ataca') { e.vx = ent(e.vx * 0.9); if (!M.suelo(s, e.x + e.f * 3000, e.y)) e.vx = 0; if (e.t >= D.ataca) M.pasa(e, 'recoge'); }
    else if (e.e === 'tarjetas') { e.vx = 0; if (e.t % 16 === 4 && e.n < 3) { M.tira(s, e, 'tarjeta', e.f * 3000, (e.n + e.id) % 2 ? 2400 : 8200, 620 * e.f, 0); e.n++; } if (e.t > 60) M.pasa(e, 'recoge'); }
    else M.pasa(e, 'anda');
  },
  // Salta, cae de culo y se le escapa la calderilla. Rota, suelta un dineral
  hucha(s, e, p, D, M, N, aviso) {
    if (anda(s, e, p, D, M, N, 8000, 21000)) return; const dx = p.x - e.x, d = sg(dx) || 1;
    if (e.e === 'avisa') { e.vx = 0; e.f = d; if (e.t >= aviso) { M.pasa(e, 'ataca'); e.gr = 0; e.vy = 1080; e.vx = lim(ent(dx / 38), -560, 560); if (!M.suelo(s, e.x + e.vx * 38, e.y)) e.vx = 0; grita(e, M); } }
    else if (e.e === 'ataca') { if (e.gr && e.t > 3) { e.vx = 0; for (const q of [-2, -1, 1, 2]) M.tira(s, e, 'calderilla', sg(q) * 2400, 3000, q * 210, 700); M.ev({ t: 'planta', x: e.x, y: e.y, g: 2 }); M.pasa(e, 'recoge'); } }
    else M.pasa(e, 'anda');
  },
  // Te apunta desde arriba, se queda quieto un instante y dispara hacia abajo. Luego baja a recargar: ahí se le pega
  dron(s, e, p, D, M, N, aviso) {
    const dx = p.x - e.x, va = (tx, ty, v) => { e.vx = ent((e.vx * 7 + lim(ent((tx - e.x) / 9), -v, v)) / 8); e.vy = lim(ent((ty - e.y) / 14), -240, 240); }, alto = p.y + 17500; e.f = sg(dx) || e.f;
    switch (e.e) {
      case 'anda': va(p.x + (e.id % 2 ? 7000 : -7000), alto, c2(D.vel)); if (e.t > 50 && Math.abs(dx) < 11000 && libre(s, e, p, N)) { M.pasa(e, 'avisa'); M.ev({ t: 'avisa', e: e.id, k: e.k }); } break;
      case 'avisa': if (e.t < aviso - 18) va(p.x, alto, 420); else { e.vx = ent(e.vx * 0.5); e.vy = 0; } if (e.t >= aviso) { M.pasa(e, 'ataca'); M.ev({ t: 'rayo', e: e.id, x: e.x, y: e.y }); } break;
      case 'ataca': e.vx = e.vy = 0; if (e.t < 10) for (const q of s.a) if (M.vivo(q) && q.inv <= 0 && q.e !== 'tirado' && q.y < e.y && Math.abs(q.x - e.x) < 2600 && M.junto(q, e, 2200)) M.recibe(s, q, { d: D.d }, sg(q.x - e.x) || 1, q.x, q.y + 6000); if (e.t >= D.ataca) M.pasa(e, 'recoge'); break;
      case 'recoge': va(p.x + (dx > 0 ? -5200 : 5200), p.y + 4600, 200); if (e.t >= D.recoge) M.pasa(e, 'anda'); break;
      default: M.pasa(e, 'anda');
    }
  },

  // La Dolorosa: lengua de papel alta o baja, cajón a la cara, monedas del techo y sellazo. Y su «¡a escote!»: o entráis todos en el círculo y la dejáis tonta, o cada uno paga lo suyo
  dolorosa(s, e, p, D, M, N) {
    if (jefe(s, e, p, D, M, N, 'cobradores', ad => ((e.vz || 0) % 4 === 1 ? ['escote'] : ad < 10500 ? ['cajonazo', 'lengua', 'sello', 'monedas'] : ['lengua', 'monedas', 'sello', 'lengua']).concat(M.hondo() && (e.vz || 0) % 4 !== 1 ? ['carriles', 'carriles'] : []))) { if (e.e !== 'anda' && e.t === 0 && !['entra', 'cansado', 'cobradores'].includes(e.e)) e.vz = (e.vz || 0) + 1; return; }
    const Z = M.zona(s), dx = p.x - e.x, d = sg(dx) || 1, rabia = e.hp < e.mx / 2;
    switch (e.e) {
      case 'lengua': { e.vx = 0; const n = rabia ? 4 : 3, q = e.t % LENGUA.paso; if (q < LENGUA.sale - 8) e.f = d; if (q === 1 && e.t < n * LENGUA.paso) M.ev({ t: 'afila', e: e.id, x: e.x, y: e.y, k: ent(e.t / LENGUA.paso), n: lenguaAlta(e) }); if (q === LENGUA.sale) M.ev({ t: 'lengua', e: e.id, x: e.x, y: e.y, k: ent(e.t / LENGUA.paso), n: lenguaAlta(e) });
        if (q >= LENGUA.sale && q < LENGUA.sale + 9) { const [a, b] = lenguaAlta(e) ? [6900, 8800] : [300, 2100]; for (const o of s.a) { const r = (o.x - e.x) * e.f; if (!M.vivo(o) || o.inv > 0 || o.e === 'tirado' || r < 1500 || r > LENGUA.largo * 100 || !M.junto(o, e, 1900)) continue; const B = M.cuerpo(o); if (B[3] > e.y + a && B[2] < e.y + b) M.recibe(s, o, { d: 100, sale: 1 }, e.f, o.x, o.y + 5000); } } if (e.t >= n * LENGUA.paso) cansa(e, M, 74); break; }
      case 'cajonazo': if (e.t < 32) { e.f = d; e.vx = -50 * e.f; } else if (e.t < 46) e.vx = 960 * e.f; else e.vx = ent(e.vx * 0.8); if (e.t === 35) M.ev({ t: 'clac', e: e.id, x: e.x + e.f * 6000, y: e.y + 6000 }); if (e.t > 62) { if (rabia && e.n < 1) { M.pasa(e, 'cajonazo'); e.n = 1; e.t = 14; } else cansa(e, M, 84); } cerco(e, Z); break;
      case 'monedas': e.vx = 0; e.f = d; if (e.t === 34) { const n = rabia ? 9 : 6, a = (Z.x1 - Z.x0) / n; for (let i = 0; i < n; i++) { const x = i ? Z.x0 + a * (i + 0.2 + M.azar(s, 60) / 100) : p.x / 100; M.tira(s, e, 'monedon', ent(x * 100) - e.x, 34000 - e.y, 0, 0, 34 + i * 8); } } if (e.t > 124) cansa(e, M, 72); break;
      case 'sello': if (e.t < 40) { e.vx = 0; e.f = d; } else if (e.t === 40) { e.gr = 0; e.vy = 1300; e.vx = lim(ent(dx / 45), -690, 690); } else if (e.gr) { e.vx = 0; for (const q of [-1, 1]) M.tira(s, e, 'onda', q * 4200, 1400, q * (rabia ? 600 : 490), 0); M.ev({ t: 'sella', x: e.x, y: e.y, k: e.id }); if (rabia && e.n < 1) { M.pasa(e, 'sello'); e.n = 1; e.t = 14; } else cansa(e, M, 90); } cerco(e, Z); break;
      case 'escote': { e.vx = 0; e.inv = 2; e.f = d; if (e.t === 1) { e.o2 = 0; e.q = 0; e.st = lim(e.x + (e.x > (Z.x0 + Z.x1) * 50 ? -1 : 1) * 21000, Z.x0 * 100 + 9000, Z.x1 * 100 - 9000); M.ev({ t: 'escote', e: e.id, x: e.st, y: e.y }); }
        if (e.t < ESCOTE.dura) break; const V = s.a.filter(M.vivo), dentro = V.filter(o => Math.abs(o.x - e.st) < ESCOTE.radio * 100 && o.y < 26000 && M.junto(o, e, 4600)), bien = dentro.length === V.length; M.ev({ t: 'paga', e: e.id, x: e.st, y: e.y, k: bien ? 1 : 0 }); e.inv = 0;
        if (bien) { for (const o of V) o.ki = Math.min(10000, o.ki + 2000); M.pasa(e, 'mareo'); e.st = 180 - 15 * (s.a.length - 1); } else { for (const o of V) if (o.inv <= 0 && o.e !== 'tirado') M.recibe(s, o, { d: dentro.includes(o) ? 60 : 170, sale: 1, fijo: 1 }, sg(o.x - e.x) || 1, o.x, o.y + 5000); cansa(e, M, 50); } break; }
      case 'cobradores': e.vz = 1; llama(s, e, M, e.u === 1 ? ['moneda', 'datafono'] : ['corbata', 'moneda', 'dron']); break;
      default: M.pasa(e, 'anda');
    }
  },
};
