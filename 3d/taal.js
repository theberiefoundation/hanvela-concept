(() => {
  const T = {
    nl: {
      titel: 'Hanvela in 3D', buiten: 'Buiten', binnen: 'Binnen', avond: 'Avond', dag: 'Dag', hoek: 'Andere hoek', alleen: 'Alleen hotel', buurt: 'Met buurt',
      plek: { ingang: 'Ingang', hof: 'Binnenhof', boven: 'Van boven' }, kamers: {},
      kop: 'Voorbeeld. Voorkant naar een foto, de rest geschat van satelliet en straatbeelden.', kamer: ', voorbeeld. Indeling volgens de bouwtekening, inrichting zelf bedacht.',
      kaart: 'Kaart van de buurt: OpenStreetMap', laden: 'Gebouw laden', kamerLaden: 'Kamer laden', fout: 'Er ging iets mis bij het laden. Ververs de pagina.', oud: 'Deze browser kan het hotel niet in 3D tonen. Werk de browser bij of open de link op een ander toestel.',
      doek: 'Het hotel in 3D. Sleep om te draaien, scroll of knijp om dichterbij te komen.', wenk: 'Sleep om te draaien, knijp om dichterbij te komen', nav: 'Kijkpunten', waar: 'Buiten of binnen kijken'
    },
    tr: {
      titel: 'Hanvela 3B', buiten: 'Dış', binnen: 'İç', avond: 'Akşam', dag: 'Gündüz', hoek: 'Başka açı', alleen: 'Sadece otel', buurt: 'Çevresiyle',
      plek: { ingang: 'Giriş', hof: 'Avlu', boven: 'Üstten' },
      kamers: { hal: 'Giriş holü', restaurant: 'Restoran', lobi: 'Lobi', resepsiyon: 'Resepsiyon', oda5: 'Oda 5 · süit', oda4: 'Oda 4 · çift kişilik', oda3: 'Oda 3 · tek kişilik', oda2: 'Oda 2 · aile', oda1: 'Oda 1 · üç kişilik' },
      kop: 'Örnek görsel. Ön cephe bir fotoğrafa göre, geri kalanı uydu ve sokak görüntülerinden tahmin edildi.', kamer: ', örnek görsel. Yerleşim mimari projeye göre, iç tasarım temsilidir.',
      kaart: 'Çevre haritası: OpenStreetMap', laden: 'Bina yükleniyor', kamerLaden: 'Oda yükleniyor', fout: 'Yüklenirken bir sorun oluştu. Lütfen sayfayı yenileyin.', oud: 'Bu tarayıcı oteli 3B olarak gösteremiyor. Tarayıcınızı güncelleyin veya bağlantıyı başka bir cihazda açın.',
      doek: 'Otelin 3B görünümü. Döndürmek için sürükleyin, yaklaşmak için kaydırın veya iki parmağınızı açın.', wenk: 'Döndürmek için sürükleyin, yaklaşmak için iki parmağınızı açın', nav: 'Bakış noktaları', waar: 'Dışarıdan veya içeriden bakın'
    },
    en: {
      titel: 'Hanvela in 3D', buiten: 'Outside', binnen: 'Inside', avond: 'Evening', dag: 'Day', hoek: 'Another angle', alleen: 'Hotel only', buurt: 'With streets',
      plek: { ingang: 'Entrance', hof: 'Courtyard', boven: 'From above' },
      kamers: { hal: 'Entrance hall', restaurant: 'Restaurant', lobi: 'Lobby', resepsiyon: 'Reception', oda5: 'Room 5 · suite', oda4: 'Room 4 · double', oda3: 'Room 3 · single', oda2: 'Room 2 · family', oda1: 'Room 1 · triple' },
      kop: 'Illustrative example. Front based on a photo, the rest estimated from satellite and street imagery.', kamer: ', illustrative example. Layout follows the building plans, the interior is our own design.',
      kaart: 'Area map: OpenStreetMap', laden: 'Loading the building', kamerLaden: 'Loading the room', fout: 'Something went wrong while loading. Please refresh the page.', oud: 'This browser cannot show the hotel in 3D. Update the browser or open the link on another device.',
      doek: 'The hotel in 3D. Drag to rotate, scroll or pinch to move closer.', wenk: 'Drag to rotate, pinch to move closer', nav: 'Viewpoints', waar: 'Look outside or inside'
    }
  };
  const h = document.documentElement, heeft = t => Object.prototype.hasOwnProperty.call(T, t), wens = new URLSearchParams(location.search).get('dil') || '', eigen = (navigator.language || '').slice(0, 2).toLowerCase();
  const taal = heeft(wens) ? wens : h.dataset.taal === 'kies' ? (heeft(eigen) ? eigen : 'tr') : 'nl', L = T[taal];
  h.lang = taal; document.title = L.titel; window.HV = { taal, L };
  const zet = (q, t) => { const e = document.querySelector(q); if (e) e.textContent = t; }, noem = (q, t) => { const e = document.querySelector(q); if (e) e.setAttribute('aria-label', t); };
  zet('#kop span', L.kop); zet('#kop a', L.kaart); zet('#sluier span', L.kamerLaden); zet('[data-waar=buiten]', L.buiten); zet('[data-waar=binnen]', L.binnen); zet('#hoek', L.hoek); zet('#avond span', L.avond);
  zet('#alleen b', L.alleen); zet('#alleen b+b', L.buurt); zet('#laden span', L.laden); zet('#wenk', L.wenk);
  noem('#doek', L.doek); noem('#balk', L.nav); noem('#waar', L.waar); noem('#alleen', L.alleen);
  if (!(window.HTMLScriptElement && HTMLScriptElement.supports && HTMLScriptElement.supports('importmap')) || new URLSearchParams(location.search).has('oud')) { zet('#laden span', L.oud); h.classList.add('oud'); }
})();
