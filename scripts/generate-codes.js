#!/usr/bin/env node
/*
  Generátor přístupových kódů pro Klaudia.

  Použití (v kořeni repa):
    node scripts/generate-codes.js --nova-sul          vytvoří tajnou sůl (jen jednou, úplně na začátku)
    node scripts/generate-codes.js 20                  vytvoří 20 nových kódů
    node scripts/generate-codes.js 20 --prefix KLAU    s vlastním prefixem
    node scripts/generate-codes.js --zrusit KLAU-ABCD-EFGH   zruší kód

  Všechno se ukládá do složky kody/, která se do gitu nikdy nenahraje:
    kody/sul.txt            tajná sůl (zálohuj si ji, bez ní nové kódy nebudou sedět se starými)
    kody/kody-*.csv         nové kódy k rozeslání kupujícím
    kody/KODY_HASHE.txt     celý obsah pro proměnnou KODY_HASHE na Vercelu
    kody/KODY_ZRUSENE.txt   celý obsah pro proměnnou KODY_ZRUSENE na Vercelu
*/
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { otisk, novyKod, seznam, VYCHOZI_PREFIX } = require("../lib/kody");

const SLOZKA = path.join(__dirname, "..", "kody");
const SOUBOR_SUL = path.join(SLOZKA, "sul.txt");
const SOUBOR_HASHE = path.join(SLOZKA, "KODY_HASHE.txt");
const SOUBOR_ZRUSENE = path.join(SLOZKA, "KODY_ZRUSENE.txt");

function konec(zprava) {
  console.error(zprava);
  process.exit(1);
}

function nacistSul() {
  if (process.env.KOD_SUL) return process.env.KOD_SUL.trim();
  if (fs.existsSync(SOUBOR_SUL)) return fs.readFileSync(SOUBOR_SUL, "utf8").trim();
  konec("Chybí sůl. Spusť nejdřív: node scripts/generate-codes.js --nova-sul");
}

function nacistSeznam(soubor) {
  return fs.existsSync(soubor) ? seznam(fs.readFileSync(soubor, "utf8")) : new Set();
}

function ulozitSeznam(soubor, mnozina) {
  fs.writeFileSync(soubor, Array.from(mnozina).join(",") + "\n");
}

const argumenty = process.argv.slice(2);
fs.mkdirSync(SLOZKA, { recursive: true });

if (argumenty.includes("--nova-sul")) {
  if (fs.existsSync(SOUBOR_SUL)) {
    konec("Sůl už existuje v kody/sul.txt. Nepřepisuju ji, jinak by přestaly platit všechny vydané kódy.");
  }
  const sul = crypto.randomBytes(32).toString("hex");
  fs.writeFileSync(SOUBOR_SUL, sul + "\n");
  console.log("Sůl je uložená v kody/sul.txt. Zálohuj si ji a vlož ji na Vercel jako KOD_SUL:\n\n" + sul + "\n");
  process.exit(0);
}

const iZrusit = argumenty.indexOf("--zrusit");
if (iZrusit !== -1) {
  const kody = argumenty.slice(iZrusit + 1).filter((a) => !a.startsWith("--"));
  if (!kody.length) konec("Napiš, který kód zrušit: node scripts/generate-codes.js --zrusit KLAU-ABCD-EFGH");
  const sul = nacistSul();
  const zrusene = nacistSeznam(SOUBOR_ZRUSENE);
  kody.forEach((k) => zrusene.add(otisk(k, sul)));
  ulozitSeznam(SOUBOR_ZRUSENE, zrusene);
  console.log("Zrušeno kódů: " + kody.length + ". Obsah kody/KODY_ZRUSENE.txt vlož na Vercel do KODY_ZRUSENE a nasaď znovu (Redeploy).");
  process.exit(0);
}

const pocet = parseInt(argumenty.find((a) => /^\d+$/.test(a)), 10);
if (!pocet || pocet < 1 || pocet > 1000) {
  konec("Napiš, kolik kódů chceš (1 až 1000), třeba: node scripts/generate-codes.js 20");
}
const iPrefix = argumenty.indexOf("--prefix");
const prefix = iPrefix !== -1 && argumenty[iPrefix + 1] ? argumenty[iPrefix + 1].replace(/[^A-Za-z0-9]/g, "").toUpperCase() : VYCHOZI_PREFIX;

const sul = nacistSul();
const hashe = nacistSeznam(SOUBOR_HASHE);
const nove = [];
while (nove.length < pocet) {
  const kod = novyKod(prefix);
  const h = otisk(kod, sul);
  if (hashe.has(h)) continue;
  hashe.add(h);
  nove.push([kod, h]);
}
ulozitSeznam(SOUBOR_HASHE, hashe);

const datum = new Date().toISOString().replace(/[:T]/g, "-").slice(0, 19);
let csv = path.join(SLOZKA, "kody-" + datum + ".csv");
for (let n = 2; fs.existsSync(csv); n++) csv = path.join(SLOZKA, "kody-" + datum + "-" + n + ".csv");
fs.writeFileSync(csv, "kod,otisk,vytvoreno,komu\n" + nove.map((r) => r[0] + "," + r[1] + "," + datum.slice(0, 10) + ",").join("\n") + "\n");

console.log("Hotovo. Nové kódy (" + pocet + ") najdeš v " + path.relative(process.cwd(), csv));
console.log("Platných kódů celkem: " + hashe.size);
console.log("Teď vlož celý obsah kody/KODY_HASHE.txt na Vercel do proměnné KODY_HASHE a nasaď znovu (Redeploy).");
if (hashe.size > 1500) {
  console.log("Pozor: blížíš se limitu velikosti proměnných na Vercelu (asi 1900 kódů). Ozvi se, převedeme to na databázi.");
}
