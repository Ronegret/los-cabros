// Vigila los fotogramas y ajusta la nitidez del lienzo. Nunca baja de un punto por píxel de pantalla: por debajo todo se ve borroso.
// Si bajar no acelera nada (navegador ahorrando batería, pantalla a 30 Hz), vuelve a la nitidez completa y no insiste.
const PASOS = [1.6, 1.3, 1], LENTO = 21.5; // ms por fotograma: por debajo de unos 46 por segundo
export class Fluidez {
  constructor(real) { this.alCambiar = this.alAligerar = null; this.leve = false; this.pantalla(real); }
  // Densidad de la pantalla. Cambia con el zoom del navegador o al mover la ventana a otro monitor, y entonces se empieza de cero
  pantalla(real) {
    const tope = Math.min(2, real); if (this.tope === tope) return; this.tope = tope;
    this.pasos = [tope, ...PASOS.filter(p => p < tope)]; this.i = 0; this.fija = this.pasos.length === 1; this.reintento = false; this.nueva();
  }
  get densidad() { return this.pasos[this.i]; }
  pon(i) { const a = this.densidad; this.i = i; this.espera = 500; this.malos = 0; if (a !== this.densidad) this.alCambiar?.(this.densidad / a); }
  // Al empezar cada pelea: los primeros segundos cargan dibujos y no cuentan. Si se había bajado, se prueba una vez más a tope
  nueva() { if (this.i && !this.fija && !this.reintento) { this.reintento = true; this.pon(0); } this.t = this.n = this.malos = 0; this.espera = 3000; }
  mide(ms) {
    if (ms > 400 || !(ms > 0)) return; // cargas y cambios de pestaña no cuentan
    if (this.espera > 0) { this.espera -= ms; return; }
    this.t += ms; this.n++; if (this.t < 1000) return;
    const media = this.media = this.t / this.n; this.t = this.n = 0;
    if (media <= LENTO) { this.malos = 0; return; }
    if (++this.malos < (this.i ? 1 : 3)) return;
    if (!this.leve && this.alAligerar?.()) { this.leve = true; this.espera = 500; this.malos = 0; return; } // antes que perder nitidez, menos capas de fondo
    if (this.fija) return;
    if (!this.i) this.ini = media;
    if (this.i < this.pasos.length - 1) this.pon(this.i + 1);
    else { this.fija = true; if (media > this.ini * 0.9) this.pon(0); }
  }
}
