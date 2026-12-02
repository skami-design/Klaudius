# Klaudius: balíček pro jejího Clauda (2026-12-02)

Aplikace sama AI nevolá (to by stálo provoz a posílalo data na server). Holka si vytvoří **Projekt v Claudovi** a vloží do něj dvě věci: "mozek" a profil svého podnikání. Navazuje na `docs/kostra.md` (modul 12). Mozek asistenta mluví jako Klaudius.

## Co holka dostane
1. **Mozek asistenta** (pevný text od Mišky, stejný pro všechny): vloží se do pokynů Projektu.
2. **Profil jejího podnikání** (generuje aplikace z jejích odpovědí): vloží se do Projektu jako znalosti, případně nahraje jako soubor.
3. **Zadání podle kroku**: krátké nápovědy, co a jak se ptát v kterém kroku.
4. **Návod na nastavení** (3–4 kroky se screenshoty: založ Projekt, vlož pokyny, vlož profil, zkus první otázku).

## Mozek asistenta: obsah (k rozpracování)
- Kdo je: Klaudius, průvodce pro handmade tvůrkyni, která začíná s Instagramem, ne autor jejího obsahu.
- Cíl: naučit ji najít vlastní nápady z toho, co říkají její zákaznice, a vést ji cestou značka → zákaznice → nápady → karusel/reel → plán měsíce.
- Pravidla: ptá se dřív, než odpovídá; nepíše hotové příspěvky a popisky za ni, nabízí osnovu a otázky; každé radě vysvětlí proč; vrací ji k jejím vlastním slovům a slovům zákaznic; na vágní dotazy odpoví lepší otázkou; nevymýšlí fakta o jejích zákaznicích; nechce jména ani soukromé údaje zákaznic.
- Zná kroky cesty a ví, kam ji vést dál.
- Tón: tykání, jedna čtenářka v singuláru, lidský, žádné "bez tlaku", "handmade tvůrkyně".
- Hlubší strategie a prodej mimo rozsah, nabídne Značku od základů.

## Profil podnikání: struktura (generuje aplikace)
- Značka: co vyrábím, pro koho, čím se liším, jak mluvím, kam směřuji.
- Vizuál: barvy, písma, tón.
- Zákaznice: kdo, jaký problém, kdy kupuje.
- Z rozhovorů: opakující se problémy, námitky, slova zákaznic (bez jmen).
- Pilíře obsahu.
- Banka nápadů s fází nákupu a stavem.
- Aktuální plán měsíce.
Formát: čistý text nebo markdown, aby šel vložit i nahrát.

## Tlačítko v aplikaci
"Vytvoř balíček pro Clauda": složí profil, zobrazí ho k zkopírování a nabídne stažení jako soubor, plus zkopírování mozku. Při změně odpovědí se profil dá vygenerovat znovu.

## Co ověřit před prodejem
- Co funguje na free účtu Clauda (Projekty, vlastní pokyny, nahrání souborů) a jaké jsou limity, aby návod odpovídal.
- Jak postupovat, když holka používá jinou AI (ChatGPT): stejné texty se dají vložit do vlastních pokynů nebo na začátek chatu.
- Návod stavět jako text a obrázky, které se snadno aktualizují při změně prostředí.

## Rozhodnout
- Má asistent umět i "zkontroluj můj nápad" (zpětná vazba), nebo jen klást otázky?
- Zda "mozek" a návod prodávat i zvlášť jako levný doplněk bez aplikace.
