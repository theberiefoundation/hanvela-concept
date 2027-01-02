window.HOTEL = {
  naam: 'Hanvela', onder: 'Otel & Restaurant',
  adres: ['Ortaokul Sk. No:3', 'Tacettin Veli, 38280 Melikgazi / Kayseri', 'Türkiye'],
  plek: [38.7167, 35.4868],
  telefoon: null, mail: null, inchecken: null, uitchecken: null,
  tour: '3d/', // de 3D-kijker, opent na het boeken en onderaan de pagina
  boeken: 'demo', // 'demo' = er wordt niets verstuurd of bewaard
  kamers: [ // namen en indeling zijn werknamen tot de eigenaar ze bevestigt
    { id: 'suit', naam: { tr: 'Süit', en: 'Suite' }, kort: { tr: 'İki kişi için süit.', en: 'A suite for two.' }, personen: 2, fotos: [['oda5-2', 'yatak'], ['oda5-0', 'oturma'], ['oda5-1', 'oda'], ['oda5-a', 'aksam'], ['oda5-b', 'banyo']] },
    { id: 'cift', naam: { tr: 'Çift Kişilik Oda', en: 'Double Room' }, kort: { tr: 'İki kişilik konaklama için.', en: 'For a stay for two.' }, personen: 2, fotos: [['oda4-0', 'yatak'], ['oda4-1', 'calisma'], ['oda4-2', 'banyo']] },
    { id: 'tek', naam: { tr: 'Tek Kişilik Oda', en: 'Single Room' }, kort: { tr: 'Tek başına konaklayan misafirler için.', en: 'For guests travelling alone.' }, personen: 1, fotos: [['oda3-0', 'yatak'], ['oda3-1', 'calisma'], ['oda3-2', 'banyo']] },
    { id: 'aile', naam: { tr: 'Aile Odası', en: 'Family Room' }, kort: { tr: 'Dört kişiye kadar aileler için.', en: 'For families of up to four.' }, personen: 4, fotos: [['oda2-0', 'oda'], ['oda2-1', 'oturma'], ['oda2-2', 'yatak'], ['oda2-3', 'banyo']] },
    { id: 'uc', naam: { tr: 'Üç Kişilik Oda', en: 'Triple Room' }, kort: { tr: 'Üç kişilik konaklama için.', en: 'For a stay for three.' }, personen: 3, fotos: [['oda1-0', 'oda'], ['oda1-1', 'pencere'], ['oda1-2', 'yatak'], ['oda1-3', 'banyo']] }
  ],
  ruimtes: [
    { id: 'restoran', naam: { tr: 'Restoran', en: 'Restaurant' }, fotos: [['restaurant-3', 'genel'], ['restaurant-1', 'masalar'], ['restaurant-2', 'pencere'], ['restaurant-0', 'salon'], ['restaurant-a', 'aksam']] },
    { id: 'lobi', naam: { tr: 'Lobi', en: 'Lobby' }, fotos: [['lobi-0', 'genel'], ['lobi-1', 'oturma'], ['lobi-3', 'avluya'], ['lobi-a', 'aksam']] },
    { id: 'resepsiyon', naam: { tr: 'Resepsiyon', en: 'Reception' }, fotos: [['resepsiyon-0', 'banko'], ['resepsiyon-1', 'yakin'], ['resepsiyon-2', 'koridor']] },
    { id: 'avlu', naam: { tr: 'Avlu', en: 'Courtyard' }, fotos: [['hof-1', 'avlu'], ['hof-0', 'ustten'], ['hof-2', 'gunduz']] }
  ],
  otel: [['gevel-0', 'cephe'], ['gevel-3', 'giris'], ['hof-0', 'avlu'], ['lobi-0', 'lobi']],
  omgeving: [ // alleen wat bij een bron is nagekeken, afstanden altijd 'ongeveer'
    { naam: { tr: 'Hatıroğlu Parkı', en: 'Hatıroğlu Park' }, afstand: { tr: 'Otelin karşısında', en: 'Opposite the hotel' } },
    { naam: { tr: 'Kayseri Kalesi', en: 'Kayseri Castle' }, afstand: { tr: 'Şehir merkezinde', en: 'In the city centre' } },
    { naam: { tr: 'Hunat Hatun Külliyesi', en: 'Hunat Hatun Complex' }, afstand: { tr: 'Şehir merkezinde', en: 'In the city centre' } },
    { naam: { tr: 'Kapalı Çarşı', en: 'Covered Bazaar' }, afstand: { tr: 'Şehir merkezinde', en: 'In the city centre' } },
    { naam: { tr: 'Kayseri Havalimanı', en: 'Kayseri Airport' }, afstand: { tr: 'Şehir merkezinden yaklaşık 6 km', en: 'About 6 km from the city centre' } },
    { naam: { tr: 'Erciyes Kayak Merkezi', en: 'Erciyes Ski Resort' }, afstand: { tr: 'Şehir merkezinden yaklaşık 25 km', en: 'About 25 km from the city centre' } },
    { naam: { tr: 'Göreme, Kapadokya', en: 'Göreme, Cappadocia' }, afstand: { tr: 'Yaklaşık 75 km', en: 'About 75 km' } }
  ]
};
