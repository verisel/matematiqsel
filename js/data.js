/* =====================================================================
   SİTE VERİLERİ — siteyi güncellemek için yalnızca bu dosyayı düzenleyin.

   Kaynak: MEB, Ortaokul Matematik Dersi Öğretim Programı (5, 6, 7 ve 8. Sınıflar),
           Türkiye Yüzyılı Maarif Modeli, 2026.
   - Temalar, programdaki "işleniş sırası" tablolarına göre sıralandı.
   - kod  : temanın program kodu (ör. MAT.5.3.)
   - saat : programda temaya ayrılan ders saati
   - Alt başlıklar, her temanın "İçerik Çerçevesi" bölümünden alındı.

   Her alt başlık şöyle yazılır:   { ad: "Kesirlerin Karşılaştırılması", link: "" }
   - link boşsa sitede "Yakında" görünür.
   - Etkinlik hazır olunca link'e dosya yolunu ya da adresini yazın:
       link: "etkinlikler/kesir-duvari.html"     (sitedeki bir dosya)
       link: "https://www.geogebra.org/m/xxxx"    (internetteki bir etkinlik)
   ===================================================================== */

window.SITE = {
  baslik: "Matematiqsel",
  alt: "5–8. sınıf matematik · Türkiye Yüzyılı Maarif Modeli"
};

const A = (...adlar) => adlar.map(ad => ({ ad, link: "" }));

window.KADEMELER = {
  5: [
    { ad: "Geometrik Şekiller", kod: "MAT.5.3", saat: 38,
      alt: A("Temel Geometrik Çizimler ve İnşalar", "Açı Ölçme", "Çokgenler ve Çember") },
    { ad: "Sayılar ve Nicelikler (1)", kod: "MAT.5.1", saat: 28,
      alt: A("Çok Basamaklı Sayıları Okuma ve Yazma", "Basamak Değerlerini Çözümleme", "Doğal Sayılarla Dört İşlem İçeren Problem Çözme") },
    { ad: "Geometrik Nicelikler", kod: "MAT.5.4", saat: 20,
      alt: A("Dikdörtgenin Çevre Uzunluğu ve Alanı") },
    { ad: "Sayılar ve Nicelikler (2)", kod: "MAT.5.1", saat: 33,
      alt: [ ...A("Kesirlerin Farklı Gösterimleri"),
             { ad: "Kesirlerin Karşılaştırılması", link: "" } ] },
    { ad: "İstatistiksel Araştırma Süreci", kod: "MAT.5.5", saat: 24,
      alt: A("Kategorik Veri Dağılımları") },
    { ad: "İşlemlerle Cebirsel Düşünme", kod: "MAT.5.2", saat: 20,
      alt: A("Eşitliğin Korunumu", "Değişme-Birleşme ve Dağılma Özellikleri", "İşlem Önceliği", "Örüntüler", "Temel Aritmetik İşlemler ve Algoritma") },
    { ad: "Veriden Olasılığa", kod: "MAT.5.6", saat: 9,
      alt: A("Öznel Olasılık") }
  ],
  6: [
    { ad: "Sayılar ve Nicelikler (1)", kod: "MAT.6.1", saat: 15,
      alt: A("Bir Doğal Sayının Çarpanları ve Katları", "Bölünebilme Kriterleri", "Asal Sayılar ve Asal Çarpanlar") },
    { ad: "Veriden Olasılığa", kod: "MAT.6.6", saat: 9,
      alt: A("Deneysel Olasılık") },
    { ad: "Sayılar ve Nicelikler (2)", kod: "MAT.6.1", saat: 38,
      alt: A("Ondalık Gösterimleri Çözümleme", "Kesir-Bölme İlişkisi", "Kesirlerle Dört İşlem İçeren Problem Çözme", "Uzunluk Ölçme") },
    { ad: "İstatistiksel Araştırma Süreci", kod: "MAT.6.5", saat: 24,
      alt: A("Kategorik ve Nicel (Kesikli) Veri Dağılımları") },
    { ad: "Geometrik Şekiller", kod: "MAT.6.3", saat: 20,
      alt: A("İki Paralel Doğrunun Bir Kesen ile Oluşturduğu Açılar", "Üçgenin Açıları", "Yamuk, Paralelkenar, Eşkenar Dörtgen, Dikdörtgen ve Karenin Kenar, Açı ve Köşegen Özellikleri") },
    { ad: "İşlemlerle Cebirsel Düşünme ve Değişimler", kod: "MAT.6.2", saat: 33,
      alt: A("Bilinmeyen Nicelikler", "Örüntü", "Cebirsel İfadeler ve Algoritma") },
    { ad: "Geometrik Nicelikler", kod: "MAT.6.4", saat: 33,
      alt: A("Uzunluk ve Alan Ölçme Birimleri Arasındaki İlişki", "Paralelkenar ve Üçgenin Alanı", "Çemberin ve Çapın Uzunlukları Arasındaki İlişki", "Çemberde Merkez Açı ve Gördüğü Yay Uzunluğu") }
  ],
  7: [
    { ad: "Sayılar ve Nicelikler (1)", kod: "MAT.7.1", saat: 35,
      alt: [ { ad: "Tam Sayılar", link: "" },
             ...A("Rasyonel Sayılar ve Farklı Temsilleri", "Rasyonel Sayılarda Karşılaştırma ve Sıralama", "Rasyonel Sayılarla İşlemler ve Problem Çözme") ] },
    { ad: "Geometrik Nicelikler (1)", kod: "MAT.7.4", saat: 19,
      alt: A("Cisimlerin Farklı Yönlerden Görünümleri", "Dikdörtgenler Prizmasının Hacmi ve Yüzey Alanı", "Hacim Ölçme Birimleri") },
    { ad: "İstatistiksel Araştırma Süreci", kod: "MAT.7.6", saat: 24,
      alt: A("Kategorik ve Nicel (Sürekli) Veri Dağılımları") },
    { ad: "Dönüşüm", kod: "MAT.7.3", saat: 8,
      alt: A("Yansıma Dönüşümü", "Orta Dikme ve Açıortay İnşası") },
    { ad: "Geometrik Şekiller", kod: "MAT.7.5", saat: 6,
      alt: A("Üçgenlerde Kenarortay ve İnşası, Açıortay, Yükseklik") },
    { ad: "Sayılar ve Nicelikler (2)", kod: "MAT.7.1", saat: 15,
      alt: A("Oran", "Orantılı Durumlar", "Doğru Orantılı Durumlara İlişkin Problem Çözme") },
    { ad: "Veriden Olasılığa", kod: "MAT.7.7", saat: 9,
      alt: A("Teorik Olasılık") },
    { ad: "İşlemlerle Cebirsel Düşünme ve Değişimler", kod: "MAT.7.2", saat: 38,
      alt: [ ...A("Cebirsel İfadelerle İşlemler"),
             { ad: "Denklem ve Eşitsizlikler", link: "" },
             ...A("İspat", "Cebirsel İfadelerle İşlemler ve Algoritma") ] },
    { ad: "Geometrik Nicelikler (2)", kod: "MAT.7.4", saat: 18,
      alt: A("Eşkenar Dörtgen ve Yamuk", "Daire ve Daire Diliminin Alanı") }
  ],
  8: [
    { ad: "Sayılar ve Nicelikler", kod: "MAT.8.1", saat: 38,
      alt: A("Üslü İfadeler, Özellikleri ve İşlemler", "Kareköklü İfadeler", "İrrasyonel Sayılar", "Gerçek Sayılar ve Sayı Aralıkları") },
    { ad: "Geometrik Şekiller", kod: "MAT.8.3", saat: 39,
      alt: A("Üçgende Açı-Kenar İlişkisi", "Üçgen Eşitsizliği", "Üçgenlerde Eşlik ve Benzerlik", "Pisagor Bağıntısı") },
    { ad: "Veriden Olasılığa", kod: "MAT.8.7", saat: 9,
      alt: A("Öznel, Deneysel ve Teorik Olasılık İlişkisi") },
    { ad: "Cebirsel Düşünme ve Değişimler", kod: "MAT.8.2", saat: 42,
      alt: [ ...A("Dik Koordinat Sistemi", "Doğrusal İlişkiden Doğrusal Fonksiyonlara"),
             { ad: "Doğrusal Fonksiyonların Grafikleri", link: "" },
             ...A("Doğrusal Fonksiyonlar ve Algoritma") ] },
    { ad: "Geometrik Nicelikler", kod: "MAT.8.4", saat: 15,
      alt: A("Dik Prizmalar, Dikdörtgen Dik Piramit, Dik Dairesel Silindir ve Dik Dairesel Koninin Yüzey Açınımları", "Dik Dairesel Silindirin Yüzey Alanı ve Hacmi") },
    { ad: "İstatistiksel Araştırma Süreci", kod: "MAT.8.6", saat: 20,
      alt: A("Kategorik ve Nicel (Kesikli-Sürekli) Veri Dağılımları") },
    { ad: "Dönüşüm", kod: "MAT.8.5", saat: 9,
      alt: A("Dik Koordinat Sisteminde Öteleme ve Yansıma Dönüşümü") }
  ]
};

/* Hazır mini testler ve etkinlikler. Listede yazıldıkları sırayla görünürler.
   tur     : "test" soru soranlar (Mini test düğmesi), "etkinlik" keşif etkinlikleri (Etkinlik düğmesi)
   tema    : yalnızca adı bunu içeren temalarda görünür
   anahtar : başlık adında bu sözcüklerden biri geçen başlıklarda (ya da alt başlıklara bölünmemiş tema başlığında) görünür
   (Büyük/küçük harf, boşluk ve noktalama farkı gözetilmez.) */
window.HAZIR_ETKINLIK = [
  /* mini testler */
  {tur: "test", siniflar: [6], tema: "Sayılar ve Nicelikler", anahtar: ["ondalık"], ad: "Basamak değeri ve sayı doğrusu", link: "etkinlikler/6-ondalik-basamak.html"},
  {tur: "test", siniflar: [6], tema: "Sayılar ve Nicelikler", anahtar: ["ondalık"], ad: "Ondalık sayıları yuvarlama", link: "etkinlikler/6-ondalik-yuvarlama.html"},
  {tur: "test", siniflar: [6], tema: "Sayılar ve Nicelikler", anahtar: ["ondalık"], ad: "Ondalık sayılarla toplama, çıkarma, çarpma", link: "etkinlikler/6-ondalik-islemler.html"},
  {tur: "test", siniflar: [6], tema: "Sayılar ve Nicelikler", anahtar: ["ondalık"], ad: "10, 100, 1000 ile çarpma ve bölme", link: "etkinlikler/6-kisa-yol.html"},
  {tur: "test", siniflar: [6], tema: "Sayılar ve Nicelikler", anahtar: ["kesir-bölme", "kesir ile bölme"], ad: "Kesir ve bölme ilişkisi", link: "etkinlikler/6-kesir-bolme.html"},
  {tur: "test", siniflar: [5, 6, 7], tema: "Sayılar ve Nicelikler", anahtar: ["kesirlerin", "kesirlerle", "rasyonel sayılarla işlem"], ad: "Kesirlerle dört işlem problemleri", link: "etkinlikler/kesir-4-islem.html"},
  {tur: "test", siniflar: [6], tema: "Sayılar ve Nicelikler", anahtar: ["problem çözme", "gerçek yaşam"], ad: "Kesir, ondalık ve yüzde problemleri", link: "etkinlikler/6-gercek-yasam.html"},
  {tur: "test", siniflar: [6], tema: "Sayılar ve Nicelikler", anahtar: ["uzunluk ölçme"], ad: "Uzunluk birimlerini seçme ve dönüştürme", link: "etkinlikler/6-uzunluk.html"},
  /* etkinlikler */
  {tur: "etkinlik", siniflar: [5], tema: "Sayılar ve Nicelikler", anahtar: ["kesirlerin karşılaştır", "denk kesir"], ad: "Kesir duvarı", link: "etkinlikler/kesir-duvari.html"},
  {tur: "etkinlik", siniflar: [6], tema: "Sayılar ve Nicelikler", anahtar: ["ondalık"], ad: "Kurdele atölyesi: ondalık sayıya bölme", link: "etkinlikler/6-kurdele-bolme.html"},
  {tur: "etkinlik", siniflar: [6], tema: "Sayılar ve Nicelikler", anahtar: ["uzunluk ölçme"], ad: "Uzunluk atölyesi: tahmin et, ölç, birim değiştir", link: "etkinlikler/6-uzunluk-atolyesi.html"},
  {tur: "etkinlik", siniflar: [6], tema: "Sayılar ve Nicelikler", anahtar: ["uzunluk ölçme"], ad: "Uzunluk merdiveni: birimler arasında in, çık", link: "etkinlikler/6-uzunluk-merdiveni.html"},
  {tur: "etkinlik", siniflar: [7], tema: "Sayılar ve Nicelikler", anahtar: ["tam sayı"], ad: "Sayı doğrusunda tam sayılar", link: "etkinlikler/tam-sayi-dogrusu.html"},
  {tur: "etkinlik", siniflar: [7], tema: "Cebirsel Düşünme", anahtar: ["denklem"], ad: "Denklem terazisi", link: "etkinlikler/denklem-terazisi.html"},
  {tur: "etkinlik", siniflar: [8], tema: "Cebirsel Düşünme", anahtar: ["doğrusal ilişkiden"], ad: "Denklem atölyesi: doğrusal denklemlere giriş", link: "etkinlikler/8-denklem-atolyesi.html"},
  {tur: "etkinlik", siniflar: [8], tema: "Doğrusal Denklem", anahtar: ["bilinmeyenli denklem"], ad: "Denklem atölyesi: doğrusal denklemlere giriş", link: "etkinlikler/8-denklem-atolyesi.html"},
  {tur: "etkinlik", siniflar: [8], tema: "Cebirsel Düşünme", anahtar: ["doğrusal ilişki", "doğrusal fonksiyonların grafik"], ad: "Doğrusal ilişkiler: eğim ve kayma", link: "etkinlikler/dogrusal-iliski.html"},
];
