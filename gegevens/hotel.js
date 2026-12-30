export const HOTEL = {
  naam: 'Hanvela', ondertitel: 'Otel & Restaurant',
  adres: { straat: 'Ortaokul Sk. No:3', wijk: 'Tacettin Veli', post: '38280', plaats: 'Melikgazi / Kayseri', land: 'Türkiye' },
  plek: { lat: 38.7167, lon: 35.4868 },
  contact: { telefoon: null, whatsapp: null, mail: null, instagram: null },
  tijden: { inchecken: null, uitchecken: null, restaurant: null },

  kamers: [
    { id: 'tek', naam: { tr: 'Tek Kişilik Oda', en: 'Single Room' }, kort: { tr: 'Tek başına konaklayan misafirler için.', en: 'For guests travelling alone.' }, personen: 1, ruimte: 'hofkamer', stand: 1, oppervlak: null, kenmerken: { tr: [], en: [] }, prijs: null, aantal: null, voorbeeld: true },
    { id: 'cift', naam: { tr: 'Çift Kişilik Oda', en: 'Double Room' }, kort: { tr: 'İki kişilik konaklama için.', en: 'For a stay for two.' }, personen: 2, ruimte: 'hofkamer', stand: 0, oppervlak: null, kenmerken: { tr: [], en: [] }, prijs: null, aantal: null, voorbeeld: true },
    { id: 'uc', naam: { tr: 'Üç Kişilik Oda', en: 'Triple Room' }, kort: { tr: 'Üç kişilik konaklama için.', en: 'For a stay for three.' }, personen: 3, ruimte: 'uc', stand: 0, oppervlak: null, kenmerken: { tr: [], en: [] }, prijs: null, aantal: null, voorbeeld: true },
    { id: 'aile', naam: { tr: 'Aile Odası', en: 'Family Room' }, kort: { tr: 'Dört kişiye kadar aileler için.', en: 'For families of up to four.' }, personen: 4, ruimte: 'aile', stand: 0, oppervlak: null, kenmerken: { tr: [], en: [] }, prijs: null, aantal: null, voorbeeld: true },
    { id: 'suit', naam: { tr: 'Süit', en: 'Suite' }, kort: { tr: 'İki kişi için süit.', en: 'A suite for two.' }, personen: 2, ruimte: 'suite', stand: 0, oppervlak: null, kenmerken: { tr: [], en: [] }, prijs: null, aantal: null, voorbeeld: true }
  ],

  omgeving: [
    { naam: { tr: 'Hatıroğlu Parkı', en: 'Hatıroğlu Park' }, afstand: { tr: 'Otelin karşısında', en: 'Opposite the hotel' } },
    { naam: { tr: 'Kayseri Kalesi', en: 'Kayseri Castle' }, afstand: { tr: 'Şehir merkezinde', en: 'In the city centre' } },
    { naam: { tr: 'Hunat Hatun Külliyesi', en: 'Hunat Hatun Complex' }, afstand: { tr: 'Şehir merkezinde', en: 'In the city centre' } },
    { naam: { tr: 'Kapalı Çarşı', en: 'Covered Bazaar' }, afstand: { tr: 'Şehir merkezinde', en: 'In the city centre' } },
    { naam: { tr: 'Kayseri Havalimanı', en: 'Kayseri Airport' }, afstand: { tr: 'Şehir merkezinden yaklaşık 6 km', en: 'About 6 km from the city centre' } },
    { naam: { tr: 'Erciyes Kayak Merkezi', en: 'Erciyes Ski Resort' }, afstand: { tr: 'Şehir merkezinden yaklaşık 25 km', en: 'About 25 km from the city centre' } },
    { naam: { tr: 'Göreme, Kapadokya', en: 'Göreme, Cappadocia' }, afstand: { tr: 'Yaklaşık 75 km', en: 'About 75 km' } }
  ],

  blokken: { aanbiedingen: false, beoordelingen: false, evenementen: false },
  aanbiedingen: [], beoordelingen: [], evenementen: [],

  boeken: { manier: 'demo', api: null },
  prijzenTonen: false,
  maker: null // naam van de bouwer onderaan de site, of null om de regel weg te laten
};
