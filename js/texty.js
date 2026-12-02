/*
  Všechny texty aplikace na jednom místě.
  Tady můžeš upravovat otázky, nabídky odpovědí a nápovědy Klaudia,
  aniž bys sahala do zbytku kódu. Hlídej jen uvozovky a čárky.
*/
window.TEXTY = {
  aplikace: "Klaudius",

  odemknuti: {
    nadpis: "Vítej v Klaudiovi",
    text: "Zadej svůj přístupový kód. Stačí to udělat jednou, tohle zařízení si ho zapamatuje.",
    popisek: "Přístupový kód",
    placeholder: "KLAU-XXXX-XXXX",
    tlacitko: "Odemknout",
    overuji: "Ověřuju…",
    neplatny: "Tenhle kód neznám. Zkontroluj, jestli je opsaný přesně.",
    zruseny: "Tenhle kód už neplatí. Ozvi se tam, kde jsi ho koupila.",
    sit: "Nepodařilo se spojit. Zkontroluj internet a zkus to znovu.",
    nenastaveno: "Odemykání ještě není nastavené. Zkus to prosím později.",
    pomoc: "Kód ti přišel po nákupu. Když ho nemůžeš najít, ozvi se tam, kde jsi Klaudia koupila."
  },

  uvod: {
    nadpis: "Ahoj, já jsem Klaudius",
    text: [
      "Provedu tě cestou od tvojí značky přes zákaznice až k vlastním nápadům na příspěvky. Nebudu za tebe nic psát. Budu se ptát a ty odpovíš svými slovy.",
      "Všechno, co sem napíšeš, zůstává jen v tomhle telefonu nebo počítači. Nic se nikam neposílá."
    ],
    pravidlaNadpis: "Tři pravidla, která tu platí",
    pravidla: [
      ["Nápady jsou tvoje.", "Vznikají z tvých odpovědí a ze slov tvých zákaznic, ne od AI ani ode mě."],
      ["Žádná jména.", "U zákaznic zapisuješ jen to, co řekly. Jména a soukromé údaje si nech pro sebe."],
      ["Všechno je návrh.", "Kdykoli se můžeš vrátit a odpovědi přepsat. Nic není napořád."]
    ],
    casNadpis: "Kolik času si na to vzít",
    cas: [
      ["Značka a vizuál", "asi 25 minut, jednou"],
      ["Moje zákaznice", "asi 10 minut"],
      ["Rozhovory", "3 až 5 krátkých rozhovorů během týdne, každý kolem 10 minut"],
      ["Co se opakuje a pilíře", "asi 20 minut"],
      ["Banka nápadů", "15 minut a pak kdykoli tě něco napadne"]
    ],
    tlacitko: "Jdeme na to"
  },

  prehled: {
    pozdrav: "Kde dnes začneš?",
    pozdravPokracovani: "Pěkně ti to jde. Pokračuj tam, kde jsi skončila.",
    sekce: [
      { id: "A", nazev: "Značka a vizuál", popis: "Nastavíš jednou, promítne se do všeho dalšího.", moduly: ["znacka", "vizual"] },
      { id: "B", nazev: "Zákaznice a nápady", popis: "Zjistíš, co tvoje zákaznice řeší, a uděláš z toho nápady.", moduly: ["zakaznice", "rozhovor", "pilire", "napady"] },
      { id: "C", nazev: "Tvorba výstupů", popis: "Karusely a osnovy reelů v barvách tvojí značky.", pripravujeme: ["Karusel", "Reel"] },
      { id: "D", nazev: "Plánování", popis: "Plán měsíce a přehled, co máš hotové.", pripravujeme: ["Plán měsíce", "Přehled"] },
      { id: "E", nazev: "Balíček pro Clauda", popis: "Nastavíš si vlastního Clauda, aby znal tvoje podnikání.", pripravujeme: ["Balíček pro Clauda"] }
    ],
    pripravujemeStitek: "Připravujeme",
    zaloha: "Záloha a nastavení"
  },

  moduly: {
    znacka: { nazev: "Moje značka", kratce: "Co vyrábíš, pro koho a čím se lišíš" },
    vizual: { nazev: "Můj vizuál", kratce: "Barvy, písma a tón. Výsledkem je karta značky." },
    zakaznice: { nazev: "Moje zákaznice", kratce: "Co o nich víš a co jen tušíš" },
    rozhovor: { nazev: "Rozhovor se zákaznicí", kratce: "7 otázek pro 3 až 5 zákaznic" },
    pilire: { nazev: "Co se opakuje a pilíře", kratce: "Najdeš vzorce a vybereš 3 až 4 témata" },
    napady: { nazev: "Banka mých nápadů", kratce: "Tvoje vlastní nápady na příspěvky" }
  },

  /* ---------- A. ZNAČKA ---------- */
  znacka: {
    klaudius: "Odpovídej rychle, první myšlenka bývá nejpravdivější. Můžeš klepnout na nabídku, dopsat vlastní, nebo obojí.",
    otazky: [
      { id: "nazev", otazka: "Jak se jmenuje tvoje značka?", typ: "text", placeholder: "Třeba Lněná dílna" },
      { id: "co", otazka: "Co vyrábíš?", typ: "vice",
        nabidka: ["Šperky", "Keramiku", "Šité a textilní věci", "Svíčky a mýdla", "Ilustrace a papírnictví", "Dekorace do domova", "Věci pro děti", "Přírodní kosmetiku"] },
      { id: "proKoho", otazka: "Komu tvoje výrobky nejčastěji dělají radost?", typ: "vice",
        nabidka: ["Ženám pro ně samotné", "Jako dárek", "Dětem", "Do domova", "Na svatby a oslavy", "Firmám"] },
      { id: "lisi", otazka: "Čím se lišíš od ostatních?", typ: "vice",
        nabidka: ["Personalizací na přání", "Přírodními materiály", "Vlastním designem nebo ilustrací", "Péčí o detail", "Malými sériemi a originály", "Českou nebo lokální výrobou", "Udržitelností"] },
      { id: "proc", otazka: "Proč to vlastně děláš?", typ: "vice",
        nabidka: ["Tvoření mě nabíjí", "Chci si přivydělat", "Chci z toho mít hlavní příjem", "Chci dělat něco smysluplného", "Mám chvíli pro sebe vedle dětí"] },
      { id: "slova", otazka: "Jakými třemi slovy by tvou značku popsala zákaznice?", typ: "vice", max: 3,
        nabidka: ["Laskavá", "Hravá", "Poctivá", "Jemná", "Praktická", "Originální", "Klidná", "Veselá", "Elegantní", "Přírodní"] },
      { id: "mluvim", otazka: "Jak mluvíš se zákaznicemi?", typ: "jedna",
        nabidka: ["Tykám", "Vykám", "Podle situace"] },
      { id: "cas", otazka: "Kolik času týdně máš na Instagram?", typ: "jedna",
        nabidka: ["Méně než hodinu", "1 až 2 hodiny", "3 až 5 hodin", "Víc než 5 hodin"] },
      { id: "smer", otazka: "Kam chceš se značkou za rok směřovat?", typ: "vice",
        nabidka: ["Víc objednávek přes Instagram", "Vlastní e-shop", "Trhy a jarmarky", "Prodej v kamenných obchodech", "Workshopy", "Stabilní měsíční příjem"] }
    ],
    vlastniPlaceholder: "Vlastní odpověď",
    hotovo: "Značku máš. Teď jí dáme tvář."
  },

  /* ---------- A. VIZUÁL ---------- */
  vizual: {
    klaudius: "Vyber sadu, která je ti nejblíž. Barvy i písma si pak můžeš doladit. Všechno, co tu nastavíš, se později použije v karuselech a dalších výstupech.",
    sadyNadpis: "Sady barev",
    sady: [
      { id: "les", nazev: "Lesní", barvy: { hlavni: "#2F5D50", doplnkova: "#A8D5BA", pozadi: "#FBF6EC", akcent: "#C9A66B" } },
      { id: "mata", nazev: "Mátová", barvy: { hlavni: "#3E7C6B", doplnkova: "#D6EFE4", pozadi: "#FFFDF8", akcent: "#E8A87C" } },
      { id: "terakota", nazev: "Terakota", barvy: { hlavni: "#B4583B", doplnkova: "#F1D9C7", pozadi: "#FAF4EC", akcent: "#5B6B4D" } },
      { id: "more", nazev: "Mořská", barvy: { hlavni: "#2C5A74", doplnkova: "#CFE3EA", pozadi: "#F8F7F2", akcent: "#E3B448" } }
    ],
    barvyNadpis: "Doladit barvy",
    barvyPopisky: { hlavni: "Hlavní", doplnkova: "Doplňková", pozadi: "Pozadí", akcent: "Akcent" },
    pismaNadpis: "Písma",
    pismaPopis: "Výchozí jsou Playfair Display a Source Sans 3. Klidně si vyber jiná.",
    pismaNadpisy: ["Playfair Display", "Lora", "DM Serif Display", "Poppins", "Caveat"],
    pismaText: ["Source Sans 3", "Nunito", "Lato", "Work Sans"],
    pismoNadpisPopisek: "Písmo nadpisů",
    pismoTextPopisek: "Písmo textu",
    tonNadpis: "Tón tvých textů",
    ton: ["Přátelský", "Vtipný", "Klidný", "Nadšený", "Věcný", "Poetický", "Osobní"],
    logoNadpis: "Logo nebo vodoznak (nepovinné)",
    logoPopis: "Nahraj obrázek. Uloží se jen v tomhle zařízení.",
    logoSmazat: "Odebrat logo",
    kartaNadpis: "Tvoje karta značky",
    kartaPopis: "Tohle je souhrn tvé značky na jedné stránce. Můžeš si ji vytisknout nebo uložit jako PDF.",
    kartaTisk: "Vytisknout kartu"
  },

  /* ---------- B. ZÁKAZNICE ---------- */
  zakaznice: {
    klaudius: "Dej si 10 minut a zapiš, co o zákaznicích už víš. U každé odpovědi označ, jestli to víš jistě, nebo jen tušíš. Mezery, které tu najdeš, vyplní rozhovory v dalším kroku.",
    otazky: [
      { id: "kdo", otazka: "Co přesně vyrábíš a pro koho to nejčastěji kupují (pro sebe, jako dárek)?" },
      { id: "kdy", otazka: "Kdy kupují (Vánoce, narozeniny, svatba, nahodile)?" },
      { id: "problem", otazka: "Jaký problém nebo přání tím řeší?" },
      { id: "dm", otazka: "Na co se tě ptají v DM před nákupem?" },
      { id: "zdrzuje", otazka: "Co je při rozhodování zdržuje (cena, dodací doba, nejistota z výsledku)?" },
      { id: "znovu", otazka: "Kdo koupil víckrát a proč?" }
    ],
    jiste: "Vím jistě",
    tusim: "Jen tuším",
    ai: {
      popis: "AI tu neodpovídá za tebe, jen ukáže, co víš jistě, co jen tušíš a na co se zeptat zákaznic. Zadání už obsahuje tvoje odpovědi.",
      zadani: "Vyrábím {co} a prodávám to {komu}. Níže jsou moje odpovědi na 6 otázek o zákaznicích. Nic nedomýšlej a nehádej. Řekni mi: 1) co z toho vyplývá jistě, 2) co jen tuším a nevím to jistě, 3) na co bych se měla zeptat skutečných zákaznic.\n\n{odpovedi}"
    }
  },

  /* ---------- B. ROZHOVOR ---------- */
  rozhovor: {
    klaudius: "Stačí 3 až 5 krátkých rozhovorů, klidně přes DM nebo hlasovku. Ptáš se na to, co zákaznice udělala, ne na to, co by chtěla. Zákaznice tu nemají jména, jen čísla.",
    otazky: [
      { id: "nasla", otazka: "Jak jsi mě našla?" },
      { id: "resila", otazka: "Co jsi řešila nebo hledala, když jsi přišla?" },
      { id: "odradilo", otazka: "Co tě skoro odradilo od nákupu?" },
      { id: "presvedcilo", otazka: "Co tě nakonec přesvědčilo?" },
      { id: "prilezitost", otazka: "Pro koho a na jakou příležitost to bylo?" },
      { id: "usnadnilo", otazka: "Co by nákup usnadnilo?" },
      { id: "kamaradce", otazka: "Co bys řekla kamarádce, kdyby se ptala, jestli to má koupit?", napoveda: "Zapiš to přesně jejími slovy." }
    ],
    kopirovatOtazky: "Zkopírovat otázky do zprávy",
    zpravaUvod: "Ahoj, moc ráda bych se zlepšila v tom, co dělám. Odpověděla bys mi na pár krátkých otázek? Zabere to asi 10 minut.",
    kanalNadpis: "Jak jste spolu mluvily",
    kanaly: ["DM", "Hlasovka", "Stories", "Osobně"],
    zakaznice: "Zákaznice",
    pridat: "Přidat zákaznici",
    odebrat: "Odebrat tuhle zákaznici",
    max: 5,
    min: 3,
    ai: {
      popis: "Chceš otázky přizpůsobit svému oboru? Tohle zadání ti pomůže.",
      zadani: "Vyrábím {co} pro {komu}. Připrav mi 7 krátkých otázek pro rozhovor se zákaznicí přes DM, max. 10 minut. Ptej se na její situaci a rozhodování v minulosti, ne na přání. Žádné sugestivní otázky."
    }
  },

  /* ---------- B. PILÍŘE ---------- */
  pilire: {
    klaudius: "Projdi odpovědi zákaznic vedle sebe. Co zaznělo aspoň u dvou, je vzorec. Jedna odpověď je jen údaj. Piš jejich slovy, ne svými.",
    odpovediNadpis: "Odpovědi zákaznic vedle sebe",
    odpovediPrazdne: "Zatím tu nejsou žádné odpovědi. Nejdřív si udělej rozhovory.",
    seznamy: [
      { id: "problemy", nazev: "Opakující se problémy a přání", placeholder: "Třeba: nevěděla, co koupit tchyni" },
      { id: "namitky", nazev: "Námitky, které je zdržely", placeholder: "Třeba: bála se, že to nedorazí včas" },
      { id: "slova", nazev: "Slova a věty zákaznic", placeholder: "Přesně tak, jak to řekla" },
      { id: "presvedcilo", nazev: "Co je přesvědčilo", placeholder: "Třeba: fotky z procesu" }
    ],
    pocet: "U kolika zákaznic",
    vzorec: "vzorec",
    pridat: "Přidat",
    kontrolaNadpis: "Kontrola",
    kontrola: [
      "Zaznělo to alespoň u dvou zákaznic?",
      "Jsou mezi body ty, které jsem si přála slyšet? Ty vyřaď.",
      "Jakými slovy to řekly zákaznice? Ta použij v popiscích místo svých."
    ],
    pilireNadpis: "Tvoje pilíře obsahu",
    pilirePopis: "Z toho, co se opakuje, vyber 3 až 4 témata. U každého napiš, na jakou situaci zákaznice odpovídá.",
    pilirNazev: "Název pilíře",
    pilirSituace: "Na jakou situaci zákaznice odpovídá",
    pridatPilir: "Přidat pilíř",
    maxPiliru: 4,
    ai: {
      popis: "AI odpovědi jen roztřídí. Co zaznělo, říká zákaznice, ne AI. Zadání už obsahuje odpovědi bez jmen.",
      zadani: "Níže jsou odpovědi {pocet} zákaznic bez jmen. Najdi: 1) opakující se problémy a přání, 2) námitky, které je zdržely před nákupem, 3) slova a věty, které se opakují, 4) co je přesvědčilo. U každého bodu uveď, od kolika zákaznic zazněl. Nic nedomýšlej.\n\n{odpovedi}"
    }
  },

  /* ---------- B. NÁPADY ---------- */
  napady: {
    klaudius: "Nápady na příspěvky jsou všude kolem tebe. Stačí se zeptat sama sebe:",
    pruvodniOtazky: [
      "Na co se tě zákaznice ptají?",
      "Co zákaznice nechápou nebo si pletou?",
      "Co ti která řekla a nemůžeš to pustit z hlavy?",
      "Co děláš jinak a nikdo to nevidí?",
      "Která námitka ze seznamu ještě nemá odpověď?"
    ],
    novyNapad: "Nový nápad",
    napadPlaceholder: "Co chceš ukázat nebo říct?",
    pilir: "Pilíř",
    bezPiliru: "Bez pilíře",
    faze: "Fáze nákupu",
    fazeMoznosti: ["Ještě tě neznám", "Přemýšlím", "Chci koupit"],
    fazePopisy: [
      "Neví o tobě, řeší svůj problém. Ukaž její situaci nebo svůj příběh.",
      "Má zájem, ale bojí se, že to nebude ono. Ukaž proces, důkaz nebo odpověz na námitku.",
      "Je rozhodnutá. Ukaž, jak objednat, termíny a co dostane."
    ],
    stav: "Stav",
    stavy: ["Nápad", "Natočeno", "Hotovo", "Zveřejněno"],
    poznamka: "Poznámka",
    pridat: "Přidat do banky",
    prazdne: "Banka je zatím prázdná. První nápad přidej nahoře.",
    smazat: "Smazat",
    smazatPotvrdit: "Opravdu smazat?",
    filtrVse: "Vše",
    pokryti: "Fáze, pro které zatím nemáš žádný nápad:"
  },

  /* ---------- AI BOX ---------- */
  ai: {
    nadpis: "Chceš si pomoct s AI?",
    kopirovat: "Kopírovat zadání",
    zkopirovano: "Zkopírováno",
    upozorneni: "Do AI nikdy nevkládej jména ani soukromé údaje zákaznic."
  },

  /* ---------- ZÁLOHA ---------- */
  zaloha: {
    nadpis: "Záloha a nastavení",
    popis: "Všechno, co vyplníš, je uložené jen v tomhle prohlížeči. Když ho vyčistíš nebo změníš telefon, data zmizí. Proto si občas stáhni zálohu.",
    stahnout: "Stáhnout zálohu",
    nahrat: "Nahrát zálohu ze souboru",
    nahratPopis: "Nahráním zálohy se nahradí všechno, co máš teď v aplikaci.",
    nahratOk: "Záloha je nahraná.",
    nahratChyba: "Tenhle soubor neumím přečíst. Je to opravdu záloha z Klaudia?",
    posledni: "Poslední záloha:",
    nikdy: "zatím žádná",
    uvodZnovu: "Zobrazit znovu úvod",
    smazatVse: "Smazat všechna data",
    smazatVsePotvrdit: "Opravdu smazat všechno? Tohle nejde vrátit. Klepni znovu pro potvrzení."
  },

  spolecne: {
    zpet: "Zpět",
    dalsi: "Pokračovat",
    ulozeno: "Uloženo",
    naPrehled: "Zpět na přehled",
    hotovo: "hotovo"
  }
};
