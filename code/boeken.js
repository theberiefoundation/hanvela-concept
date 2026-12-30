const $ = s => document.querySelector(s);
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'), vanIso = s => { const [j, m, d] = s.split('-').map(Number); return new Date(j, m - 1, d); };

export function maakBoeken({ h, t, uit, HOTEL, taal, camera, toneel, toon, metLijn, dicht, privacy }) {
  const P = $('#paneel'), IN = $('#paneelInhoud'), VOET = $('#paneelVoet'), TITEL = $('#paneelTitel'), ADIM = $('#paneelAdim');
  const leeg = () => ({ giris: null, cikis: null, yetiskin: 2, cocuk: 0, oda: null, vooraf: false, adet: 1, gun: null, saat: 38, kisi: 2, ad: '', tel: '', mail: '', not: '', kvkk: false, verstuurd: null });
  let S = leeg(), soort = 'oda', stap = null, open = false, maand = null, fouten = {}, melding = '', sluitT = 0, beurt = 0;
  const kamer = id => HOTEL.kamers.find(k => k.id === id), gasten = () => S.yetiskin + S.cocuk, nodig = k => Math.ceil(gasten() / k.personen);
  const STAPPEN = { oda: ['tarih', 'oda', 'adet', 'bilgi', 'ozet'], masa: ['tarih', 'bilgi', 'ozet'] };
  const pad = s => (soort === 'masa' ? '#/masa' : '#/rezervasyon') + (s === 'tarih' ? '' : s === 'toon' ? '/oda/' + S.oda : '/' + s);
  const ga = (s, vervang) => { const u = pad(s); if (vervang) location.replace(u); else location.hash = u; };
  const datum = s => new Intl.DateTimeFormat(taal(), { day: 'numeric', month: 'long', year: 'numeric' }).format(vanIso(s)), nachten = () => S.giris && S.cikis ? Math.round((vanIso(S.cikis) - vanIso(S.giris)) / 864e5) : 0;
  const tijd = n => String(n >> 1).padStart(2, '0') + ':' + (n & 1 ? '30' : '00');
  const geldig = () => { const f = {}; if (S.ad.trim().length < 3) f.ad = t('b.hataAd'); const c = S.tel.replace(/\D/g, '').length; if (c < 10 || c > 15) f.tel = t('b.hataTel'); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(S.mail.trim())) f.mail = t('b.hataMail'); if (!S.kvkk) f.kvkk = t('b.hataKvkk'); return f; };
  function magNaar(s) {
    const data = soort === 'masa' ? !!S.gun : !!(S.giris && S.cikis); if (s === 'tarih') return s; if (!data) return 'tarih';
    if (soort === 'oda') { if (s === 'oda' || s === 'toon') return s; if (!kamer(S.oda)) return 'oda'; if (s === 'adet') return s; }
    if (s === 'bilgi') return s; if (Object.keys(geldig()).length) return 'bilgi'; if (s === 'ozet') return s; return S.verstuurd ? 'tamam' : 'ozet';
  }

  const knop = (tekst, klik, soortKnop = 'vol', eig = {}) => h('button', { type: 'button', class: 'knop ' + soortKnop, onclick: klik, tekst, ...eig });
  function teller(label, veld, van, tot, toonWaarde = v => v, na) {
    const waarde = h('output', { tekst: toonWaarde(S[veld]), 'aria-live': 'polite' }), min = h('button', { type: 'button', class: 'rond', 'aria-label': label + ': ' + t('b.azalt') }, h('span', { 'aria-hidden': 'true', tekst: '−' })), plus = h('button', { type: 'button', class: 'rond', 'aria-label': label + ': ' + t('b.artir') }, h('span', { 'aria-hidden': 'true', tekst: '+' }));
    const zet = d => { S[veld] = Math.max(van, Math.min(tot, S[veld] + d)); waarde.textContent = toonWaarde(S[veld]); const a = S[veld] <= van, b = S[veld] >= tot; if (!a) min.disabled = false; if (!b) plus.disabled = false; if (a) { if (document.activeElement === min && !b) plus.focus(); min.disabled = true; } if (b) { if (document.activeElement === plus && !a) min.focus(); plus.disabled = true; } na?.(); };
    min.onclick = () => zet(-1); plus.onclick = () => zet(1); zet(0);
    return h('div', { class: 'teller', role: 'group', 'aria-label': label }, h('span', { class: 'label', tekst: label }), h('div', { class: 'stuur' }, min, waarde, plus));
  }
  function kalender(bereik, na) {
    const vandaag = new Date(); vandaag.setHours(0, 0, 0, 0); const eind = new Date(vandaag.getFullYear(), vandaag.getMonth() + 18, 1), doos = h('div', { class: 'kalender' });
    maand ||= vanIso((bereik ? S.giris : S.gun) || iso(vandaag)); maand = new Date(maand.getFullYear(), maand.getMonth(), 1);
    function teken(focusDag) {
      const j = maand.getFullYear(), m = maand.getMonth(), dagen = new Date(j, m + 1, 0).getDate(), eerste = (new Date(j, m, 1).getDay() + 6) % 7, naam = new Intl.DateTimeFormat(taal(), { month: 'long', year: 'numeric' }).format(maand);
      const vorige = h('button', { type: 'button', class: 'rond', 'aria-label': t('b.oncekiAy'), onclick: () => { maand = new Date(j, m - 1, 1); teken('v'); } }, pijl(0)), volgende = h('button', { type: 'button', class: 'rond', 'aria-label': t('b.sonrakiAy'), onclick: () => { maand = new Date(j, m + 1, 1); teken('n'); } }, pijl(1));
      vorige.disabled = j === vandaag.getFullYear() && m === vandaag.getMonth(); volgende.disabled = new Date(j, m + 1, 1) >= eind;
      const week = [...Array(7)].map((_, i) => h('span', { 'aria-hidden': 'true', tekst: new Intl.DateTimeFormat(taal(), { weekday: 'short' }).format(new Date(2024, 0, i + 1)) })), vak = [...Array(eerste)].map(() => h('span'));
      for (let d = 1; d <= dagen; d++) {
        const dt = new Date(j, m, d), s = iso(dt), a = bereik ? S.giris : S.gun, b = bereik ? S.cikis : null, begin = s === a, einde = s === b, tussen = a && b && s > a && s < b;
        vak.push(h('button', { type: 'button', class: 'dag' + (begin ? ' begin' : '') + (einde ? ' einde' : '') + (tussen ? ' tussen' : '') + (begin && b ? ' heeft' : ''), 'data-dag': d, 'aria-label': datum(s) + (begin && bereik ? ', ' + t('b.giris') : einde ? ', ' + t('b.cikis') : ''), 'aria-pressed': begin || einde ? 'true' : 'false', disabled: dt < vandaag, tabindex: -1, tekst: d, onclick: () => { if (!bereik) S.gun = s; else if (!S.giris || S.cikis || s <= S.giris) { S.giris = s; S.cikis = null; } else S.cikis = s; teken(d); na(); } }));
      }
      const rooster = h('div', { class: 'rooster' }, vak), aan = [...rooster.querySelectorAll('.dag:not(:disabled)')], eersteFocus = aan.find(x => x.getAttribute('aria-pressed') === 'true') || aan[0]; if (eersteFocus) eersteFocus.tabIndex = 0;
      rooster.addEventListener('keydown', e => { const stapje = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (!stapje || !e.target.dataset.dag) return; e.preventDefault(); const doel = rooster.querySelector(`.dag[data-dag="${+e.target.dataset.dag + stapje}"]:not(:disabled)`); if (doel) { for (const x of aan) x.tabIndex = -1; doel.tabIndex = 0; doel.focus(); } else if (+e.target.dataset.dag + stapje > dagen && !volgende.disabled) { maand = new Date(j, m + 1, 1); teken(1); } });
      doos.replaceChildren(h('div', { class: 'maand' }, vorige, h('p', { 'aria-live': 'polite', tekst: naam }), volgende), h('div', { class: 'week' }, week), rooster);
      if (focusDag === 'v' || focusDag === 'n') { const k = focusDag === 'v' ? vorige : volgende, o = focusDag === 'v' ? volgende : vorige; (k.disabled ? o : k).focus(); }
      else if (focusDag) (rooster.querySelector(`.dag[data-dag="${focusDag}"]:not(:disabled)`) || aan[0])?.focus();
    }
    teken(); return doos;
  }
  const pijl = r => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', r ? 'M9.5 5.5 16 12l-6.5 6.5' : 'M14.5 5.5 8 12l6.5 6.5'); s.append(p); return s; };
  function veld(naam, soortVeld, eig = {}) {
    const id = 'v-' + naam, fout = h('p', { class: 'fout', id: id + '-fout', role: 'alert', tekst: fouten[naam] || '' });
    const inv = h(soortVeld === 'tekstvak' ? 'textarea' : 'input', { id, name: naam, type: soortVeld === 'tekstvak' ? null : soortVeld, rows: soortVeld === 'tekstvak' ? 3 : null, 'aria-describedby': id + '-fout', 'aria-invalid': fouten[naam] ? 'true' : null, ...eig });
    inv.value = S[naam]; inv.addEventListener('input', () => { S[naam] = inv.value; if (fouten[naam]) { delete fouten[naam]; fout.textContent = ''; inv.removeAttribute('aria-invalid'); } });
    return h('div', { class: 'veld' }, h('label', { for: id, tekst: t('b.' + naam) }), inv, fout);
  }
  const rij = (label, waarde, naar) => h('div', { class: 'rij' }, h('dt', { tekst: label }), h('dd', {}, [].concat(waarde).map(w => h('span', { tekst: w }))), naar ? h('button', { type: 'button', class: 'tekstknop', 'aria-label': t('b.degistir') + ': ' + label, tekst: t('b.degistir'), onclick: () => ga(naar) }) : null);

  const STAP = {
    tarih() {
      const meld = h('p', { class: 'fout', role: 'alert' });
      if (soort === 'masa') {
        const gekozen = h('p', { class: 'gekozen', tekst: S.gun ? datum(S.gun) : t('b.sec') });
        IN.append(gekozen, kalender(false, () => { gekozen.textContent = datum(S.gun); meld.textContent = ''; }), teller(t('b.saat'), 'saat', 14, 47, tijd), teller(t('b.kisiSayi'), 'kisi', 1, 20), h('p', { class: 'klein', tekst: t('b.saatNot') }), meld);
        VOET.append(knop(t('b.devam'), () => S.gun ? ga('bilgi') : meld.textContent = t('b.hataGun')));
      } else {
        const g = h('strong', {}), c = h('strong', {}), n = h('p', { class: 'klein', 'aria-live': 'polite' }), bij = () => { g.textContent = S.giris ? datum(S.giris) : t('b.sec'); c.textContent = S.cikis ? datum(S.cikis) : t('b.sec'); n.textContent = nachten() ? t('b.gece', nachten()) : ''; meld.textContent = ''; }; bij();
        IN.append(h('div', { class: 'duo' }, h('p', {}, h('span', { tekst: t('b.giris') }), g), h('p', {}, h('span', { tekst: t('b.cikis') }), c)), kalender(true, bij), n, teller(t('b.yetiskin'), 'yetiskin', 1, 12), teller(t('b.cocuk'), 'cocuk', 0, 8), meld);
        VOET.append(knop(t('b.devam'), () => S.giris && S.cikis ? ga(S.vooraf && kamer(S.oda) ? 'adet' : 'oda') : meld.textContent = t('b.hataTarih')));
      }
    },
    oda() {
      const K = [...HOTEL.kamers].sort((a, b) => (nodig(a) > 1) - (nodig(b) > 1));
      IN.append(h('p', { class: 'vraagregel', tekst: t('b.odaSor') }), h('div', { class: 'kaarten' }, K.map(k => h('button', { type: 'button', class: 'odakaart' + (k.id === S.oda ? ' gekozen' : ''), onclick: () => { S.oda = k.id; S.vooraf = false; ga('toon'); } },
        h('span', { class: 'beeld' }, h('img', { src: `beelden/stil/${k.ruimte}-${k.stand}.jpg`, alt: '', loading: 'lazy', decoding: 'async', width: 640, height: 360 }), h('em', { tekst: t('ornek') })),
        h('span', { class: 'tekst' }, h('strong', { tekst: uit(k.naam) }), h('span', { class: 'kicker', tekst: t('kisi', k.personen) }), h('span', { tekst: uit(k.kort) }), h('span', { class: 'past' + (nodig(k) > 1 ? ' meer' : ''), tekst: nodig(k) > 1 ? t('b.gerek', nodig(k)) : t('b.uygun') }), h('span', { class: 'klein', tekst: HOTEL.prijzenTonen && k.prijs ? uit(k.prijs) : t('oda.fiyat') }), h('span', { class: 'zie', tekst: t('b.gor') }))))));
      VOET.append(knop(t('b.geri'), () => ga('tarih'), 'lijn'));
    },
    toon() {
      const k = kamer(S.oda), status = h('p', { class: 'klein', role: 'status', tekst: t('b.gosteriliyor') });
      IN.append(h('p', { class: 'kicker', tekst: t('kisi', k.personen) }), h('p', { tekst: uit(k.kort) }), h('p', { class: 'klein', tekst: t('ornek') + '. ' + t('tur.bak') + '.' }), status);
      VOET.append(knop(t('b.odaSec'), () => { S.adet = Math.max(S.adet, nodig(k)); ga('adet'); }), knop(t('b.diger'), () => ga('oda'), 'lijn'));
      const r = camera(), nr = ++beurt, klaar = () => { if (nr === beurt) status.textContent = ''; }; document.body.classList.add('vrij');
      if (r) { r.zetVrij(true); // Van buiten door het raam naar binnen, en dan doorglijden naar het overzicht van de kamer
      (r.stand().ruimte === k.ruimte ? toon({ ruimte: k.ruimte, stand: k.stand }) : metLijn(k.ruimte, r.inKamer(k.ruimte, { zwenkNa: false })).then(ok => ok && nr === beurt ? toon({ ruimte: k.ruimte, stand: k.stand }, { duur: 2.8 }) : ok)).then(klaar); } else toon({ ruimte: k.ruimte, stand: k.stand }).then(klaar);
    },
    adet() {
      const k = kamer(S.oda), n = nodig(k), meer = S.adet < n; S.adet = Math.max(S.adet, n);
      IN.append(h('p', { class: 'vraagregel', tekst: t('b.adetSor') }), h('p', { class: 'gekozen', tekst: uit(k.naam) + ' · ' + t('kisi', k.personen) }), teller(t('b.oda'), 'adet', n, Math.max(n, k.aantal || 9)), h('p', { class: 'klein', tekst: n > 1 && meer ? t('b.adetAz', gasten(), n) : t('b.adetTamam', gasten(), S.adet) }));
      VOET.append(knop(t('b.devam'), () => ga('bilgi')), knop(t('b.geri'), () => ga('oda'), 'lijn'));
    },
    bilgi() {
      const vink = h('input', { type: 'checkbox', id: 'v-kvkk', 'aria-describedby': 'v-kvkk-fout' }), vinkFout = h('p', { class: 'fout', id: 'v-kvkk-fout', role: 'alert', tekst: fouten.kvkk || '' }); vink.checked = S.kvkk; vink.onchange = () => { S.kvkk = vink.checked; vinkFout.textContent = ''; };
      const form = h('form', { novalidate: true, onsubmit: e => { e.preventDefault(); verder(); } }, veld('ad', 'text', { autocomplete: 'name', required: true }), veld('tel', 'tel', { autocomplete: 'tel', inputmode: 'tel', required: true }), veld('mail', 'email', { autocomplete: 'email', inputmode: 'email', required: true, autocapitalize: 'off' }), veld('not', 'tekstvak', { maxlength: 600 }),
        h('div', { class: 'vink' }, vink, h('label', { for: 'v-kvkk' }, h('i', { 'aria-hidden': 'true' }), h('span', { tekst: t('b.kvkk') }))), h('button', { type: 'button', class: 'tekstknop', tekst: t('b.kvkkLink'), onclick: privacy }), vinkFout, h('button', { type: 'submit', class: 'uit', tabindex: -1, 'aria-hidden': 'true' }));
      const verder = () => { fouten = geldig(); if (!Object.keys(fouten).length) return ga('ozet'); teken(); const eerste = ['ad', 'tel', 'mail', 'kvkk'].find(n => fouten[n]); $('#v-' + eerste)?.focus(); };
      IN.append(form); VOET.append(knop(t('b.devam'), verder), knop(t('b.geri'), () => ga(soort === 'masa' ? 'tarih' : 'adet'), 'lijn'));
    },
    ozet() {
      const k = kamer(S.oda), meld = h('p', { class: 'fout', role: 'alert' });
      IN.append(h('dl', { class: 'ozet' }, soort === 'masa' ? [rij(t('b.tarih'), datum(S.gun) + ', ' + tijd(S.saat), 'tarih'), rij(t('b.kisiSayi'), t('kisi', S.kisi), 'tarih')] : [rij(t('b.tarihler'), [datum(S.giris) + ' – ' + datum(S.cikis), t('b.gece', nachten())], 'tarih'), rij(t('b.misafir'), t('b.yc', S.yetiskin, S.cocuk), 'tarih'), rij(t('b.s.oda'), [uit(k.naam), HOTEL.prijzenTonen && k.prijs ? uit(k.prijs) : t('oda.fiyat')], 'oda'), rij(t('b.odaSayi'), String(S.adet), 'adet')],
        rij(t('b.iletisim'), [S.ad.trim(), S.tel.trim(), S.mail.trim()], 'bilgi'), S.not.trim() ? rij(t('b.not'), S.not.trim(), 'bilgi') : null), meld);
      const stuurKnop = knop(t('b.gonder'), async () => { stuurKnop.disabled = true; stuurKnop.setAttribute('aria-disabled', 'true'); try { S.verstuurd = await stuur(); ga('tamam'); } catch { meld.textContent = t('b.hataGonder'); stuurKnop.disabled = false; stuurKnop.removeAttribute('aria-disabled'); } });
      VOET.append(stuurKnop, knop(t('b.geri'), () => ga('bilgi'), 'lijn'));
    },
    tamam() {
      const demo = S.verstuurd === 'demo'; TITEL.textContent = t(demo ? 'b.demoT' : 'b.tamamT');
      IN.append(h('p', { class: 'slot', tekst: t(demo ? 'b.demoP' : 'b.tamamP') })); VOET.append(knop(t('kapat'), () => { S = leeg(); dicht(); }));
      Object.assign(S, { ad: '', tel: '', mail: '', not: '', kvkk: false }); // persoonlijke gegevens blijven niet in het geheugen staan
    }
  };
  const tekstVan = () => (soort === 'masa' ? [t('b.masa'), datum(S.gun) + ' ' + tijd(S.saat), t('kisi', S.kisi)] : [t('b.titel'), datum(S.giris) + ' – ' + datum(S.cikis), t('b.yc', S.yetiskin, S.cocuk), uit(kamer(S.oda).naam) + ' × ' + S.adet]).concat([S.ad.trim(), S.not.trim()]).filter(Boolean).join('\n');
  async function stuur() {
    const manier = HOTEL.boeken.manier;
    if (manier === 'demo') return 'demo';
    if (manier === 'whatsapp' && HOTEL.contact.whatsapp) { window.open('https://wa.me/' + HOTEL.contact.whatsapp.replace(/\D/g, '') + '?text=' + encodeURIComponent(tekstVan()), '_blank', 'noopener'); return 'echt'; }
    if (manier === 'mail' && HOTEL.contact.mail) { location.href = 'mailto:' + HOTEL.contact.mail + '?subject=' + encodeURIComponent(t(soort === 'masa' ? 'b.masa' : 'b.titel')) + '&body=' + encodeURIComponent(tekstVan() + '\n' + S.tel.trim() + '\n' + S.mail.trim()); return 'echt'; }
    if (manier === 'api' && HOTEL.boeken.api) { const { verstuurd, vooraf, ...gegevens } = S, a = await fetch(HOTEL.boeken.api, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ soort, taal: taal(), ...gegevens, saat: tijd(S.saat) }) }); if (!a.ok) throw new Error('niet verstuurd'); return 'echt'; }
    throw new Error('geen manier van versturen ingesteld');
  }

  function teken() {
    const L = STAPPEN[soort], nr = L.indexOf(stap === 'toon' ? 'oda' : stap);
    ADIM.textContent = nr >= 0 ? t('b.adim', nr + 1, L.length) : ''; TITEL.textContent = stap === 'toon' ? uit(kamer(S.oda).naam) : stap === 'tarih' && soort === 'masa' ? t('b.masa') : stap === 'tarih' ? t('b.titel') : t('b.s.' + stap);
    IN.replaceChildren(); VOET.replaceChildren(); P.classList.toggle('kort', stap === 'toon'); P.setAttribute('aria-label', t(soort === 'masa' ? 'b.masa' : 'b.titel')); STAP[stap](); IN.scrollTop = 0;
  }
  const maat = () => { if (open) toneel()?.zetSchuif(innerWidth > 760 ? -(P.offsetWidth / 2) / innerWidth : 0, false, innerWidth > 760 || stap !== 'toon' ? 0 : .2); };
  $('#paneelSluit').addEventListener('click', () => dicht());

  return {
    maat, opnieuw: () => { if (open) teken(); },
    open(welke, delen) {
      if (welke !== soort) { soort = welke; maand = null; fouten = {}; }
      let s = delen[0] || 'tarih';
      if (soort === 'oda' && s === 'oda' && delen[1]) { const k = kamer(delen[1]); if (!k) return ga('oda', true); const anders = S.oda !== k.id; S.oda = k.id; if (!S.giris || !S.cikis) { S.vooraf = true; return ga('tarih', true); } if (anders) S.vooraf = false; s = 'toon'; }
      if (!STAP[s]) return ga('tarih', true); const mag = magNaar(s); if (mag !== s) return ga(mag, true);
      const nieuw = stap !== s; stap = s; if (s !== 'bilgi') fouten = {}; clearTimeout(sluitT); P.hidden = false; teken();
      if (!open) { open = true; requestAnimationFrame(() => requestAnimationFrame(() => P.classList.add('open'))); } maat(); if (nieuw) setTimeout(() => TITEL.focus({ preventScroll: true }), 80);
    },
    sluit() { if (!open) return; open = false; stap = null; ++beurt; P.classList.remove('open'); toneel()?.zetSchuif(0); sluitT = setTimeout(() => { P.hidden = true; IN.replaceChildren(); VOET.replaceChildren(); }, 700); }
  };
}
