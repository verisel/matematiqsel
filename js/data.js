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

/* MEB'in resmî ders kitabı adresleri (2026-2027). Kitaplar bu sitede durmaz, Bakanlığın sunucusunda açılır.
   Yeni eğitim yılında adresleri buradan güncelleyin. 8. sınıf için resmî adres bulununca eklenir. */
window.RESMI_KITAP = Object.fromEntries([5, 6, 7].map(s => [s, [1, 2].map(k =>
  `https://cdn.eba.gov.tr/temel-egitim/yayin/2026-2027/ktp/matematik${s}-${k}.pdf`)]));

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
             { ad: "Kesirlerin Karşılaştırılması", link: "etkinlikler/kesir-duvari.html" } ] },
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
      alt: [ { ad: "Tam Sayılar", link: "etkinlikler/tam-sayi-dogrusu.html" },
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
             { ad: "Denklem ve Eşitsizlikler", link: "etkinlikler/denklem-terazisi.html" },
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
             { ad: "Doğrusal Fonksiyonların Grafikleri", link: "etkinlikler/dogrusal-iliski.html" },
             ...A("Doğrusal Fonksiyonlar ve Algoritma") ] },
    { ad: "Geometrik Nicelikler", kod: "MAT.8.4", saat: 15,
      alt: A("Dik Prizmalar, Dikdörtgen Dik Piramit, Dik Dairesel Silindir ve Dik Dairesel Koninin Yüzey Açınımları", "Dik Dairesel Silindirin Yüzey Alanı ve Hacmi") },
    { ad: "İstatistiksel Araştırma Süreci", kod: "MAT.8.6", saat: 20,
      alt: A("Kategorik ve Nicel (Kesikli-Sürekli) Veri Dağılımları") },
    { ad: "Dönüşüm", kod: "MAT.8.5", saat: 9,
      alt: A("Dik Koordinat Sisteminde Öteleme ve Yansıma Dönüşümü") }
  ]
};

/* Hazır etkinlikler: ders kitabındaki başlık adıyla eşleşen alt başlığın Etkinlik bölümünde görünür.
   (Başlık adı büyük/küçük harf ve boşluk farkı gözetmeden karşılaştırılır.) */
window.HAZIR_ETKINLIK = [
  {siniflar: [6], tema: "Sayılar ve Nicelikler", anahtar: ["ondalık"], ad: "Ondalık modeller, basamak değeri ve sayı doğrusu", link: "etkinlikler/6-ondalik-basamak.html"},
  {siniflar: [6], tema: "Sayılar ve Nicelikler", anahtar: ["ondalık"], ad: "Sayı doğrusunda yuvarlama", link: "etkinlikler/6-ondalik-yuvarlama.html"},
  {siniflar: [6], tema: "Sayılar ve Nicelikler", anahtar: ["kesir-bölme", "kesir ile bölme"], ad: "Paylaştırma, bölme ve ondalık gösterim", link: "etkinlikler/6-kesir-bolme.html"},
  {siniflar: [6], tema: "Sayılar ve Nicelikler", anahtar: ["problem çözme", "gerçek yaşam"], ad: "Kesir, ondalık ve yüzde problemleri", link: "etkinlikler/6-gercek-yasam.html"},
  {siniflar: [6], tema: "Sayılar ve Nicelikler", anahtar: ["uzunluk ölçme"], ad: "Birim seçme ve dönüştürme", link: "etkinlikler/6-uzunluk.html"},
  {siniflar: [6], tema: "Sayılar ve Nicelikler", anahtar: ["ondalık", "gerçek yaşam"], ad: "10, 100, 1000 ile kısa yoldan çarpma ve bölme", link: "etkinlikler/6-kisa-yol.html"},
  {siniflar: [6], tema: "Sayılar ve Nicelikler", anahtar: ["ondalık", "gerçek yaşam"], ad: "Tekrar: ondalık gösterimlerle toplama, çıkarma, çarpma", link: "etkinlikler/6-ondalik-islemler.html"},
  {siniflar: [6], tema: "Sayılar ve Nicelikler", anahtar: ["ondalık", "gerçek yaşam"], ad: "Kurdele atölyesi: doğal sayıyı ondalık sayıya bölme", link: "etkinlikler/6-kurdele-bolme.html"},
  /* tema: yalnızca adı bunu içeren temalarda görünür.
     anahtar: başlık adında bu sözcüklerden biri geçen başlıklarda (ya da alt başlıklara bölünmemiş tema başlığında) görünür */
  {siniflar: [5, 6, 7], tema: "Sayılar ve Nicelikler", anahtar: ["kesir", "rasyonel", "ondalık"], ad: "4 İşlem — işlemi seç, problemi çöz", link: "etkinlikler/kesir-4-islem.html"},
];
