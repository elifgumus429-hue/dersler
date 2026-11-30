/* ==========================================================
   DERS SİTESİ AYARLARI — sadece bu dosyayı düzenlemen yeterli.
   Tırnak içindeki yazıları değiştir, tırnakları ve virgülleri silme.
   ========================================================== */
window.AYARLAR = {

  // WhatsApp numaran: başında 90, boşluksuz. Örnek: "905321234567"
  // Boş bırakırsan sitede WhatsApp düğmesi görünmez.
  whatsapp: "905367926067",

  // Yüz yüze ders verdiğin şehir / semt. Boşsa "yalnızca online" yazar.
  sehir: "Eskişehir",

  // Site kendi alan adında Netlify'da yayınlanırsa true yap (başvurular Netlify Forms'a da kaydedilir).
  // *.netlify.app adreslerinde kendiliğinden açıktır. Başka yerde başvuru WhatsApp mesajı olarak gelir.
  netlifyFormu: false,

  // Fiyatlar (TL). Boş bırakılan pakette "Fiyat için yazın" görünür.
  fiyat: {
    tekDers: "1000",   // 60 dk birebir ders
    program: "7500",   // 8 derslik program (toplam)
    juri: ""           // Jüri / teslim koçluğu (toplam)
  }
};
