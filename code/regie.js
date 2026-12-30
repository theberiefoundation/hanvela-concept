const { min, max, abs, PI, sin, cos, exp, hypot, atan2, asin } = Math, G = PI / 180;

export const BEELDEN = {
  hero: { doel: [-13.6, 4.5, -10.9], om: 225, op: -6.5, ver: 19, smal: 27 },
  gevel: { doel: [-17.6, 4.4, 2.2], om: 243, op: -5, ver: 20, smal: 24 },
  bogen: { doel: [-13.9, 3.6, -11.2], om: 208, op: 4, ver: 12, smal: 15 },
  hof: { doel: [-.2, 1.5, .2], om: 270, op: 72, ver: 27, smal: 40 }, // bijna recht van boven, een klein beetje schuin
  achter: { doel: [-12.5, 3.4, 22.5], om: 82, op: 7, ver: 23, smal: 30 }, // de achterkant
  ligging: { doel: [-4, 2, 4], om: 150, op: 40, ver: 80, smal: 110 }, // uitgezoomd: waar het hotel ligt
  deur: { doel: [-13.9, 3.0, -11.2], om: 225, op: -7, ver: 12.5, smal: 15 },
  voordeur: { doel: [-13.02, 2.25, -10.32], om: 225, op: 0, ver: 8.6, smal: 11.5 }, // recht voor de voordeur, op ooghoogte: begin van de rondleiding
  boven: { doel: [-1, 2.5, 0], om: 232, op: 40, ver: 92, smal: 130 },
  kaart: { doel: [-6, 0, -6], om: 58, op: 80, ver: 150, smal: 210 },
  helling: { doel: [-13.9, 1.4, -11.4], om: 225, op: 20, ver: 13.5, smal: 18 },
  slot: { doel: [-6, 3, -4], om: 228, op: 24, ver: 58, smal: 80 },
  bordes: { pos: [-15.95, 2.25, -13.25], naar: [-14.1, 2.35, -11.4], fov: 62 },
  hofvloer: { pos: [4.6, 1.75, 3.9], naar: [-3.2, 3.1, -5.8], fov: 64 }
};
export const RUIMTES = {
  suite: { o: [-17.08, -5.7], n: [1, 0], y: 4.3, raam: [.34, 1.6], in: { pos: [.9, 1.6, 1.3], naar: [-1.6, 1.05, 3.6] } },
  hofkamer: { o: [-.2, -6.42], n: [0, -1], y: 4.3, raam: [0, 1.57], uit: { op: 38, ver: 15 }, in: { pos: [-.6, 1.58, 1.2], naar: [1.5, 1.0, 3.3] } },
  restaurant: { o: [10.42, .2], n: [1, 0], y: .1, raam: [1.85, 1.6], uit: { op: 34, ver: 13 }, in: { pos: [1.55, 1.62, 1.95], naar: [-4.4, 1.1, 4.7] } }, // oostvleugel, door het boograam aan het binnenhof
  lobi: { o: [-8.6, -13.58], n: [0, 1], y: .55, raam: [0, 1.6], uit: { op: 8, ver: 9 }, in: { pos: [.2, 1.62, 1.2], naar: [2.6, 2.5, 5.2] } },
  aile: { o: [-16.28, 1.25], n: [1, 0], y: 4.3, raam: [0, 1.57], in: { pos: [.05, 1.6, 1.35], naar: [-2.4, 1.0, 3.0] } },
  uc: { o: [-16.28, 17.1], n: [1, 0], y: 4.3, raam: [1.55, 1.57], in: { pos: [1.2, 1.6, 1.3], naar: [-1.8, 1.0, 2.9] } }
};
export const wereld = (id, p) => { const R = RUIMTES[id], t = [R.n[1], -R.n[0]]; return [R.o[0] + t[0] * p[0] + R.n[0] * p[2], p[1] + R.y, R.o[1] + t[1] * p[0] + R.n[1] * p[2]]; };

export function maakRegie(tn, { rustig = false } = {}) {
  const { cam, T, PANDEN } = tn, doek = tn.r.domElement, smal = () => innerWidth / innerHeight < .85, kamerVan = id => tn.KAMERS.find(k => k.id === id);
  let mode = 'baan', vlucht = null, beurt = 0, hef = 0, vrij = false, drijf = false, drijfT = 0, zwenk = 0, zwenkT = 0;
  const nu = { x: 0, y: 3, z: 0, om: 0, op: 0, ver: 60 }, doel = { ...nu }, basis = { ...nu }, muis = { x: 0, y: 0 };
  const blik = { x: 0, y: 0, z: 0, om: 0, op: 0, fov: 60 }, blikDoel = { ...blik };

  const punt = B => ({ x: B.doel[0], y: B.doel[1], z: B.doel[2], om: B.om * G, op: B.op * G, ver: smal() ? B.smal : B.ver });
  const dichtbij = (n, van) => { let d = (n.om - van.om) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; n.om = van.om + d; return n; };
  const plekVan = n => { const c = cos(n.op); return [n.x + cos(n.om) * c * n.ver, max(1.2, n.y + sin(n.op) * n.ver), n.z + sin(n.om) * c * n.ver]; };
  const fovVoor = f => { const a = innerWidth / innerHeight; return a < .85 ? f + 12 : a < 1.35 ? f : f - 8; };
  const in_ = (x, z) => x > -22.6 && x < 19.6 && z > -20 && z < 24.3 && !(x < -18.4 && z < 7.6) && !(x + z < -25.2) && !(z < -15.8 && x < 11) && !(x > -8.8 && z > 14.4) && !(x < 11 && z < -12.6 - (x < 1 ? 1 : 0) - (x < -7 ? 1.4 : 0));
  const inPand = (q, x, z) => { if (x < q.x0 || x > q.x1 || z < q.z0 || z > q.z1) return false; let b = false; for (let i = 0, j = q.p.length - 1; i < q.p.length; j = i++) { const [x1, z1] = q.p[i], [x2, z2] = q.p[j]; if ((z1 > z) !== (z2 > z) && x < (x2 - x1) * (z - z1) / (z2 - z1) + x1) b = !b; } return b; };
  const overPanden = n => { const c = cos(n.op), ux = cos(n.om), uz = sin(n.om); let y = 0; for (let s = 8; s <= n.ver * c + 1.5; s += 1) { const x = n.x + ux * s, z = n.z + uz * s; for (const q of PANDEN) if (q.h + 1.2 > n.y && inPand(q, x, z)) y = max(y, n.y + (q.h + 1.2 - n.y) * max(1, n.ver * c / s)); } return min(46, y); };
  const wilHoogte = n => { const [x, y, z] = plekVan(n); return max(0, (in_(x, z) ? 11.6 : 0) - y, overPanden(n) - y); };
  function pose(B) {
    let pos = B.pos, naar = B.naar, fov = B.fov || 62;
    if (B.ruimte && B.stand !== undefined) { const s = kamerVan(B.ruimte).standen[B.stand]; pos = s.pos; naar = s.naar; fov = s.fov; }
    else if (B.ruimte) { pos = wereld(B.ruimte, B.pos); naar = wereld(B.ruimte, B.naar); }
    const d = naar.map((v, i) => v - pos[i]);
    return { x: pos[0], y: pos[1], z: pos[2], om: atan2(d[2], d[0]), op: atan2(d[1], hypot(d[0], d[2])), fov: fovVoor(fov) };
  }
  const beeldVan = id => typeof id === 'string' ? BEELDEN[id] : id;

  function pas(dt) {
    let leeft = false;
    if (mode === 'blik') { const c = cos(blik.op); cam.position.set(blik.x, blik.y, blik.z); cam.lookAt(blik.x + cos(blik.om) * c, blik.y + sin(blik.op), blik.z + sin(blik.om) * c); if (abs(cam.fov - blik.fov) > .001) tn.lens(blik.fov); }
    else if (mode === 'baan') { const [x, y, z] = plekVan(nu), wil = wilHoogte(nu); if (dt) hef += (wil - hef) * (1 - exp(-dt * 5)); if (abs(wil - hef) < .01) hef = wil; else leeft = true; cam.position.set(x, y + hef, z); cam.lookAt(nu.x, nu.y, nu.z); const f = smal() ? 50 : 42; if (abs(cam.fov - f) > .001) tn.lens(f); }
    return leeft;
  }
  function zet(B) { // direct, zonder beweging
    einde(false); tn.zetMeer([]); tn.sluitDeuren(); tn.zetRuimte(B.ruimte ? kamerVan(B.ruimte) : null); zwenk = 0;
    if (B.doel) { mode = 'baan'; Object.assign(nu, punt(B)); Object.assign(doel, nu); Object.assign(basis, nu); hef = wilHoogte(nu); }
    else { mode = 'blik'; Object.assign(blik, pose(B)); Object.assign(blikDoel, blik); }
    pas(0);
  }
  const einde = goed => { const v = vlucht; vlucht = null; if (v) { if (goed) v.eind?.(); v.ok?.(goed); } };
  const start = v => { einde(false); vlucht = v; tn.wek(); return new Promise(ok => v.ok = ok); };
  function klem() { doel.op = max(-.3, min(1.45, doel.op)); doel.ver = max(8, min(110, doel.ver)); doel.x = max(-24, min(22, doel.x)); doel.z = max(-22, min(26, doel.z)); const laagst = asin(max(-1, min(1, (1.4 - doel.y) / doel.ver))); doel.op = max(doel.op, laagst); }

  function tik(dt) {
    let leeft = false;
    if (vlucht) { leeft = true; if (vlucht.stap(dt)) einde(true); }
    else if (mode === 'blik') {
      if (zwenk) { blikDoel.om += zwenk * dt; zwenkT -= dt; if (zwenkT <= 0) zwenk = 0; leeft = true; }
      for (const n in blik) { const d = blikDoel[n] - blik[n]; if (abs(d) > .0003) { blik[n] += d * (1 - exp(-dt * (zwenk ? 2.2 : 11))); leeft = true; } else blik[n] = blikDoel[n]; }
    } else if (mode === 'baan') {
      if (vrij) klem(); else { let o = 0, p = 0; if (drijf && !rustig) { drijfT += dt; o = sin(drijfT * .17) * .1; p = sin(drijfT * .11) * .012; if (drijfT < 75) leeft = true; } Object.assign(doel, basis); doel.om += o + muis.x * .028; doel.op += p + muis.y * .012; }
      for (const n in nu) { const d = doel[n] - nu[n]; if (abs(d) > .0004) { nu[n] += d * (1 - exp(-dt * (vrij ? 9 : 3.2))); leeft = true; } else nu[n] = doel[n]; }
    }
    if (mode !== 'pad' && pas(dt)) leeft = true;
    return leeft;
  }
  tn.opTik(tik);

  const e5 = k => k * k * k * (k * (k * 6 - 15) + 10);
  function baanVlucht(n, duur) {
    const van = { ...nu }, dh = abs(n.om - van.om); duur ??= 1.6 + min(1.4, dh * .5 + abs(n.ver - van.ver) * .012); let t = 0;
    return { soort: 'baan', stap(dt) { t += dt / duur; const k = min(1, t), e = k < .5 ? 16 * k ** 5 : 1 - (-2 * k + 2) ** 5 / 2, z = k * k * (3 - 2 * k), q = z * .45 + e * .55; for (const i in nu) nu[i] = van[i] + (n[i] - van[i]) * q; if (dh > 1.2) { nu.op += sin(q * PI) * .3 * min(1, dh / 2); nu.ver += sin(q * PI) * 9 * min(1, dh / 2); } return k >= 1; }, eind() { Object.assign(nu, n); Object.assign(doel, n); } };
  }
  function blikVlucht(n, duur = 1.7) { const van = { ...blik }; let t = 0; return { soort: 'blik', stap(dt) { t += dt / duur; const k = min(1, t), q = e5(k); for (const i in blik) blik[i] = van[i] + (n[i] - van[i]) * q; return k >= 1; }, eind() { Object.assign(blik, n); Object.assign(blikDoel, n); } }; }
  function padVlucht({ P, K, fov, duur, onderweg }) {
    const kromme = new T.CatmullRomCurve3(P.map(p => new T.Vector3(...p)), false, 'centripetal'), L = kromme.getLength(), fov0 = cam.fov, p = new T.Vector3(), l = new T.Vector3(); duur ??= max(2.4, min(4.4, 1.3 + L * .1)); let t = 0;
    return {
      soort: 'pad', stap(dt) {
        t += dt / duur; const k = min(1, t), s = e5(k); kromme.getPointAt(s, p);
        let i = 0; while (i < K.length - 2 && s > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], u = b[0] > a[0] ? max(0, min(1, (s - a[0]) / (b[0] - a[0]))) : 1, w = u * u * (3 - 2 * u);
        l.set(a[1][0] + (b[1][0] - a[1][0]) * w, a[1][1] + (b[1][1] - a[1][1]) * w, a[1][2] + (b[1][2] - a[1][2]) * w); cam.position.copy(p); cam.lookAt(l);
        const f = fov0 + (fov - fov0) * s; if (abs(cam.fov - f) > .01) tn.lens(f); onderweg?.(p, s); return k >= 1;
      }
    };
  }
  const kijkNu = (ver = 14) => { const d = new T.Vector3(); cam.getWorldDirection(d); return [cam.position.x + d.x * ver, cam.position.y + d.y * ver, cam.position.z + d.z * ver]; };
  const lengtes = P => { const c = [0]; for (let i = 1; i < P.length; i++) c.push(c[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2])); return c.map(v => v / c.at(-1)); };
  function omweg(a, b) {
    let dicht = false; for (let i = 1; i < 14; i++) { const u = i / 14, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, z = a[2] + (b[2] - a[2]) * u; if (in_(x, z) && y < 12.5) { dicht = true; break; } }
    const C = [-1, 1], a0 = atan2(a[2] - C[1], a[0] - C[0]); let da = atan2(b[2] - C[1], b[0] - C[0]) - a0; if (da > PI) da -= 2 * PI; if (da < -PI) da += 2 * PI;
    if (!dicht && abs(da) < 1.1) return [];
    const r0 = hypot(a[0] - C[0], a[2] - C[1]), r1 = hypot(b[0] - C[0], b[2] - C[1]), n = abs(da) > 2 ? 2 : 1, uit = [];
    for (let i = 1; i <= n; i++) { const u = i / (n + 1), R = max(27, min(34, r0 + (r1 - r0) * u)), h = a0 + da * u; uit.push([C[0] + cos(h) * R, max(16, a[1] + (b[1] - a[1]) * u), C[1] + sin(h) * R]); }
    return uit;
  }
  const naPad = (B, na) => () => { mode = 'blik'; Object.assign(blik, pose(B)); Object.assign(blikDoel, blik); pas(0); na?.(); };

  async function naar(id, { hoe = 'auto', duur } = {}) {
    const B = beeldVan(id), nr = ++beurt, k = B.ruimte ? kamerVan(B.ruimte) : null, hier = tn.ruimte();
    if (hoe === 'auto') hoe = B.doel && mode === 'baan' && !hier ? 'vlucht' : !B.doel && k && k === hier && mode === 'blik' ? 'vlucht' : 'los';
    if (rustig && hoe === 'vlucht') hoe = 'los';
    if (k) { await tn.haalKamer(k); if (nr !== beurt) return false; }
    if (hoe === 'vlucht' && B.doel) { mode = 'baan'; const n = dichtbij(punt(B), nu); Object.assign(basis, n); return start(baanVlucht(n, duur)); }
    if (hoe === 'vlucht') { zwenk = 0; return start(blikVlucht(dichtbij(pose(B), blik), duur)); }
    if (hoe === 'los') tn.kiek(); zet(B); tn.teken(); if (hoe === 'los') tn.losser(); tn.wek(); return true;
  }
  function scrub(a, b, t) {
    if (mode !== 'baan' || tn.ruimte() || vrij) return false; if (vlucht) { if (vlucht.soort !== 'baan') return false; einde(false); Object.assign(doel, nu); }
    const A = dichtbij(punt(BEELDEN[a]), basis); if (b && t > 0) { const Q = dichtbij(punt(BEELDEN[b]), A); for (const n in A) A[n] += (Q[n] - A[n]) * t; }
    Object.assign(basis, A); tn.wek(); return true;
  }
  async function inKamer(id, { zwenkNa = true } = {}) {
    const R = RUIMTES[id], k = kamerVan(id), nr = ++beurt, B = { ruimte: id, pos: R.in.pos, naar: R.in.naar, fov: 64 };
    await tn.haalKamer(k); if (nr !== beurt) return false;
    const na = () => { if (zwenkNa && !rustig) { zwenk = .085; zwenkT = 5; tn.wek(); } };
    if (rustig || tn.ruimte()) { tn.kiek(); zet(B); tn.teken(); tn.losser(); na(); return true; }
    tn.zetMeer([]); tn.sluitDeuren(); tn.toon(k);
    const [rx, rh] = R.raam, W = wereld(id, [rx, rh, -.62]), op = (R.uit?.op ?? 9) * G, ver = R.uit?.ver ?? 10;
    const A = [W[0] - R.n[0] * cos(op) * ver, W[1] + sin(op) * ver, W[2] - R.n[1] * cos(op) * ver], voor = wereld(id, [rx, rh, -1.9]), achter = wereld(id, [rx, rh, .5]), diep = wereld(id, [rx, rh - .25, 5]), p0 = cam.position.toArray();
    const P = [p0, ...omweg(p0, A), A, voor, achter, wereld(id, R.in.pos)], c = lengtes(P), n = P.length, K = [[0, kijkNu()], [c[n - 4] * .7, diep], [c[n - 3], diep], [1, wereld(id, R.in.naar)]];
    let binnen = false; mode = 'pad';
    return start(Object.assign(padVlucht({ P, K, fov: fovVoor(64), onderweg(p, s) {
      if (s > c[n - 4] && cam.near > .09) { cam.near = .08; tn.lens(); }
      if (!binnen && (p.x - R.o[0]) * R.n[0] + (p.z - R.o[1]) * R.n[1] > -.5) { binnen = true; tn.zetRuimte(k, true); }
    } }), { eind: naPad(B, na) }));
  }
  async function loop(punten, kijk, B, { duur, ruimte } = {}) {
    B = beeldVan(B); const nr = ++beurt, k = ruimte ? kamerVan(ruimte) : null; if (k) { await tn.haalKamer(k); if (nr !== beurt) return false; }
    if (rustig) { tn.kiek(); zet(B); tn.teken(); tn.losser(); return true; }
    if (k) tn.toon(k); const R = ruimte && RUIMTES[ruimte], E = pose(B), P = [cam.position.toArray(), ...punten, [E.x, E.y, E.z]], c = cos(E.op), eind = [E.x + cos(E.om) * c * 6, E.y + sin(E.op) * 6, E.z + sin(E.om) * c * 6];
    let binnen = false; mode = 'pad';
    return start(Object.assign(padVlucht({ P, K: [[0, kijkNu(8)], ...kijk, [1, eind]], fov: E.fov, duur, onderweg(p) {
      if (R && !binnen && (p.x - R.o[0]) * R.n[0] + (p.z - R.o[1]) * R.n[1] > -.5) { binnen = true; cam.near = .08; tn.zetRuimte(k, true); }
    } }), { eind: naPad(B) }));
  }

  const zacht = u => { u = max(0, min(1, u)); return u * u * (3 - 2 * u); }, glad = k => { const a = k * k * (3 - 2 * k), b = k * k * k * (k * (k * 6 - 15) + 10); return a * .4 + b * .6; };
  const rond = (a, bij) => { let d = (a - bij) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return bij + d; }, vP = new T.Vector3(), NUL = { x: 0, y: 0, z: 0, om: 0, op: 0, fov: 0 };
  function vloei(X, Y) {
    const n = X.length, m = new Array(n).fill(0), d = []; for (let i = 0; i < n - 1; i++) d.push((Y[i + 1] - Y[i]) / max(1e-6, X[i + 1] - X[i]));
    for (let i = 1; i < n - 1; i++) if (d[i - 1] * d[i] > 0) { const lim = 3 * min(abs(d[i - 1]), abs(d[i])); m[i] = max(-lim, min(lim, (d[i - 1] + d[i]) / 2)); }
    return x => { let i = 0; while (i < n - 2 && x > X[i + 1]) i++; const h = max(1e-6, X[i + 1] - X[i]), u = max(0, min(1, (x - X[i]) / h)), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * Y[i] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * Y[i + 1] + (u3 - u2) * h * m[i + 1]; };
  }
  const eindPose = ref => { const B = beeldVan(ref.beeld || ref); if (B.doel) { const n = punt(B), p = plekVan(n); p[1] += wilHoogte(n); const d = [n.x - p[0], n.y - p[1], n.z - p[2]]; return { B, n, p, om: atan2(d[2], d[0]), op: atan2(d[1], hypot(d[0], d[2])), fov: smal() ? 50 : 42 }; } const q = pose(B); return { B, p: [q.x, q.y, q.z], om: q.om, op: q.op, fov: q.fov }; };
  const ruimtesVan = W => [...new Set([...(W.toon || []), ...(W.binnen || []).flatMap(q => [q[1], q[2]])].filter(Boolean))].map(kamerVan);
  function baanVan(W) {
    const A = eindPose(W.van), E = eindPose(W.naar), pts = [A.p, ...W.P.map(q => q.slice(0, 3)), E.p], n = pts.length, kromme = new T.CatmullRomCurve3(pts.map(q => new T.Vector3(...q)), false, 'centripetal'); kromme.arcLengthDivisions = (n - 1) * 40;
    const len = kromme.getLengths(), L = max(len.at(-1), 1e-6), om = [A.om], op = [A.op], X = [0], v = new T.Vector3();
    for (let i = 1; i < n - 1; i++) {
      const q = W.P[i - 1], u = len[i * 40] / L; let o, p;
      if (W.kijkNaar) { const K = W.kijkNaar; o = atan2(K[2] - q[2], K[0] - q[0]); p = atan2(K[1] - q[1], hypot(K[0] - q[0], K[2] - q[2])); }
      else if (q.length > 3) { o = q[3] * G; p = (q[4] ?? -3) * G; }
      else { kromme.getTangentAt(u, v); o = atan2(v.z, v.x); p = atan2(v.y, hypot(v.x, v.z)) * .7; }
      om.push(rond(o, om.at(-1))); op.push(p); X.push(u);
    }
    om.push(rond(E.om, om.at(-1))); op.push(E.op); X.push(1);
    const S = kromme.getSpacedPoints(400), bij = q => { let b = 0, d = 1e9; S.forEach((p, i) => { const e = q.length > 2 ? hypot(p.x - q[0], p.y - q[1], p.z - q[2]) : hypot(p.x - q[0], p.z - q[1]); if (e < d) { d = e; b = i; } }); return b / 400; };
    return { A, E, kromme, L, om: vloei(X, om), op: vloei(X, op), grens: (W.binnen || []).map(q => bij(q[0])), rij: W.binnen ? [W.binnen[0][1], ...W.binnen.map(q => q[2])] : [null] };
  }
  function zetWaar(W, b, s, vorig, zachtjes = true) {
    let i = 0; while (i < b.grens.length && s >= b.grens[i]) i++; if (i === vorig) return i; const id = b.rij[i];
    tn.zetMeer(W.toon ? W.toon.map(kamerVan) : [b.rij[i - 1], id, b.rij[i + 1]].filter(Boolean).map(kamerVan)); if (id) tn.zetRuimte(kamerVan(id), zachtjes); else tn.zetRuimte(null, zachtjes, true); return i;
  }
  function zetOp(b, s, af, w) {
    b.kromme.getPointAt(max(0, min(1, s)), vP); const om = b.om(s) + af.om * w, op = b.op(s) + af.op * w, c = cos(op);
    cam.position.set(vP.x + af.x * w, vP.y + af.y * w, vP.z + af.z * w); cam.lookAt(cam.position.x + cos(om) * c, cam.position.y + sin(op), cam.position.z + sin(om) * c);
    const f = b.A.fov + (b.E.fov - b.A.fov) * zacht(s) + af.fov * w; if (abs(cam.fov - f) > .01) tn.lens(f);
  }
  async function wandel(W, terug = false) {
    const nr = ++beurt, alle = ruimtesVan(W), ref = terug ? W.van : W.naar, Z = beeldVan(ref.beeld || ref);
    for (const k of alle) { await tn.haalKamer(k); if (nr !== beurt) return false; }
    if (rustig) { tn.kiek(); zet(Z); tn.teken(); tn.losser(); return true; }
    const loopt = vlucht && vlucht.W === W ? vlucht.s : null, b = baanVan(W), s0 = loopt ?? (terug ? 1 : 0), s1 = terug ? 0 : 1, eerst = loopt === null ? W.eerst || 0 : 0;
    const duur = (W.duur || max(2.4, min(4.6, 1.6 + b.L * .1))) * max(.5, abs(s1 - s0));
    einde(false); zwenk = 0;
    { const was = tn.open(); let iets = false; for (const k of alle) if (!k.env?.dag) { tn.toon(k); iets = true; } if (iets) tn.toon(was); }
    tn.sluitDeuren(false); for (const g of W.deuren || []) tn.zetDeur(g, 1);
    const d0 = new T.Vector3(); cam.getWorldDirection(d0); b.kromme.getPointAt(s0, vP);
    const af = { x: cam.position.x - vP.x, y: cam.position.y - vP.y, z: cam.position.z - vP.z, om: rond(atan2(d0.z, d0.x) - b.om(s0), 0), op: asin(max(-1, min(1, d0.y))) - b.op(s0), fov: cam.fov - (b.A.fov + (b.E.fov - b.A.fov) * zacht(s0)) };
    const tAf = min(duur * .6, .7 + abs(af.om) * .5 + hypot(af.x, af.y, af.z) * .06); let t = -eerst, j = zetWaar(W, b, s0, -1); mode = 'pad';
    return start({
      soort: 'pad', W, s: s0,
      stap(dt) { t += dt; const k = max(0, min(1, t / duur)), s = s0 + (s1 - s0) * glad(k); this.s = s; j = zetWaar(W, b, s, j); zetOp(b, s, af, 1 - zacht((t + eerst) / tAf)); return k >= 1; },
      eind() {
        for (const g of W.deuren || []) tn.zetDeur(g, 0); const Q = terug ? b.A : b.E;
        if (Q.n) { tn.zetMeer([]); tn.zetRuimte(null); mode = 'baan'; const n = dichtbij({ ...Q.n }, nu); Object.assign(nu, n); Object.assign(doel, n); Object.assign(basis, n); hef = wilHoogte(n); pas(0); }
        else { const k = Q.B.ruimte ? kamerVan(Q.B.ruimte) : null; if (k) tn.zetRuimte(k, true); tn.zetMeer(k ? [] : tn.zicht()); mode = 'blik'; Object.assign(blik, pose(Q.B)); Object.assign(blikDoel, blik); pas(0); }
      }
    });
  }
  async function proef(W, s) {
    for (const k of ruimtesVan(W)) await tn.haalKamer(k); ++beurt; einde(false); const b = baanVan(W); tn.sluitDeuren(); for (const g of W.deuren || []) tn.zetDeur(g, 1, true);
    zetWaar(W, b, s, -1, false); mode = 'pad'; zetOp(b, s, NUL, 0); tn.wek(); return { lengte: +b.L.toFixed(1), plek: cam.position.toArray().map(v => +v.toFixed(2)), om: +(b.om(s) / G).toFixed(2) };
  }

  const vingers = new Map(); let knijp = 0;
  const stop = () => { if (!vlucht || vlucht.soort === 'pad') return; einde(false); if (mode === 'blik') Object.assign(blikDoel, blik); else Object.assign(doel, nu); };
  const kijk = (dx, dy) => { const k = blik.fov / innerHeight * G * 1.15; blikDoel.om -= dx * k; blikDoel.op = max(-.9, min(.9, blikDoel.op + dy * k)); }, zoom = f => blikDoel.fov = max(26, min(82, blikDoel.fov * f));
  doek.addEventListener('pointerdown', e => { if (!vrij) return; doek.setPointerCapture(e.pointerId); vingers.set(e.pointerId, [e.clientX, e.clientY]); stop(); zwenk = 0; knijp = 0; });
  const los = e => { vingers.delete(e.pointerId); knijp = 0; }; doek.addEventListener('pointerup', los); doek.addEventListener('pointercancel', los); doek.addEventListener('contextmenu', e => e.preventDefault());
  doek.addEventListener('pointermove', e => {
    const v = vingers.get(e.pointerId); if (!v || !vrij || mode === 'pad') return; const dx = e.clientX - v[0], dy = e.clientY - v[1]; v[0] = e.clientX; v[1] = e.clientY;
    const twee = vingers.size === 2 ? (() => { const [a, b] = [...vingers.values()]; return hypot(a[0] - b[0], a[1] - b[1]); })() : 0;
    if (mode === 'blik') { if (twee) { if (knijp) zoom(knijp / twee); knijp = twee; } else kijk(dx, dy); }
    else { if (twee) { if (knijp) doel.ver *= knijp / twee; knijp = twee; } else { doel.om += dx * .0052; doel.op += dy * .0042; } klem(); }
    tn.wek();
  });
  doek.addEventListener('wheel', e => { if (!vrij || mode === 'pad') return; e.preventDefault(); stop(); const d = max(-120, min(120, e.deltaY)); if (mode === 'blik') zoom(exp(d * .0009)); else { doel.ver *= exp(d * .0012); klem(); } tn.wek(); }, { passive: false });
  doek.addEventListener('keydown', e => {
    const k = { ArrowLeft: ['om', .14], ArrowRight: ['om', -.14], ArrowUp: ['op', .09], ArrowDown: ['op', -.09] }[e.key]; if (!k || !vrij || mode === 'pad') return; e.preventDefault(); stop(); zwenk = 0;
    if (mode === 'blik') { if (k[0] === 'om') blikDoel.om -= k[1]; else blikDoel.op = max(-.9, min(.9, blikDoel.op + k[1])); } else { doel[k[0]] += k[1]; klem(); } tn.wek();
  });
  if (matchMedia('(pointer:fine)').matches && !rustig) addEventListener('pointermove', e => { if (vrij || mode !== 'baan') return; muis.x = e.clientX / innerWidth * 2 - 1; muis.y = e.clientY / innerHeight * 2 - 1; tn.wek(); }, { passive: true });
  addEventListener('resize', () => { if (mode === 'baan' && !vlucht && !vrij) { const B = Object.values(BEELDEN).find(b => b.doel && b.doel[0] === basis.x && b.doel[2] === basis.z); if (B) basis.ver = smal() ? B.smal : B.ver; } tn.wek(); });

  const v3 = new T.Vector3();
  const scherm = p => { v3.set(...p).project(cam); return { x: (v3.x + 1) / 2 * doek.clientWidth, y: (1 - v3.y) / 2 * doek.clientHeight, voor: v3.z < 1 && abs(v3.x) < 1.05 && abs(v3.y) < 1.05 }; };

  return {
    naar, scrub, inKamer, loop, wandel, proef, scherm, zet: id => { ++beurt; zet(beeldVan(id)); tn.wek(); },
    zetVrij: a => { vrij = !!a; if (vrij && mode === 'baan') { Object.assign(doel, nu); muis.x = muis.y = 0; } else if (mode === 'baan') Object.assign(basis, doel); tn.wek(); },
    zetDrijf: a => { if (a && !drijf) drijfT = 0; drijf = !!a; tn.wek(); },
    stand: () => ({ mode, ruimte: tn.ruimte()?.id || null, onderweg: !!vlucht })
  };
}
