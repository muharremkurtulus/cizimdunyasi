// Şekil Ustası · Yılbaşı Atölyesi — bölümler
//
// 2B hedef:  [tip, x, y, genişlik, yükseklik, dönüş(0-3), renk, delik(1)]
//   tipler: kutu, silindir, cati, kama, yarim, yildiz
//   liste sırası = çizim sırası (sonraki öne çizilir)
//
// 3B hedef:  [x, y, "alttan üste bloklar"]
//   blok kodu = tip harfi + renk harfi
//   tip:  K küp, S silindir, C çatı (sırt x yönünde), D çatı (sırt y yönünde), N koni, Y küre
//   renk: r kırmızı, t turuncu, s sarı, y yeşil, m mavi, o mor, p pembe, k kahve, b beyaz, z siyah

const KISIMLAR = [
  {
    ad: 'Düz Şekiller', alt: '2B · Sürükle, büyüt, döndür', simge: '⬛',
    bolumler: [
      { tur: '2b', ad: 'Kırmızı Hediye',
        ipucu: 'Sağdaki <b>Kutu</b>\'yu çalışma düzlemine sürükle. Köşedeki beyaz kareleri çekerek büyüt!',
        hedef: [['kutu', 0, 0, 3, 3, 0, 'kirmizi']] },
      { tur: '2b', ad: 'Kurdeleli Hediye',
        ipucu: 'Kurdele için ince uzun kutular kullan. Rengini değiştirmek için şekle tıkla, sağdan renk seç.',
        hedef: [['kutu', 0, 0, 5, 5, 0, 'kirmizi'], ['kutu', 2, 0, 1, 5, 0, 'sari'], ['kutu', 0, 2, 5, 1, 0, 'sari']] },
      { tur: '2b', ad: 'Çam Ağacı',
        ipucu: '<b>Çatı</b> şekli bir üçgendir. İki çatıyı üst üste bindirebilirsin.',
        hedef: [['cati', 0, 2, 6, 3, 0, 'yesil'], ['cati', 1, 0, 4, 3, 0, 'yesil'], ['kutu', 2, 5, 2, 1, 0, 'kahve']] },
      { tur: '2b', ad: 'Kardan Adam',
        ipucu: '<b>Silindir</b>e yukarıdan bakınca daire görünür. Kareleri sayarak boyunu ayarla.',
        hedef: [['silindir', 0, 3, 4, 4, 0, 'beyaz'], ['silindir', 1, 1, 2, 2, 0, 'beyaz'], ['kutu', 1, 0, 2, 1, 0, 'siyah'], ['kutu', 1, 3, 2, 1, 0, 'kirmizi']] },
      { tur: '2b', ad: 'Yılbaşı Mumu',
        ipucu: 'Alev için küçük sarı bir çatı kullan. Şekiller birbirine değsin.',
        hedef: [['kutu', 1, 2, 2, 4, 0, 'kirmizi'], ['cati', 1, 0, 2, 2, 0, 'sari'], ['kutu', 0, 6, 4, 1, 0, 'yesil']] },
      { tur: '2b', ad: 'Fiyonk',
        ipucu: 'Yeni: <b>↻ Döndür</b>! Çatıyı yan yatırarak fiyonk yap.',
        hedef: [['cati', 0, 0, 2, 3, 1, 'kirmizi'], ['cati', 3, 0, 2, 3, 3, 'kirmizi'], ['kutu', 2, 1, 1, 1, 0, 'sari']] },
      { tur: '2b', ad: 'Süslü Ağaç',
        ipucu: 'Önde kalması gereken şekli seç, <b>⬆ Öne al</b> düğmesine bas.',
        hedef: [['cati', 0, 3, 6, 3, 0, 'yesil'], ['cati', 1, 1, 4, 3, 0, 'yesil'], ['kutu', 2, 6, 2, 1, 0, 'kahve'],
                ['yildiz', 2, 0, 2, 2, 0, 'sari'], ['silindir', 2, 4, 1, 1, 0, 'kirmizi'], ['silindir', 3, 3, 1, 1, 0, 'mavi']] },
    ]
  },
  {
    ad: 'Delik Ustası', alt: '2B · Delik şekiller keser', simge: '🕳️',
    bolumler: [
      { tur: '2b', ad: 'Çelenk',
        ipucu: 'Yeni: <b>Delik</b>! Delik, altındaki her şeyi keser. Büyük dairenin ortasına silindir delik koy.',
        hedef: [['silindir', 0, 0, 6, 6, 0, 'yesil'], ['silindir', 2, 2, 2, 2, 0, 'yesil', 1], ['kutu', 2, 5, 2, 1, 0, 'kirmizi']] },
      { tur: '2b', ad: 'Hilal Ay',
        ipucu: 'Bir daire + biraz kaydırılmış bir daire delik = hilal!',
        hedef: [['silindir', 0, 0, 4, 4, 0, 'sari'], ['silindir', 1, 0, 4, 4, 0, 'sari', 1], ['yildiz', 5, 0, 2, 2, 0, 'sari']] },
      { tur: '2b', ad: 'Yıldızlı Süs',
        ipucu: 'Yıldızı seçip <b>Delik</b> düğmesine basarsan yıldız şeklinde bir pencere açılır.',
        hedef: [['silindir', 0, 1, 4, 4, 0, 'kirmizi'], ['kutu', 1, 0, 2, 1, 0, 'sari'], ['yildiz', 1, 2, 2, 2, 0, 'kirmizi', 1]] },
      { tur: '2b', ad: 'Hediye Etiketi',
        ipucu: 'Etiketin ucu yan yatmış bir çatı. İpin geçeceği deliği unutma!',
        hedef: [['cati', 0, 0, 2, 3, 3, 'yesil'], ['kutu', 2, 0, 4, 3, 0, 'yesil'], ['silindir', 1, 1, 1, 1, 0, 'yesil', 1]] },
      { tur: '2b', ad: 'Noel Baba\'nın Evi',
        ipucu: 'Pencereler ve kapı için <b>kutu delik</b> kullan.',
        hedef: [['kutu', 5, 0, 1, 3, 0, 'kahve'], ['cati', 0, 0, 7, 3, 0, 'kahve'], ['kutu', 0, 3, 7, 4, 0, 'kirmizi'],
                ['kutu', 1, 4, 1, 1, 0, 'kirmizi', 1], ['kutu', 5, 4, 1, 1, 0, 'kirmizi', 1], ['kutu', 3, 5, 1, 2, 0, 'kirmizi', 1]] },
      { tur: '2b', ad: 'Kurabiye Adam',
        ipucu: 'Gözler, ağız ve düğmeler delik! Önce gövdeyi kur, sonra delikleri aç.',
        hedef: [['silindir', 1, 0, 5, 5, 0, 'kahve'], ['kutu', 1, 5, 5, 4, 0, 'kahve'], ['kutu', 0, 5, 7, 1, 0, 'kahve'],
                ['kutu', 1, 9, 2, 2, 0, 'kahve'], ['kutu', 4, 9, 2, 2, 0, 'kahve'],
                ['silindir', 2, 1, 1, 1, 0, 'kahve', 1], ['silindir', 4, 1, 1, 1, 0, 'kahve', 1], ['kutu', 2, 3, 3, 1, 0, 'kahve', 1],
                ['silindir', 3, 6, 1, 1, 0, 'kahve', 1], ['silindir', 3, 8, 1, 1, 0, 'kahve', 1]] },
      { tur: '2b', ad: 'Kızak',
        ipucu: 'Kızağın ayağını tek bir sarı kutudan, içine delik açarak yapabilirsin.',
        hedef: [['kutu', 1, 0, 6, 3, 0, 'kirmizi'], ['kama', 7, 0, 2, 3, 0, 'kirmizi'],
                ['kutu', 0, 3, 9, 2, 0, 'sari'], ['kutu', 1, 3, 7, 1, 0, 'sari', 1]] },
    ]
  },
  {
    ad: '3B Atölye', alt: '3B · Blokları üst üste koy', simge: '🧊',
    bolumler: [
      { tur: '3b', ad: 'İlk Küp',
        ipucu: '3B\'ye hoş geldin! Sağdan <b>Küp</b> seç, düzlemde bir kareye tıkla.',
        hedef: [[0, 0, 'Kr']] },
      { tur: '3b', ad: 'Renkli Kule',
        ipucu: 'Bir bloğun üstüne tıklarsan yenisi onun üstüne konur. Rengi önce seç!',
        hedef: [[0, 0, 'Kr Ky Ks']] },
      { tur: '3b', ad: 'Gizli Hediye',
        ipucu: 'Arkada saklanan bir hediye var! <b>⟲ ⟳</b> düğmeleriyle etrafında dön.',
        hedef: [[0, 0, 'Km'], [1, 0, 'Ky'], [0, 1, 'Ks'], [1, 1, 'Kr Kr Kr']] },
      { tur: '3b', ad: '3B Kardan Adam',
        ipucu: 'İki beyaz <b>Küre</b>yi üst üste koy. Şapka için siyah silindir.',
        hedef: [[0, 0, 'Yb Yb Sz']] },
      { tur: '3b', ad: 'Mum Üçlüsü',
        ipucu: 'Alevler sarı <b>Koni</b>. Mumların arasında boşluk var, kareleri say.',
        hedef: [[0, 0, 'Sr Sr Ns'], [2, 0, 'Sm Ns'], [1, 2, 'Sy Sy Sy Ns']] },
      { tur: '3b', ad: '3B Çam Ağacı',
        ipucu: 'Ağacı ortadan yükselt, en tepeye sarı bir küre koy.',
        hedef: [[1, 0, 'Ky Ny'], [0, 1, 'Ky Ny'], [2, 1, 'Ky Ny'], [1, 2, 'Ky Ny'], [1, 1, 'Ky Ky Ny Ys']] },
      { tur: '3b', ad: 'Kulübe',
        ipucu: '<b>Çatı</b> bloğunun yönü önemli! Yanlış yöndeyse <b>Çevir</b> aracıyla üstüne tıkla.',
        hedef: [[0, 0, 'Kr Dk'], [0, 1, 'Kr Dk']] },
      { tur: '3b', ad: 'Noel Baba\'nın Evi',
        ipucu: 'Önce duvarlar, sonra çatı, en son baca. Kapı kahverengi!',
        hedef: [[0, 1, 'Kr Kr Ck'], [1, 1, 'Kk Kr Ck'], [2, 1, 'Kr Kr Ck'], [2, 0, 'Kr Kr Kr Kz']] },
      { tur: '3b', ad: 'Kızak',
        ipucu: 'Altı sarı, gövdesi kırmızı. Ön taraftaki çatıların yönüne dikkat!',
        hedef: [[0, 0, 'Ks Dr'], [0, 1, 'Ks Dr'], [1, 0, 'Ks Kr'], [1, 1, 'Ks Kr'], [2, 0, 'Ks Kr Kr'], [2, 1, 'Ks Kr Kr']] },
      { tur: '3b', ad: 'Yılbaşı Köyü',
        ipucu: 'Büyük final! Ev, ağaç, kardan adam ve hediye. Hepsinin yerini kareleri sayarak bul.',
        hedef: [[0, 0, 'Kr Ck'], [1, 0, 'Kr Ck'], [4, 1, 'Ky Ny Ys'], [2, 3, 'Yb Yb Sz'], [0, 3, 'Km']] },
    ]
  }
];
