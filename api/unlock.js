/*
  POST /api/unlock  { "kod": "KLAU-XXXX-XXXX" }
  Odpověď: 200 { ok: true } nebo 401 { ok: false, duvod: "neplatny" | "zruseny" }.

  Proměnné prostředí na Vercelu:
    KOD_SUL        tajná sůl, stejná jako při generování kódů (nikdy ji neměň, jinak přestanou platit všechny kódy)
    KODY_HASHE     otisky platných kódů, oddělené čárkou nebo novým řádkem
    KODY_ZRUSENE   otisky zrušených kódů (nepovinné)
*/
const { otisk, normalizovat, seznam } = require("../lib/kody");

function precistTelo(req) {
  if (req.body && typeof req.body === "object") return Promise.resolve(req.body);
  if (typeof req.body === "string") {
    try { return Promise.resolve(JSON.parse(req.body)); } catch (e) { return Promise.resolve({}); }
  }
  return new Promise((resolve) => {
    let data = "";
    req.on("data", (c) => { data += c; if (data.length > 2000) req.destroy(); });
    req.on("end", () => { try { resolve(JSON.parse(data || "{}")); } catch (e) { resolve({}); } });
    req.on("error", () => resolve({}));
  });
}

function odeslat(res, status, obj) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(obj));
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return odeslat(res, 405, { ok: false, duvod: "metoda" });
  }

  const sul = process.env.KOD_SUL;
  if (!sul || !process.env.KODY_HASHE) {
    return odeslat(res, 500, { ok: false, duvod: "nenastaveno" });
  }

  const telo = await precistTelo(req);
  const kod = normalizovat(telo.kod);
  if (kod.length < 8 || kod.length > 40) {
    return odeslat(res, 401, { ok: false, duvod: "neplatny" });
  }

  const h = otisk(kod, sul);
  if (seznam(process.env.KODY_ZRUSENE).has(h)) {
    return odeslat(res, 401, { ok: false, duvod: "zruseny" });
  }
  if (!seznam(process.env.KODY_HASHE).has(h)) {
    return odeslat(res, 401, { ok: false, duvod: "neplatny" });
  }
  return odeslat(res, 200, { ok: true });
};
