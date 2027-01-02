'use strict';
document.documentElement.classList.add('js');
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)], H = window.HOTEL;
const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;
const klem = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), zacht = (a, b, x) => { const k = klem((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = d => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = { pijl: ic('<path d="M5 12h14M13 6l6 6-6 6"/>'), links: ic('<path d="M15 6l-6 6 6 6"/>'), rechts: ic('<path d="M9 6l6 6-6 6"/>'), kruis: ic('<path d="M6 6l12 12M18 6L6 18"/>'), menu: ic('<path d="M4 8h16M4 16h16"/>'), min: ic('<path d="M6 12h12"/>'), plus: ic('<path d="M12 6v12M6 12h12"/>'), vink: ic('<path d="M5 12.5l4.5 4.5L19 7.5"/>'), boog: ic('<path d="M6 21V11a6 6 0 0112 0v10M3 21h18"/>') };
const foto = n => 'beelden/' + n + '.webp', klein = n => 'beelden/k/' + n + '.webp';

let taal = 'en';
try { taal = localStorage.getItem('hanvela-taal') || ''; } catch { taal = ''; }
if (taal !== 'tr' && taal !== 'en') taal = (navigator.language || '').toLowerCase().startsWith('tr') ? 'tr' : 'en';
const t = (k, ...a) => { const v = window.TEKST[taal][k]; return typeof v === 'function' ? v(...a) : v ?? k; }, L = o => o[taal];
const datum = d => new Intl.DateTimeFormat(taal === 'tr' ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(d);
function vul() {
  document.documentElement.lang = taal; document.title = t('meta.titel'); $('meta[name=description]').content = t('meta.tekst');
  for (const el of $$('[data-t]')) el.textContent = t(el.dataset.t);
  for (const el of $$('[data-t-label]')) el.setAttribute('aria-label', t(el.dataset.tLabel));
  for (const b of $$('[data-taal]')) b.setAttribute('aria-pressed', b.dataset.taal === taal);
  tekenBlokken(); if (blad) tekenBlad(true); meet();
}
function zetTaal(x) { if (x === taal) return; taal = x; try { localStorage.setItem('hanvela-taal', x); } catch { /* dan alleen voor dit bezoek */ } vul(); }

let getoond = false;
function tekenBlokken() {
  $('#kamers').innerHTML = H.kamers.map((k, i) => `<button class="kamer${getoond ? ' zie' : ''}" type="button" data-kamer="${k.id}" data-op style="--i:${i}"><span class="kamer-beeld"><img src="${klein(k.fotos[0][0])}" srcset="${klein(k.fotos[0][0])} 900w, ${foto(k.fotos[0][0])} 1920w" sizes="${i ? '(min-width:1100px) 30vw, (min-width:600px) 46vw, 92vw' : '(min-width:1100px) 40vw, 92vw'}" width="900" height="563" alt="" loading="lazy"><span class="ornek">${t('ornek')}</span></span><span class="kamer-tekst"><strong>${esc(L(k.naam))}</strong><span class="meta">${t('kisi', k.personen)} · ${t('oda.foto', k.fotos.length)}</span><span>${esc(L(k.kort))}</span><span class="lijn-link">${t('oda.gor')}${IC.pijl}</span></span></button>`).join('');
  $('#ruimtes').innerHTML = H.ruimtes.filter(r => r.id !== 'restoran').map((r, i) => `<button class="ruimte${getoond ? ' zie' : ''}" type="button" data-ruimte="${r.id}" data-op style="--i:${i}"><span class="boog"><img src="${klein(r.fotos[0][0])}" width="900" height="563" alt="" loading="lazy"><span class="ornek">${t('ornek')}</span></span><strong>${esc(L(r.naam))}</strong><span class="lijn-link">${t('ic.gor')}${IC.pijl}</span></button>`).join('');
  const adres = H.adres.map(esc).join('<br>'); $('#adres').innerHTML = adres; $('#adres2').innerHTML = adres;
  $('#kaart').href = `https://www.openstreetmap.org/?mlat=${H.plek[0]}&mlon=${H.plek[1]}#map=17/${H.plek[0]}/${H.plek[1]}`;
  $('#omgeving').innerHTML = H.omgeving.map(o => `<li>${esc(L(o.naam))}<span>${esc(L(o.afstand))}</span></li>`).join('');
  const open = $$('.sss-item.open').map(el => el.dataset.n);
  $('#sss').innerHTML = [1, 2, 3, 4, 5].map(n => `<div class="sss-item${open.includes('' + n) ? ' open' : ''}" data-n="${n}"><h3><button class="vraag" type="button" aria-expanded="${open.includes('' + n)}" aria-controls="antw${n}">${esc(t('sss.q' + n))}${IC.plus}</button></h3><div class="antw" id="antw${n}"><div><p>${esc(t('sss.a' + n, H.adres.slice(0, 2).join(', ')))}</p></div></div></div>`).join('');
  for (const el of $$('[data-op]:not(.zie)')) kijk.observe(el);
}
const kijk = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { e.target.classList.add('zie'); kijk.unobserve(e.target); getoond = true; } }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });

const kop = $('#kop'), reisEl = $('.reis'), doek = $('#doek'), ctx = doek.getContext('2d'), reisTekst = $('.reis-tekst'), reisSlot = $('.reis-slot'), venster = $('.venster'), vensterVast = $('.venster-vast');
const staand = innerHeight > innerWidth * 1.1, AANTAL = rustig ? 1 : staand ? 41 : 61, FRAMES = [];
let rTop = 0, rLen = 1, vTop = 0, vLen = 1, rDoel = 0, vDoel = 0, rp = 0, vp = 0, bezig = false, getekend = -1, vorigeO = -1, vorigeT = -1;
function maat() {
  const d = Math.min(devicePixelRatio || 1, 2), b = Math.round(doek.clientWidth * d), h = Math.round(doek.clientHeight * d);
  if (doek.width !== b || doek.height !== h) { doek.width = b; doek.height = h; getekend = -1; }
  meet();
}
function meet() {
  const h = innerHeight; rTop = reisEl.offsetTop; rLen = Math.max(1, reisEl.offsetHeight - h); vTop = venster.offsetTop - h * .3; vLen = Math.max(1, venster.offsetHeight - h * .7);
  rol();
}
function rol() {
  const y = scrollY; rDoel = klem((y - rTop) / rLen); vDoel = rustig ? 1 : klem((y - vTop) / vLen);
  kop.classList.toggle('vast', y > rTop + rLen + innerHeight - 96);
  if (!bezig) { bezig = true; requestAnimationFrame(lus); }
}
function lus() {
  const k = rustig ? 1 : .13; rp += (rDoel - rp) * k; vp += (vDoel - vp) * k;
  if (Math.abs(rDoel - rp) < .0004) rp = rDoel; if (Math.abs(vDoel - vp) < .0004) vp = vDoel;
  teken();
  if (rp !== rDoel || vp !== vDoel) requestAnimationFrame(lus); else bezig = false;
}
function teken() {
  let i = Math.round(rp * (AANTAL - 1)); while (i > 0 && !FRAMES[i]) i--;
  const im = FRAMES[i];
  if (im && i !== getekend) { const W = doek.width, Hh = doek.height, s = Math.max(W / im.naturalWidth, Hh / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s; ctx.drawImage(im, (W - w) / 2, (Hh - h) / 2, w, h); getekend = i; }
  const weg = zacht(.03, .2, rp); reisTekst.style.opacity = 1 - weg; reisTekst.style.transform = `translate3d(0,${(-rp * 96).toFixed(1)}px,0)`; reisTekst.style.visibility = weg >= 1 ? 'hidden' : '';
  reisSlot.style.opacity = rustig ? 0 : zacht(.84, .97, rp);
  const o = +zacht(0, .6, vp).toFixed(4), tk = +zacht(.64, .88, vp).toFixed(3);
  if (o !== vorigeO) { venster.style.setProperty('--o', o); vorigeO = o; }
  if (tk !== vorigeT) { venster.style.setProperty('--tk', tk); vensterVast.classList.toggle('klaar', tk > .6); vorigeT = tk; }
}
function laadFrames() {
  const voor = 'beelden/reis/' + (staand ? 'p' : 'l') + '-'; let volgende = 0;
  const een = () => { if (volgende >= AANTAL) return; const i = volgende++, im = new Image(); im.decoding = 'async';
    im.onload = () => { FRAMES[i] = im; if (i === 0 || Math.abs(i - Math.round(rp * (AANTAL - 1))) < 2) { getekend = -1; if (!bezig) { bezig = true; requestAnimationFrame(lus); } } een(); };
    im.onerror = een; im.src = voor + String(i).padStart(3, '0') + '.webp'; };
  een(); setTimeout(() => { een(); een(); een(); }, 300); // eerst het eerste beeld, dan drie tegelijk
}

function maakToneel(el) {
  el.innerHTML = `<div class="t-beeld"><img alt=""><img alt=""></div><span class="ornek boven"></span><button class="t-pijl links" type="button">${IC.links}</button><button class="t-pijl rechts" type="button">${IC.rechts}</button><div class="t-voet"><div class="t-rij" role="group"></div></div>`;
  const [a, b] = $$('.t-beeld img', el), rij = $('.t-rij', el), pijlen = $$('.t-pijl', el); let fotos = [], nr = 0, voor = null, beurt = 0, sleutel = '';
  const toon = i => { if (!fotos.length) return; nr = (i + fotos.length) % fotos.length; const f = fotos[nr], nieuw = voor === a ? b : a, oud = voor, mijn = ++beurt;
    const klaar = () => { if (mijn !== beurt) return; nieuw.classList.add('aan'); if (oud) oud.classList.remove('aan'); voor = nieuw; };
    nieuw.onload = klaar; nieuw.onerror = klaar; nieuw.alt = t('f.' + f[1]) + ', ' + t('ornek'); nieuw.src = foto(f[0]); if (nieuw.complete && nieuw.naturalWidth) klaar();
    $$('button', rij).forEach((k, j) => k.setAttribute('aria-current', j === nr));
    const k = rij.children[nr]; if (k) rij.scrollTo({ left: k.offsetLeft - rij.clientWidth / 2 + k.clientWidth / 2, behavior: rustig ? 'auto' : 'smooth' });
    if (fotos.length > 1) new Image().src = foto(fotos[(nr + 1) % fotos.length][0]); };
  rij.addEventListener('click', e => { const k = e.target.closest('[data-i]'); if (k) toon(+k.dataset.i); });
  pijlen[0].onclick = () => toon(nr - 1); pijlen[1].onclick = () => toon(nr + 1);
  let x0 = null; el.addEventListener('pointerdown', e => { x0 = e.target.closest('button') ? null : e.clientX; }); el.addEventListener('pointerup', e => { if (x0 !== null && Math.abs(e.clientX - x0) > 44) toon(nr + (e.clientX < x0 ? 1 : -1)); x0 = null; });
  return { stap: d => toon(nr + d), zet(lijst, naam) {
    $('.ornek', el).textContent = t('ornek'); pijlen[0].setAttribute('aria-label', t('foto.geri')); pijlen[1].setAttribute('aria-label', t('foto.ileri')); rij.setAttribute('aria-label', t('foto.rij'));
    const zelfde = sleutel === naam; sleutel = naam; fotos = lijst; for (const p of pijlen) p.hidden = lijst.length < 2;
    rij.innerHTML = lijst.length < 2 ? '' : lijst.map((f, j) => `<button type="button" class="t-duim" data-i="${j}"><img src="${klein(f[0])}" width="96" height="64" alt="" loading="lazy"><span>${esc(t('f.' + f[1]))}</span></button>`).join('');
    if (zelfde) $$('button', rij).forEach((k, j) => k.setAttribute('aria-current', j === nr)); else toon(0); } };
}

const bladEl = $('#blad'), inhoud = $('#blad-inhoud'), voet = $('#blad-voet'), TN = maakToneel($('#toneel')), lagen = [];
const vandaag = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; }, DAG = 864e5;
const nieuw = () => ({ stap: 0, van: null, tot: null, maand: null, vol: 2, kind: 0, kamer: null, aantal: 1, ad: '', tel: '', mail: '', not: '', kvkk: false, klaar: false, fout: {} });
let blad = null, S = nieuw(), terug = null;
const kamerVan = id => H.kamers.find(k => k.id === id), gasten = () => S.vol + S.kind, minKamers = k => Math.ceil(gasten() / k.personen), nachten = () => S.van && S.tot ? Math.round((S.tot - S.van) / DAG) : 0;
const optie = (o, aan, extra = '') => `<button type="button" class="optie" role="radio" aria-checked="${aan}" data-kies="${o.id}" data-f="k-${o.id}"><img src="${klein(o.fotos[0][0])}" width="104" height="72" alt="" loading="lazy"><span><strong>${esc(L(o.naam))}</strong>${o.personen ? `<span class="meta">${t('kisi', o.personen)}</span>` : ''}${extra}</span><i aria-hidden="true">${IC.vink}</i></button>`;
const teller = (naam, sleutel, min, max) => `<div class="tel"><span id="tel-${sleutel}">${naam}</span><div role="group" aria-labelledby="tel-${sleutel}"><button class="rond" type="button" data-tel="${sleutel}" data-d="-1" data-f="${sleutel}-" aria-label="${t('b.azalt')}" ${S[sleutel] <= min ? 'disabled' : ''}>${IC.min}</button><output aria-live="polite">${S[sleutel]}</output><button class="rond" type="button" data-tel="${sleutel}" data-d="1" data-f="${sleutel}+" aria-label="${t('b.artir')}" ${S[sleutel] >= max ? 'disabled' : ''}>${IC.plus}</button></div></div>`;
const veld = (sleutel, soort, auto, extra = '') => `<label class="veld${S.fout[sleutel] ? ' mis' : ''}"><span>${t('b.' + sleutel)}</span>${soort === 'tekst' ? `<textarea data-veld="${sleutel}" data-f="v-${sleutel}">${esc(S[sleutel])}</textarea>` : `<input type="${soort}" data-veld="${sleutel}" data-f="v-${sleutel}" value="${esc(S[sleutel])}" autocomplete="${auto}" ${extra}${S.fout[sleutel] ? ` aria-invalid="true" aria-describedby="f-${sleutel}"` : ''}>`}${S.fout[sleutel] ? `<p class="fout" id="f-${sleutel}">${t(S.fout[sleutel])}</p>` : ''}</label>`;

function kalender() {
  const nu = vandaag(), m = S.maand || (S.maand = new Date((S.van || nu).getFullYear(), (S.van || nu).getMonth(), 1)), eerste = (m.getDay() + 6) % 7, dagen = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
  const naam = new Intl.DateTimeFormat(taal === 'tr' ? 'tr-TR' : 'en-GB', { month: 'long', year: 'numeric' }).format(m), wd = new Intl.DateTimeFormat(taal === 'tr' ? 'tr-TR' : 'en-GB', { weekday: 'short' });
  let h = `<div class="kal-kop"><button class="rond" type="button" data-maand="-1" data-f="m-" aria-label="${t('b.oncekiAy')}" ${m <= new Date(nu.getFullYear(), nu.getMonth(), 1) ? 'disabled' : ''}>${IC.links}</button><strong aria-live="polite">${naam}</strong><button class="rond" type="button" data-maand="1" data-f="m+" aria-label="${t('b.sonrakiAy')}">${IC.rechts}</button></div><div class="kal-raster">`;
  for (let i = 0; i < 7; i++) h += `<span>${wd.format(new Date(2024, 0, 1 + i))}</span>`;
  for (let i = 0; i < eerste; i++) h += '<i></i>';
  for (let n = 1; n <= dagen; n++) { const d = new Date(m.getFullYear(), m.getMonth(), n), ts = d.getTime(), van = S.van && ts === S.van.getTime(), tot = S.tot && ts === S.tot.getTime();
    const cls = (van ? ' van' + (S.tot ? '' : ' los') : '') + (tot ? ' tot' : '') + (S.van && S.tot && d > S.van && d < S.tot ? ' in' : '') + (ts === nu.getTime() ? ' nu' : '');
    h += `<button type="button" class="kd${cls}" data-dag="${ts}" data-f="d${ts}" aria-label="${datum(d)}" aria-pressed="${!!(van || tot)}" ${d < nu ? 'disabled' : ''}>${n}</button>`; }
  return h + '</div>';
}
const stappen = [
  () => `<div class="veld-rij"><div class="dag${S.van ? '' : ' leeg'}"><span>${t('b.giris')}</span><strong>${S.van ? datum(S.van) : t('b.sec')}</strong></div><div class="dag${S.tot ? '' : ' leeg'}"><span>${t('b.cikis')}</span><strong>${S.tot ? datum(S.tot) : t('b.sec')}</strong></div></div><div class="kal">${kalender()}</div><p class="nachten">${nachten() ? t('b.gece', nachten()) : ''}</p><p class="fout" role="alert">${S.fout.tarih ? t(S.fout.tarih) : ''}</p>${teller(t('b.yetiskin'), 'vol', 1, 8)}${teller(t('b.cocuk'), 'kind', 0, 6)}`,
  () => { const k = kamerVan(S.kamer); return `<h3>${t('b.odaSor')}</h3><div role="radiogroup" aria-label="${t('b.odaSor')}">${H.kamers.map(o => optie(o, o.id === S.kamer, minKamers(o) > 1 ? `<span class="nood">${t('b.gerek', minKamers(o))}</span>` : '')).join('')}</div><p class="fout" role="alert">${S.fout.oda ? t(S.fout.oda) : ''}</p>${k ? teller(t('b.adet'), 'aantal', minKamers(k), 8) : ''}<p class="klein">${t('oda.fiyat')}</p>`; },
  () => `${veld('ad', 'text', 'name')}${veld('tel', 'tel', 'tel', 'inputmode="tel"')}${veld('mail', 'email', 'email', 'inputmode="email"')}${veld('not', 'tekst')}<label class="vink"><input type="checkbox" data-veld="kvkk" data-f="v-kvkk" ${S.kvkk ? 'checked' : ''}><i aria-hidden="true">${IC.vink}</i><span>${t('b.kvkk')}</span></label><p class="fout" role="alert">${S.fout.kvkk ? t(S.fout.kvkk) : ''}</p>`,
  () => { const k = kamerVan(S.kamer), rij = (naam, waarde, naar) => `<div><dt>${naam}</dt><dd>${waarde}</dd><button class="lijn-link" type="button" data-naar="${naar}" data-f="n${naar}-${naam}">${t('b.degistir')}</button></div>`;
    return `<dl class="ozet">${rij(t('b.tarihler'), `${datum(S.van)} – ${datum(S.tot)}<br>${t('b.gece', nachten())}`, 0)}${rij(t('b.misafir'), t('b.yc', S.vol, S.kind), 0)}${rij(t('b.oda'), esc(t('b.kere', S.aantal, L(k.naam))), 1)}${rij(t('b.iletisim'), [S.ad, S.tel, S.mail].map(esc).join('<br>'), 2)}</dl><div class="melding"><strong>${t('b.demoT')}</strong>${t('b.demoP')}</div>`; }
];
function tekenBlad(zelfdePlek) {
  const focus = document.activeElement?.dataset?.f, schuif = zelfdePlek ? inhoud.scrollTop : 0;
  $('#blad-sluit').innerHTML = IC.kruis;
  if (blad.soort === 'kijk') {
    const lijst = blad.wat === 'kamer' ? H.kamers : H.ruimtes, o = lijst.find(x => x.id === blad.id);
    $('#blad-titel').textContent = L(o.naam); $('#blad-stap').textContent = o.personen ? t('kisi', o.personen) : ''; $('.blad-voortgang').hidden = true;
    TN.zet(o.fotos, blad.wat + o.id + taal);
    inhoud.innerHTML = (o.kort ? `<p class="groot">${esc(L(o.kort))}</p><p class="klein">${t('oda.fiyat')}</p>` : '') + `<h3 class="lijst-kop" style="margin:${o.kort ? 32 : 0}px 0 12px">${t(blad.wat === 'kamer' ? 'odalar.t' : 'ic.t')}</h3><div role="radiogroup">${lijst.map(x => optie(x, x.id === o.id)).join('')}</div>`;
    voet.innerHTML = `<span></span><button class="knop vol" type="button" data-boek="${blad.wat === 'kamer' ? o.id : ''}" data-f="boek">${t(blad.wat === 'kamer' ? 'oda.sec' : 'hero.boek')}</button>`;
  } else {
    const k = kamerVan(S.kamer); $('#blad-titel').textContent = t('b.titel'); $('.blad-voortgang').hidden = false;
    if (S.klaar) {
      $('#blad-stap').textContent = ''; $('#blad-balk').style.setProperty('--v', 1); TN.zet(H.ruimtes.find(r => r.id === 'avlu').fotos, 'avlu' + taal);
      inhoud.innerHTML = `<div class="klaar-kop"><i aria-hidden="true">${IC.vink}</i><h3 tabindex="-1" data-f="klaar">${t('b.tamamT')}</h3></div><div class="melding"><strong>${t('b.demoT')}</strong>${t('b.demoP')}</div><div class="turkaart"><h4>${t('b.turT')}</h4><p>${t('b.turP')}</p><button class="knop licht" type="button" data-tur data-f="tur">${t('b.tur')}${IC.pijl}</button></div>`;
      voet.innerHTML = `<span></span><button class="knop rand" type="button" data-sluit data-f="site">${t('b.site')}</button>`;
    } else {
      $('#blad-stap').textContent = t('b.adim', S.stap + 1, 4) + ' · ' + t('b.s')[S.stap]; $('#blad-balk').style.setProperty('--v', (S.stap + 1) / 4);
      if (S.stap > 0 && k) TN.zet(k.fotos, 'kamer' + k.id + taal); else TN.zet(H.otel, 'otel' + taal);
      inhoud.innerHTML = stappen[S.stap]();
      voet.innerHTML = (S.stap ? `<button class="knop rand" type="button" data-stap="-1" data-f="geri">${t('b.geri')}</button>` : '<span></span>') + `<button class="knop vol" type="button" data-stap="1" data-f="devam">${t(S.stap === 3 ? 'b.gonder' : 'b.devam')}</button>`;
    }
  }
  inhoud.scrollTop = schuif; const f = focus && $(`[data-f="${CSS.escape(focus)}"]`, bladEl); if (f && !f.disabled) f.focus({ preventScroll: true });
}
function controle() {
  S.fout = {};
  if (S.stap === 0 && !(S.van && S.tot)) S.fout.tarih = 'b.hataTarih';
  if (S.stap === 1 && !S.kamer) S.fout.oda = 'b.hataOda';
  if (S.stap === 2) { if (S.ad.trim().length < 3) S.fout.ad = 'b.hataAd'; if (!/^[+0-9 ()\-]{7,20}$/.test(S.tel.trim())) S.fout.tel = 'b.hataTel'; if (!/^\S+@\S+\.\S{2,}$/.test(S.mail.trim())) S.fout.mail = 'b.hataMail'; if (!S.kvkk) S.fout.kvkk = 'b.hataKvkk'; }
  return !Object.keys(S.fout).length;
}
function naarStap(n) { S.stap = n; S.fout = {}; tekenBlad(); inhoud.scrollTop = 0; ($('#blad-titel')).focus?.(); }
function openLaag(naam) { lagen.push(naam); history.pushState({ laag: lagen.length }, ''); document.documentElement.classList.add('slot'); }
const sluit = () => history.back();
function openBlad(nieuwBlad) {
  const was = !!blad; blad = nieuwBlad; tekenBlad();
  if (was) { inhoud.scrollTop = 0; return; }
  terug = document.activeElement; bladEl.hidden = false; openLaag('blad'); requestAnimationFrame(() => requestAnimationFrame(() => bladEl.classList.add('in'))); $('#blad-sluit').focus({ preventScroll: true });
}
function dichtBlad() { bladEl.classList.remove('in'); const klaar = S.klaar; blad = null; setTimeout(() => { if (!blad) bladEl.hidden = true; }, 360); if (klaar) S = nieuw(); terug?.focus?.({ preventScroll: true }); }
function openTur() { const el = $('#turblad'); $('#tur-doos').innerHTML = `<iframe src="${H.tour}?dil=${taal}" title="${esc(t('tur.t'))}" allow="fullscreen"></iframe>`; el.hidden = false; openLaag('tur'); el._terug = document.activeElement; $('#tur-sluit').focus(); }
function dichtTur() { const el = $('#turblad'); el.hidden = true; $('#tur-doos').innerHTML = ''; el._terug?.focus?.({ preventScroll: true }); }
addEventListener('popstate', () => { const n = lagen.pop(); if (n === 'tur') dichtTur(); else if (n === 'blad') dichtBlad(); if (!lagen.length) document.documentElement.classList.remove('slot'); });

const menu = aan => { kop.classList.toggle('open', aan); $('#menuknop').setAttribute('aria-expanded', aan); $('#menuknop').innerHTML = aan ? IC.kruis : IC.menu; };
document.addEventListener('click', e => {
  const k = s => e.target.closest(s); let el;
  if ((el = k('[data-taal]'))) return zetTaal(el.dataset.taal);
  if (k('#menuknop')) return menu(!kop.classList.contains('open'));
  if (k('#nav a')) menu(false);
  if ((el = k('.vraag'))) { const open = el.closest('.sss-item').classList.toggle('open'); return el.setAttribute('aria-expanded', open); }
  if (k('#blad-sluit') || k('[data-sluit]') || k('#tur-sluit')) return sluit();
  if (k('[data-tur]')) return openTur();
  if ((el = k('[data-boek]'))) { menu(false); if (S.klaar) S = nieuw(); if (el.dataset.boek) { S.kamer = el.dataset.boek; S.aantal = Math.max(S.aantal, minKamers(kamerVan(S.kamer))); } S.stap = 0; S.fout = {}; return openBlad({ soort: 'boek' }); }
  if ((el = k('[data-kamer]'))) return openBlad({ soort: 'kijk', wat: 'kamer', id: el.dataset.kamer });
  if ((el = k('[data-ruimte]'))) return openBlad({ soort: 'kijk', wat: 'ruimte', id: el.dataset.ruimte });
  if (!blad) return;
  if ((el = k('[data-kies]'))) { if (blad.soort === 'kijk') blad.id = el.dataset.kies; else { S.kamer = el.dataset.kies; S.aantal = Math.max(1, minKamers(kamerVan(S.kamer))); S.fout = {}; } return tekenBlad(true); }
  if ((el = k('[data-dag]'))) { const d = new Date(+el.dataset.dag); if (!S.van || S.tot || d <= S.van) { S.van = d; S.tot = null; } else S.tot = d; S.fout = {}; return tekenBlad(true); }
  if ((el = k('[data-maand]'))) { S.maand = new Date(S.maand.getFullYear(), S.maand.getMonth() + +el.dataset.maand, 1); return tekenBlad(true); }
  if ((el = k('[data-tel]'))) { const s = el.dataset.tel; S[s] += +el.dataset.d; const kk = kamerVan(S.kamer); if (kk) S.aantal = Math.max(S.aantal, minKamers(kk)); tekenBlad(true); const f = $(`[data-f="${s}${+el.dataset.d > 0 ? '+' : '-'}"]`, bladEl); return (f && !f.disabled ? f : $(`[data-tel="${s}"]:not([disabled])`, bladEl))?.focus(); }
  if ((el = k('[data-naar]'))) return naarStap(+el.dataset.naar);
  if ((el = k('[data-stap]'))) {
    if (el.dataset.stap === '-1') return naarStap(S.stap - 1);
    if (!controle()) { tekenBlad(true); const f = $('[aria-invalid], .fout:not(:empty)', inhoud); f?.scrollIntoView({ block: 'center', behavior: rustig ? 'auto' : 'smooth' }); if (f?.matches('input')) f.focus(); return; }
    if (S.stap < 3) return naarStap(S.stap + 1);
    S.klaar = true; tekenBlad(); inhoud.scrollTop = 0; $('[data-f="klaar"]', bladEl)?.focus(); // demo: er wordt niets verstuurd of bewaard
  }
});
inhoud.addEventListener('input', e => { const v = e.target.dataset.veld; if (v) S[v] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; });
addEventListener('keydown', e => {
  const boven = lagen[lagen.length - 1]; if (!boven) { if (e.key === 'Escape') menu(false); return; }
  const el = boven === 'tur' ? $('#turblad') : bladEl;
  if (e.key === 'Escape') { e.preventDefault(); sluit(); }
  else if (e.key === 'Tab') { const f = $$('button:not([disabled]),a[href],input,textarea,iframe,[tabindex="-1"]', el).filter(x => x.offsetParent !== null && x.tabIndex !== -1 || x.tagName === 'IFRAME'); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
  else if (boven === 'blad' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) TN.stap(e.key === 'ArrowLeft' ? -1 : 1);
});

$('#blad-titel').tabIndex = -1;
for (const el of $$('.lijn-link, [data-tur], #kaart')) el.insertAdjacentHTML('beforeend', IC.pijl);
menu(false); vul(); maat(); laadFrames();
addEventListener('scroll', rol, { passive: true }); addEventListener('resize', maat); addEventListener('load', meet);
