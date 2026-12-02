/*
  Klaudius: hlavní logika aplikace.
  Obrazovky se přepínají podle adresy za # (např. #/znacka).
*/
(function () {
  var T = window.TEXTY;
  var D = window.Data;
  var stav = D.nacist();
  var ui = { rozhovorAktivni: 0, filtrFaze: -1, novyNapad: { text: "", pilir: "", faze: [], stav: "0", poznamka: "" } };
  var app = document.getElementById("app");
  var poradiModulu = ["znacka", "vizual", "zakaznice", "rozhovor", "pilire", "napady"];

  /* ---------- Pomocníci ---------- */

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function pole(cesta) {
    var v = D.ziskat(stav, cesta);
    return Array.isArray(v) ? v : [];
  }

  function text(cesta) {
    var v = D.ziskat(stav, cesta);
    return v == null ? "" : v;
  }

  var casovacUlozeni;
  function ulozit() {
    clearTimeout(casovacUlozeni);
    casovacUlozeni = setTimeout(function () {
      if (D.ulozit(stav)) {
        oznameni(T.spolecne.ulozeno);
      } else {
        oznameni("Nepodařilo se uložit. Možná je plné úložiště prohlížeče (třeba kvůli velkému logu).", true);
      }
    }, 300);
  }

  var casovacOznameni;
  function oznameni(zprava, chyba) {
    var el = document.getElementById("oznameni");
    el.textContent = zprava;
    el.className = "oznameni ukazat" + (chyba ? " chyba" : "");
    clearTimeout(casovacOznameni);
    casovacOznameni = setTimeout(function () { el.className = "oznameni"; }, chyba ? 5000 : 1200);
  }

  function klaudius(textBubliny) {
    return '<div class="klaudius"><div class="klaudius-postava" aria-hidden="true">K</div>' +
      '<p class="klaudius-bublina">' + esc(textBubliny) + "</p></div>";
  }

  function chipy(cesta, moznosti, rezim, max) {
    // moznosti: pole textů, nebo pole [hodnota, popisek]
    var vybrane = pole(cesta);
    return '<div class="chipy" role="group">' + moznosti.map(function (m) {
      var hodnota = Array.isArray(m) ? m[0] : m;
      var popisek = Array.isArray(m) ? m[1] : m;
      var zapnuto = vybrane.indexOf(hodnota) !== -1;
      return '<button type="button" class="chip' + (zapnuto ? " zapnuto" : "") + '" aria-pressed="' + zapnuto +
        '" data-chip="' + esc(cesta) + '" data-hodnota="' + esc(hodnota) + '" data-rezim="' + (rezim || "vice") + '"' +
        (max ? ' data-max="' + max + '"' : "") + ">" + esc(popisek) + "</button>";
    }).join("") + "</div>";
  }

  function aiBox(klic, popis) {
    return '<details class="ai-box" data-ai="' + klic + '"><summary>' + esc(T.ai.nadpis) + "</summary>" +
      "<p>" + esc(popis) + "</p>" +
      '<pre class="ai-zadani"></pre>' +
      '<p class="jemne">' + esc(T.ai.upozorneni) + "</p>" +
      '<button type="button" class="tlacitko vedlejsi" data-akce="kopirovat-ai" data-ai="' + klic + '">' + esc(T.ai.kopirovat) + "</button>" +
      "</details>";
  }

  function hlavicka(nazev, zpet) {
    return '<header class="hlavicka">' +
      (zpet ? '<a class="zpet" href="#/prehled" aria-label="' + esc(T.spolecne.naPrehled) + '">←</a>' : '<span class="zpet-misto"></span>') +
      '<span class="hlavicka-nazev">' + esc(nazev) + "</span>" +
      (zpet ? '<span class="zpet-misto"></span>' : '<a class="hlavicka-odkaz" href="#/zaloha" aria-label="' + esc(T.prehled.zaloha) + '">⚙</a>') +
      "</header>";
  }

  function dalsiModul(id) {
    var i = poradiModulu.indexOf(id);
    var dalsi = poradiModulu[i + 1];
    return '<nav class="dalsi">' +
      (dalsi ? '<a class="tlacitko" href="#/' + dalsi + '">' + esc(T.spolecne.dalsi) + ": " + esc(T.moduly[dalsi].nazev) + "</a>" : "") +
      '<a class="tlacitko vedlejsi" href="#/prehled">' + esc(T.spolecne.naPrehled) + "</a></nav>";
  }

  function spojitVyber(cesta) {
    var o = D.ziskat(stav, cesta) || {};
    var casti = (o.vyber || []).slice();
    if (o.vlastni && o.vlastni.trim()) casti.push(o.vlastni.trim());
    return casti.join(", ");
  }

  /* ---------- Postup v modulech ---------- */

  function vyplneno(s) { return s != null && String(s).trim() !== ""; }

  function odpovezenaZnacka(id) {
    var o = stav.znacka[id] || {};
    return (o.vyber && o.vyber.length) || vyplneno(o.vlastni);
  }

  function postup(id) {
    switch (id) {
      case "znacka":
        return { hotovo: T.znacka.otazky.filter(function (q) { return odpovezenaZnacka(q.id); }).length, celkem: T.znacka.otazky.length };
      case "vizual":
        return { hotovo: (stav.vizual.sada ? 1 : 0) + (stav.vizual.ton.length || vyplneno(stav.vizual.tonVlastni) ? 1 : 0), celkem: 2 };
      case "zakaznice":
        return { hotovo: T.zakaznice.otazky.filter(function (q) { return vyplneno(text("zakaznice." + q.id + ".text")); }).length, celkem: T.zakaznice.otazky.length };
      case "rozhovor":
        var hotoveRozhovory = stav.rozhovor.zakaznice.filter(function (z) {
          return Object.keys(z.odpovedi).filter(function (k) { return vyplneno(z.odpovedi[k]); }).length >= 4;
        }).length;
        return { hotovo: Math.min(hotoveRozhovory, T.rozhovor.min), celkem: T.rozhovor.min, popis: hotoveRozhovory + " z 3 až 5 rozhovorů" };
      case "pilire":
        var pocet = stav.pilire.pilire.filter(function (p) { return vyplneno(p.nazev); }).length;
        return { hotovo: Math.min(pocet, 3), celkem: 3, popis: pocet + " z 3 až 4 pilířů" };
      case "napady":
        var n = stav.napady.length;
        return { hotovo: Math.min(n, 5), celkem: 5, popis: n === 1 ? "1 nápad" : (n >= 2 && n <= 4 ? n + " nápady" : n + " nápadů") };
    }
  }

  /* ---------- Obrazovky ---------- */

  var obrazovky = {};

  obrazovky.odemknuti = function () {
    var o = T.odemknuti;
    return '<main class="obrazovka uvod odemknuti">' +
      '<div class="uvod-postava" aria-hidden="true">K</div>' +
      "<h1>" + esc(o.nadpis) + "</h1>" +
      "<p>" + esc(o.text) + "</p>" +
      '<form class="otazka" data-akce="odemknout" novalidate>' +
      '<label class="popisek" for="kod">' + esc(o.popisek) + "</label>" +
      '<input id="kod" name="kod" type="text" class="pole pole-kod" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" inputmode="text" placeholder="' + esc(o.placeholder) + '" value="' + esc(ui.kod || "") + '">' +
      '<p class="chyba-text" id="chyba-kodu" role="alert">' + esc(ui.chybaKodu || "") + "</p>" +
      '<button type="submit" class="tlacitko velke">' + esc(o.tlacitko) + "</button>" +
      "</form>" +
      '<p class="jemne">' + esc(o.pomoc) + "</p>" +
      "</main>";
  };

  obrazovky.uvod = function () {
    var u = T.uvod;
    return '<main class="obrazovka uvod">' +
      '<div class="uvod-postava" aria-hidden="true">K</div>' +
      "<h1>" + esc(u.nadpis) + "</h1>" +
      u.text.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") +
      '<section class="karta-sekce"><h2>' + esc(u.pravidlaNadpis) + "</h2><ol class=\"pravidla\">" +
      u.pravidla.map(function (p) { return "<li><strong>" + esc(p[0]) + "</strong> " + esc(p[1]) + "</li>"; }).join("") +
      "</ol></section>" +
      '<section class="karta-sekce"><h2>' + esc(u.casNadpis) + '</h2><dl class="cas">' +
      u.cas.map(function (c) { return "<dt>" + esc(c[0]) + "</dt><dd>" + esc(c[1]) + "</dd>"; }).join("") +
      "</dl></section>" +
      '<button type="button" class="tlacitko velke" data-akce="uvod-hotovo">' + esc(u.tlacitko) + "</button>" +
      "</main>";
  };

  obrazovky.prehled = function () {
    var p = T.prehled;
    var zacala = poradiModulu.some(function (id) { return postup(id).hotovo > 0; });
    return hlavicka(T.aplikace, false) + '<main class="obrazovka">' +
      klaudius(zacala ? p.pozdravPokracovani : p.pozdrav) +
      p.sekce.map(function (s) {
        var obsah;
        if (s.moduly) {
          obsah = s.moduly.map(function (id) {
            var m = T.moduly[id];
            var po = postup(id);
            var procenta = Math.round((po.hotovo / po.celkem) * 100);
            var hotovo = po.hotovo >= po.celkem;
            return '<a class="modul' + (hotovo ? " hotovo" : "") + '" href="#/' + id + '">' +
              '<span class="modul-nazev">' + esc(m.nazev) + (hotovo ? ' <span class="fajfka" aria-label="' + esc(T.spolecne.hotovo) + '">✓</span>' : "") + "</span>" +
              '<span class="modul-popis">' + esc(m.kratce) + "</span>" +
              '<span class="postup" aria-hidden="true"><span style="width:' + procenta + '%"></span></span>' +
              '<span class="modul-stav">' + esc(po.popis || (po.hotovo + " z " + po.celkem)) + "</span>" +
              "</a>";
          }).join("");
        } else {
          obsah = s.pripravujeme.map(function (n) {
            return '<div class="modul zamceny"><span class="modul-nazev">' + esc(n) + '</span><span class="stitek">' + esc(p.pripravujemeStitek) + "</span></div>";
          }).join("");
        }
        return '<section class="sekce"><h2><span class="sekce-pismeno">' + s.id + "</span>" + esc(s.nazev) + "</h2>" +
          '<p class="jemne">' + esc(s.popis) + "</p>" + obsah + "</section>";
      }).join("") +
      "</main>";
  };

  obrazovky.znacka = function () {
    var z = T.znacka;
    return hlavicka(T.moduly.znacka.nazev, true) + '<main class="obrazovka">' +
      klaudius(z.klaudius) +
      z.otazky.map(function (q, i) {
        var cesta = "znacka." + q.id;
        var html = '<section class="otazka"><h2><span class="cislo">' + (i + 1) + "</span>" + esc(q.otazka) + "</h2>";
        if (q.typ === "text") {
          html += '<input type="text" class="pole" data-cesta="' + cesta + '.vlastni" value="' + esc(text(cesta + ".vlastni")) + '" placeholder="' + esc(q.placeholder || "") + '">';
        } else {
          if (q.max) html += '<p class="jemne">Vyber nejvýš ' + q.max + ".</p>";
          html += chipy(cesta + ".vyber", q.nabidka, q.typ, q.max);
          html += '<input type="text" class="pole" data-cesta="' + cesta + '.vlastni" value="' + esc(text(cesta + ".vlastni")) + '" placeholder="' + esc(z.vlastniPlaceholder) + '">';
        }
        return html + "</section>";
      }).join("") +
      '<p class="zaver">' + esc(z.hotovo) + "</p>" +
      dalsiModul("znacka") + "</main>";
  };

  obrazovky.vizual = function () {
    var v = T.vizual;
    var s = stav.vizual;
    nacistPisma();
    return hlavicka(T.moduly.vizual.nazev, true) + '<main class="obrazovka">' +
      klaudius(v.klaudius) +
      '<section class="otazka"><h2>' + esc(v.sadyNadpis) + '</h2><div class="sady">' +
      v.sady.map(function (sada) {
        var zapnuto = s.sada === sada.id;
        return '<button type="button" class="sada' + (zapnuto ? " zapnuto" : "") + '" aria-pressed="' + zapnuto + '" data-akce="sada" data-id="' + sada.id + '">' +
          '<span class="vzorky">' + ["hlavni", "doplnkova", "pozadi", "akcent"].map(function (k) {
            return '<span style="background:' + sada.barvy[k] + '"></span>';
          }).join("") + "</span>" + esc(sada.nazev) + "</button>";
      }).join("") + "</div></section>" +
      '<section class="otazka"><h2>' + esc(v.barvyNadpis) + '</h2><div class="barvy">' +
      Object.keys(v.barvyPopisky).map(function (k) {
        return '<label class="barva"><input type="color" data-cesta="vizual.barvy.' + k + '" value="' + esc(s.barvy[k]) + '">' +
          "<span>" + esc(v.barvyPopisky[k]) + '<br><code>' + esc(s.barvy[k]) + "</code></span></label>";
      }).join("") + "</div></section>" +
      '<section class="otazka"><h2>' + esc(v.pismaNadpis) + '</h2><p class="jemne">' + esc(v.pismaPopis) + "</p>" +
      '<label class="popisek">' + esc(v.pismoNadpisPopisek) + '<select class="pole" data-cesta="vizual.pismoNadpis">' +
      v.pismaNadpisy.map(function (f) { return '<option' + (f === s.pismoNadpis ? " selected" : "") + ' style="font-family:\'' + f + '\'">' + esc(f) + "</option>"; }).join("") +
      "</select></label>" +
      '<label class="popisek">' + esc(v.pismoTextPopisek) + '<select class="pole" data-cesta="vizual.pismoText">' +
      v.pismaText.map(function (f) { return '<option' + (f === s.pismoText ? " selected" : "") + ' style="font-family:\'' + f + '\'">' + esc(f) + "</option>"; }).join("") +
      "</select></label></section>" +
      '<section class="otazka"><h2>' + esc(v.tonNadpis) + "</h2>" +
      chipy("vizual.ton", v.ton, "vice") +
      '<input type="text" class="pole" data-cesta="vizual.tonVlastni" value="' + esc(s.tonVlastni) + '" placeholder="' + esc(T.znacka.vlastniPlaceholder) + '">' +
      "</section>" +
      '<section class="otazka"><h2>' + esc(v.logoNadpis) + '</h2><p class="jemne">' + esc(v.logoPopis) + "</p>" +
      '<input type="file" accept="image/*" class="pole" data-akce="logo">' +
      (s.logo ? '<button type="button" class="tlacitko vedlejsi male" data-akce="logo-smazat">' + esc(v.logoSmazat) + "</button>" : "") +
      "</section>" +
      '<section class="otazka"><h2>' + esc(v.kartaNadpis) + '</h2><p class="jemne">' + esc(v.kartaPopis) + "</p>" +
      '<div id="karta-misto"></div>' +
      '<button type="button" class="tlacitko vedlejsi" data-akce="tisk">' + esc(v.kartaTisk) + "</button></section>" +
      dalsiModul("vizual") + "</main>";
  };

  function kartaZnacky() {
    var s = stav.vizual;
    var b = s.barvy;
    var nazev = text("znacka.nazev.vlastni") || "Tvoje značka";
    var radky = [
      ["Vyrábím", spojitVyber("znacka.co")],
      ["Pro koho", spojitVyber("znacka.proKoho")],
      ["Čím se liším", spojitVyber("znacka.lisi")],
      ["Kam směřuju", spojitVyber("znacka.smer")]
    ].filter(function (r) { return r[1]; });
    var slova = spojitVyber("znacka.slova");
    var ton = s.ton.slice();
    if (vyplneno(s.tonVlastni)) ton.push(s.tonVlastni.trim());
    if (stav.znacka.mluvim && stav.znacka.mluvim.vyber && stav.znacka.mluvim.vyber.length) ton.unshift(stav.znacka.mluvim.vyber[0]);

    return '<article class="karta-znacky" id="karta-znacky" style="background:' + esc(b.pozadi) + ";color:" + esc(tmavaBarva(b.pozadi) ? "#ffffff" : "#23322D") +
      ";font-family:'" + esc(s.pismoText) + "',sans-serif;border-color:" + esc(b.doplnkova) + '">' +
      '<div class="kz-hlava" style="background:' + esc(b.hlavni) + ";color:" + (tmavaBarva(b.hlavni) ? "#fff" : "#23322D") + '">' +
      (s.logo ? '<img class="kz-logo" src="' + esc(s.logo) + '" alt="Logo">' : "") +
      '<h3 style="font-family:\'' + esc(s.pismoNadpis) + "',serif\">" + esc(nazev) + "</h3>" +
      (slova ? '<p class="kz-slova">' + esc(slova) + "</p>" : "") +
      "</div>" +
      '<div class="kz-telo">' +
      (radky.length ? "<dl>" + radky.map(function (r) {
        return '<dt style="color:' + esc(b.hlavni) + '">' + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd>";
      }).join("") + "</dl>" : '<p class="jemne">Vyplň Moje značka a tady se objeví souhrn.</p>') +
      '<div class="kz-barvy">' + ["hlavni", "doplnkova", "pozadi", "akcent"].map(function (k) {
        return '<div><span style="background:' + esc(b[k]) + '"></span><small>' + esc(T.vizual.barvyPopisky[k]) + "<br>" + esc(b[k]) + "</small></div>";
      }).join("") + "</div>" +
      '<div class="kz-pisma"><div><span class="kz-ukazka" style="font-family:\'' + esc(s.pismoNadpis) + "',serif;color:" + esc(b.hlavni) + '">Aa</span><small>Nadpisy<br>' + esc(s.pismoNadpis) + "</small></div>" +
      '<div><span class="kz-ukazka" style="font-family:\'' + esc(s.pismoText) + "',sans-serif\">Aa</span><small>Text<br>" + esc(s.pismoText) + "</small></div></div>" +
      (ton.length ? '<p class="kz-ton"><strong style="color:' + esc(b.hlavni) + '">Tón:</strong> ' + esc(ton.join(", ")) + "</p>" : "") +
      '<span class="kz-akcent" style="background:' + esc(b.akcent) + '"></span>' +
      "</div></article>";
  }

  function tmavaBarva(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex || "");
    if (!m) return false;
    var n = parseInt(m[1], 16);
    var r = (n >> 16) & 255, g = (n >> 8) & 255, bl = n & 255;
    return (0.299 * r + 0.587 * g + 0.114 * bl) < 150;
  }

  function prekreslitKartu() {
    var misto = document.getElementById("karta-misto");
    if (misto) misto.innerHTML = kartaZnacky();
  }

  var pismaNactena = false;
  function nacistPisma() {
    if (pismaNactena) return;
    pismaNactena = true;
    var link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Lora:wght@400;600&family=DM+Serif+Display&family=Poppins:wght@400;600&family=Caveat:wght@500;700&family=Nunito:wght@400;700&family=Lato:wght@400;700&family=Work+Sans:wght@400;600&display=swap";
    document.head.appendChild(link);
  }

  obrazovky.zakaznice = function () {
    var z = T.zakaznice;
    return hlavicka(T.moduly.zakaznice.nazev, true) + '<main class="obrazovka">' +
      klaudius(z.klaudius) +
      z.otazky.map(function (q, i) {
        var cesta = "zakaznice." + q.id;
        return '<section class="otazka"><h2><span class="cislo">' + (i + 1) + "</span>" + esc(q.otazka) + "</h2>" +
          '<textarea class="pole" rows="3" data-cesta="' + cesta + '.text">' + esc(text(cesta + ".text")) + "</textarea>" +
          chipy(cesta + ".jistota", [["jiste", z.jiste], ["tusim", z.tusim]], "jedna") +
          "</section>";
      }).join("") +
      aiBox("zakaznice", z.ai.popis) +
      dalsiModul("zakaznice") + "</main>";
  };

  obrazovky.rozhovor = function () {
    var r = T.rozhovor;
    var zak = stav.rozhovor.zakaznice;
    if (ui.rozhovorAktivni >= zak.length) ui.rozhovorAktivni = zak.length - 1;
    var a = ui.rozhovorAktivni;
    var cesta = "rozhovor.zakaznice." + a;
    return hlavicka(T.moduly.rozhovor.nazev, true) + '<main class="obrazovka">' +
      klaudius(r.klaudius) +
      '<section class="otazka"><h2>Otázky pro zákaznici</h2><ol class="seznam-otazek">' +
      r.otazky.map(function (q) { return "<li>" + esc(q.otazka) + "</li>"; }).join("") + "</ol>" +
      '<button type="button" class="tlacitko vedlejsi" data-akce="kopirovat-otazky">' + esc(r.kopirovatOtazky) + "</button></section>" +
      '<div class="zalozky" role="tablist">' +
      zak.map(function (z, i) {
        var vyplnenych = Object.keys(z.odpovedi).filter(function (k) { return vyplneno(z.odpovedi[k]); }).length;
        return '<button type="button" role="tab" class="zalozka' + (i === a ? " aktivni" : "") + '" aria-selected="' + (i === a) + '" data-akce="zalozka" data-i="' + i + '">' +
          esc(r.zakaznice) + " " + (i + 1) + (vyplnenych >= 4 ? " ✓" : "") + "</button>";
      }).join("") +
      (zak.length < r.max ? '<button type="button" class="zalozka pridat" data-akce="pridat-zakaznici" aria-label="' + esc(r.pridat) + '">+</button>' : "") +
      "</div>" +
      '<section class="panel" role="tabpanel">' +
      '<h2 class="panel-nadpis">' + esc(r.zakaznice) + " " + (a + 1) + "</h2>" +
      '<p class="popisek">' + esc(r.kanalNadpis) + "</p>" +
      chipy(cesta + ".kanal", r.kanaly, "jedna") +
      r.otazky.map(function (q, i) {
        return '<label class="popisek otazka-rozhovor"><span><span class="cislo male">' + (i + 1) + "</span>" + esc(q.otazka) + "</span>" +
          (q.napoveda ? '<small class="jemne">' + esc(q.napoveda) + "</small>" : "") +
          '<textarea class="pole" rows="2" data-cesta="' + cesta + ".odpovedi." + q.id + '">' + esc(text(cesta + ".odpovedi." + q.id)) + "</textarea></label>";
      }).join("") +
      (zak.length > 1 ? '<button type="button" class="tlacitko odkaz-smazat" data-akce="odebrat-zakaznici" data-potvrdit="' + esc(T.napady.smazatPotvrdit) + '">' + esc(r.odebrat) + "</button>" : "") +
      "</section>" +
      aiBox("rozhovor", r.ai.popis) +
      dalsiModul("rozhovor") + "</main>";
  };

  obrazovky.pilire = function () {
    var p = T.pilire;
    var zak = stav.rozhovor.zakaznice;
    var maOdpovedi = zak.some(function (z) { return Object.keys(z.odpovedi).some(function (k) { return vyplneno(z.odpovedi[k]); }); });
    var odpovedi = maOdpovedi ? T.rozhovor.otazky.map(function (q) {
      var radky = zak.map(function (z, i) {
        return vyplneno(z.odpovedi[q.id]) ? "<li><strong>" + (i + 1) + ".</strong> " + esc(z.odpovedi[q.id]) + "</li>" : "";
      }).join("");
      return radky ? "<details class=\"odpovedi\"><summary>" + esc(q.otazka) + "</summary><ul>" + radky + "</ul></details>" : "";
    }).join("") : '<p class="jemne">' + esc(p.odpovediPrazdne) + ' <a href="#/rozhovor">' + esc(T.moduly.rozhovor.nazev) + "</a></p>";

    var pocetZakaznic = Math.max(zak.length, 1);
    var moznostiPoctu = [];
    for (var n = 1; n <= pocetZakaznic; n++) moznostiPoctu.push(n);

    var seznamy = p.seznamy.map(function (s) {
      var polozky = stav.pilire[s.id] || [];
      return '<section class="otazka"><h2>' + esc(s.nazev) + "</h2>" +
        (polozky.length ? '<ul class="polozky">' + polozky.map(function (pol, i) {
          var c = "pilire." + s.id + "." + i;
          return '<li class="polozka' + (pol.pocet >= 2 ? " vzorec" : "") + '">' +
            '<input type="text" class="pole" data-cesta="' + c + '.text" value="' + esc(pol.text) + '" aria-label="' + esc(s.nazev) + '">' +
            '<label class="pocet"><span class="vizualne-skryte">' + esc(p.pocet) + '</span><select class="pole" data-cesta="' + c + '.pocet" data-cislo="1" data-prekreslit="1">' +
            moznostiPoctu.map(function (n) { return "<option" + (Number(pol.pocet) === n ? " selected" : "") + ' value="' + n + '">' + n + "×</option>"; }).join("") +
            "</select></label>" +
            (pol.pocet >= 2 ? '<span class="stitek vzorec-stitek">' + esc(p.vzorec) + "</span>" : "") +
            '<button type="button" class="smazat-x" data-akce="smazat-polozku" data-seznam="' + s.id + '" data-i="' + i + '" aria-label="' + esc(T.napady.smazat) + '" data-potvrdit="?">×</button>' +
            "</li>";
        }).join("") + "</ul>" : "") +
        '<form class="pridat-radek" data-akce="pridat-polozku" data-seznam="' + s.id + '">' +
        '<input type="text" class="pole" name="text" placeholder="' + esc(s.placeholder) + '" aria-label="' + esc(s.nazev) + '">' +
        '<button type="submit" class="tlacitko male">' + esc(p.pridat) + "</button></form></section>";
    }).join("");

    var kontrola = '<section class="otazka"><h2>' + esc(p.kontrolaNadpis) + '</h2><ul class="kontrola">' +
      p.kontrola.map(function (k, i) {
        return '<li><label><input type="checkbox" data-cesta="pilire.kontrola.' + i + '"' + (stav.pilire.kontrola[i] ? " checked" : "") + "> " + esc(k) + "</label></li>";
      }).join("") + "</ul></section>";

    var pil = stav.pilire.pilire;
    var pilire = '<section class="otazka"><h2>' + esc(p.pilireNadpis) + '</h2><p class="jemne">' + esc(p.pilirePopis) + "</p>" +
      pil.map(function (x, i) {
        return '<div class="pilir"><span class="cislo">' + (i + 1) + "</span><div>" +
          '<input type="text" class="pole" data-cesta="pilire.pilire.' + i + '.nazev" value="' + esc(x.nazev) + '" placeholder="' + esc(p.pilirNazev) + '">' +
          '<textarea class="pole" rows="2" data-cesta="pilire.pilire.' + i + '.situace" placeholder="' + esc(p.pilirSituace) + '">' + esc(x.situace) + "</textarea></div>" +
          '<button type="button" class="smazat-x" data-akce="smazat-pilir" data-i="' + i + '" aria-label="' + esc(T.napady.smazat) + '" data-potvrdit="?">×</button></div>';
      }).join("") +
      (pil.length < p.maxPiliru ? '<button type="button" class="tlacitko vedlejsi" data-akce="pridat-pilir">' + esc(p.pridatPilir) + "</button>" : "") +
      "</section>";

    return hlavicka(T.moduly.pilire.nazev, true) + '<main class="obrazovka">' +
      klaudius(p.klaudius) +
      '<section class="otazka"><h2>' + esc(p.odpovediNadpis) + "</h2>" + odpovedi + "</section>" +
      aiBox("pilire", p.ai.popis) +
      seznamy + kontrola + pilire +
      dalsiModul("pilire") + "</main>";
  };

  obrazovky.napady = function () {
    var n = T.napady;
    var pil = stav.pilire.pilire.filter(function (p) { return vyplneno(p.nazev); });
    function moznostiPiliru(vybrany) {
      return '<option value="">' + esc(n.bezPiliru) + "</option>" + pil.map(function (p) {
        return "<option" + (p.nazev === vybrany ? " selected" : "") + ' value="' + esc(p.nazev) + '">' + esc(p.nazev) + "</option>";
      }).join("");
    }
    function moznostiSeznamu(seznam, vybrany) {
      return seznam.map(function (s, i) { return "<option" + (String(vybrany) === String(i) ? " selected" : "") + ' value="' + i + '">' + esc(s) + "</option>"; }).join("");
    }

    var chybiFaze = n.fazeMoznosti.filter(function (f, i) {
      return !stav.napady.some(function (x) { return String(x.faze) === String(i); });
    });

    var nn = ui.novyNapad;
    var formular = '<form class="otazka novy-napad" data-akce="pridat-napad"><h2>' + esc(n.novyNapad) + "</h2>" +
      '<textarea class="pole" rows="2" name="text" required placeholder="' + esc(n.napadPlaceholder) + '">' + esc(nn.text) + "</textarea>" +
      '<label class="popisek">' + esc(n.pilir) + '<select class="pole" name="pilir">' + moznostiPiliru(nn.pilir) + "</select></label>" +
      '<fieldset class="faze-volba"><legend class="popisek">' + esc(n.faze) + "</legend>" +
      n.fazeMoznosti.map(function (f, i) {
        return '<label class="faze-moznost"><input type="radio" name="faze" value="' + i + '"' + (i === 0 ? " checked" : "") + "><span><strong>" + esc(f) + "</strong><small>" + esc(n.fazePopisy[i]) + "</small></span></label>";
      }).join("") + "</fieldset>" +
      '<button type="submit" class="tlacitko">' + esc(n.pridat) + "</button></form>";

    var filtr = '<div class="chipy filtr">' +
      [[-1, n.filtrVse]].concat(n.fazeMoznosti.map(function (f, i) { return [i, f]; })).map(function (f) {
        var pocet = f[0] === -1 ? stav.napady.length : stav.napady.filter(function (x) { return String(x.faze) === String(f[0]); }).length;
        return '<button type="button" class="chip' + (ui.filtrFaze === f[0] ? " zapnuto" : "") + '" data-akce="filtr" data-faze="' + f[0] + '">' + esc(f[1]) + " (" + pocet + ")</button>";
      }).join("") + "</div>";

    var seznam = stav.napady.map(function (x, i) { return [x, i]; }).filter(function (p) {
      return ui.filtrFaze === -1 || String(p[0].faze) === String(ui.filtrFaze);
    }).reverse().map(function (p) {
      var x = p[0], i = p[1], c = "napady." + i;
      return '<article class="napad">' +
        '<textarea class="pole napad-text" rows="2" data-cesta="' + c + '.text" aria-label="' + esc(n.napadPlaceholder) + '">' + esc(x.text) + "</textarea>" +
        '<div class="napad-volby">' +
        '<label class="popisek">' + esc(n.pilir) + '<select class="pole" data-cesta="' + c + '.pilir">' + moznostiPiliru(x.pilir) + "</select></label>" +
        '<label class="popisek">' + esc(n.faze) + '<select class="pole" data-cesta="' + c + '.faze" data-prekreslit="1">' + moznostiSeznamu(n.fazeMoznosti, x.faze) + "</select></label>" +
        '<label class="popisek">' + esc(n.stav) + '<select class="pole" data-cesta="' + c + '.stav">' + moznostiSeznamu(n.stavy, x.stav) + "</select></label>" +
        "</div>" +
        '<button type="button" class="tlacitko odkaz-smazat" data-akce="smazat-napad" data-i="' + i + '" data-potvrdit="' + esc(n.smazatPotvrdit) + '">' + esc(n.smazat) + "</button>" +
        "</article>";
    }).join("");

    return hlavicka(T.moduly.napady.nazev, true) + '<main class="obrazovka">' +
      '<div class="klaudius"><div class="klaudius-postava" aria-hidden="true">K</div><div class="klaudius-bublina"><p>' + esc(n.klaudius) + "</p><ul>" +
      n.pruvodniOtazky.map(function (q) { return "<li>" + esc(q) + "</li>"; }).join("") + "</ul></div></div>" +
      formular +
      (stav.napady.length && chybiFaze.length ? '<p class="upozorneni">' + esc(n.pokryti) + " " + esc(chybiFaze.join(", ")) + "</p>" : "") +
      (stav.napady.length ? filtr + '<div class="napady">' + seznam + "</div>" : '<p class="jemne prazdne">' + esc(n.prazdne) + "</p>") +
      dalsiModul("napady") + "</main>";
  };

  obrazovky.zaloha = function () {
    var z = T.zaloha;
    var posledni = stav.posledniZaloha ? new Date(stav.posledniZaloha).toLocaleDateString("cs-CZ") : z.nikdy;
    return hlavicka(z.nadpis, true) + '<main class="obrazovka">' +
      '<section class="otazka"><p>' + esc(z.popis) + "</p>" +
      '<p class="jemne">' + esc(z.posledni) + " " + esc(posledni) + "</p>" +
      '<button type="button" class="tlacitko" data-akce="stahnout-zalohu">' + esc(z.stahnout) + "</button></section>" +
      '<section class="otazka"><h2>' + esc(z.nahrat) + '</h2><p class="jemne">' + esc(z.nahratPopis) + "</p>" +
      '<input type="file" accept="application/json,.json" class="pole" data-akce="nahrat-zalohu"></section>' +
      '<section class="otazka">' +
      '<button type="button" class="tlacitko vedlejsi" data-akce="uvod-znovu">' + esc(z.uvodZnovu) + "</button>" +
      '<button type="button" class="tlacitko odkaz-smazat" data-akce="smazat-vse" data-potvrdit="' + esc(z.smazatVsePotvrdit) + '">' + esc(z.smazatVse) + "</button>" +
      "</section></main>";
  };

  /* ---------- Zadání pro AI ---------- */

  function nahradit(sablona, hodnoty) {
    return sablona.replace(/\{(\w+)\}/g, function (_, k) { return hodnoty[k] != null ? hodnoty[k] : "{" + k + "}"; });
  }

  function coAKomu() {
    return {
      co: spojitVyber("znacka.co") || "[co]",
      komu: spojitVyber("znacka.proKoho") || "[komu]"
    };
  }

  function odpovediRozhovoru() {
    var vyplnene = stav.rozhovor.zakaznice.filter(function (z) {
      return Object.keys(z.odpovedi).some(function (k) { return vyplneno(z.odpovedi[k]); });
    });
    return {
      pocet: vyplnene.length || "[počet]",
      text: vyplnene.map(function (z, i) {
        return "Zákaznice " + (i + 1) + ":\n" + T.rozhovor.otazky.map(function (q) {
          return "- " + q.otazka + " " + (vyplneno(z.odpovedi[q.id]) ? z.odpovedi[q.id].trim() : "(bez odpovědi)");
        }).join("\n");
      }).join("\n\n") || "[odpovědi]"
    };
  }

  var zadani = {
    zakaznice: function () {
      var h = coAKomu();
      h.odpovedi = T.zakaznice.otazky.map(function (q, i) {
        var o = text("zakaznice." + q.id + ".text").trim();
        var jistota = pole("zakaznice." + q.id + ".jistota")[0];
        return (i + 1) + ". " + q.otazka + "\n" + (o || "(zatím bez odpovědi)") + (jistota === "tusim" ? " (jen tuším)" : jistota === "jiste" ? " (vím jistě)" : "");
      }).join("\n\n");
      return nahradit(T.zakaznice.ai.zadani, h);
    },
    rozhovor: function () {
      return nahradit(T.rozhovor.ai.zadani, coAKomu());
    },
    pilire: function () {
      var o = odpovediRozhovoru();
      return nahradit(T.pilire.ai.zadani, { pocet: o.pocet, odpovedi: o.text });
    }
  };

  /* ---------- Události ---------- */

  function kopirovat(textKeZkopirovani, tlacitko) {
    function hotovo() {
      if (!tlacitko) return;
      var puvodni = tlacitko.textContent;
      tlacitko.textContent = T.ai.zkopirovano;
      setTimeout(function () { tlacitko.textContent = puvodni; }, 1500);
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(textKeZkopirovani).then(hotovo, function () { zalozniKopirovani(textKeZkopirovani); hotovo(); });
    } else {
      zalozniKopirovani(textKeZkopirovani);
      hotovo();
    }
  }

  function zalozniKopirovani(t) {
    var ta = document.createElement("textarea");
    ta.value = t;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
  }

  function zmena(e) {
    var el = e.target;
    var cesta = el.getAttribute("data-cesta");
    if (!cesta) {
      // Rozepsaný nový nápad si pamatujeme, ať nezmizí při přepnutí filtru.
      if (el.form && el.form.getAttribute("data-akce") === "pridat-napad" && el.name === "text") ui.novyNapad.text = el.value;
      return;
    }
    var hodnota = el.type === "checkbox" ? el.checked : el.value;
    if (el.getAttribute("data-cislo")) hodnota = Number(hodnota);
    D.nastavit(stav, cesta, hodnota);
    ulozit();
    if (cesta.indexOf("vizual.") === 0) {
      if (el.type === "color") {
        var code = el.parentNode.querySelector("code");
        if (code) code.textContent = hodnota;
      }
      prekreslitKartu();
    }
    if (e.type === "change" && el.getAttribute("data-prekreslit")) vykreslit();
  }

  app.addEventListener("input", zmena);
  app.addEventListener("change", function (e) {
    var akce = e.target.getAttribute("data-akce");
    if (akce === "logo") return nahratLogo(e.target);
    if (akce === "nahrat-zalohu") return nahratZalohu(e.target);
    if (e.target.tagName === "SELECT" || e.target.type === "checkbox") zmena(e);
  });

  app.addEventListener("submit", function (e) {
    e.preventDefault();
    var f = e.target;
    var akce = f.getAttribute("data-akce");
    if (akce === "odemknout") {
      odemknout(f);
    } else if (akce === "pridat-polozku") {
      var t = f.elements.text.value.trim();
      if (!t) return;
      var seznam = f.getAttribute("data-seznam");
      stav.pilire[seznam].push({ text: t, pocet: 1 });
      ulozit();
      vykreslit();
      var nove = app.querySelector('form[data-seznam="' + seznam + '"] input');
      if (nove) nove.focus();
    } else if (akce === "pridat-napad") {
      var text = f.elements.text.value.trim();
      if (!text) return;
      stav.napady.push({
        text: text,
        pilir: f.elements.pilir.value,
        faze: (f.querySelector('input[name="faze"]:checked') || { value: "0" }).value,
        stav: "0",
        vytvoreno: new Date().toISOString()
      });
      ui.novyNapad = { text: "", pilir: f.elements.pilir.value };
      ui.filtrFaze = -1;
      ulozit();
      vykreslit();
      oznameni("Nápad je v bance.");
    }
  });

  // Tlačítka, která mažou, potřebují dvě klepnutí.
  function potvrzeno(tl) {
    var dotaz = tl.getAttribute("data-potvrdit");
    if (!dotaz) return true;
    if (tl.getAttribute("data-pripraveno") === "1") return true;
    tl.setAttribute("data-pripraveno", "1");
    tl.setAttribute("data-puvodni", tl.textContent);
    tl.textContent = dotaz;
    tl.classList.add("potvrdit");
    setTimeout(function () {
      if (!tl.isConnected) return;
      tl.removeAttribute("data-pripraveno");
      tl.textContent = tl.getAttribute("data-puvodni");
      tl.classList.remove("potvrdit");
    }, 4000);
    return false;
  }

  app.addEventListener("click", function (e) {
    var chip = e.target.closest("[data-chip]");
    if (chip) return prepnoutChip(chip);
    var tl = e.target.closest("[data-akce]");
    if (!tl || tl.tagName === "FORM" || tl.tagName === "INPUT") return;
    var akce = tl.getAttribute("data-akce");
    if (!potvrzeno(tl)) return;

    switch (akce) {
      case "uvod-hotovo":
        stav.uvodVideny = true; ulozit(); location.hash = "#/prehled"; break;
      case "uvod-znovu":
        location.hash = "#/uvod"; break;
      case "sada":
        var sada = T.vizual.sady.filter(function (s) { return s.id === tl.getAttribute("data-id"); })[0];
        stav.vizual.sada = sada.id;
        stav.vizual.barvy = Object.assign({}, sada.barvy);
        ulozit(); vykreslit(); break;
      case "logo-smazat":
        stav.vizual.logo = ""; ulozit(); vykreslit(); break;
      case "tisk":
        document.body.classList.add("tisk-karty");
        window.print();
        setTimeout(function () { document.body.classList.remove("tisk-karty"); }, 500);
        break;
      case "kopirovat-ai":
        kopirovat(zadani[tl.getAttribute("data-ai")](), tl); break;
      case "kopirovat-otazky":
        kopirovat(T.rozhovor.zpravaUvod + "\n\n" + T.rozhovor.otazky.map(function (q, i) { return (i + 1) + ". " + q.otazka; }).join("\n"), tl);
        break;
      case "zalozka":
        ui.rozhovorAktivni = Number(tl.getAttribute("data-i")); vykreslit(); break;
      case "pridat-zakaznici":
        stav.rozhovor.zakaznice.push(D.novaZakaznice());
        ui.rozhovorAktivni = stav.rozhovor.zakaznice.length - 1;
        ulozit(); vykreslit(); break;
      case "odebrat-zakaznici":
        stav.rozhovor.zakaznice.splice(ui.rozhovorAktivni, 1);
        ui.rozhovorAktivni = Math.max(0, ui.rozhovorAktivni - 1);
        ulozit(); vykreslit(); break;
      case "smazat-polozku":
        stav.pilire[tl.getAttribute("data-seznam")].splice(Number(tl.getAttribute("data-i")), 1);
        ulozit(); vykreslit(); break;
      case "pridat-pilir":
        stav.pilire.pilire.push({ nazev: "", situace: "" });
        ulozit(); vykreslit();
        var vstupy = app.querySelectorAll(".pilir input");
        if (vstupy.length) vstupy[vstupy.length - 1].focus();
        break;
      case "smazat-pilir":
        stav.pilire.pilire.splice(Number(tl.getAttribute("data-i")), 1);
        ulozit(); vykreslit(); break;
      case "filtr":
        ui.filtrFaze = Number(tl.getAttribute("data-faze")); vykreslit(); break;
      case "smazat-napad":
        stav.napady.splice(Number(tl.getAttribute("data-i")), 1);
        ulozit(); vykreslit(); break;
      case "stahnout-zalohu":
        stahnoutZalohu(); break;
      case "smazat-vse":
        D.smazat(); stav = D.vychozi(); location.hash = "#/uvod"; vykreslit(); break;
    }
  });

  // Aktualizace zadání pro AI při rozbalení boxu.
  app.addEventListener("toggle", function (e) {
    var box = e.target;
    if (box.classList && box.classList.contains("ai-box") && box.open) {
      box.querySelector(".ai-zadani").textContent = zadani[box.getAttribute("data-ai")]();
    }
  }, true);

  function prepnoutChip(chip) {
    var cesta = chip.getAttribute("data-chip");
    var hodnota = chip.getAttribute("data-hodnota");
    var rezim = chip.getAttribute("data-rezim");
    var max = Number(chip.getAttribute("data-max")) || 0;
    var vybrane = pole(cesta).slice();
    var i = vybrane.indexOf(hodnota);
    if (rezim === "jedna") {
      vybrane = i === -1 ? [hodnota] : [];
    } else if (i !== -1) {
      vybrane.splice(i, 1);
    } else {
      if (max && vybrane.length >= max) {
        oznameni("Vyber nejvýš " + max + ". Nejdřív jedno odznač.", true);
        return;
      }
      vybrane.push(hodnota);
    }
    D.nastavit(stav, cesta, vybrane);
    ulozit();
    // Překreslí jen skupinu chipů, ať se neztratí místo na stránce.
    var skupina = chip.parentNode;
    Array.prototype.forEach.call(skupina.querySelectorAll("[data-chip]"), function (c) {
      var zap = vybrane.indexOf(c.getAttribute("data-hodnota")) !== -1;
      c.classList.toggle("zapnuto", zap);
      c.setAttribute("aria-pressed", zap);
    });
    if (cesta.indexOf("vizual.") === 0 || cesta.indexOf("znacka.") === 0) prekreslitKartu();
  }

  function nahratLogo(input) {
    var soubor = input.files && input.files[0];
    if (!soubor) return;
    var cteni = new FileReader();
    cteni.onload = function () {
      var img = new Image();
      img.onload = function () {
        var max = 400;
        var pomer = Math.min(1, max / Math.max(img.width, img.height));
        var c = document.createElement("canvas");
        c.width = Math.round(img.width * pomer);
        c.height = Math.round(img.height * pomer);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        stav.vizual.logo = c.toDataURL("image/png");
        ulozit();
        vykreslit();
      };
      img.onerror = function () { oznameni("Tenhle obrázek neumím otevřít. Zkus PNG nebo JPG.", true); };
      img.src = cteni.result;
    };
    cteni.readAsDataURL(soubor);
  }

  function stahnoutZalohu() {
    stav.posledniZaloha = new Date().toISOString();
    D.ulozit(stav);
    var blob = new Blob([D.zalohaText(stav)], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "klaudius-zaloha-" + new Date().toISOString().slice(0, 10) + ".json";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    vykreslit();
  }

  function nahratZalohu(input) {
    var soubor = input.files && input.files[0];
    if (!soubor) return;
    var cteni = new FileReader();
    cteni.onload = function () {
      try {
        stav = D.zeZalohy(cteni.result);
        D.ulozit(stav);
        oznameni(T.zaloha.nahratOk);
        vykreslit();
      } catch (err) {
        oznameni(T.zaloha.nahratChyba, true);
        input.value = "";
      }
    };
    cteni.readAsText(soubor);
  }

  /* ---------- Odemknutí ---------- */

  function jeLokalne() {
    return /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === "file:";
  }

  // Vrací "ok", "neplatny", "zruseny", "nenastaveno", "chybi-api" nebo "sit".
  function overitKod(kod) {
    return fetch("/api/unlock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kod: kod })
    }).then(function (r) {
      if (r.status === 404 || r.status === 405 || r.status === 501) return "chybi-api";
      return r.json().then(function (j) {
        if (j && j.ok) return "ok";
        return (j && j.duvod) || "neplatny";
      }, function () { return r.ok ? "ok" : "sit"; });
    }, function () { return "sit"; });
  }

  function odemknout(form) {
    var o = T.odemknuti;
    var kod = form.elements.kod.value.trim();
    ui.kod = kod;
    var tl = form.querySelector("button");
    var chyba = form.querySelector("#chyba-kodu");
    if (!kod) { chyba.textContent = o.neplatny; form.elements.kod.focus(); return; }
    tl.disabled = true;
    tl.textContent = o.overuji;
    chyba.textContent = "";
    overitKod(kod).then(function (vysledek) {
      // Při vývoji na vlastním počítači funkce /api neběží, tak pustíme dál.
      if (vysledek === "ok" || (vysledek === "chybi-api" && jeLokalne())) {
        D.ulozitPristup({ kod: kod.toUpperCase(), overeno: new Date().toISOString() });
        ui.kod = ""; ui.chybaKodu = "";
        location.hash = stav.uvodVideny ? "#/prehled" : "#/uvod";
        vykreslit();
        return;
      }
      ui.chybaKodu = o[vysledek] || (vysledek === "chybi-api" ? o.nenastaveno : o.neplatny);
      tl.disabled = false;
      tl.textContent = o.tlacitko;
      chyba.textContent = ui.chybaKodu;
      form.elements.kod.focus();
    });
  }

  // Jednou denně, když je internet, ověří uložený kód znovu. Zrušený kód aplikaci zamkne.
  // Bez internetu aplikace normálně funguje dál.
  function preoveritPristup() {
    var p = D.pristup();
    if (!p || !p.kod || !navigator.onLine) return;
    var den = 24 * 60 * 60 * 1000;
    if (p.overeno && Date.now() - new Date(p.overeno).getTime() < den) return;
    overitKod(p.kod).then(function (vysledek) {
      if (vysledek === "ok") {
        p.overeno = new Date().toISOString();
        D.ulozitPristup(p);
      } else if (vysledek === "zruseny" || vysledek === "neplatny") {
        D.ulozitPristup(null);
        ui.chybaKodu = T.odemknuti[vysledek];
        vykreslit();
      }
    });
  }

  /* ---------- Směrování ---------- */

  function aktualniTrasa() {
    var t = (location.hash || "").replace(/^#\/?/, "");
    if (!D.pristup()) return "odemknuti";
    if (t === "odemknuti") return stav.uvodVideny ? "prehled" : "uvod";
    if (!stav.uvodVideny && t !== "uvod" && t !== "zaloha") return "uvod";
    return obrazovky[t] ? t : "prehled";
  }

  var posledniTrasa = null;
  function vykreslit() {
    var trasa = aktualniTrasa();
    var scroll = window.scrollY;
    app.innerHTML = obrazovky[trasa]();
    document.title = (T.moduly[trasa] ? T.moduly[trasa].nazev + " · " : "") + T.aplikace;
    if (trasa === "vizual") prekreslitKartu();
    if (trasa !== posledniTrasa) {
      window.scrollTo(0, 0);
      var h = app.querySelector("h1, .hlavicka-nazev");
      if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
    } else {
      window.scrollTo(0, scroll);
    }
    posledniTrasa = trasa;
  }

  window.addEventListener("hashchange", vykreslit);
  vykreslit();
  preoveritPristup();
})();
