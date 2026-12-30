import { HOTEL } from '../gegevens/hotel.js';
import TR from '../gegevens/tr.js';
import EN from '../gegevens/en.js';
import { maakBoeken } from './boeken.js';

window.KLAAR = false; // het fotogereedschap wacht hierop
const $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)], lijf = document.body, html = document.documentElement;
const vraag = new URLSearchParams(location.search), TALEN = { tr: TR, en: EN };
const bewaar = (k, v) => { try { localStorage.setItem('hanvela.' + k, v); } catch { } }, lees = k => { try { return localStorage.getItem('hanvela.' + k); } catch { return null; } };
export function h(tag, eig = {}, ...kind) { const e = document.createElement(tag); for (const [k, v] of Object.entries(eig)) { if (v == null || v === false) continue; if (k === 'class') e.className = v; else if (k === 'tekst') e.textContent = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); } for (const k of kind.flat()) if (k != null && k !== false) e.append(k); return e; }

let taal = TALEN[vraag.get('dil')] ? vraag.get('dil') : TALEN[lees('dil')] ? lees('dil') : 'tr';
const t = (k, ...a) => { const v = TALEN[taal][k] ?? TR[k] ?? ''; return typeof v === 'function' ? v(...a) : v; }, uit = o => o ? o[taal] ?? o.tr : '';
const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches || vraag.has('rustig'), vast = vraag.has('vast'); // ?rustig: zonder beweging. ?vast: voor het fotogereedschap
const adresRegel = () => { const a = HOTEL.adres; return `${a.wijk}, ${a.straat}, ${a.post} ${a.plaats}`; };

function vertaal() {
  html.lang = taal; document.title = t('meta.titel'); $('meta[name=description]').content = t('meta.tekst');
  for (const e of $$('[data-t]')) e.textContent = t(e.dataset.t); for (const e of $$('[data-t-aria]')) e.setAttribute('aria-label', t(e.dataset.tAria));
  for (const b of $$('#taal button')) b.setAttribute('aria-pressed', b.dataset.taal === taal);
}

const GALERIJ = [['giris', 0], ['cephe', 0], ['avlu', 1], ['lobi', 1], ['lobi2', 1], ['restoran', 1], ['bar', 1], ['suit', 1], ['cift', 1], ['aile', 1], ['avlu2', 1], ['arka', 1], ['rampa', 0]];
function bouw() {
  const a = HOTEL.adres, K = HOTEL.kamers, n2 = n => String(n).padStart(2, '0');
  $('#odalar').replaceChildren(
    h('section', { class: 'deel', 'data-ruimte': 'lobi', 'data-stand': 3 }, h('div', { class: 'blok' }, h('p', { class: 'kicker', tekst: t('odalar.k') }), h('h2', { tekst: t('odalar.t') }), h('p', { tekst: t('odalar.p') }))),
    ...K.map((k, i) => h('section', { class: 'deel oda' + (i % 2 ? '' : ' rechts'), id: 'oda-' + k.id, 'data-ruimte': k.ruimte, 'data-stand': k.stand }, h('div', { class: 'blok' },
      h('p', { class: 'cijfer', tekst: n2(i + 1) + ' / ' + n2(K.length) }), h('h2', { tekst: uit(k.naam) }), h('p', { class: 'kicker', tekst: t('kisi', k.personen) + (k.oppervlak ? ' · ' + t('oda.alan', k.oppervlak) : '') }), h('p', { tekst: uit(k.kort) }),
      uit(k.kenmerken)?.length ? h('ul', { class: 'kenmerken' }, uit(k.kenmerken).map(x => h('li', { tekst: x }))) : null,
      h('p', { class: 'klein', tekst: HOTEL.prijzenTonen && k.prijs ? uit(k.prijs) : t('oda.fiyat') }),
      h('div', { class: 'knoppen' }, h('a', { class: 'knop vol', href: '#/oda/' + k.id, tekst: t('oda.gez') }), h('a', { class: 'knop lijn', href: '#/rezervasyon/oda/' + k.id, tekst: t('oda.sec') })))))
  );
  $('#cevreLijst').replaceChildren(...HOTEL.omgeving.map(o => h('li', {}, h('span', { tekst: uit(o.naam) }), h('span', { tekst: uit(o.afstand) }))));
  const adres = () => [h('strong', { tekst: HOTEL.naam + ' ' + HOTEL.ondertitel }), h('span', { tekst: a.wijk + ', ' + a.straat }), h('span', { tekst: a.post + ' ' + a.plaats }), h('span', { tekst: taal === 'tr' ? a.land : 'Türkiye' })];
  $('#adres').replaceChildren(...adres()); $('#voetAdres').replaceChildren(...adres().slice(1));
  $('#route').href = `https://www.openstreetmap.org/?mlat=${HOTEL.plek.lat}&mlon=${HOTEL.plek.lon}#map=18/${HOTEL.plek.lat}/${HOTEL.plek.lon}`;
  const c = HOTEL.contact, regels = [c.telefoon && h('a', { href: 'tel:' + c.telefoon.replace(/[^+\d]/g, ''), tekst: c.telefoon }), c.mail && h('a', { href: 'mailto:' + c.mail, tekst: c.mail }), c.instagram && h('a', { href: 'https://www.instagram.com/' + c.instagram, target: '_blank', rel: 'noopener noreferrer', tekst: '@' + c.instagram })].filter(Boolean);
  $('#voetContact').replaceChildren(...(regels.length ? regels : [h('span', { tekst: t('voet.bilgi') })]));
  $('#maker').hidden = !HOTEL.maker; if (HOTEL.maker) $('#maker').textContent = t('voet.maker', HOTEL.maker);
  const rs = $('#restoranSaat'); rs.hidden = !HOTEL.tijden.restaurant; if (HOTEL.tijden.restaurant) rs.textContent = t('restoran.saat') + ': ' + HOTEL.tijden.restaurant;
  const V = [[t('sss.q1'), t('sss.a1', adresRegel())], [t('sss.q2'), t('sss.a2')], [t('sss.q3'), t('sss.a3') + (HOTEL.boeken.manier === 'demo' ? ' ' + t('sss.a3demo') : '')], HOTEL.tijden.inchecken && HOTEL.tijden.uitchecken && [t('sss.q4'), t('sss.a4', HOTEL.tijden.inchecken, HOTEL.tijden.uitchecken)], [t('sss.q5'), t('sss.a5')]].filter(Boolean);
  $('#vragen').replaceChildren(...V.map(([q, a], i) => h('div', { class: 'vraag' }, h('h3', { style: 'all:unset;display:block' }, h('button', { type: 'button', 'aria-expanded': 'false', 'aria-controls': 'antw' + i, onclick: e => { const b = e.currentTarget, aan = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', aan); b.closest('.vraag').classList.toggle('open', aan); } }, h('span', { tekst: q }), h('i', { 'aria-hidden': 'true' }))), h('div', { class: 'antwoord', id: 'antw' + i, role: 'region' }, h('div', {}, h('p', { tekst: a }))))));
  $('#strook').replaceChildren(...GALERIJ.map(([n, ornek]) => h('figure', {}, h('img', { src: `beelden/galeri/${n}.jpg`, alt: t('g.' + n), loading: 'lazy', decoding: 'async', width: 1600, height: 900 }), ornek ? h('figcaption', { tekst: t('ornek') }) : null))); galTel();
  $('#extra').replaceChildren(...['aanbiedingen', 'beoordelingen', 'evenementen'].filter(b => HOTEL.blokken[b] && HOTEL[b].length).map(b => h('section', { class: 'vlak extra' }, h('div', { class: 'kop' }, h('h2', { tekst: t('blok.' + b) })), h('div', { class: 'kaarten' }, HOTEL[b].map(x => h('div', { class: 'kaart' }, h('h3', { tekst: uit(x.titel) }), h('p', { tekst: uit(x.tekst) })))))));
  $('#gegevens-hotel').textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Hotel', name: HOTEL.naam + ' ' + HOTEL.ondertitel, address: { '@type': 'PostalAddress', streetAddress: a.wijk + ', ' + a.straat, postalCode: a.post, addressLocality: 'Melikgazi', addressRegion: 'Kayseri', addressCountry: 'TR' }, geo: { '@type': 'GeoCoordinates', latitude: HOTEL.plek.lat, longitude: HOTEL.plek.lon }, ...(c.telefoon ? { telephone: c.telefoon } : {}) });
}

let tn = null, regie = null, modus = null, DELEN = [], staat = null, baanBeeld = null, wens = null, wensD = null, wensT = 0, avond = lees('aksam') !== '0';
const stilPad = d => 'beelden/stil/' + (d.beeld || d.ruimte + '-' + (d.stand ?? 0)) + '.jpg', stilBeeld = $$('#stil img'); let stilNr = 0;
function stil(d) { const src = stilPad(d), nu = stilBeeld[stilNr]; if (nu.getAttribute('src') === src) return; stilNr ^= 1; const n = stilBeeld[stilNr]; n.src = src; const aan = () => { n.classList.add('aan'); nu.classList.remove('aan'); }; n.decode ? n.decode().then(aan, aan) : aan(); zetMerk(!!d.ruimte, !!d.ruimte || ORNEK.has(d.beeld)); }
let haalt = 0, rij = Promise.resolve();
const kamerVan = id => tn?.KAMERS.find(k => k.id === id);
const metLijn = (ruimte, p) => { const k = kamerVan(ruimte); if (k && !k.af) { k.haast = true; lijf.classList.toggle('haalt', ++haalt > 0); p.finally(() => { k.af = true; lijf.classList.toggle('haalt', --haalt > 0); }); } return p; };
const toon = (d, o) => regie ? metLijn(d.ruimte, regie.naar(d.beeld || { ruimte: d.ruimte, stand: +d.stand || 0 }, o)) : (stil(d), Promise.resolve(true));
const alvast = L => { for (const d of L) { const k = d && kamerVan(d.ruimte); if (k && !k.klaar && !k.wacht) { k.wacht = true; rij = rij.then(() => tn.haalKamer(k)).then(() => { k.af = true; }, () => { }); } } };
let merkBinnen = null, merkOrnek = null, deelBeeld = null; const ORNEK = new Set(['hof', 'hofvloer', 'achter']);
function zetMerk(binnen, ornek = binnen) { if (binnen === merkBinnen && ornek === merkOrnek) return; merkBinnen = binnen; merkOrnek = ornek; lijf.classList.toggle('binnen', binnen); $('#merkOrnek').hidden = !ornek; $('#merkOsm').hidden = binnen; }

function meetDelen() { DELEN = $$('main .deel').map(el => ({ el, beeld: el.dataset.beeld, ruimte: el.dataset.ruimte, stand: el.dataset.stand, id: el.dataset.beeld || el.dataset.ruimte + '-' + el.dataset.stand, baan: !!el.dataset.beeld && !el.hasAttribute('data-blik'), // baan: de camera draait buiten om het gebouw en kan meeglijden met het scrollen
    rechts: el.classList.contains('rechts'), midden: el.offsetTop + el.offsetHeight / 2 })); let nav = ''; const N = $$('#balk nav a').map(a => a.hash.slice(1)); for (const d of DELEN) { const id = d.el.id || d.el.parentElement.id; if (N.includes(id)) nav = id; d.nav = nav; } }
const zacht = f => { const k = Math.max(0, Math.min(1, (f - .2) / .6)); return k * k * (3 - 2 * k); };
function volg() {
  if (modus || !DELEN.length) return;
  const c = scrollY + innerHeight / 2; let i = 0; while (i < DELEN.length - 1 && DELEN[i + 1].midden <= c) i++;
  const A = DELEN[i], B = DELEN[i + 1], f = B ? Math.max(0, Math.min(1, (c - A.midden) / (B.midden - A.midden))) : 0, glij = regie && !rustig && B && A.baan && B.baan;
  const d = glij || !B || f < .5 ? A : B, k = glij ? zacht(f) : 0, breed = innerWidth > 1000;
  deelBeeld = d.beeld || null; lijf.classList.toggle('deelrechts', d.rechts); for (const a of $$('#balk nav a')) a.setAttribute('aria-current', a.hash.slice(1) === d.nav);
  if (tn) tn.zetSchuif(!breed ? 0 : d.el.classList.contains('hero') ? .13 : d.beeld === 'kaart' || d.beeld === 'boven' ? (d.rechts ? -.16 : .16) : d.rechts ? -.13 : .13, false, breed ? 0 : d.beeld === 'kaart' ? .08 : .17);
  pinAan = !!regie && ((d.beeld === 'kaart' && k < .25) || (glij && B.beeld === 'kaart' && k > .9));
  regie?.zetDrijf(i === 0 && scrollY < 60); alvast([DELEN[i + 1], DELEN[i + 2], DELEN[i + 3]]);
  const sleutel = regie && d.baan && !rustig ? 'baan' : d.id;
  if (sleutel === staat) { clearTimeout(wensT); wens = null; if (regie && d.baan) { baanBeeld = d.beeld; regie.scrub(d.beeld, glij ? B.beeld : null, k); } return; }
  wensD = d; if (wens === sleutel) return; wens = sleutel; clearTimeout(wensT);
  wensT = setTimeout(async () => { const d = wensD; wens = null; const was = staat, wasB = baanBeeld, vlieg = regie && !rustig; staat = sleutel; if (d.baan) baanBeeld = d.beeld;
    if (vlieg && was === 'baan' && wasB === 'deur' && d.id === 'lobi-3') await metLijn('lobi', regie.wandel(BINNEN));
    else if (vlieg && was === 'lobi-3' && d.beeld === 'deur') await regie.wandel(BINNEN, true);
    else await toon(d, { hoe: 'los' }); volg(); }, staat === null ? 0 : 170);
}
let pinAan = false; const pin = $('#pin');
function naBeeld() { const bn = !!tn.open(); zetMerk(bn, bn || (modus === 'tur' ? halte >= 0 && HALTES[halte].d.beeld === 'hofvloer' : !modus && ORNEK.has(deelBeeld))); if (pinAan && !modus) { const p = regie.scherm([-1, 12, 0]); pin.hidden = false; pin.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-100%)`; pin.style.opacity = 1; } else if (!pin.hidden) { pin.style.opacity = 0; } stipNaBeeld(); }

let vorigeY = 0, wacht = false;
function opScroll() {
  if (wacht) return; wacht = true; requestAnimationFrame(() => {
    wacht = false; const y = scrollY; $('#balk').classList.toggle('weg', y > vorigeY && y > 140); vorigeY = y;
    lijf.classList.toggle('bovenaan', y < innerHeight * .55); lijf.classList.toggle('gescrold', y > 40); lijf.classList.toggle('dicht', $('#galeri').getBoundingClientRect().top < innerHeight * .2); volg();
  });
}
const kijker = new IntersectionObserver(L => { for (const e of L) if (e.isIntersecting) { e.target.classList.add('zicht'); kijker.unobserve(e.target); } }, { threshold: .3 });
const kijkAlles = () => { for (const e of $$('main .deel, main .vlak')) if (!e.classList.contains('zicht')) kijker.observe(e); };

const D2 = (ruimte, stand = 0) => ({ ruimte, stand });
const HALTES = [
  { id: 'sokak', d: { beeld: 'voordeur' }, stip: [-13.05, 2.1, -10.35] },
  { id: 'lobi', d: D2('lobi', 3), stip: [-4.87, 2.3, -6.5] },
  { id: 'restoran', d: D2('restaurant', 3) },
  { id: 'suit', d: D2('suite', 3) },
  { id: 'cift', d: D2('hofkamer', 2) },
  { id: 'aile', d: D2('aile', 3) },
  { id: 'avlu', d: { beeld: 'hofvloer' } },
  { id: 'disari', d: { beeld: 'slot' } }
];
const STAPPEN = [
  { van: HALTES[0].d, naar: HALTES[1].d, toon: ['lobi', 'hal'], deuren: ['vl', 'vr'], binnen: [[[-13.75, -11.05], null, 'hal'], [[-11.3, -9.9], 'hal', 'lobi']],
    P: [[-14.7, 2.25, -12.0, 44, 0], [-13.02, 2.2, -10.32, 36, 1], [-12.2, 2.17, -9.86, 25, 3], [-11.2, 2.17, -9.98, 17, 7]] },
  { van: HALTES[1].d, naar: HALTES[2].d, binnen: [[[-4.75, -6.05], 'lobi', null], [[10.1, -1.66], null, 'restaurant']],
    P: [[-8.2, 2.12, -9.3, 22, 6], [-5.9, 2.05, -7.55, 38, 0], [-4.85, 2.0, -6.15, 42, -2], [-3.3, 2.1, -4.9, 33, -4], [1.5, 2.45, -3.7, 20, -6], [6.5, 2.2, -2.4, 18, -4], [9.7, 1.82, -1.7, 28, -2], [10.9, 1.74, -1.6, 42, -3]] },
  { van: HALTES[2].d, naar: HALTES[3].d, deuren: ['d1', 'd2'], binnen: [[[10.1, 2.05], 'restaurant', null], [[-4.75, 6.25, -6.05], null, 'lobi'], [[-11.4, -7.2], 'lobi', 'suite']],
    P: [[12.75, 1.72, -.1, 90, -4], [12.3, 1.74, 1.3, 114, -3], [11.2, 1.76, 2.0, 134, -2], [10.1, 1.8, 2.05, 150, 0], [8.0, 2.1, 1.6, 168, 5], [3.5, 3.4, -.6, 193, 9], [-1.0, 4.9, -3.0, 205, 8], [-3.7, 5.95, -4.9, 209, 2],
      [-4.75, 6.25, -6.05, 208, -2], [-5.9, 6.05, -7.05, 200, -4], [-7.6, 5.92, -7.36, 190, -3], [-9.6, 5.9, -7.34, 182, -3], [-10.9, 5.9, -7.22, 176, -3], [-11.6, 5.9, -7.18, 168, -3], [-12.2, 5.91, -7.05, 156, -4]] },
  { van: HALTES[3].d, naar: HALTES[4].d, deuren: ['d1', 'd2'], eerst: .15, binnen: [[[-11.4, -7.2], 'suite', 'lobi'], [[-4.85, 6.28, -6.1], 'lobi', null], [[-.2, 6.22, -6.1], null, 'hofkamer']],
    P: [[-12.1, 5.91, -7.08, 148, -7], [-11.4, 5.9, -7.2, 157, -6], [-10.2, 5.9, -7.3, 170, -6], [-8.0, 5.92, -7.36, 188, -8], [-6.2, 6.0, -7.25, 202, -9], [-5.2, 6.15, -6.85, 212, -8], [-4.85, 6.28, -6.1, 221, -7],
      [-4.5, 6.5, -4.3, 238, -7], [-3.4, 6.75, -2.0, 256, -8], [-2.0, 6.8, -1.2, 264, -8], [-.8, 6.7, -2.0, 266, -8], [-.3, 6.45, -4.2, 258, -7], [-.2, 6.22, -6.1, 246, -6], [.02, 6.0, -6.95, 237, -8]] },
  { van: HALTES[4].d, naar: HALTES[5].d, binnen: [[[-.2, 6.22, -6.1], 'hofkamer', null], [[-10.5, 6.2, 2.08], null, 'aile']],
    P: [[.02, 6.0, -6.95, 232, -8], [-.2, 6.22, -6.1, 236, -6], [-.5, 6.5, -4.2, 236, -6], [-1.6, 6.7, -1.2, 228, -6], [-3.8, 6.7, 1.4, 214, -5], [-6.6, 6.5, 2.6, 202, -4], [-9.0, 6.3, 2.4, 196, -3], [-10.5, 6.2, 2.08, 196, -3], [-11.5, 6.05, 1.98, 202, -5]] },
  { van: HALTES[5].d, naar: HALTES[6].d, toon: ['aile'], binnen: [[[-10.5, 6.18, 2.08], 'aile', null]],
    P: [[-11.4, 6.05, 2.02, 208, -6], [-10.5, 6.18, 2.08, 204, -6], [-8.6, 6.0, 2.5, 202, -8], [-5.0, 4.9, 3.3, 206, -10], [-.5, 3.3, 3.9, 214, -6], [2.8, 2.2, 4.0, 224, 0]] },
  { van: HALTES[6].d, naar: HALTES[7].d, duur: 4.6, toon: ['aile'], kijkNaar: [-6, 3, -4], P: [[3.5, 8, 8], [-6, 18, 17], [-30, 23, 10], [-45, 25.5, -16]] }
];
const BINNEN = { ...STAPPEN[0], van: { beeld: 'deur' } };
let oto = false, otoT = 0;
function otoVolgende(ms) { clearTimeout(otoT); if (!oto || modus !== 'tur') return; otoT = setTimeout(() => { if (oto && modus === 'tur') location.hash = '#/tur/' + HALTES[halte >= HALTES.length - 1 ? 0 : halte + 1].id; }, ms); }
function zetOto(a) { oto = !!a; clearTimeout(otoT); const b = $('#turOto'), s = $('span', b); b.setAttribute('aria-pressed', oto); s.dataset.t = oto ? 'tur.dur' : 'tur.oto'; s.textContent = t(s.dataset.t); if (oto && !regie?.stand().onderweg) otoVolgende(700); }
let halte = -1, stipPunt = null; const stip = $('#stip');
async function naarHalte(i, vooruit) {
  const H = HALTES[i], was = halte; halte = i; stipPunt = null; clearTimeout(otoT); stip.classList.add('weg'); alvast(HALTES.map(h => h.d));
  $('#turTel').textContent = t('tur.durak', i + 1, HALTES.length); $('#turNaam').textContent = t('h.' + H.id); $('#turLijn').style.transform = `scaleX(${(i + 1) / HALTES.length})`; zetPaar($('#turGeri'), i === 0, $('#turIleri'), i === HALTES.length - 1);
  const stap = was === i - 1 ? STAPPEN[was] : was === i + 1 ? STAPPEN[i] : null;
  if (regie && stap && !rustig) { for (const id of stap.toon || []) { const k = kamerVan(id); if (k && !k.af) await metLijn(id, tn.haalKamer(k)); } if (halte !== i || modus !== 'tur') return; await regie.wandel(stap, was === i + 1); }
  else await toon(H.d, i === 0 && (was < 0 || was === HALTES.length - 1) ? { hoe: 'auto', duur: was < 0 ? 1.5 : 2.6 } : { hoe: 'los' });
  if (halte !== i || modus !== 'tur') return; const N = HALTES[i + 1]; stipPunt = regie && N ? H.stip || null : null; if (stipPunt) $('span', stip).textContent = t('h.' + N.id); tn?.wek();
  if (oto) { if (i === HALTES.length - 1) zetOto(false); else otoVolgende(2400); }
}
function stipNaBeeld() { if (modus !== 'tur' || !stipPunt) return; const p = regie.scherm(stipPunt), ok = p.voor && !regie.stand().onderweg; stip.hidden = false; stip.classList.toggle('weg', !ok); if (ok) stip.style.transform = `translate(${Math.max(76, Math.min(innerWidth - 76, p.x)).toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-50%)`; }

let galNr = 0;
function galTel() { const S = $('#strook'), F = $$('figure', S); if (!F.length) return; const m = S.scrollLeft + S.clientWidth / 2; let b = 0, d = 1e9; F.forEach((f, i) => { const e = Math.abs(f.offsetLeft + f.offsetWidth / 2 - m); if (e < d) { d = e; b = i; } }); galNr = b; $('#galTel').textContent = t('galeri.sayi', b + 1, F.length); zetPaar($('#galGeri'), b === 0, $('#galIleri'), b === F.length - 1); }
function zetPaar(a, aUit, b, bUit) { if (!aUit) a.disabled = false; if (!bUit) b.disabled = false; if (aUit) { if (document.activeElement === a && !bUit) b.focus({ preventScroll: true }); a.disabled = true; } if (bUit) { if (document.activeElement === b && !aUit) a.focus({ preventScroll: true }); b.disabled = true; } }
function galNaar(i) { const S = $('#strook'), F = $$('figure', S), f = F[Math.max(0, Math.min(F.length - 1, i))]; if (f) S.scrollTo({ left: f.offsetLeft - (S.clientWidth - f.offsetWidth) / 2, behavior: rustig ? 'auto' : 'smooth' }); }

let kijkKamer = null, kijkStand = 0;
async function bekijk(k) {
  kijkKamer = k; kijkStand = k.stand; $('#kijkNaam').textContent = uit(k.naam); $('#kijkKisi').textContent = t('kisi', k.personen); $('#kijkSec').href = '#/rezervasyon/oda/' + k.id;
  await toon(D2(k.ruimte, k.stand), { hoe: 'los' });
}

let terugNaar = null;
function zetModus(m) {
  if (m === modus) return; const was = modus; modus = m;
  if (m && !was) terugNaar = document.activeElement;
  for (const [id, x] of [['#turUi', 'tur'], ['#kijkUi', 'kijk']]) { const e = $(id); clearTimeout(e.wegT); e.inert = m !== x; if (m === x) { e.hidden = false; void e.offsetWidth; } else if (!e.hidden) e.wegT = setTimeout(() => { if (modus !== x) e.hidden = true; }, 720); }
  lijf.classList.toggle('modus', !!m); for (const x of ['tur', 'kijk', 'boek']) lijf.classList.toggle(x, m === x);
  html.classList.toggle('vastgezet', !!m); $('#balk').inert = !!m; $('#boek').inert = !!m;
  if (m !== 'tur') { halte = -1; stipPunt = null; }
  const vrij = m === 'tur' || m === 'kijk'; lijf.classList.toggle('vrij', vrij); regie?.zetVrij(vrij); if (m) { regie?.zetDrijf(false); pinAan = false; }
  if (m !== 'tur' && oto) zetOto(false);
  if (m !== 'boek') tn?.zetSchuif(0);
  if (!m) { halte = -1; stipPunt = null; staat = null; wens = null; clearTimeout(wensT); volg(); try { terugNaar?.focus({ preventScroll: true }); } catch { } }
  else if (vrij) setTimeout(() => $(m === 'tur' ? '#turIleri' : '#kijkGeri').focus({ preventScroll: true }), 60);
}
let boeken = null;
function route() {
  const hsh = location.hash, d = hsh.startsWith('#/') ? hsh.slice(2).split('/').filter(Boolean) : [];
  if (d[0] === 'tur') { const i = Math.max(0, HALTES.findIndex(x => x.id === d[1])), was = halte; boeken.sluit(); zetModus('tur'); if (i !== was) naarHalte(i, i > was); return; }
  if (d[0] === 'oda') { const k = HOTEL.kamers.find(x => x.id === d[1]); if (k) { boeken.sluit(); zetModus('kijk'); bekijk(k); return; } }
  if (d[0] === 'rezervasyon' || d[0] === 'masa') { zetModus('boek'); boeken.open(d[0] === 'masa' ? 'masa' : 'oda', d.slice(1)); return; }
  boeken.sluit(); zetModus(null);
  if (hsh.startsWith('#/')) history.replaceState(null, '', location.pathname + location.search);
}
const dicht = () => { history.pushState(null, '', location.pathname + location.search); route(); };

function zetTaal(n) { if (n === taal || !TALEN[n]) return; taal = n; bewaar('dil', n); const u = new URL(location.href); u.searchParams.set('dil', n); history.replaceState(history.state, '', u); vertaal(); bouw(); meetDelen(); kijkAlles(); boeken.opnieuw(); if (modus === 'tur' && halte >= 0) { $('#turTel').textContent = t('tur.durak', halte + 1, HALTES.length); $('#turNaam').textContent = t('h.' + HALTES[halte].id); } if (modus === 'kijk' && kijkKamer) { $('#kijkNaam').textContent = uit(kijkKamer.naam); $('#kijkKisi').textContent = t('kisi', kijkKamer.personen); } volg(); }
function zetAvond(a, direct) { avond = !!a; bewaar('aksam', avond ? '1' : '0'); lijf.classList.toggle('avond', avond); for (const b of $$('#licht button')) b.setAttribute('aria-pressed', (b.dataset.licht === '1') === avond); tn?.zetAvond(avond, direct); }

const zwakToestel = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4 || matchMedia('(max-width:760px)').matches;
async function start() {
  vertaal(); bouw(); zetAvond(avond, true); zetMerk(false);
  boeken = maakBoeken({ h, t, uit, HOTEL, taal: () => taal, camera: () => regie, toneel: () => tn, toon, metLijn, dicht, privacy: () => $('#gizlilik').showModal() });
  for (const b of $$('#taal button')) b.addEventListener('click', () => zetTaal(b.dataset.taal));
  for (const b of $$('#licht button')) b.addEventListener('click', () => zetAvond(b.dataset.licht === '1'));
  $('#gizlilikKnop').addEventListener('click', () => $('#gizlilik').showModal());
  $('#turIleri').addEventListener('click', () => { if (halte < HALTES.length - 1) location.hash = '#/tur/' + HALTES[halte + 1].id; });
  $('#turGeri').addEventListener('click', () => { if (halte > 0) location.hash = '#/tur/' + HALTES[halte - 1].id; });
  stip.addEventListener('click', () => $('#turIleri').click());
  $('#turOto').addEventListener('click', () => zetOto(!oto)); $('#doek').addEventListener('pointerdown', () => { if (oto) zetOto(false); });
  $('#galGeri').addEventListener('click', () => galNaar(galNr - 1)); $('#galIleri').addEventListener('click', () => galNaar(galNr + 1));
  { let w = false; $('#strook').addEventListener('scroll', () => { if (w) return; w = true; requestAnimationFrame(() => { w = false; galTel(); }); }, { passive: true }); }
  for (const b of [$('#turBitir'), $('#kijkGeri')]) b.addEventListener('click', e => { e.preventDefault(); dicht(); });
  $('#kijkAci').addEventListener('click', () => { if (!kijkKamer) return; const n = regie ? tn.KAMERS.find(k => k.id === kijkKamer.ruimte).standen.length : 3; kijkStand = (kijkStand + 1) % n; toon(D2(kijkKamer.ruimte, kijkStand)); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && modus && !$('#gizlilik').open) dicht(); });
  addEventListener('scroll', opScroll, { passive: true }); addEventListener('hashchange', route);
  addEventListener('resize', () => { meetDelen(); opScroll(); boeken.maat(); galTel(); });

  const kan = !vraag.has('stil') && (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2')); } catch { return false; } })();
  if (kan) try {
    const [{ maakToneel }, { maakRegie }] = await Promise.all([import('./toneel.js'), import('./regie.js')]);
    tn = await maakToneel($('#doek'), $('#overgang'), { meld: p => $('#laden .lijn i').style.transform = `scaleX(${p.toFixed(3)})`, zwak: zwakToestel, vast });
    regie = maakRegie(tn, { rustig }); tn.zetAvond(avond, true); regie.zet('hero'); tn.naBeeld(naBeeld);
    if (vast) window.hanvela = { tn, regie, HOTEL, HALTES, STAPPEN };
  } catch (e) { tn = regie = null; }
  if (!tn) { lijf.classList.add('stil'); $('#licht').hidden = true; $('#kijkAci').hidden = true; $('#laden .lijn i').style.transform = 'scaleX(1)'; }
  meetDelen(); kijkAlles(); opScroll(); route(); if (!modus) volg(); tn?.teken();
  if (tn && !zwakToestel && !vast) (async () => { for (const id of ['lobi', 'hofkamer', 'uc', 'aile', 'suite', 'restaurant']) { await new Promise(r => setTimeout(r, 1200)); alvast([{ ruimte: id }]); await rij; } })();
  lijf.classList.remove('laadt'); lijf.classList.add('klaar'); $('.hero').classList.add('zicht'); window.KLAAR = true;
  document.fonts?.ready.then(() => { meetDelen(); volg(); });
}
start();
