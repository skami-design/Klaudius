# Přístupové kódy: jak na ně

Každá kupující dostane vlastní kód ve tvaru `KLAU-XXXX-XXXX`. Zadá ho jednou a zařízení si ho zapamatuje. Kódy nejsou v repu ani v aplikaci. Na Vercelu leží jen jejich otisky, ze kterých se kód zpětně zjistit nedá.

## Úplně poprvé (jednou)

1. V kořeni repa spusť:
   ```
   node scripts/generate-codes.js --nova-sul
   ```
   Vytvoří se tajná sůl v `kody/sul.txt`. **Zálohuj si ji** (třeba do správce hesel). Když ji ztratíš nebo změníš, přestanou platit všechny vydané kódy.
2. Na Vercelu otevři projekt → Settings → Environment Variables a přidej:
   - `KOD_SUL` = obsah `kody/sul.txt`

## Nové kódy

1. Spusť (číslo = kolik kódů chceš):
   ```
   node scripts/generate-codes.js 20
   ```
2. Ve složce `kody/` najdeš:
   - `kody-DATUM.csv`: nové kódy k rozeslání. Do sloupce `komu` si můžeš poznamenat, komu jsi který poslala.
   - `KODY_HASHE.txt`: otisky **všech** platných kódů.
3. Na Vercelu nastav proměnnou `KODY_HASHE` na celý obsah `KODY_HASHE.txt` (přepiš starou hodnotu).
4. Na Vercelu dej Deployments → u posledního nasazení Redeploy. Bez toho se změna neprojeví.

Složka `kody/` se do gitu nikdy nenahraje. Je jen u tebe v počítači, tak si ji zálohuj.

## Zrušení kódu

1. Spusť:
   ```
   node scripts/generate-codes.js --zrusit KLAU-ABCD-EFGH
   ```
2. Na Vercelu nastav `KODY_ZRUSENE` na obsah `kody/KODY_ZRUSENE.txt` a dej Redeploy.

Zrušený kód nejde zadat znovu. Aplikace, která už je odemčená, si kód jednou denně ověří, když je online, a zrušený kód ji zamkne. Data tvůrkyně v zařízení přitom zůstanou.

## Dobré vědět

- Sdílení kódu se úplně zabránit nedá. Kód je hlavně odrazení a možnost ho zrušit. Omezení počtu zařízení na kód je v plánu pro v2.
- Vercel má limit na velikost proměnných, vejde se zhruba 1 900 kódů. Pak bude potřeba přejít na databázi (Vercel KV / Upstash).
- Když aplikaci zkoušíš u sebe v počítači (localhost) bez Vercelu, odemkne se jakýmkoli kódem, protože ověřovací funkce neběží.
