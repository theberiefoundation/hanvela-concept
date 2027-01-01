export function uitpakken(kop, buf) {
  const { groot, sp, su } = kop.pak, Z = new Uint8Array(buf), B = new ArrayBuffer(groot), uit = new Uint8Array(B); let p = 0;
  const lagen = (plek, n, m) => { for (let c = 0; c < m; c++) { const q = p + c * n; for (let i = 0; i < n; i++) uit[plek + i * m + c] = Z[q + i]; } p += n * m; };
  const heel = n => { const o = new Int32Array(n), b = new Uint8Array(o.buffer); for (let k = 0; k < 4; k++) { const q = p + k * n; for (let i = 0; i < n; i++) b[i * 4 + k] = Z[q + i]; } p += n * 4; return o; };
  const reeks = (naar, bron, per, deel) => { for (let c = 0; c < per; c++) { let v = 0; for (let i = c; i < bron.length; i += per) { v += bron[i]; naar[i] = v / deel; } } };
  for (const d of kop.delen) {
    reeks(new Float32Array(B, d.pos, d.n * 3), heel(d.n * 3), 3, sp); reeks(new Float32Array(B, d.uv, d.n * 2), heel(d.n * 2), 2, su); lagen(d.nor, d.n, 4);
    for (let c = 0; c < 4; c++) { let v = 0; const q = p + c * d.n; for (let i = 0; i < d.n; i++) { v = v + Z[q + i] & 255; uit[d.licht + i * 4 + c] = v; } } p += d.n * 4;
    const I = d.n < 65536 ? new Uint16Array(B, d.idx, d.i) : new Uint32Array(B, d.idx, d.i), E = heel(d.i); let top = 0; for (let i = 0; i < d.i; i++) { const v = top - E[i]; I[i] = v; if (v >= top) top = v + 1; }
  }
  lagen(kop.glas.plek, kop.glas.n, 52); lagen(kop.blad.plek, kop.blad.n, 48);
  if (p !== Z.length) throw new Error('Ingepakt model klopt niet: ' + p + ' van ' + Z.length);
  return B;
}
