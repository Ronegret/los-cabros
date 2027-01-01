// Dónde va lo que lleva un cabro, igual en los tres modos: pegado al cuerpo, a la altura de la mano, bajo el brazo de detrás (por eso se pinta detrás de él), para que ande y corra con sus dibujos de siempre. Los brazos solo suben al tirarlo (Rodrigo, 1-1-2027)
// v: su vista. h: alto del objeto. Devuelve [hacia delante, altura del centro] desde los pies; en marcha, bota con cada paso
export function brazos(v, h, marcha) {
  const C = v.A.clips, alto = C.reposo.f[0][7] * v.q * Math.abs(v.im.scaleY), q = marcha ? Math.sin((v.paso || 0) * Math.PI * 4) : 0;
  return [h > 42 ? 20 : 25, alto + (h > 42 ? 2 : -3) + q * 1.8];
}
