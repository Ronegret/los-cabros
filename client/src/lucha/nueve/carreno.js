// CABROTITI y baile de carreno: masaje a toda pastilla, selfi, y el rival se queda a vivir dentro de la foto
const PI = Math.PI, lim = (v, m) => Math.max(-m, Math.min(m, v)), COL = [0xa93be0, 0xffc8f4, 0xffffff];
const bucle = (C, f) => { const e = C.g.time.addEvent({ delay: 16, loop: true, callback: () => { if (C.roto()) e.remove(); else f(C.g.time.now / 1000); } }); return () => e.remove(); };
export default {
  titulo: 'FOTO DE RECUERDO', objetos: ['carreno_pistola', 'carreno_palo', 'carreno_pantalla', 'carreno_marco', 'carreno_corazon'],
  // Masajea a dos manos a un lado y a otro, y selfi con el brazo en alto
  baile: [['punobajo', 1, 0, 0], ['punobajo', 0, 0, 0], ['punobajo', 1, 1, 0], ['punobajo', 0, 1, 0], ['directo', 1, 0, 1], ['victoria', 1, 0, 0], ['directo', 1, 1, 1], ['victoria', 1, 1, 0]],
  async remate(C, X, a, b) {
    const o = C.o, d = a.face, x = lim(b.x, 400), H = 158, oculto = (k, h, z) => X.obj(k, x, -900, h).setDepth(z).setVisible(false);
    const pis = oculto('carreno_pistola', 38, 21.8).setFlipX(d < 0), palo = oculto('carreno_palo', 60, 21.8).setFlipX(d > 0).setOrigin(d > 0 ? 0.92 : 0.08, 0.93), pant = oculto('carreno_pantalla', H, 19), marco = oculto('carreno_marco', H, 21.5), cor = [0, 1, 2, 3, 4].map(() => oculto('carreno_corazon', 20, 22));
    // Pistola de masaje: el rival vibra entero
    a.clip('dash', 300); await X.a(a, { x: x - d * 92 }, 170, 'Quad.out'); C.pose(a, 'directo', 1); C.bote(a); pis.setVisible(true); X.rotuloMundo('¡TRRRRRR!', x, -118); let n = 0;
    await X.cuenta(900, q => { const m = Math.floor(q * 45), s = m % 2 ? 1 : -1; if (m === n) return; n = m; pis.setPosition(a.x + d * (62 + s * 4), -47); b.x = x + s * (2 + q * 5); b.ang = s * 0.05 * (1 + q); b.sq = s * 0.09; C.pose(b, m % 8 < 4 ? 'danobajo' : 'dano', 0); if (m % 6 === 0) { X.estrella(x - d * 14, -46, 34, COL); o.son('hit', 1.3 + q * 0.6); o.sacude(3); } });
    // Se queda hecho un flan
    pis.setVisible(false); b.x = x; b.ang = 0; C.pose(b, 'mareo', 0); X.rotuloMundo('QUÉ GUSTITO…', x, -112); let flan = true; const para = bucle(C, t => { if (flan) b.sq = Math.sin(t * 34) * 0.13; });
    // Selfi de espaldas a él
    a.face = -d; C.pose(a, 'directo', 1); C.bote(a); await X.a(a, { x: x - d * 72 }, 120); palo.setPosition(a.x - d * 54, -44).setVisible(true); o.son('ui', 1.3); await X.t(170); X.rotuloMundo('¡PATATA!', a.x - d * 20, -122); await X.t(400);
    flan = false; para(); X.blanco(300); X.destello(palo.x - d * 36, -88, 260, COL); o.son('flash'); C.pose(b, 'dano', 0); await X.t(260); X.sombra(x, 2, 190, 240); await X.t(60);
    // La foto cae del techo con él dentro
    palo.setVisible(false); a.face = d; C.pose(a, 'cubregolpe', 0); X.a(a, { x: x - d * 128 }, 220); const pon = (y, g = 0) => { for (const i of [pant, marco]) i.setPosition(x, y - H / 2).setAngle(g); }; pon(-460); pant.setVisible(true); marco.setVisible(true); await X.cuenta(210, q => pon(-460 * (1 - q * q)));
    const pies = -H * 0.235; b.face = -d; b.k = C.k0 * 0.88; C.pose(b, 'cubregolpe', 0); b.som.setVisible(false); b.y = pies; pon(0); o.son('slam'); o.son('boom', 1.2); o.sacude(17); X.grieta(x, 0, 260, COL); X.pausa(90);
    await X.cuenta(240, q => { const y = -Math.sin(q * PI) * 16, g = Math.sin(q * PI * 2) * 4 * (1 - q); pon(y, g); b.y = pies + y; }); pon(0); b.y = pies;
    // Aporrea el cristal mientras suben los corazones
    let m0 = -1; bucle(C, t => { const m = Math.floor(t * 4.3); b.y = pies; b.x = x + (m % 2 ? 3 : -3); if (m !== m0) { m0 = m; C.pose(b, m % 2 ? 'cubregolpe' : 'dano', 0); b.sq = -0.06; } cor.forEach((c, i) => { const q = (t * 0.55 + i / 5) % 1; c.setVisible(true).setPosition(x + d * (62 + Math.sin(q * 7 + i * 2) * 12), -30 - q * 165).setAlpha(Math.min(1, (1 - q) * 4)).setAngle(Math.sin(q * 9 + i) * 14).setScale(20 / c.height * Math.min(1, q * 8)); }); });
    a.face = d; X.rotuloMundo('¡SACADME DE AQUÍ!', x, -178); await X.t(380); o.son('check'); C.pose(a, 'victoria', 1); C.bote(a); C.cartel('MIL ME GUSTA', 1000, 0.23, 6.5); await X.t(500); C.bote(a); o.son('check', 1.3); await X.t(500);
  },
};
