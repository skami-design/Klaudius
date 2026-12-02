/*
  Ukládání dat tvůrkyně. Všechno žije jen v localStorage jejího prohlížeče.
*/
(function () {
  var KLIC = "klaudius:data";
  var VERZE = 1;

  function vychozi() {
    var sada = window.TEXTY.vizual.sady[0];
    return {
      verze: VERZE,
      uvodVideny: false,
      znacka: {},
      vizual: {
        sada: null,
        barvy: Object.assign({}, sada.barvy),
        pismoNadpis: "Playfair Display",
        pismoText: "Source Sans 3",
        ton: [],
        tonVlastni: "",
        logo: ""
      },
      zakaznice: {},
      rozhovor: { zakaznice: [novaZakaznice(), novaZakaznice(), novaZakaznice()] },
      pilire: { problemy: [], namitky: [], slova: [], presvedcilo: [], kontrola: [], pilire: [] },
      napady: [],
      posledniZaloha: null
    };
  }

  function novaZakaznice() {
    return { kanal: [], odpovedi: {} };
  }

  // Doplní chybějící klíče z výchozího stavu (pro starší zálohy a budoucí verze).
  function doplnit(cil, zdroj) {
    Object.keys(zdroj).forEach(function (k) {
      if (cil[k] === undefined || cil[k] === null && zdroj[k] !== null) {
        cil[k] = zdroj[k];
      } else if (zdroj[k] && typeof zdroj[k] === "object" && !Array.isArray(zdroj[k]) &&
                 cil[k] && typeof cil[k] === "object" && !Array.isArray(cil[k])) {
        doplnit(cil[k], zdroj[k]);
      }
    });
    return cil;
  }

  function nacist() {
    try {
      var raw = window.localStorage.getItem(KLIC);
      if (!raw) return vychozi();
      return doplnit(JSON.parse(raw), vychozi());
    } catch (e) {
      return vychozi();
    }
  }

  function ulozit(stav) {
    try {
      window.localStorage.setItem(KLIC, JSON.stringify(stav));
      return true;
    } catch (e) {
      return false;
    }
  }

  function smazat() {
    try { window.localStorage.removeItem(KLIC); } catch (e) {}
  }

  function zalohaText(stav) {
    return JSON.stringify({ aplikace: "klaudius", verze: VERZE, datum: new Date().toISOString(), data: stav }, null, 2);
  }

  function zeZalohy(text) {
    var obj = JSON.parse(text);
    if (!obj || obj.aplikace !== "klaudius" || typeof obj.data !== "object") {
      throw new Error("neplatna zaloha");
    }
    return doplnit(obj.data, vychozi());
  }

  // Cesta typu "znacka.co.vyber" nebo "napady.2.text".
  function ziskat(obj, cesta) {
    return cesta.split(".").reduce(function (o, k) { return o == null ? undefined : o[k]; }, obj);
  }

  function nastavit(obj, cesta, hodnota) {
    var casti = cesta.split(".");
    var o = obj;
    for (var i = 0; i < casti.length - 1; i++) {
      var k = casti[i];
      if (o[k] == null || typeof o[k] !== "object") {
        o[k] = /^\d+$/.test(casti[i + 1]) ? [] : {};
      }
      o = o[k];
    }
    o[casti[casti.length - 1]] = hodnota;
  }

  // Přístup je uložený zvlášť, aby ho nesmazalo smazání dat ani nahrání zálohy.
  var KLIC_PRISTUP = "klaudius:pristup";
  function pristup() {
    try { return JSON.parse(window.localStorage.getItem(KLIC_PRISTUP)) || null; } catch (e) { return null; }
  }
  function ulozitPristup(p) {
    try {
      if (p) window.localStorage.setItem(KLIC_PRISTUP, JSON.stringify(p));
      else window.localStorage.removeItem(KLIC_PRISTUP);
    } catch (e) {}
  }

  window.Data = {
    pristup: pristup,
    ulozitPristup: ulozitPristup,
    nacist: nacist,
    ulozit: ulozit,
    smazat: smazat,
    vychozi: vychozi,
    novaZakaznice: novaZakaznice,
    zalohaText: zalohaText,
    zeZalohy: zeZalohy,
    ziskat: ziskat,
    nastavit: nastavit
  };
})();
