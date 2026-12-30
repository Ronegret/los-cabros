// Vigila los fotogramas y ajusta la nitidez del lienzo: antes una imagen algo más suave que una pelea a tirones.
const PASOS = [2, 1.6, 1.3, 1, 0.8];
export class Fluidez {
  constructor(real) { this.pasos = [...new Set([Math.min(2, real), ...PASOS.filter(p => p < Math.min(2, real))])]; this.i = 0; this.alCambiar = null; this.t = this.n = 0; this.malos = this.espera = 0; }
  get densidad() { return this.pasos[this.i]; }
  mide(ms) {
    if (ms > 400 || !(ms > 0)) return; // cargas y cambios de pestaña no cuentan
    if (this.espera > 0) { this.espera -= ms; return; }
    this.t += ms; this.n++; if (this.t < 1000) return;
    const media = this.t / this.n; this.media = media; this.t = this.n = 0; this.malos = media > 21.5 ? this.malos + 1 : 0; // por debajo de unos 46 por segundo
    if (this.malos >= 2 && this.i < this.pasos.length - 1) { const a = this.densidad; this.i++; this.malos = 0; this.espera = 1500; this.alCambiar?.(this.densidad / a); }
  }
}
