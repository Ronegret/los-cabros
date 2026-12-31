// Charco de cerveza de la aventura, por código. node arte/charco.cjs <carpeta de salida>; luego se pasa a client/assets/aventura/m_charco.webp
const { chromium } = require('playwright'); const T = '#1c0d10', b = `stroke="${T}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"`;
const D = {
  m_charco: [240, 62, `<path d="M20 34Q4 20 40 16Q60 4 104 9Q150 2 184 12Q232 12 226 32Q234 48 186 49Q150 60 108 53Q56 60 44 47Q14 48 20 34Z" fill="#f0a21c" ${b}/><path d="M50 26Q90 14 136 20" stroke="#ffe9a0" stroke-width="7" fill="none" stroke-linecap="round"/><ellipse cx="172" cy="34" rx="25" ry="8" fill="#fff8e6"/><ellipse cx="78" cy="40" rx="14" ry="5" fill="#fff8e6"/><circle cx="142" cy="42" r="4" fill="#fff8e6"/>`],
};
(async () => { const n = await chromium.launch(), p = await n.newPage(); for (const [k, [w, h, s]] of Object.entries(D)) { await p.setViewportSize({ width: w, height: h }); await p.setContent(`<style>*{margin:0}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${s}</svg>`); await p.screenshot({ path: `${process.argv[2]}/${k}.png`, omitBackground: true }); } await n.close(); })();
