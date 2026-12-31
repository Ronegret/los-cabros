// Dibujos que se repiten (velocidad, rayos y humo del súper). Phaser fabrica una textura nueva cada vez que aparece uno, y en una gráfica
// floja eso es un tirón en mitad de la pelea. Aquí cada dibujo tiene la suya, se hace una vez y la comparten todos.
const P = Phaser.GameObjects.TileSprite.prototype, HECHAS = new WeakMap();
if (!P.compartida) {
  const pinta = P.updateTileTexture, muere = P.preDestroy; P.compartida = true;
  P.updateTileTexture = function () {
    if (!this.dirty || !this.renderer?.gl) return pinta.call(this); const F = this.displayFrame, t = HECHAS.get(F);
    if (t?.webGLTexture) { this.fillPattern = t; this.dirty = false; return; }
    this.fillPattern = null; pinta.call(this); if (this.fillPattern) HECHAS.set(F, this.fillPattern);
  };
  P.preDestroy = function () { this.fillPattern = null; muere.call(this); };
  // Y cada una sube además un lienzo vacío de su tamaño: se crea pequeña y luego se estira
  const F = Phaser.GameObjects.GameObjectFactory.prototype, nueva = F.tileSprite;
  F.tileSprite = function (x, y, w, h, k, f) { return w && h && this.scene.sys.renderer.gl ? nueva.call(this, x, y, 8, 8, k, f).setSize(w, h).updateDisplayOrigin() : nueva.call(this, x, y, w, h, k, f); };
}
