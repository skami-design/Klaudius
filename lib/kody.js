/*
  Společná logika přístupových kódů pro api/unlock.js a scripts/generate-codes.js.
  Kódy samotné se nikdy neukládají do repa. Na Vercelu je jen jejich otisk (hash)
  spočítaný s tajnou "solí" KOD_SUL, takže z otisků se kód zpětně zjistit nedá.
*/
const crypto = require("crypto");

// Bez znaků, které se pletou (0/O, 1/I/L).
const ABECEDA = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const VYCHOZI_PREFIX = "KLAU";

function normalizovat(kod) {
  return String(kod || "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
}

function otisk(kod, sul) {
  if (!sul) throw new Error("Chybí sůl KOD_SUL.");
  return crypto.createHmac("sha256", sul).update(normalizovat(kod)).digest("hex").slice(0, 32);
}

function nahodnaSkupina(delka) {
  let s = "";
  for (let i = 0; i < delka; i++) s += ABECEDA[crypto.randomInt(ABECEDA.length)];
  return s;
}

function novyKod(prefix) {
  return (prefix || VYCHOZI_PREFIX).toUpperCase() + "-" + nahodnaSkupina(4) + "-" + nahodnaSkupina(4);
}

// Seznam otisků z proměnné prostředí: oddělené čárkou, mezerou nebo novým řádkem.
function seznam(text) {
  return new Set(String(text || "").split(/[\s,;]+/).map((s) => s.trim().toLowerCase()).filter(Boolean));
}

module.exports = { ABECEDA, VYCHOZI_PREFIX, normalizovat, otisk, novyKod, seznam };
