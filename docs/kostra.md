# Klaudius: kostra aplikace v3 (2026-12-02)

Název aplikace: **Klaudius** (ilustrovaný pomocník ze série "Podnikej s Claudem" je tady průvodcem a hlasem aplikace). Stavět v Claude Code, nasadit na Vercel. Detaily balíčku pro Clauda v `docs/balicek-pro-clauda.md`.

## Zadání v jedné větě
Mobilní aplikace s přístupovým kódem, kde si začínající handmade tvůrkyně nastaví značku a vizuál, zjistí od zákaznic, co řešit, vytvoří z toho vlastní nápady, karusely, osnovy reelů a plán měsíce. Na konci si z odpovědí vygeneruje "balíček", kterým nastaví vlastního Clauda (Projekt), aby znal její podnikání a vedl ji k lepším otázkám. Žádná banka šablon, nápady jsou její.

## Klaudius jako hlas aplikace
Klaudius tvůrkyni provází: úvod, nápovědy u jednotlivých kroků, krátké povzbuzení, tlačítko pro balíček. Mluví jako Miška: přímo, lidsky, v tykání a singuláru. Ptá se a vede, nepíše nic za ni. Postavičku a ilustrace dodává Miška, v první verzi stačí místo pro ni a text.

## Princip celé cesty
Značka a vizuál → zákaznice a rozhovor → nápady na příspěvky → karusely a reely → plánovač měsíce → balíček pro jejího Clauda.
Značka a vizuál se nastaví jednou a promítají se do všech výstupů (barvy, písma, tón).

## Principy (neporušovat)
- Nápady vznikají z odpovědí tvůrkyně a ze slov jejích zákaznic, ne od AI ani od Mišky.
- Aplikace sama žádnou AI nevolá. AI je volitelná a jede u holky ve vlastním Claudovi (nebo jiné AI), takže žádné náklady na API ani posílání dat na náš server.
- Do AI nevkládat jména a soukromé údaje zákaznic, jen shrnutí odpovědí.
- Vše jde i bez AI (verze jen s vyplňováním).
- Záměrně neúplné: jasno ve značce, vizuálu, plán měsíce ano, hlubší strategie, prodej a vlastní vizuální identita až ve Značce od základů.
- Cílovka: začínající tvůrkyně, často maminky na rodičovské, málo času, skeptické k AI, mobil.
- Cena do ~300 Kč.
- Texty: tykání, jedna čtenářka v singuláru ("najdeš"), žádné "bez tlaku", žádné "makerky" (používat "handmade tvůrkyně"), lidský tón jako mluví Miška.

## Moduly a obrazovky
0. **Odemknutí**: zadání kódu, jednou na zařízení.
1. **Úvod**: Klaudius vysvětlí, jak to funguje, 3 pravidla, odhad času.

**A. Značka a vizuál (jednou)**
2. **Moje značka**: ~8 krátkých otázek s nabídkou odpovědí + vlastní (co vyrábím, pro koho, čím se liším, jak mluvím, kam chci směřovat).
3. **Můj vizuál**: výběr z 3–4 sladěných sad barev a písem (nebo vlastní barvy), tón textů, volitelně logo/vodoznak. Výstup: jednostránková **karta značky**, použije se ve všech výstupech.

**B. Zákaznice a nápady**
4. **Moje zákaznice**: ~6 otázek (kdo to je, jaký problém řeší, kdy kupuje).
5. **Rozhovor se zákaznicí**: 7 otázek pro 3–5 zákaznic (DM, hlasovka, stories), prostor na zápis odpovědí.
6. **Co se opakuje a pilíře**: označí opakující se problémy, námitky a slova zákaznic, vybere 3–4 pilíře obsahu.
7. **Banka mých nápadů**: vlastní seznam nápadů na příspěvky s průvodními otázkami ("Na co se tě ptají? Co zákaznice nechápou? Co ti řekla?"). Každý nápad má pilíř, fázi nákupu (ještě tě neznám / přemýšlím / chci koupit) a stav.

**C. Tvorba výstupů**
8. **Karusel**: z nápadu se vybere struktura (začít se 3), tvůrkyně vyplní text slidů, aplikace je vykreslí v barvách a písmech značky, stažení jako PNG 1080×1350. Čistě typografické.
9. **Reel**: osnova záběrů (co natočit z procesu, balení, zákaznice, produktu), hook, text na obrazovce, místo pro titulky. Aplikace vygeneruje storyboard a volitelně textové karty jako PNG. Střih, hudbu a titulky dělá sama.

**D. Plánování**
10. **Plán měsíce**: 5 slotů, do kterých si přetáhne nápady z banky (formát, termín, výzva). Kontrola pokrytí všech fází nákupu.
11. **Přehled**: stav (nápad / natočeno / hotovo / zveřejněno), export do PDF.

**E. Balíček pro Clauda**
12. **Balíček pro Clauda**: tlačítko sestaví z jejích odpovědí jeden text "profil podnikání" (značka, zákaznice, pilíře, nápady), který vloží do svého Claudova Projektu. K tomu hotový "mozek" asistenta (pokyny) a zadání podle kroku. Podrobně v `docs/balicek-pro-clauda.md`.

Podklady: dokument "Jak se ptát: od zákaznice k obsahu" (Claude Docs, https://claude.ai/artifact/WporKw6nyDWmnYXBJWoMV3) je zdroj otázek a textů pro moduly 4–7 a zadání pro AI. Pokud se k němu Code nedostane, ať se Mišky zeptá na text.

## Technika
- Čisté HTML/CSS/JS bez frameworku, Playfair Display + Source Sans 3 jako výchozí, barvy zelená / mint / krémová (švestková je vyhrazená pro Značku od základů).
- Karusely se vykreslují v prohlížeči (canvas nebo HTML → PNG), bez AI.
- Reely: žádný automatický střih videa, jen storyboard a texty.
- PWA: manifest + service worker, přidání na plochu, offline po prvním otevření.
- Data tvůrkyně jen v localStorage jejího zařízení, nic se neposílá na server. Export/import zálohy do souboru.
- Přístupový kód: serverless funkce na Vercelu (api/unlock), seznam kódů v env proměnné nebo hashovaný soubor, ne ve frontendu. Jedinečný kód na kupující, formát např. ROST-XXXX-XXXX. Skript `generate-codes` na vytvoření N kódů (CSV) a odvolání.
- Žádné Claude API, žádný API klíč, žádné náklady na provoz kromě Vercelu.
- v2: omezení počtu zařízení na kód (Vercel KV / Upstash), napojení na platbu (Forendors / Stripe / Ecomail) pro automatické zasílání kódu.
- Sdílení kódu nejde úplně zabránit, jde o odrazení a možnost kód zrušit.

## Pořadí stavby
1. Kostra aplikace + moduly 2–7 se ukládáním do localStorage.
2. Odemknutí kódem + generátor kódů.
3. Plán měsíce a přehled s exportem do PDF (10–11).
4. Balíček pro Clauda (12): export profilu + "mozek" asistenta.
5. Karusel (8), potom reel (9).
6. PWA.
7. Test na 4–5 holkách z výzvy zdarma (včetně ověření, že jim funguje Projekt v jejich Claudovi na free účtu).
8. Doplněk za pár korun až podle zájmu.

## Rozhodnout
- Doména (např. podadresa na znackaodzakladu.cz).
- Cena a způsob platby / zasílání kódů (nejdřív ručně v DM).
- Kolik typů karuselů v první verzi (doporučení: 3 struktury).
- Kdo z holek bude testovat.
- Ověřit, co všechno funguje v Claudovi na free účtu (Projekty, pokyny, nahrání znalostí).
