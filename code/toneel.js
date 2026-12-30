import * as T from 'three';
import { U, tex, lader, zetScherp, maakStof, maakGlas, maakBlad, maakLucht } from './stof.js';
const { min, max, abs, PI, sin, cos, hypot, atan2 } = Math;

export async function maakToneel(doek, over, { meld = () => { }, zwak = false, vast = false } = {}) {
  const r = new T.WebGLRenderer({ canvas: doek, antialias: true, powerPreference: 'high-performance' });
  r.debug.checkShaderErrors = new URLSearchParams(location.search).has('controle');
  r.toneMapping = T.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.shadowMap.autoUpdate = false; zetScherp(min(8, r.capabilities.getMaxAnisotropy()));
  let kamer = null, zonZij = -1, bin = 0, binDoel = 0, bel = 2.75, belDoel = 2.75; // kamer: de ruimte waar de camera binnen is. bin: 0 = licht van buiten, 1 = licht van binnen
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(42, 1, .3, 420);

  const ZON = (() => { const h = 27 * PI / 180, p = [-.88, .48], l = hypot(...p); return new T.Vector3(p[0] / l * cos(h), sin(h), p[1] / l * cos(h)); })(), MAAN = new T.Vector3(-.35, .75, -.55).normalize();
  const DAG = { zon: [1, .87, .69], kracht: 3.7, hemel: [.43, .49, .6], mist: [.74, .8, .86], env: .5, belicht: .95, lucht: .95 }, AVOND = { zon: [.5, .62, 1], kracht: .16, hemel: [.05, .075, .165], mist: [.13, .15, .24], env: .3, belicht: 1.0, lucht: .75 };
  const zon = new T.DirectionalLight(0xffffff, 3); zon.castShadow = true; zon.shadow.mapSize.setScalar(zwak ? 2048 : 4096); zon.shadow.bias = -.0004; zon.shadow.normalBias = .04; zon.shadow.radius = 1.5; Object.assign(zon.shadow.camera, { left: -36, right: 36, top: 30, bottom: -30, near: 1, far: 330 }); sc.add(zon, zon.target);
  let stand = 0, doelStand = 0; const env = {};
  function zetSchaduw() { const k = kamer, c = zon.shadow.camera, Z = k ? zicht() : []; let m = k ? k.midden : [0, 0, 0], b = k ? k.straal + 1.2 : 74; if (Z.length > 1) { m = [0, 1, 2].map(i => Z.reduce((a, q) => a + q.midden[i], 0) / Z.length); b = max(...Z.map(q => hypot(q.midden[0] - m[0], q.midden[1] - m[1], q.midden[2] - m[2]) + q.straal)) + 1.2; } const h = k ? b : 54; Object.assign(c, { left: -b, right: b, top: h, bottom: -h }); c.updateProjectionMatrix(); zon.shadow.normalBias = k ? .014 : .05; zon.shadow.bias = k ? -.0002 : -.0004; zon.shadow.radius = k ? 5 : 1.4; zon.target.position.set(...m); zon.target.updateMatrixWorld(); zon.position.copy(stand < .5 ? ZON : MAAN).multiplyScalar(165).add(zon.target.position); r.shadowMap.needsUpdate = true; }
  U.ruis.value = tex('ruis.png'); const lt = n => { const t = tex(n, 1, true); t.wrapT = T.ClampToEdgeWrapping; t.anisotropy = 1; t.minFilter = T.LinearMipmapLinearFilter; return t; }; U.luchtA.value = lt('lucht-dag.jpg'); U.luchtB.value = lt('lucht-avond1.jpg');
  const hoek = (v, u) => u - (atan2(v.z, v.x) / (2 * PI) + .5); U.draaiA.value = hoek(ZON, .596); U.draaiB.value = hoek(ZON, .62);
  const koepel = new T.Mesh(new T.SphereGeometry(1, 48, 24), maakLucht()); koepel.frustumCulled = false; koepel.renderOrder = 9; sc.add(koepel);
  function zetLicht(k) {
    stand = k; const m = (a, b) => a + (b - a) * k, mb = (a, b) => a + (b - a) * bin, z = k < .5, s = z ? DAG : AVOND, overgang = min(1, abs(k - .5) * 3), R = z ? ZON : MAAN;
    if (zonZij !== +z) { zonZij = +z; zetSchaduw(); } zon.color.setRGB(...s.zon); zon.intensity = s.kracht * (k > 0 && k < 1 ? overgang : 1);
    U.avond.value = k; U.lampen.value = mb(k, m(.12, .62)); U.zonR.value.copy(R); U.zonKl.value.setRGB(...DAG.zon).multiplyScalar(DAG.kracht / PI * (z ? overgang : 0)); U.hemelKl.value.setRGB(...[0, 1, 2].map(i => m(DAG.hemel[i], AVOND.hemel[i]))); U.mist.value.setRGB(...[0, 1, 2].map(i => m(DAG.mist[i], AVOND.mist[i])));
    U.lampKl.value.setRGB(mb(1.25, 1), mb(.66, .74), mb(.24, .47)); U.luchtKracht.value = m(DAG.lucht, AVOND.lucht);
    r.toneMappingExposure = mb(m(DAG.belicht, AVOND.belicht), m(bel, 1.15));
    const E = bin > .5 && kamer?.env?.dag ? kamer.env : env; sc.environment = z ? E.dag : E.avond; sc.environmentIntensity = mb(s.env, 1);
  }
  const pmrem = new T.PMREMGenerator(r); // een voor alles: bij elke kamer een nieuwe maken kostte telkens een paar honderd milliseconden
  function maakEnv() { const P = pmrem, s = new T.Scene(), k = new T.Mesh(koepel.geometry, koepel.material), g = new T.Mesh(new T.CircleGeometry(40, 32).rotateX(-PI / 2).translate(0, -1.5, 0), new T.MeshBasicMaterial()); k.frustumCulled = false; s.add(k, g); const tm = r.toneMapping; r.toneMapping = T.NoToneMapping; for (const [n, a, kl] of [['dag', 0, [.3, .27, .23]], ['avond', 1, [.05, .045, .05]]]) { zetLicht(a); g.material.color.setRGB(...kl); env[n] = P.fromScene(s, .01, .1, 100, { size: 128 }).texture; } r.toneMapping = tm; }

  const stoffen = new Map(), stofVan = n => { if (!stoffen.has(n)) stoffen.set(n, maakStof(n)); return stoffen.get(n); }, bladStof = maakBlad(), glasStof = maakGlas(), PLAT = ['grond', 'plein', 'kassei', 'asfalt', 'tegel', 'gras'];
  let MATEN = {};
  async function haal(naam, voortgang) { const kop = await (await fetch('model/' + naam + '.json')).json(), pak = 'DecompressionStream' in window, a = await fetch('model/' + naam + (pak ? '.bin.gz' : '.bin')); if (!a.ok) throw new Error('model/' + naam + '.bin niet gevonden'); const tot = MATEN[naam] || +a.headers.get('content-length') || 1, lees = (pak ? a.body.pipeThrough(new DecompressionStream('gzip')) : a.body).getReader(), stuk = []; let n = 0; for (; ;) { const { done, value } = await lees.read(); if (done) break; stuk.push(value); n += value.length; voortgang?.(min(1, n / tot)); } const b = new Uint8Array(n); let o = 0; for (const s of stuk) { b.set(s, o); o += s.length; } return { kop, B: b.buffer }; }
  function maak({ kop, B }, orde = 0) { // orde: wat dichtbij staat eerst tekenen, dan hoeft alles erachter niet meer
    const F = (p, l) => new Float32Array(B, p, l), G = new T.Group();
    for (const d of kop.delen) { const g = new T.BufferGeometry(), uv = new T.BufferAttribute(F(d.uv, d.n * 2), 2); g.setAttribute('position', new T.BufferAttribute(F(d.pos, d.n * 3), 3)); g.setAttribute('normal', new T.BufferAttribute(new Int8Array(B, d.nor, d.n * 4), 4, true)); g.setAttribute('uv', uv); g.setAttribute('meter', uv); g.setAttribute('licht', new T.BufferAttribute(new Uint8Array(B, d.licht, d.n * 4), 4, true)); g.setIndex(new T.BufferAttribute(d.n < 65536 ? new Uint16Array(B, d.idx, d.i) : new Uint32Array(B, d.idx, d.i), 1)); const m = new T.Mesh(g, stofVan(d.mat.split('@')[0])); m.name = d.mat; if (d.mat.includes('@')) DEUREN.get(d.mat.split('@')[1])?.delen.push(m); m.castShadow = !PLAT.includes(d.mat) && !d.mat.startsWith('glasw'); m.receiveShadow = true; m.frustumCulled = false; m.renderOrder = PLAT.includes(d.mat) ? 5 : orde; G.add(m); }
    if (kop.glas.n) { const D = F(kop.glas.plek, kop.glas.n * 13), I = new T.InterleavedBuffer(D, 13), g = new T.BufferGeometry(), z = (k, s, p) => g.setAttribute(k, new T.InterleavedBufferAttribute(I, s, p)); z('position', 3, 0); z('normal', 3, 3); z('uvr', 2, 6); z('ruit', 4, 8); z('hemel', 1, 12); const m = new T.Mesh(g, glasStof); m.name = 'glas'; m.renderOrder = orde; m.castShadow = true; m.frustumCulled = false; G.add(m); G.glas = { g, D, n: kop.glas.n }; }
    if (kop.blad.n) { const D = F(kop.blad.plek, kop.blad.n * 12), N = kop.blad.n, g = new T.InstancedBufferGeometry(), p = new T.PlaneGeometry(1, 1); g.index = p.index; g.setAttribute('position', p.attributes.position); const A = [new Float32Array(N * 4), new Float32Array(N * 4), new Float32Array(N * 4)]; for (let i = 0; i < N; i++) { const q = D.subarray(i * 12, i * 12 + 12); A[0].set([q[0], q[1], q[2], q[3]], i * 4); A[2].set([q[4], q[5], q[6], q[11]], i * 4); A[1].set([q[7], q[8], q[9], q[10]], i * 4); } ['plek', 'soort', 'zij'].forEach((k, i) => g.setAttribute(k, new T.InstancedBufferAttribute(A[i], 4))); g.instanceCount = N; const o = new T.Mesh(g, bladStof.m); o.name = 'blad'; o.renderOrder = orde + 1; o.customDepthMaterial = bladStof.diep; o.castShadow = true; o.frustumCulled = false; G.add(o); }
    return G;
  }
  let hotel, PANDEN = [], KAMERS = [], open = null, meer = [];
  const DEUREN = new Map(), kamerVan = id => KAMERS.find(k => k.id === id);
  const zicht = () => [...(open ? [open, ...(open.buren || []).map(kamerVan)] : []), ...meer].filter((q, i, L) => q && L.indexOf(q) === i);
  const plaatjes = new Promise(q => lader.onLoad = q);
  {
    MATEN = await fetch('model/maten.json').then(q => q.json()).catch(() => ({}));
    const p = [0, 0], vg = i => q => { p[i] = q; meld(.9 * (p[0] * .7 + p[1] * .3)); }, [h, b, k] = await Promise.all([haal('hotel', vg(0)), haal('buurt', vg(1)), fetch('model/kamers.json').then(q => q.json())]);
    KAMERS = k; for (const q of k) for (const d of q.deuren || []) DEUREN.set(d.tag, { ...d, delen: [], f: 0, van: 0, doel: 0, t: 1 });
    hotel = maak(h, -4); sc.add(hotel, maak(b));
    PANDEN = b.kop.panden.map(q => ({ ...q, x0: min(...q.p.map(v => v[0])) - 1, x1: max(...q.p.map(v => v[0])) + 1, z0: min(...q.p.map(v => v[1])) - 1, z1: max(...q.p.map(v => v[1])) + 1 }));
  }
  const proef = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType }), opKaart = new Set(), even = ms => new Promise(q => setTimeout(q, ms));
  async function zetPlaatjesKlaar(G) { const P = new Set(); G.traverse(o => { const m = o.material; if (!m) return; for (const v of Object.values(m)) if (v?.isTexture) P.add(v); for (const u of Object.values(m.uniforms || {})) if (u?.value?.isTexture) P.add(u.value); }); for (let i = 0; i < 50 && [...P].some(t => !t.image?.width); i++) await even(100); for (const t of P) if (!opKaart.has(t) && t.image?.width) { opKaart.add(t); try { await t.image.decode?.(); } catch { } try { r.initTexture(t); } catch { } await even(12); } }
  const alsTussenbeeld = f => { const e = sc.environment, tm = r.toneMapping; sc.environment = null; r.toneMapping = T.NoToneMapping; r.setRenderTarget(proef); try { return f(); } catch { } finally { r.setRenderTarget(null); r.toneMapping = tm; sc.environment = e; } };
  async function tekenVooraf(k) {
    const M = k.groep.children.filter(o => o.isMesh), B = [];
    const haast = () => k.haast || k.voor?.haast;
    for (const m of M) { const bouw = () => r.compileAsync(m, cam, sc); let a; try { a = bouw(); } catch { } B.push([a, alsTussenbeeld(bouw)]); if (!haast()) await even(8); if (dood) return; }
    for (const [i, m] of M.entries()) {
      if (haast()) { await Promise.allSettled(B.flat()); return; }
      await Promise.allSettled(B[i]); await even(16); if (dood) return;
      const uit = sc.children.filter(o => o.isGroup && o !== k.groep && o.visible), wasG = k.groep.visible;
      for (const o of uit) o.visible = false; k.groep.visible = true; for (const o of M) o.visible = o === m;
      alsTussenbeeld(() => r.render(sc, cam)); try { r.setScissor(0, 0, 1, 1); r.setScissorTest(true); r.render(sc, cam); } catch { } r.setScissorTest(false);
      for (const o of M) o.visible = true; k.groep.visible = wasG; for (const o of uit) o.visible = true;
      r.render(sc, cam); for (const f of naBeeld) f();
    }
  }
  const haalKamer = k => k.klaar ||= (async () => { try { await laad(k); for (const b of k.buren || []) { const q = kamerVan(b); if (q) { q.voor ||= k; await laad(q); } } } catch (e) { k.klaar = null; for (const q of [k, ...(k.buren || []).map(kamerVan)]) if (q && !q.groep) q.geladen = null; throw e; } })();
  const laad = k => k.geladen ||= (async () => {
    k.groep = maak(await haal(k.id), -8); k.groep.visible = false; sc.add(k.groep);
    if (k.id === 'hofkamer') { const m = new T.Mesh(new T.PlaneGeometry(2.4, 3.2), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: T.DoubleSide })); m.position.set(-.2, 5.9, -6.45); m.castShadow = true; k.groep.add(m); }
    k.env = {}; await zetPlaatjesKlaar(k.groep); await tekenVooraf(k);
  })();
  let ruitPer = null; const ruitKeus = new Map();
  function zetRuiten(Z) { const { g, D, n } = hotel.glas; if (!Z.length) { g.setIndex(null); return; } const sleutel = Z.map(k => k.id).sort().join();
    if (!ruitKeus.has(sleutel)) { if (!ruitPer) { const per = new Map(); for (let i = 0; i < n; i++) { const id = D[i * 13 + 10]; if (!per.has(id)) per.set(id, []); per.get(id).push(i); } ruitPer = [...per.values()].map(L => ({ L, m: [0, 1, 2].map(j => L.reduce((a, i) => a + D[i * 13 + j], 0) / L.length) })); }
      const weg = Z.flatMap(k => k.ruiten), uit = []; for (const { L, m } of ruitPer) if (!weg.some(o => hypot(o[0] - m[0], o[1] - m[1], o[2] - m[2]) < 1)) uit.push(...L); ruitKeus.set(sleutel, uit); }
    g.setIndex(ruitKeus.get(sleutel)); }
  function zetZicht() { const Z = zicht(); for (const q of KAMERS) if (q.groep) q.groep.visible = Z.includes(q); zetRuiten(Z); r.shadowMap.needsUpdate = true; }
  function maakKamerEnv(k) { if (k.env.dag) return; const P = pmrem, was = stand, wasK = kamer, wasBin = bin, uit = sc.children.filter(o => o.isGroup && o !== k.groep && o.visible); for (const o of uit) o.visible = false; kamer = k; bin = 1; zetSchaduw(); for (const [n, a] of [['dag', 0], ['avond', 1]]) { zetLicht(a); sc.environment = null; r.shadowMap.needsUpdate = true; k.env[n] = P.fromScene(sc, .008, .05, 300, { size: 128, position: new T.Vector3(...k.midden) }).texture; } for (const o of uit) o.visible = true; kamer = wasK; bin = wasBin; zetSchaduw(); zetLicht(was); }
  function toon(k) { if (open === k) return; open = k; zetZicht(); if (k) maakKamerEnv(k); wek(); }
  function zetMeer(L) { meer = L.filter(Boolean); zetZicht(); if (kamer) zetSchaduw(); wek(); }
  function zetRuimte(k, zacht = false, houd = false) { if (!houd) toon(k); if (kamer === k) return; kamer = k; cam.near = k ? .07 : .3; binDoel = k ? 1 : 0; if (k) belDoel = k.id === 'restaurant' ? 3.2 : 2.75; if (!zacht) { bin = binDoel; bel = belDoel; } zetSchaduw(); zetLicht(stand); lens(); wek(); }
  const mDeur = new T.Matrix4(), mHulp = new T.Matrix4();
  function draaiDeur(d) { const k = d.t >= 1 ? 1 : d.t * d.t * (3 - 2 * d.t); d.f = d.van + (d.doel - d.van) * k; mDeur.makeTranslation(...d.as).multiply(mHulp.makeRotationY(d.hoek * d.f)).multiply(mHulp.makeTranslation(-d.as[0], -d.as[1], -d.as[2])); for (const m of d.delen) { m.matrixAutoUpdate = false; m.matrix.copy(mDeur); m.matrixWorldNeedsUpdate = true; } r.shadowMap.needsUpdate = true; }
  function zetDeur(tag, openF, direct = false) { const d = DEUREN.get(tag); if (!d || (d.doel === openF && !direct)) return; d.van = d.f; d.doel = openF; d.t = direct ? 1 : 0; if (direct) draaiDeur(d); wek(); }
  const sluitDeuren = (direct = true) => { for (const [tag, d] of DEUREN) if (d.f || d.doel) zetDeur(tag, 0, direct); };

  let W = 1, Hh = 1, schuif = 0, schuifDoel = 0, schuifY = 0, schuifYDoel = 0; // schuif: beeld naar rechts (deel van de breedte). schuifY: beeld omhoog (deel van de hoogte)
  function lens(fov) { if (fov) cam.fov = fov; cam.aspect = W / Hh; cam.updateProjectionMatrix(); if (schuif || schuifY) { cam.projectionMatrix.elements[8] -= 2 * schuif; cam.projectionMatrix.elements[9] -= 2 * schuifY; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); } }

  let bezig = false, vorig = 0, deel = 1, gem = 14, dicht = 1, nuDeel = 0, dood = false; const tikken = [], vol = () => min(devicePixelRatio || 1, zwak ? 1.5 : 2);
  function maat() { W = max(1, doek.clientWidth || innerWidth); Hh = max(1, doek.clientHeight || innerHeight); dicht = vol(); nuDeel = 0; lens(); wek(); }
  const wek = () => { if (!bezig && !dood) { bezig = true; vorig = 0; deel = min(1, deel * 1.1); requestAnimationFrame(beeld); } };
  const zetDeel = d => { if (abs(d - nuDeel) < .01) return; nuDeel = d; r.setPixelRatio(dicht * d); r.setSize(W, Hh, false); };
  function beeld(t) {
    const echt = vorig ? t - vorig : 0, dt = vorig ? min(.1, echt / 1000) : .016; vorig = t; let leeft = false;
    for (const f of tikken) if (f(dt)) leeft = true;
    if (stand !== doelStand) { const s = dt / 1.6; zetLicht(doelStand > stand ? min(doelStand, stand + s) : max(doelStand, stand - s)); leeft = true; }
    for (const d of DEUREN.values()) if (d.t < 1) { d.t = min(1, d.t + dt / .8); draaiDeur(d); leeft = true; }
    if (bel !== belDoel) { const s = dt * .6; bel = belDoel > bel ? min(belDoel, bel + s) : max(belDoel, bel - s); zetLicht(stand); leeft = true; }
    if (bin !== binDoel) { const s = dt / .7; bin = binDoel > bin ? min(binDoel, bin + s) : max(binDoel, bin - s); zetLicht(stand); leeft = true; }
    if (schuif !== schuifDoel || schuifY !== schuifYDoel) { const k = 1 - Math.exp(-dt * 6), d = schuifDoel - schuif, e = schuifYDoel - schuifY; schuif = abs(d) < .0006 ? schuifDoel : schuif + d * k; schuifY = abs(e) < .0006 ? schuifYDoel : schuifY + e * k; lens(); leeft = true; }
    if (leeft && echt > 1 && echt < 200) { gem += (echt - gem) * .1; if (gem > 22 && deel > .5) { deel = max(.5, deel * .86); gem = 15; } else if (gem < 11 && deel < 1) { deel = min(1, deel * 1.05); gem = 14; } }
    zetDeel(leeft && !vast ? deel : 1); r.render(sc, cam); for (const f of naBeeld) f();
    if (leeft) requestAnimationFrame(beeld); else bezig = false;
  }
  const naBeeld = [];
  const ctx = over.getContext('2d');
  function kiek() { try { r.render(sc, cam); over.width = doek.width; over.height = doek.height; ctx.drawImage(doek, 0, 0); over.style.transition = 'none'; over.style.opacity = 1; over.hidden = false; } catch { } }
  function losser(ms = 900) { requestAnimationFrame(() => requestAnimationFrame(() => { over.style.transition = `opacity ${ms}ms cubic-bezier(.4,0,.2,1)`; over.style.opacity = 0; })); }
  doek.addEventListener('webglcontextlost', e => { e.preventDefault(); dood = true; }); doek.addEventListener('webglcontextrestored', () => { dood = false; r.shadowMap.needsUpdate = true; wek(); });

  await plaatjes; maakEnv(); zetLicht(0); r.shadowMap.needsUpdate = true; addEventListener('resize', maat); maat();
  await r.compileAsync(sc, cam).catch(() => { }); meld(1); lader.onLoad = wek;
  return {
    T, r, sc, cam, U, KAMERS, PANDEN, wek, maat, lens, kiek, losser, haalKamer, toon, zetRuimte, zetMeer, zetDeur, sluitDeuren, zicht,
    opTik: f => tikken.push(f), naBeeld: f => naBeeld.push(f), ruimte: () => kamer, open: () => open,
    teken: () => { zetDeel(1); r.render(sc, cam); for (const f of naBeeld) f(); },
    zetAvond: (a, direct) => { doelStand = a ? 1 : 0; if (direct) zetLicht(doelStand); wek(); }, avond: () => doelStand,
    zetSchuif: (f, direct, y = 0) => { schuifDoel = f; schuifYDoel = y; if (direct) { schuif = f; schuifY = y; lens(); } wek(); },
    meet: (n = 40) => { const gl = r.getContext(), px = new Uint8Array(4), k = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); r.render(sc, cam); k(); const t = performance.now(); for (let i = 0; i < n; i++) r.render(sc, cam); k(); const ms = (performance.now() - t) / n; return { ms: +ms.toFixed(1), fps: Math.round(1000 / ms), beeld: doek.width + 'x' + doek.height, opdrachten: r.info.render.calls, driehoeken: r.info.render.triangles }; }
  };
}
