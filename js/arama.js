

/* ==========================================================================
   KAMAN UBYO 2026 — Sayfa İçi Arama
   Header'a kendi arama kutusunu enjekte eder, bellek-içi sabit indeks üzerinde
   Türkçe-duyarlı (aksan/diakritik normalize) arama yapar. Bağımlılık yoktur.
   ========================================================================== */
(function () {
  "use strict";

  // Sitedeki sayfaların arama indeksi (başlık + açıklama + anahtar kelimeler)
  var SAYFALAR = [
    { baslik: "Anasayfa", url: "index.html",
      aciklama: "Kaman UBYO 2026 resmi platformu, duyurular ve vizyon.",
      anahtar: "anasayfa kaman ubyo ahilik egitim duyuru vizyon ogrenci isleri" },
    { baslik: "Kırşehir'de Gezilecek Yerler", url: "kirsehir.html",
      aciklama: "Cacabey, Japon Bahçesi, Seyfe Gölü, Kaman Kalehöyük ve daha fazlası.",
      anahtar: "kirsehir gezilecek yer cacabey medresesi japon bahcesi seyfe golu kaman kalehoyuk kent park mucur yeralti terme kaplica turistik gezi" },
    { baslik: "Düşünürler", url: "dusunurler.html",
      aciklama: "Ahi Evran, Aşık Paşa, Cacabey, Yunus Emre ve Kırşehir bilgeleri.",
      anahtar: "dusunur ahi evran asik pasa cacabey yunus emre suleyman turkmani elvan celebi fatma baci baba ilyas ahmet gulsehri bilge mutasavvif" },
    { baslik: "Akademik Kadro", url: "akademik_kadro.html",
      aciklama: "Kaman UBYO akademik ve idari kadrosu.",
      anahtar: "akademik kadro ogretim uyesi idari personel hoca mudur" },
    { baslik: "Hakkımızda", url: "hakkimizda.html",
      aciklama: "Kaman UBYO 2026 vizyonu ve projesi.",
      anahtar: "hakkimizda vizyon misyon proje amac biz kimiz" }
  ];

  // Türkçe karakterleri sadeleştir + küçült (arama eşleşmesini kolaylaştırır)
  function normalize(s) {
    return (s || "")
      .toLocaleLowerCase("tr")
      .replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ı/g, "i")
      .replace(/ö/g, "o").replace(/ş/g, "s").replace(/ü/g, "u")
      .replace(/î/g, "i").replace(/â/g, "a");
  }

  function stilEkle() {
    var css = ""
      + ".site-arama{position:relative;width:100%;max-width:320px;margin:4px auto 0;}"
      + ".site-arama #arama-girdi{width:100%;padding:9px 14px;border-radius:8px;"
      + "border:1px solid var(--border-color);background:rgba(11,19,21,0.9);color:var(--yazi-ana);"
      + "font-family:inherit;font-size:14px;outline:none;transition:border-color .3s ease,box-shadow .3s ease;}"
      + ".site-arama #arama-girdi:focus{border-color:var(--yesil-ana);box-shadow:0 0 0 3px rgba(5,150,105,.2);}"
      + ".site-arama #arama-sonuc{list-style:none;margin:6px 0 0;padding:6px;position:absolute;left:0;right:0;"
      + "background:var(--bg-card);border:1px solid var(--border-color);border-radius:10px;"
      + "box-shadow:0 12px 30px rgba(0,0,0,.5);z-index:1200;max-height:320px;overflow-y:auto;text-align:left;}"
      + ".site-arama #arama-sonuc li{list-style:none;}"
      + ".site-arama #arama-sonuc a{display:block;padding:9px 12px;border-radius:7px;text-decoration:none;color:var(--yazi-ana);}"
      + ".site-arama #arama-sonuc a:hover{background:rgba(5,150,105,.12);}"
      + ".site-arama #arama-sonuc strong{display:block;color:var(--yesil-parlak);font-size:14px;}"
      + ".site-arama #arama-sonuc span{display:block;color:var(--yazi-ikincil);font-size:12px;margin-top:2px;}"
      + ".site-arama .arama-bos{padding:10px 12px;color:var(--yazi-ikincil);font-size:13px;}"
      + "@media (min-width:992px){.site-arama{grid-column:3;justify-self:end;margin:0;}}";
    var el = document.createElement("style");
    el.textContent = css;
    document.head.appendChild(el);
  }

  function kacis(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function olustur() {
    var header = document.querySelector("header");
    if (!header) return;

    var sarmal = document.createElement("div");
    sarmal.className = "site-arama";
    sarmal.innerHTML =
      '<input type="search" id="arama-girdi" placeholder="Sitede ara..." aria-label="Sitede ara" autocomplete="off">' +
      '<ul id="arama-sonuc" role="listbox" hidden></ul>';
    header.appendChild(sarmal);

    var girdi = sarmal.querySelector("#arama-girdi");
    var sonuc = sarmal.querySelector("#arama-sonuc");

    function render(q) {
      var nq = normalize(q.trim());
      if (!nq) { sonuc.hidden = true; sonuc.innerHTML = ""; return; }
      var bulunan = SAYFALAR.filter(function (s) {
        return normalize(s.baslik + " " + s.aciklama + " " + s.anahtar).indexOf(nq) !== -1;
      });
      if (!bulunan.length) {
        sonuc.innerHTML = '<li class="arama-bos">Sonuç bulunamadı</li>';
      } else {
        sonuc.innerHTML = bulunan.map(function (s) {
          return '<li><a href="' + kacis(s.url) + '"><strong>' + kacis(s.baslik) +
                 "</strong><span>" + kacis(s.aciklama) + "</span></a></li>";
        }).join("");
      }
      sonuc.hidden = false;
    }

    girdi.addEventListener("input", function (e) { render(e.target.value); });
    girdi.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { girdi.value = ""; render(""); girdi.blur(); }
    });
    document.addEventListener("click", function (e) {
      if (!sarmal.contains(e.target)) { sonuc.hidden = true; }
    });
  }

  function init() { stilEkle(); olustur(); }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
