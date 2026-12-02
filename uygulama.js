/* Ders sitesi davranışları: ayarları sayfaya işler, başvuru formunu gönderir.
   Form Netlify Forms'a gider (başvurular Netlify panelinde durur, e-postana bildirim gelir).
   Netlify'a ulaşılamazsa ve WhatsApp numarası girilmişse WhatsApp ile göndermeyi önerir. */
(function () {
  "use strict";

  var A = window.AYARLAR || {};
  var fiyatlar = A.fiyat || {};
  var waNo = String(A.whatsapp || "").replace(/\D/g, "");
  var sehir = String(A.sehir || "").trim();

  function waLink(metin) {
    return "https://wa.me/" + waNo + (metin ? "?text=" + encodeURIComponent(metin) : "");
  }

  // ---- 1) Fiyatlar ----
  document.querySelectorAll("[data-fiyat]").forEach(function (el) {
    var deger = String(fiyatlar[el.getAttribute("data-fiyat")] || "").trim();
    if (deger) {
      // Sadece sayı girildiyse biçimlendir: 1500 → 1.500 TL
      el.textContent = /^\d+$/.test(deger)
        ? Number(deger).toLocaleString("tr-TR") + " TL"
        : deger;
    } else {
      el.classList.add("bos");
    }
  });

  // ---- 2) Şehir / yüz yüze ----
  var sehirMetni = document.querySelector("[data-sehir-metni]");
  var yuzYuze = document.querySelector("[data-yuz-yuze]");
  if (sehir) {
    var ustEtiket = document.querySelector("[data-ust-etiket]");
    if (ustEtiket) ustEtiket.textContent = "Birebir · Online ya da " + sehir + " içinde yüz yüze";
    if (sehirMetni) sehirMetni.textContent = "Dersler online ya da " + sehir + " içinde yüz yüze yapılır.";
    if (yuzYuze) yuzYuze.textContent = "Yüz yüze (" + sehir + ")";
  } else {
    if (sehirMetni) sehirMetni.textContent = "Dersler online yapılır; Türkiye'nin her yerinden katılabilirsin.";
    if (yuzYuze) yuzYuze.remove();
  }

  // ---- 3) WhatsApp düğmeleri ----
  if (waNo) {
    document.querySelectorAll("[data-wa-goster]").forEach(function (el) { el.hidden = false; });
    document.querySelectorAll("[data-wa-bag]").forEach(function (el) {
      el.href = waLink("Merhaba, mimari program dersleri hakkında bilgi almak istiyorum.");
    });
  }

  // ---- 4) Yıl ----
  var yil = document.getElementById("yil");
  if (yil) yil.textContent = String(new Date().getFullYear());

  // ---- 5) Paket düğmeleri: hangi paketten gelindiğini forma yaz ----
  var paketGizli = document.getElementById("paket-gizli");
  document.querySelectorAll("[data-paket]").forEach(function (el) {
    el.addEventListener("click", function () {
      if (paketGizli) paketGizli.value = el.getAttribute("data-paket");
    });
  });

  // ---- 5b) Eğitim seçimi: kart düğmesinden ya da ?egitim=... adresinden gelir ----
  var egitimSec = document.getElementById("egitim");
  function egitimSecili(slug) {
    if (!egitimSec || !slug) return;
    for (var i = 0; i < egitimSec.options.length; i++) {
      if (egitimSec.options[i].value === slug) { egitimSec.selectedIndex = i; return; }
    }
  }
  document.querySelectorAll("[data-egitim]").forEach(function (el) {
    el.addEventListener("click", function () { egitimSecili(el.getAttribute("data-egitim")); });
  });
  var adres = new URLSearchParams(location.search);
  egitimSecili(adres.get("egitim"));

  // ---- 5c) Başvuru nereden geldi: ?kaynak=instagram ya da utm_source=... bağlantıları ----
  var kaynakLink = document.getElementById("kaynak-link");
  var kaynakParam = adres.get("kaynak") || adres.get("utm_source") || "";
  if (kaynakLink) {
    var gelinen = "";
    try { if (document.referrer) gelinen = new URL(document.referrer).hostname; } catch (e) {}
    if (gelinen === location.hostname) gelinen = "";
    kaynakLink.value = [kaynakParam, adres.get("utm_campaign") || "", gelinen].filter(Boolean).join(" · ");
  }
  var kaynakSec = document.getElementById("kaynak");
  if (kaynakSec && kaynakParam) {
    var harita = { instagram: "Instagram", ig: "Instagram", linkedin: "LinkedIn", youtube: "YouTube", yt: "YouTube", google: "Google",
      afis: "Afiş", "afiş": "Afiş", qr: "Afiş", universite: "Üniversite / topluluk", "üniversite": "Üniversite / topluluk",
      tavsiye: "Arkadaş tavsiyesi", ilan: "İlan sitesi" };
    var k = harita[kaynakParam.toLowerCase()];
    if (k) kaynakSec.value = k;
  }

  // ---- 6) Telefonda alttaki düğme: form ekrandayken gizlenir ----
  var altCta = document.querySelector(".alt-cta");
  var basvuru = document.getElementById("basvuru");
  if (altCta && basvuru && "IntersectionObserver" in window) {
    new IntersectionObserver(function (girdiler) {
      altCta.classList.toggle("gizle", girdiler[0].isIntersecting);
    }, { threshold: 0.05 }).observe(basvuru);
  }

  // ---- 7) Başvuru formu ----
  var form = document.getElementById("basvuru-formu");
  if (!form) return;

  var hataKutu = document.getElementById("form-hata");
  var tamamKutu = document.getElementById("form-tamam");
  var gonder = document.getElementById("gonder");
  var programAlani = document.getElementById("program-alani");
  var programGizli = document.getElementById("programlar-gizli");

  function secilenProgramlar() {
    return Array.prototype.map.call(
      programAlani.querySelectorAll("input:checked"),
      function (k) { return k.value; }
    );
  }

  function isaretle(el, yanlis) {
    el.classList.toggle("gecersiz", yanlis);
    if (el.setAttribute) el.setAttribute("aria-invalid", yanlis ? "true" : "false");
  }

  function denetle() {
    var sorunlar = [];
    var ad = form.ad, tel = form.telefon, hedef = form.hedef, eposta = form.eposta;

    var adYanlis = ad.value.trim().length < 2;
    isaretle(ad, adYanlis); if (adYanlis) sorunlar.push("ad soyad");

    var rakam = tel.value.replace(/\D/g, "");
    var telYanlis = rakam.length < 10 || rakam.length > 13;
    isaretle(tel, telYanlis); if (telYanlis) sorunlar.push("telefon");

    var epYanlis = eposta.value.trim() !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(eposta.value.trim());
    isaretle(eposta, epYanlis); if (epYanlis) sorunlar.push("e-posta");

    var progYanlis = secilenProgramlar().length === 0;
    isaretle(programAlani, progYanlis); if (progYanlis) sorunlar.push("program");

    var seviyeAlani = form.querySelector('input[name="seviye"]').closest("fieldset");
    var seviyeYanlis = !form.querySelector('input[name="seviye"]:checked');
    isaretle(seviyeAlani, seviyeYanlis); if (seviyeYanlis) sorunlar.push("seviye");

    var hedefYanlis = !hedef.value;
    isaretle(hedef, hedefYanlis); if (hedefYanlis) sorunlar.push("hedef");

    var onay = document.getElementById("onay");
    var onayYanlis = !onay.checked;
    isaretle(onay.closest(".onay"), onayYanlis); if (onayYanlis) sorunlar.push("onay kutusu");

    return sorunlar;
  }

  function hataGoster(metin) {
    hataKutu.textContent = metin;
    hataKutu.hidden = !metin;
  }

  function ozetMetni() {
    var satirlar = [
      "Merhaba, ders başvurusu:",
      "Ad: " + form.ad.value.trim(),
      "Telefon: " + form.telefon.value.trim(),
      "Program: " + secilenProgramlar().join(", "),
      "Seviye: " + (form.querySelector('input[name="seviye"]:checked') || {}).value,
      "Hedef: " + form.hedef.value,
      "Ders şekli: " + form.sekil.value
    ];
    if (egitimSec && egitimSec.value) satirlar.push("Eğitim: " + egitimSec.options[egitimSec.selectedIndex].text);
    if (form.butce.value) satirlar.push("Bütçe: " + form.butce.value);
    if (form.kaynak.value) satirlar.push("Kaynak: " + form.kaynak.value);
    if (paketGizli && paketGizli.value) satirlar.push("Paket: " + paketGizli.value);
    if (form.zaman.value.trim()) satirlar.push("Uygun zaman: " + form.zaman.value.trim());
    if (form.not.value.trim()) satirlar.push("Not: " + form.not.value.trim());
    return satirlar.join("\n");
  }

  // Seçim yapıldıkça kırmızı işaret kalksın
  form.addEventListener("change", function (e) {
    var fs = e.target.closest("fieldset");
    if (fs && fs.classList.contains("gecersiz")) isaretle(fs, false);
    var on = e.target.closest(".onay");
    if (on && on.classList.contains("gecersiz")) isaretle(on, false);
    if (e.target.classList && e.target.classList.contains("gecersiz")) isaretle(e.target, false);
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    hataGoster("");

    var sorunlar = denetle();
    if (sorunlar.length) {
      hataGoster("Eksik ya da hatalı alanlar: " + sorunlar.join(", ") + ".");
      var ilk = form.querySelector(".gecersiz");
      if (ilk) (ilk.querySelector ? (ilk.querySelector("input") || ilk) : ilk).focus();
      return;
    }

    programGizli.value = secilenProgramlar().join(", ");

    // Netlify dışında (ör. GitHub Pages) form kaydedecek sunucu yok: doğrudan WhatsApp adımına geç
    var netlifyde = /\.netlify\.app$/.test(location.hostname) || A.netlifyFormu === true;
    if (!netlifyde && waNo) {
      gonder.hidden = true;
      tamamGoster(false);
      return;
    }

    var veri = new URLSearchParams(new FormData(form)).toString();

    gonder.disabled = true;
    gonder.textContent = "Gönderiliyor…";

    fetch("/", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: veri
    })
      .then(function (yanit) { return yanit.ok; })
      .catch(function () { return false; })
      .then(function (kaydedildi) {
        gonder.disabled = false;
        gonder.textContent = "Başvuruyu gönder";

        if (!kaydedildi) {
          if (waNo) {
            hataGoster("Başvuru şu an kaydedilemedi. Aşağıdaki düğmeyle aynı bilgileri WhatsApp'tan gönderebilirsin.");
            gonder.hidden = true;
            tamamGoster(false);
          } else {
            hataGoster("Başvuru şu an gönderilemedi. İnternet bağlantını kontrol edip bir daha dener misin?");
          }
          return;
        }
        tamamGoster(true);
      });
  });

  function tamamGoster(kaydedildi) {
    var waOzet = tamamKutu.querySelector("[data-wa-ozet]");
    if (waNo && waOzet) {
      waOzet.href = waLink(ozetMetni());
      waOzet.hidden = false;
      if (!kaydedildi) waOzet.textContent = "Bilgileri WhatsApp'tan gönder";
    }
    if (kaydedildi) {
      // Formun alanlarını gizle, sadece teşekkür kutusu kalsın
      Array.prototype.forEach.call(form.children, function (c) {
        if (c !== tamamKutu && c.type !== "hidden") c.hidden = true;
      });
    } else {
      hataGoster("");
      tamamKutu.querySelector("h3").textContent = "Son bir adım kaldı.";
      tamamKutu.querySelector("p").textContent = "Bilgilerin hazır. Aşağıdaki düğmeye bas, WhatsApp açılınca mesajı göndermen yeterli.";
    }
    tamamKutu.hidden = false;
    tamamKutu.focus();
  }
})();
