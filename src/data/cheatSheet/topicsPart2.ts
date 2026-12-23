import type { CheatTopic } from "./types.ts";

export const CHEAT_TOPICS_PART_2: CheatTopic[] = [
  /* ------------------------------------------------------------------ */
  /* 9. PRÄPOSITIONEN (AKK / DAT / WECHSEL / GEN)                       */
  /* ------------------------------------------------------------------ */
  {
    id: "praepositionen",
    order: 9,
    icon: "⇄",
    shortLabel: "Präpositionen",
    titleDe: "Alle Präpositionen (Akk · Dat · Wechsel · Gen)",
    titleTr: "Tüm Edatlar (Akk / Dat / Wechsel / Gen)",
    titleEn: "All Prepositions (Acc / Dat / Two-Way / Gen)",
    examWeight: "Çok Yüksek",
    examWeightEn: "Very High",
    relatedGrammarTags: ["wechselpraepositionen"],
    accent: "orange",
    labId: "wechsel",
    overview: {
      tr: "FUDGO (Akkusativ), AusBeiMitNachSeitVonZu (Dativ), 9 Wechselpräpositionen (Wo=Dat / Wohin=Akk) ve telc B1'in gözdesi Genitiv edatları (wegen, trotz, während, statt) + kısaltmalar!",
      en: "Accusative (FUDGO), Dative (aus, bei, mit, nach, seit, von, zu), 9 Two-Way prepositions (Wo=Dat vs Wohin=Acc), Genitive prepositions, and contractions.",
      de: "Alle Präpositionsgruppen sicher unterscheiden: Akkusativ, Dativ, Wechselpräpositionen (Wo?/Wohin?) und Genitiv plus Verschmelzungen.",
    },
    wallpaperLines: [
      { label: "AKKUSATIV", value: "für · um · durch · gegen · ohne · bis", tag: "akk" },
      { label: "DATIV", value: "aus · bei · mit · nach · seit · von · zu · außer · gegenüber", tag: "dat" },
      { label: "WECHSEL (9)", value: "in an auf über unter vor hinter neben zwischen", tag: "prep" },
      { label: "GENITIV", value: "wegen · trotz · während · (an)statt · innerhalb · außerhalb", tag: "gen" },
    ],
    rules: [
      {
        id: "praep-akk-dat",
        title: "Sabit Akkusativ (FUDGO) & Sabit Dativ Edatları",
        badge: "Core Lists",
        priority: "critical",
        summary: {
          tr: "Ezberle: Akkusativ → für, um, durch, gegen, ohne, bis, (entlang sonrası). Dativ → aus, bei, mit, nach, seit, von, zu, außer, ab, gegenüber.",
          en: "Memorize: Accusative = für, um, durch, gegen, ohne, bis. Dative = aus, bei, mit, nach, seit, von, zu, außer, ab, gegenüber.",
          de: "Festen Kasus auswendig lernen: Akkusativ (FUDGO) und Dativ (aus, bei, mit, nach, seit, von, zu + außer, ab, gegenüber).",
        },
        quickList: [
          { key: "FÜR · UM · DURCH · GEGEN · OHNE · BIS", value: "HER ZAMAN Akkusativ!", note: "FUDGO" },
          { key: "AUS · BEI · MIT · NACH · SEIT · VON · ZU", value: "HER ZAMAN Dativ!", note: "Donau-Şarkısı" },
          { key: "außer · ab · gegenüber", value: "Her zaman Dativ! ('gegenüber' genelde isimden SONRA)", note: "Ekstra B1" },
          { key: "nach vs zu vs in (Yön!)", value: "nach: Şehir/Ülke (artikelsiz)/nach Hause | in: Artikelli ülke (die Schweiz/Türkei)/bina | zu: Kişi/kurum/etkinlik!", note: "Sınav Klasiği" },
        ],
        examples: [
          { de: "Ich gehe zu meinem Arzt, dann fahre ich nach München.", tr: "Doktoruma gidiyorum, sonra Münih'e gidiyorum.", en: "I'm going to my doctor, then traveling to Munich.", highlight: "zu meinem · nach München" },
          { de: "Wir sind in die Türkei geflogen und sind dort seit einer Woche.", tr: "Türkiye'ye uçtuk ve bir haftadır oradayız.", en: "We flew to Turkey and have been there for a week.", highlight: "in die Türkei · seit einer Woche" },
          { de: "Der Bahnhof liegt dem Rathaus gegenüber.", tr: "Tren istasyonu belediye binasının karşısında.", en: "The station is opposite city hall.", highlight: "dem Rathaus gegenüber" },
        ],
        tip: "Zaman edatı: vor (geçmişte: vor 2 Tagen) · seit (hâlâ devam: seit 2 Jahren) · in (gelecekte: in 2 Wochen) · für (süre: für 2 Tage)!",
      },
      {
        id: "praep-wechsel",
        title: "9 Wechselpräpositionen: Wo? (Dativ) vs Wohin? (Akkusativ)",
        badge: "Wo / Wohin",
        priority: "critical",
        summary: {
          tr: "in, an, auf, über, unter, vor, hinter, neben, zwischen — yer/durum (Wo?) sorusuna cevap veriyorsa DATIV, yön/hareket/hedef (Wohin?) ise AKKUSATIV!",
          en: "Static location (Wo?) → Dative. Direction / destination (Wohin?) → Accusative. Pair with verb twins!",
          de: "Wo? (Ruhe / Position) → Dativ | Wohin? (Richtung / Bewegung zum Ziel) → Akkusativ!",
        },
        examples: [
          { de: "Das Buch liegt auf dem Tisch. (Wo? → Dat!) / Ich lege das Buch auf den Tisch. (Wohin? → Akk!)", tr: "Kitap masanın üzerinde duruyor. / Kitabı masanın üzerine koyuyorum.", en: "The book lies on the table. / I put the book on the table.", highlight: "auf dem vs auf den" },
          { de: "Die Lampe hängt an der Wand. / Ich hänge die Lampe an die Wand.", tr: "Lamba duvarda asılı. / Lambayı duvara asıyorum.", en: "The lamp hangs on the wall. / I hang the lamp on the wall.", highlight: "an der vs an die" },
        ],
        pitfall: {
          tr: "ÜNLÜ TUZAK: 'laufen/gehen' olsa bile AYNI oda içinde dönüp duruyorsan ('im Park spazieren gehen') yön değil YER = DATIV ('im Park', NOT 'in den Park')!",
          en: "TRAP: Walking around INSIDE a place ('im Park spazieren') is location = Dative! Going TO it ('in den Park gehen') is Accusative.",
          de: "Achtung: Bewegung innerhalb eines Ortes bleibt Wo? (Dativ): 'Die Kinder spielen im Garten.'",
        },
        tip: "Zayıf fiiller = Yön (legen/stellen/setzen → AKK) | Güçlü fiiller = Durum (liegen/stehen/sitzen → DAT)!",
      },
      {
        id: "praep-genitiv",
        title: "Genitiv Edatları & Artikel Verschmelzungen",
        badge: "B1+ Gold",
        priority: "high",
        summary: {
          tr: "wegen, trotz, während, (an)statt, innerhalb, außerhalb, laut → yazı dilinde ve telc B1'de GENITIV ister! (Konuşmada Dativ duyulsa da sınavda Genitiv seç!)",
          en: "In telc B1 exams, always prefer Genitive after wegen, trotz, während, (an)statt, innerhalb, außerhalb!",
          de: "In der Prüfung immer den Genitiv wählen: wegen des Regens, trotz der Kälte, während des Kurses, innerhalb einer Woche!",
        },
        examples: [
          { de: "Wegen des starken Schneefalls fällt der Zug aus.", tr: "Yoğun kar yağışı nedeniyle tren iptal oldu.", en: "Due to heavy snowfall, the train is cancelled.", highlight: "Wegen des ... Schneefalls" },
          { de: "Trotz meiner Erkältung gehe ich ins Büro.", tr: "Soğuk algınlığıma rağmen ofise gidiyorum.", en: "Despite my cold, I'm going to the office.", highlight: "Trotz meiner Erkältung" },
          { de: "Während der Pause trinken wir Kaffee. (in + dem = im, zu + der = zur)", tr: "Molada kahve içeriz.", en: "During the break we drink coffee.", highlight: "Während der Pause" },
        ],
        tip: "Kısaltmalar: im (in dem), ins (in das), am (an dem), ans (an das), zum (zu dem), zur (zu der), vom (von dem), beim (bei dem), fürs (für das), ums (um das)!",
      },
    ],
    tables: [
      {
        id: "praep-temporal",
        title: "Zaman Edatları (Wann? · Wie lange? · Bis wann?)",
        headers: ["Edat", "Kasus", "Kullanım", "Örnek"],
        rows: [
          ["um", "Akk", "Saatler", "um 8 Uhr / um Mitternacht"],
          ["am", "Dat", "Gün, günün bölümü, tarih", "am Montag, am Morgen, am 5. Mai"],
          ["im", "Dat", "Ay, mevsim, yıl (in)", "im Juni, im Sommer, 2026 (artikelsiz!)"],
          ["in", "Dat", "Gelecek zaman / süre sonu", "in zwei Wochen, in einer Stunde"],
          ["vor", "Dat", "Geçmiş zaman (... önce)", "vor drei Tagen, vor einem Jahr"],
          ["seit", "Dat", "Geçmişte başlayıp SÜREN", "seit zwei Monaten, seit gestern"],
          ["von ... bis", "Dat/Akk", "Başlangıç - bitiş", "von Montag bis Freitag"],
          ["ab", "Dat", "İtibaren", "ab morgen, ab dem 1. April"],
          ["über / während", "Akk / Gen", "Boyunca / esnasında", "während des Urlaubs / übers Wochenende"],
        ],
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 10. VERBEN & ADJEKTIVE MIT PRÄPOSITIONEN + DA-/WO-                 */
  /* ------------------------------------------------------------------ */
  {
    id: "verben_praep",
    order: 10,
    icon: "⊕",
    shortLabel: "Verben + Präp",
    titleDe: "Verben & Adjektive mit Präpositionen · da(r)- / wo(r)-",
    titleTr: "Edatlı Fiiller/Sıfatlar & da(r)-/wo(r)-",
    titleEn: "Verbs & Adjectives with Prepositions + da/wo",
    examWeight: "Çok Yüksek",
    examWeightEn: "Very High",
    relatedGrammarTags: ["verben_mit_praepositionen"],
    accent: "amber",
    overview: {
      tr: "Sprachbausteine T1 & T2'de HER SINAVDA en az 4-6 soru buradan gelir! Edatı, hâli ve 'da(r)- / wo(r)-' (nesne vs kişi!) ayrımını ezberle.",
      en: "Guaranteed 4–6 items in every Sprachbausteine test! Learn the preposition + case + 'da(r)- / wo(r)-' (things vs people!).",
      de: "Garantierte Prüfungspunkte in Sprachbausteine: feste Präpositionen + Kasus + Pronominaladverbien (da-/wo- bei Sachen, Präp.+Pronomen bei Personen!).",
    },
    wallpaperLines: [
      { label: "TOP AKK", value: "warten auf · denken an · sich freuen auf/über · bitten um", tag: "akk" },
      { label: "TOP DAT", value: "teilnehmen an · träumen von · sprechen mit · helfen bei", tag: "dat" },
      { label: "NESNE (da/wo)", value: "Worauf wartest du? — Ich warte darauf.", tag: "prep" },
      { label: "KİŞİ (Präp+Pro)", value: "Auf wen wartest du? — Auf ihn! (ASLA darauf!)", tag: "nom" },
    ],
    rules: [
      {
        id: "vp-da-wo",
        title: "da(r)- & wo(r)- Kuralı: Nesne/Olay vs KİŞİ!",
        badge: "Exam Gold",
        priority: "critical",
        summary: {
          tr: "Edatın hedefi bir EŞYA/OLAY ise → da(r)+edat / wo(r)+edat (sesli harfle başlıyorsa araya 'r' girer: darauf, woran, darüber!). Hedef bir İNSAN ise → Edat + wen/wem / Edat + Pronomen!",
          en: "For THINGS/IDEAS: da(r)+prep / wo(r)+prep (insert 'r' before a vowel: darauf, worüber!). For PEOPLE: prep + wen/wem / pronoun!",
          de: "Sachen/Sachverhalte → da(r)- / wo(r)- (mit 'r' vor Vokal) | Personen → Präposition + wen/wem bzw. Personalpronomen!",
        },
        examples: [
          { de: "Worauf wartest du? — Ich warte auf den Bus. / Ich warte darauf.", tr: "Neyi bekliyorsun? — Otobüsü bekliyorum. / Onu bekliyorum. (nesne)", en: "What are you waiting for? — I'm waiting for it (the bus).", highlight: "Worauf / darauf" },
          { de: "Auf wen wartest du? — Ich warte auf meinen Bruder. / Auf ihn!", tr: "Kimi bekliyorsun? — Abimi bekliyorum. / Onu! (İNSAN → auf ihn!)", en: "Who are you waiting for? — For him!", highlight: "Auf wen / Auf ihn" },
          { de: "Ich freue mich darauf, dass du kommst!", tr: "Geleceğini dört gözle bekliyorum / geleceğine seviniyorum! (yan cümleden önce 'da(r)-'!)", en: "I'm looking forward to you coming!", highlight: "darauf, dass" },
        ],
        tip: "Yan cümleden (dass / ob / zu+Inf) önce edat lazımsa: HER ZAMAN da(r)- kullan! (Ich denke daran, ... / Ich freue mich darüber, ...)",
      },
      {
        id: "vp-doubles",
        title: "Aynı Fiil, İki Farklı Edat/Anlam (Favori B1 Tuzakları!)",
        badge: "Contrast",
        priority: "critical",
        summary: {
          tr: "sich freuen auf (gelecek!) vs über (şimdi/geçmiş!) · bestehen aus (oluşmak) vs auf (ısrar etmek) · sprechen mit (kişi) vs über (konu)!",
          en: "Double-meaning traps: sich freuen auf (future) vs über (now/past), bestehen aus (consist of) vs auf (insist on), denken an vs über.",
          de: "Klassische Prüfungsfallen: freuen auf (Zukunft) vs über (Gegenwart/Vergangenheit), bestehen aus vs auf, leiden an vs unter!",
        },
        quickList: [
          { key: "sich freuen auf (+A)", value: "Gelecekteki olayı dört gözle beklemek", note: "auf den Urlaub" },
          { key: "sich freuen über (+A)", value: "Şimdi/geçmişteki şeye sevinmek", note: "über das Geschenk" },
          { key: "sich kümmern um (+A)", value: "ilgilenmek / bakmak", note: "um die Kinder" },
          { key: "bestehen aus (+D)", value: "...-den oluşmak", note: "aus 3 Teilen" },
          { key: "bestehen auf (+D/+A)", value: "ısrar etmek", note: "auf seinem Recht" },
          { key: "glauben an (+A)", value: "inanmak (Tanrı/başarı)", note: "an den Erfolg" },
          { key: "zweifeln an (+D)", value: "şüphe etmek", note: "an der Lösung" },
          { key: "sprechen mit (+D) / über (+A)", value: "biriyle / bir konu hakkında konuşmak" },
        ],
        examples: [
          { de: "Ich freue mich sehr auf die Sommerferien, und ich habe mich über deine Karte gefreut.", tr: "Yaz tatilini dört gözle bekliyorum ve kartına sevindim.", en: "I look forward to summer vacation and was happy about your card.", highlight: "auf ... / über ..." },
        ],
        tip: "auf (Gelecek/Hedef) ↔ über (Biten/Var olan durum)!",
      },
    ],
    tables: [
      {
        id: "vp-top30",
        title: "En Kritik 30+ B1 Fiil & Sıfat + Edat Listesi",
        headers: ["Fiil / Sıfat", "Präp + Kasus", "Türkçe", "İngilizce"],
        rows: [
          ["warten", "auf + A", "beklemek", "wait for"],
          ["denken", "an + A", "düşünmek (akla getirmek)", "think of"],
          ["sich erinnern", "an + A", "hatırlamak", "remember"],
          ["sich gewöhnen", "an + A", "alışmak", "get used to"],
          ["sich interessieren", "für + A", "ilgi duymak", "be interested in"],
          ["danken", "für + A", "teşekkür etmek (kişi=D)", "thank for"],
          ["sich bedanken", "bei + D / für + A", "teşekkür etmek", "thank sb for sth"],
          ["sich entschuldigen", "bei + D / für + A", "özür dilemek", "apologize to sb for sth"],
          ["bitten", "um + A", "rica etmek", "ask for"],
          ["sich bewerben", "bei + D / um + A", "başvurmak", "apply to sb for sth"],
          ["sich ärgern", "über + A", "kızmak", "get annoyed about"],
          ["sich beschweren", "bei + D / über + A", "şikayet etmek", "complain to sb about sth"],
          ["diskutieren / sprechen", "mit + D / über + A", "tartışmak / konuşmak", "discuss / talk about"],
          ["sich konzentrieren", "auf + A", "odaklanmak", "focus on"],
          ["achten", "auf + A", "dikkat etmek", "pay attention to"],
          ["verzichten", "auf + A", "vazgeçmek", "do without"],
          ["sich verlassen", "auf + A", "güvenmek (birine)", "rely on"],
          ["sich vorbereiten", "auf + A", "hazırlanmak", "prepare for"],
          ["teilnehmen", "an + D", "katılmak", "participate in"],
          ["arbeiten", "an + D / bei + D", "üzerinde / ...de çalışmak", "work on / at"],
          ["abhängen", "von + D", "bağlı olmak", "depend on"],
          ["träumen", "von + D", "hayal etmek", "dream of"],
          ["erzählen", "von + D", "anlatmak", "tell about"],
          ["sich verabschieden", "von + D", "vedalaşmak", "say goodbye to"],
          ["helfen", "bei + D", "yardım etmek", "help with"],
          ["fragen / suchen", "nach + D", "sormak / aramak", "ask about / look for"],
          ["gratulieren", "zu + D (kişi=D)", "tebrik etmek", "congratulate on"],
          ["passen / gehören", "zu + D", "uymak / ait olmak", "suit / belong to"],
          ["sich entscheiden", "für + A / gegen + A", "karar vermek", "decide for / against"],
          ["abhängig / überzeugt", "von + D", "bağımlı / ikna olmuş", "dependent on / convinced"],
          ["stolz / wütend / neidisch", "auf + A", "gururlu / kızgın / kıskanç", "proud / angry / envious"],
          ["zufrieden / einverstanden", "mit + D", "memnun / hemfikir", "satisfied / agreed"],
          ["zuständig / bekannt / geeignet", "für + A", "sorumlu / tanınmış / uygun", "responsible / known / suitable"],
          ["Angst haben", "vor + D", "korkmak", "be afraid of"],
        ],
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 11. VERBKONJUGATION, MODALE, TRENNBAR, REFLEXIV, DATIV-VERBEN      */
  /* ------------------------------------------------------------------ */
  {
    id: "verben_konjugation",
    order: 11,
    icon: "∑",
    shortLabel: "Konjugation",
    titleDe: "Konjugation · Modale · Trennbar · Dativ-Verben",
    titleTr: "Fiil Çekimleri, Modalverben & Dativ Fiiller",
    titleEn: "Verb Conjugation, Modals, Separable & Dative Verbs",
    examWeight: "Çok Yüksek",
    examWeightEn: "Very High",
    relatedGrammarTags: ["tempus_perfekt_praeteritum", "verben_mit_praepositionen"],
    accent: "crimson",
    overview: {
      tr: "Präsens ünlü değişimleri, 6 Modalverb (Präsens + Präteritum + Perfekt-Ersatz!), ayrılabilir/ayrılamaz ön ekler ve sınavda en çok puan götüren Dativ fiilleri tek yerde!",
      en: "Present stem changes, all 6 modal verbs across tenses, separable vs inseparable prefixes, and high-frequency dative verbs.",
      de: "Alle Konjugationsregeln: Vokalwechsel, Modalverben, trennbare/untrennbare Präfixe und wichtige Verben mit Dativ.",
    },
    wallpaperLines: [
      { label: "VOKALWECHSEL", value: "du/er: e→i/ie · a→ä · au→äu (fahren→fährt)", tag: "verb" },
      { label: "UNTRENNBAR", value: "be- emp- ent- er- ge- miss- ver- zer- (ge- YOK!)", tag: "neg" },
      { label: "MODALE PRÄT.", value: "konnte · musste · durfte · sollte · wollte · mochte", tag: "modal" },
      { label: "DATIV VERBEN", value: "helfen · danken · gefallen · gehören · passen · raten", tag: "dat" },
    ],
    rules: [
      {
        id: "vk-praesens-vokal",
        title: "Präsens Çekimi & Ünlü Değişimi (Sadece du / er-sie-es!)",
        badge: "Präsens",
        priority: "high",
        summary: {
          tr: "Normal ekler: -e, -st, -t, -en, -t, -en. Ünlü değişimi SADECE du ve er/sie/es şahıslarında olur (ihr değişmez!).",
          en: "Endings: -e, -st, -t, -en, -t, -en. Stem vowel changes apply ONLY to du and er/sie/es (never ihr!).",
          de: "Endungen: -e, -st, -t, -en, -t, -en. Vokalwechsel gilt NUR für du und er/sie/es!",
        },
        quickList: [
          { key: "e → i", value: "geben (gibst/gibt), nehmen (nimmst/nimmt), sprechen, treffen, helfen, essen (isst)" },
          { key: "e → ie", value: "sehen (siehst/sieht), lesen (liest), empfehlen (empfiehlt), geschehen, stehlen" },
          { key: "a → ä", value: "fahren (fährst/fährt), schlafen, tragen, waschen, laufen (äu!), einladen (lädt ein)" },
          { key: "s/ß/z kökü", value: "du heißt / reist / tanzt / putzt (s düşer, -t eklenir!)" },
          { key: "d/t kökü", value: "du arbeitest, er wartet, ihr findet (araya -e- girer!)" },
        ],
        examples: [
          { de: "Er nimmt den Bus, aber ihr nehmt die U-Bahn.", tr: "O otobüse biner ama siz metroya binersiniz. (ihr değişmez!)", en: "He takes the bus, but you (pl.) take the subway.", highlight: "nimmt vs nehmt" },
        ],
        tip: "wissen özel çekimi: ich weiß, du weißt, er weiß, wir wissen, ihr wisst, sie wissen!",
      },
      {
        id: "vk-trennbar",
        title: "Trennbar vs Untrennbar vs Çift Anlamlı Ön Ekler",
        badge: "Prefixes",
        priority: "critical",
        summary: {
          tr: "Vurgu ön ekteyse → TRENNBAR (anrufen → ich rufe an, angerufen, anzurufen). Vurgu kökteyse → UNTRENNBAR (be-, emp-, ent-, er-, ge-, miss-, ver-, zer- → 'ge-' YOK!).",
          en: "Stressed prefix = separable (aufstehen → stehe auf, aufgestanden). Unstressed (be/emp/ent/er/ge/miss/ver/zer) = inseparable (NO ge-!).",
          de: "Untrennbare Präfixe (be-, emp-, ent-, er-, ge-, miss-, ver-, zer-) bleiben immer fest und bilden Partizip II ohne 'ge-'!",
        },
        examples: [
          { de: "Ich rufe dich morgen an. / Ich habe dich angerufen. / ... um dich anzurufen.", tr: "Seni yarın arayacağım. / Aradım. / Aramak için.", en: "I'll call you tomorrow / called / to call.", highlight: "rufe ... an · angerufen · anzurufen" },
          { de: "Ich verstehe das Wort. / Ich habe das Wort verstanden. (ge- YOK!)", tr: "Kelimeyi anlıyorum. / Anladım.", en: "I understand / understood the word.", highlight: "verstanden" },
          { de: "umziehen (taşınmak: trennbar) vs umarmen (sarılmak: untrennbar) | übersetzen (çevirmek: untrennbar!)", tr: "Bazı ön ekler (durch-, über-, um-, unter-, wieder-) anlama göre değişir!", en: "Dual prefixes depend on meaning/stress: über'setzen (translate) vs 'übersetzen (ferry across).", highlight: "übersetzen" },
        ],
        tip: "8'li ezber: BE-EMP-ENT-ER-GE-MISS-VER-ZER → ASLA ayrılmaz, ASLA ge- almaz!",
      },
      {
        id: "vk-dativ",
        title: "Sınavda En Çok Puan Kurtaran Dativ Fiilleri",
        badge: "Dativ-Only",
        priority: "critical",
        summary: {
          tr: "Türkçede 'yardım etmek/teşekkür etmek/beğenmek' gibi bazıları Akkusativ sanılır ama Almancada KESİN Dativ ister!",
          en: "Always take Dative (NOT Accusative!): helfen, danken, gefallen, gehören, passen, schmecken, fehlen, gratulieren, raten, empfehlen, vertrauen, folgen, begegnen, passieren, schaden.",
          de: "Typische B1-Dativverben: helfen, danken, gefallen, gehören, passen, schmecken, fehlen, gratulieren, vertrauen, folgen, schaden, antworten.",
        },
        examples: [
          { de: "Die Jacke gefällt mir gut, aber sie passt meinem Bruder nicht.", tr: "Ceket hoşuma gidiyor ama kardeşime uymuyor.", en: "I like the jacket, but it doesn't fit my brother.", highlight: "mir · meinem Bruder" },
          { de: "Ich danke Ihnen für Ihre Hilfe und gratuliere Ihnen zum Erfolg!", tr: "Yardımınız için teşekkür eder, başarınızı kutlarım!", en: "I thank you for your help and congratulate you on your success!", highlight: "Ihnen" },
        ],
        tip: "Özne/Nesne tuzağı: 'Es gefällt mir' (BEĞENEN = mir/Dativ, BEĞENİLEN = Es/Nom)!",
      },
    ],
    tables: [
      {
        id: "vk-modals",
        title: "6 Modalverb (ich / er-sie-es) + Präteritum (Umlaut DÜŞER!)",
        headers: ["Infinitiv", "Präsens (ich/er)", "Präsens (wir/ihr)", "Präteritum (ich/er)", "Anlam"],
        rows: [
          ["können", "kann", "können / könnt", "konnte", "yapabilmek / imkân"],
          ["müssen", "muss", "müssen / müsst", "musste", "zorunda olmak"],
          ["dürfen", "darf", "dürfen / dürft", "durfte", "izinli olmak (nicht dürfen = YASAK!)"],
          ["sollen", "soll", "sollen / sollt", "sollte", "öneri / başkasının isteği"],
          ["wollen", "will", "wollen / wollt", "wollte", "istemek (kararlı)"],
          ["mögen / möchten", "mag / möchte", "mögen, mögt / möchten, möchtet", "mochte / wollte", "sevmek / kibarca istemek"],
        ],
        footnote: {
          tr: "Präteritum'da UMLAUT YOKTUR! (konnte, musste, durfte, mochte). Ama Konjunktiv II'de UMLAUT GERİ GELİR (könnte, müsste, dürfte, möchte)!",
          en: "No umlaut in Präteritum (konnte/musste/durfte). Umlaut returns in Konjunktiv II (könnte/müsste/dürfte)!",
          de: "Merke: Präteritum ohne Umlaut (konnte, musste, durfte) – Konjunktiv II mit Umlaut (könnte, müsste, dürfte)!",
        },
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 12. TEMPUS & PARTIZIP II                                           */
  /* ------------------------------------------------------------------ */
  {
    id: "tempus",
    order: 12,
    icon: "⏱",
    shortLabel: "Tempus / Verben",
    titleDe: "Zeiten (Tempus) · Partizip II · Imperativ",
    titleTr: "Zamanlar, Partizip II & 50 Düzensiz Fiil",
    titleEn: "Tenses, Partizip II, Imperative & Irregular Verbs",
    examWeight: "Çok Yüksek",
    examWeightEn: "Very High",
    relatedGrammarTags: ["tempus_perfekt_praeteritum"],
    accent: "cobalt",
    labId: "verbs",
    overview: {
      tr: "Konuşmada Perfekt, yazıda/hikâyede ve Modal+haben/sein'de Präteritum! Plusquamperfekt (nachdem!), Futur I (tahmin/plan), Imperativ ve arama yapılabilir Top 50 Düzensiz Fiil laboratuvarı.",
      en: "Perfekt (haben vs sein), Präteritum (modals/haben/sein + narrative), Plusquamperfekt (nachdem), Futur I, Imperative, and Top 50 irregular verbs lab.",
      de: "Alle Zeitformen für B1: Perfekt (haben/sein), Präteritum, Plusquamperfekt, Futur I, Imperativ und die 50 wichtigsten unregelmäßigen Verben.",
    },
    wallpaperLines: [
      { label: "PERFEKT SEIN", value: "Hareket + Durum değişimi + sein / bleiben / werden", tag: "partizip" },
      { label: "PARTIZIP II", value: "ge-t · ge-en · -iert (ge- yok!) · untrennbar (ge- yok!)", tag: "ende" },
      { label: "PLUSQUAMPERF.", value: "hatte / war + P.II (nachdem sonrası; als'ta yalnızca vurgu için)", tag: "verb" },
      { label: "FUTUR I", value: "werden + Infinitiv (plan veya tahmin)", tag: "modal" },
    ],
    rules: [
      {
        id: "tmp-perfekt-sein",
        title: "Perfekt: Ne Zaman 'sein', Ne Zaman 'haben'?",
        badge: "Perfekt",
        priority: "critical",
        summary: {
          tr: "'sein' 3 durumda gelir: 1) A→B yer değiştirme (gehen, fahren, fliegen, kommen, laufen, umziehen), 2) Durum değişimi (aufstehen, einschlafen, sterben, wachsen, passieren), 3) Özel 3'lü: sein (gewesen), bleiben (geblieben), werden (geworden)!",
          en: "Use 'sein' for: 1) A→B movement, 2) state change (einschlafen, aufstehen, passieren), 3) sein, bleiben, werden. Everything else (and all reflexive/Akk-object verbs) takes 'haben'!",
          de: "sein bei Ortswechsel (A→B), Zustandswechsel (aufstehen, passieren) sowie sein, bleiben, werden. Sonst immer haben!",
        },
        examples: [
          { de: "Ich bin nach Hamburg gefahren und habe dort meine Tante besucht.", tr: "Hamburg'a gittim ve orada teyzemi ziyaret ettim.", en: "I went to Hamburg and visited my aunt there.", highlight: "bin ... gefahren · habe ... besucht" },
          { de: "Was ist denn passiert? Ich bin heute Morgen zu spät aufgewacht.", tr: "Ne oldu ki? Bu sabah çok geç uyandım.", en: "What happened? I woke up too late this morning.", highlight: "ist passiert · bin aufgewacht" },
        ],
        pitfall: {
          tr: "KARIŞTIRMA: Reflexiv fiil veya Akkusativ nesne varsa DAİMA 'haben'! ('Ich habe das Auto gefahren.' vs 'Ich bin nach Hause gefahren.')",
          en: "If a movement verb takes a direct object ('das Auto fahren'), it switches to 'haben'!",
          de: "Mit Akkusativobjekt immer 'haben': 'Ich habe den Wagen in die Garage gefahren.'",
        },
        tip: "-ieren ile biten fiillerde (studieren, reparieren, telefonieren) ASLA ge- YOK → studiert, repariert!",
      },
      {
        id: "tmp-praeteritum-futur",
        title: "Präteritum, Plusquamperfekt & Futur I",
        badge: "All Tenses",
        priority: "high",
        summary: {
          tr: "Konuşmada bile şu fiillerin Präteritum'unu kullan: sein (war), haben (hatte), werden (wurde), es gibt (es gab), wissen (wusste) ve TÜM Modalverben!",
          en: "Even in spoken German use Präteritum for sein/haben/werden/es gibt/wissen and all modal verbs. Use Futur I for plans/predictions.",
          de: "Im Alltag im Präteritum: war, hatte, wurde, es gab, wusste und alle Modalverben! Futur I = werden + Infinitiv (Vermutung/Plan).",
        },
        examples: [
          { de: "Gestern musste ich lange arbeiten, deshalb war ich müde.", tr: "Dün uzun çalışmak zorundaydım, bu yüzden yorgundum.", en: "Yesterday I had to work long, so I was tired.", highlight: "musste · war" },
          { de: "Es wird morgen wahrscheinlich regnen. (Futur I: Tahmin)", tr: "Yarın muhtemelen yağmur yağacak.", en: "It will probably rain tomorrow.", highlight: "wird ... regnen" },
        ],
        tip: "Passiv 'werden' → worden | Normal 'werden' (olmak) → geworden!",
      },
      {
        id: "tmp-imperativ",
        title: "Imperativ (Emir Kipi: du · ihr · Sie · wir)",
        badge: "Imperativ",
        priority: "high",
        summary: {
          tr: "du: '-st' at, 'du'yu at! (a→ä yok: Fahr! ama e→i/ie KALIR: Gib! Lies! Nimm!). ihr: 'ihr'i at (Kommt!). Sie: Fiil + Sie (Kommen Sie!). Özel 'sein': Sei! Seid! Seien Sie!",
          en: "du: drop -st & du (keep e→i/ie: Gib!, drop a→ä: Fahr!). ihr: drop ihr. Sie: Verb + Sie. Special 'sein': Sei / Seid / Seien Sie!",
          de: "du: ohne '-st' und ohne 'du' (a→ä entfällt: Fahr!, aber e→i bleibt: Gib!, Lies!, Nimm!). sein → Sei! Seid! Seien Sie!",
        },
        examples: [
          { de: "Nimm deinen Schirm mit! · Lest den Text laut vor! · Kommen Sie bitte rein!", tr: "Şemsiyeni yanına al! · Metni sesli okuyun! · Lütfen içeri gelin!", en: "Take your umbrella! · Read the text aloud! · Please come in!", highlight: "Nimm · Lest · Kommen Sie" },
        ],
        tip: "du emir: 'Fahren' → Fahr! (ä yok) | 'Nehmen' → Nimm! (i kalır) | 'Sein' → Sei!",
      },
    ],
    tables: [
      {
        id: "tmp-overview",
        title: "6 Zaman Özeti (machen / gehen)",
        headers: ["Zaman", "Yapı", "Örnek (haben)", "Örnek (sein)"],
        rows: [
          ["Präsens", "kök + ek", "ich mache", "ich gehe"],
          ["Präteritum", "2. form", "ich machte", "ich ging"],
          ["Perfekt", "haben/sein + P.II", "ich habe gemacht", "ich bin gegangen"],
          ["Plusquamperfekt", "hatte/war + P.II", "ich hatte gemacht", "ich war gegangen"],
          ["Futur I", "werden + Inf.", "ich werde machen", "ich werde gehen"],
          ["Imperativ (du/ihr/Sie)", "—", "Mach! / Macht! / Machen Sie!", "Geh! / Geht! / Gehen Sie!"],
        ],
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 13. KONJUNKTIV II                                                  */
  /* ------------------------------------------------------------------ */
  {
    id: "konjunktiv_ii",
    order: 13,
    icon: "✦",
    shortLabel: "Konjunktiv II",
    titleDe: "Konjunktiv II (Höflichkeit · Wunsch · Rat · Irrealis)",
    titleTr: "Konjunktiv II (Kibarlık, Dilek, Tavsiye, Hayal)",
    titleEn: "Subjunctive II (Polite, Wishes, Advice, Unreal)",
    examWeight: "Çok Yüksek",
    examWeightEn: "Very High",
    relatedGrammarTags: ["konjunktiv_ii"],
    accent: "violet",
    overview: {
      tr: "telc B1'in 4 temel kullanımı: Kibar rica (Könnten Sie...?), Dilek (Ich wäre gern...), Tavsiye (Du solltest...), Hayali şart (Wenn ich Zeit hätte, würde ich...).",
      en: "Four essential B1 uses: polite requests, wishes, advice (sollte), and unreal conditionals (Wenn ich Zeit hätte, würde ich...).",
      de: "Die 4 Funktionen auf B1: höfliche Bitten, Wünsche, Ratschläge (sollte) und irreale Bedingungen (wenn ... hätte/wäre/würde).",
    },
    wallpaperLines: [
      { label: "GERÇEK FORMLAR", value: "wäre · hätte · könnte · müsste · dürfte · sollte · wüsste", tag: "modal" },
      { label: "DİĞER FİİLLER", value: "würde + Infinitiv (würde reisen / kaufen)", tag: "verb" },
      { label: "İRREALİS (WENN)", value: "Wenn ich Zeit hätte, würde ich kommen.", tag: "conj" },
      { label: "BİTİŞİKSİZ FORM", value: "Hätte ich Zeit, käme ich sofort! (Fiil 1. sıra!)", tag: "pos1" },
    ],
    rules: [
      {
        id: "k2-forms",
        title: "Ne Zaman 'würde + Inf', Ne Zaman Gerçek Konjunktiv II?",
        badge: "Core",
        priority: "critical",
        summary: {
          tr: "sein, haben, werden, wissen ve TÜM Modalverben için ASLA 'würde' kullanma → wäre, hätte, würde, wüsste, könnte, müsste, dürfte, sollte! Diğer fiillerde 'würde + Infinitiv'.",
          en: "Never pair 'würde' with sein/haben/modals/wissen! Use wäre, hätte, könnte, müsste, dürfte, sollte, wüsste directly.",
          de: "Bei sein, haben, werden, wissen und Modalverben immer die echten Formen nutzen (wäre, hätte, könnte, müsste, sollte)!",
        },
        examples: [
          { de: "Wenn ich mehr Geld hätte, würde ich eine Weltreise machen.", tr: "Daha çok param olsaydı dünya turu yapardım.", en: "If I had more money, I would travel the world.", highlight: "hätte, würde ... machen" },
          { de: "Du solltest mehr schlafen und weniger Kaffee trinken.", tr: "Daha çok uyumalısın ve daha az kahve içmelisin.", en: "You should sleep more and drink less coffee.", highlight: "solltest" },
          { de: "Könnten Sie das bitte noch einmal wiederholen?", tr: "Bunu lütfen tekrar edebilir misiniz?", en: "Could you please repeat that?", highlight: "Könnten Sie" },
        ],
        pitfall: {
          tr: "ASLA 'Wenn ich reich würde sein' veya 'Ich würde können' yazma! Doğrusu: 'Wenn ich reich wäre' / 'Ich könnte'!",
          en: "Never write 'würde sein' or 'würde können'! Always use 'wäre', 'hätte', 'könnte'.",
          de: "Falsch: 'würde haben / würde sein' → Richtig: 'hätte / wäre'!",
        },
        tip: "Sınavda tavsiye = 'An deiner Stelle würde ich ...' veya 'Du solltest ...'!",
      },
      {
        id: "k2-wish-past",
        title: "Dilek (doch/nur!), 'als ob', 'sonst' & Geçmiş Hayali (B1+)",
        badge: "Bonus A+",
        priority: "high",
        summary: {
          tr: "Dilek: 'Wenn ich doch nur Ferien hätte!' veya 'Hätte ich doch mehr Zeit!'. Geçmiş pişmanlık: 'hätte/wäre + Partizip II' ('Ich hätte mehr gelernt!') veya Modal ile Ersatzinfinitiv ('Ich hätte früher lernen sollen!').",
          en: "Wishes add 'doch / nur / bloß'. Past unreal/regret uses 'hätte/wäre + Partizip II' (Ich hätte mehr gelernt! / Wenn du es gesagt hättest, hätte ich es gewusst.).",
          de: "Wünsche mit 'doch/nur', irreale Vergleiche mit 'als ob' (Verb am Ende!) und Vergangenheit mit hätte/wäre + Partizip II.",
        },
        examples: [
          { de: "Er tut so, als ob er alles wüsste. (als ob → fiil sonda!)", tr: "Her şeyi biliyormuş gibi davranıyor.", en: "He acts as if he knew everything.", highlight: "als ob ... wüsste" },
          { de: "Ich bin zu spät gekommen. Ich hätte den früheren Bus nehmen sollen!", tr: "Geç kaldım. Daha erken otobüse binmeliydim!", en: "I arrived late. I should have taken the earlier bus!", highlight: "hätte ... nehmen sollen" },
        ],
        tip: "Sözlüde ve yazmada 1 tane 'An deiner Stelle würde ich...' + 1 tane 'Könnten Sie...' = yüksek puan!",
      },
    ],
    tables: [
      {
        id: "k2-table",
        title: "Gerçek Konjunktiv II Çekimleri (ich / du / er / wir / ihr / sie)",
        headers: ["Fiil", "ich / er-sie-es", "du", "wir / sie-Sie", "ihr"],
        rows: [
          ["sein", "wäre", "wär(e)st", "wären", "wär(e)t"],
          ["haben", "hätte", "hättest", "hätten", "hättet"],
          ["werden", "würde", "würdest", "würden", "würdet"],
          ["können", "könnte", "könntest", "könnten", "könntet"],
          ["müssen", "müsste", "müsstest", "müssten", "müsstet"],
          ["dürfen", "dürfte", "dürftest", "dürften", "dürftet"],
          ["sollen", "sollte", "solltest", "sollten", "solltet"],
          ["wissen", "wüsste", "wüsstest", "wüssten", "wüsstet"],
          ["geben / gehen / kommen", "gäbe / ginge / käme", "+st", "+n", "+t"],
        ],
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 14. PASSIV                                                         */
  /* ------------------------------------------------------------------ */
  {
    id: "passiv",
    order: 14,
    icon: "⟳",
    shortLabel: "Passiv",
    titleDe: "Passiv (Vorgangs- & Zustandspassiv · Modal · von/durch)",
    titleTr: "Edilgen Çatı (Passiv — Tüm Zamanlar)",
    titleEn: "Passive Voice (Process, State & Modals)",
    examWeight: "Çok Yüksek",
    examWeightEn: "Very High",
    relatedGrammarTags: ["passiv"],
    accent: "orange",
    labId: "passiv",
    overview: {
      tr: "Olay vurgulu edilgen (werden + Partizip II)! Präteritum (wurde), Perfekt (ist ... WORDEN — asla geworden!), Modalverb (muss ... gemacht werden) ve von/durch/mit ayrımı.",
      en: "Process passive (werden + P.II), state passive (sein + P.II), modal passive, 'worden' vs 'geworden', and von/durch/mit.",
      de: "Vorgangspassiv (werden + P.II), Zustandspassiv (sein + P.II), Modalverben im Passiv sowie von / durch / mit!",
    },
    wallpaperLines: [
      { label: "PRÄSENS", value: "werden + Partizip II (Das Haus wird gebaut.)", tag: "partizip" },
      { label: "PRÄTERITUM", value: "wurde(n) + Partizip II (Es wurde gebaut.)", tag: "verb" },
      { label: "PERFEKT ★", value: "sein + P.II + WORDEN (geworden YASAK!)", tag: "neg" },
      { label: "VON / DURCH / MIT", value: "von+D (Kişi) · durch+A (Araç/Neden) · mit+D (Alet)", tag: "prep" },
    ],
    rules: [
      {
        id: "pas-core",
        title: "Passiv Formülü: Aktiv Akkusativ → Passiv Nominativ!",
        badge: "Core",
        priority: "critical",
        summary: {
          tr: "Aktiv cümledeki AKKUSATIV nesne Passiv'de ÖZNE (Nominativ) olur! Dativ nesne ise ASLA değişmez ('Mir wird geholfen', NOT 'Ich werde geholfen'!).",
          en: "The active Accusative object becomes the passive Nominative subject. Dative objects STAY Dative ('Mir wird geholfen')!",
          de: "Akkusativobjekt → Nominativsubjekt! Dativobjekte bleiben im Dativ ('Dem Kunden wird geholfen').",
        },
        examples: [
          { de: "Aktiv: Der Mechaniker repariert den Wagen. → Passiv: Der Wagen wird (vom Mechaniker) repariert.", tr: "Tamirci arabayı tamir ediyor. → Araba (tamirci tarafından) tamir ediliyor.", en: "The mechanic repairs the car. → The car is repaired.", highlight: "wird ... repariert" },
          { de: "Die Straße wurde letztes Jahr renoviert. (Präteritum)", tr: "Cadde geçen yıl yenilendi.", en: "The street was renovated last year.", highlight: "wurde ... renoviert" },
          { de: "Der Brief ist gestern geschickt worden! (Perfekt → WORDEN!)", tr: "Mektup dün gönderildi!", en: "The letter was sent yesterday!", highlight: "ist ... geschickt worden" },
          { de: "Hier darf nicht geraucht werden! (Modalverb Passiv)", tr: "Burada sigara içilemez!", en: "Smoking is not allowed here!", highlight: "darf ... geraucht werden" },
        ],
        pitfall: {
          tr: "EN MEŞHUR B1 TUZAĞI: Passiv Perfekt'te 'geworden' değil SADECE 'worden' kullanılır! ('Das Paket ist geliefert worden.')",
          en: "FAMOUS TRAP: Use 'worden' (NOT 'geworden') in Passive Perfekt! ('Das Paket ist geliefert worden.')",
          de: "Passiv Perfekt bildet man immer mit 'worden' (ohne 'ge-'), niemals mit 'geworden'!",
        },
        tip: "Aksiyon = werden + P.II (Die Tür wird geöffnet) | Sonuç/Durum = sein + P.II (Die Tür ist geöffnet)!",
      },
      {
        id: "pas-von-durch",
        title: "von (+Dat) vs durch (+Akk) vs mit (+Dat)",
        badge: "Prepositions",
        priority: "high",
        summary: {
          tr: "Kişi/kurum yapan → VON + Dativ (vom Arzt, von der Polizei). Doğa olayı/sebep/aracı → DURCH + Akkusativ (durch einen Sturm). Kullanılan alet → MIT + Dativ (mit einem Messer).",
          en: "von + Dat = person/agent. durch + Acc = cause/medium/natural force. mit + Dat = tool/instrument.",
          de: "von (+Dat) = Handelnde Person/Institution | durch (+Akk) = Ursache/Mittel | mit (+Dat) = Werkzeug/Instrument.",
        },
        examples: [
          { de: "Das Haus wurde durch ein Erdbeben zerstört. (neden)", tr: "Ev bir deprem yüzünden yıkıldı.", en: "The house was destroyed by an earthquake.", highlight: "durch ein Erdbeben" },
          { de: "Der Kuchen wurde von meiner Mutter mit einem großen Messer geschnitten.", tr: "Pasta annem tarafından büyük bir bıçakla kesildi.", en: "The cake was cut by my mother with a big knife.", highlight: "von meiner Mutter · mit einem" },
        ],
        tip: "Kişi = VON | Neden/Olay = DURCH | Alet = MIT!",
      },
    ],
    tables: [
      {
        id: "pas-tenses",
        title: "Tüm Zamanlarda Passiv (der Text / korrigieren)",
        headers: ["Zaman", "Formül", "Örnek"],
        rows: [
          ["Präsens", "wird + P.II", "Der Text wird korrigiert."],
          ["Präteritum", "wurde + P.II", "Der Text wurde korrigiert."],
          ["Perfekt", "ist + P.II + worden", "Der Text ist korrigiert worden."],
          ["Plusquamperfekt", "war + P.II + worden", "Der Text war korrigiert worden."],
          ["Modal (Präsens)", "muss/kann + P.II + werden", "Der Text muss korrigiert werden."],
          ["Modal (Präteritum)", "musste/konnte + P.II + werden", "Der Text musste korrigiert werden."],
          ["Zustandspassiv", "ist/war + P.II", "Der Text ist korrigiert."],
        ],
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 15. WORTBILDUNG, NOMEN-VERB, NEGATION & INDEFINITPRONOMEN          */
  /* ------------------------------------------------------------------ */
  {
    id: "wortbildung",
    order: 15,
    icon: "◈",
    shortLabel: "Wortbildung & Neg.",
    titleDe: "Wortbildung · Nomen-Verb · Negation · Indefinit",
    titleTr: "Kelime Türetme, Artikel İpuçları, Olumsuzluk",
    titleEn: "Word Formation, Nomen-Verb, Negation & Indefinites",
    examWeight: "Yüksek",
    examWeightEn: "High",
    relatedGrammarTags: ["wortschatz_alltag", "wortschatz_beruf"],
    accent: "emerald",
    overview: {
      tr: "Son eklerden %95 doğru artikel tahmin etme, B1'in en önemli Nomen-Verb-Verbindungen kalıpları, 'nicht'in tam yeri vs 'kein' ve 'man / irgend- / alle / jeder' kuralları!",
      en: "Gender suffix rules, essential B1 noun-verb collocations (Nomen-Verb-Verbindungen), negation placement (nicht vs kein), and indefinite pronouns.",
      de: "Artikel-Endungen sicher erkennen, Nomen-Verb-Verbindungen, Negationsstellung (nicht/kein) und Indefinitpronomen (man/einem/einen).",
    },
    wallpaperLines: [
      { label: "DIE (Feminin)", value: "-ung · -heit · -keit · -schaft · -tion · -tät · -ik · -ei", tag: "dat" },
      { label: "DER (Maskulin)", value: "-er · -or · -ling · -ismus · -ig · -ant (Gün/Ay/Mevsim)", tag: "nom" },
      { label: "DAS (Neutral)", value: "-chen · -lein · -ment · -um · -ma (Mastardan isim)", tag: "akk" },
      { label: "NEGATION", value: "kein + isim | nicht + fiil/sıfat/belirli isim/edat", tag: "neg" },
    ],
    rules: [
      {
        id: "wb-gender",
        title: "Son Eklerden Artikel Bulma (%95 Kesinlik!)",
        badge: "der / die / das",
        priority: "critical",
        summary: {
          tr: "Bileşik kelimelerde (Komposita) artikel DAİMA SON kelimenin artikelidir (der Haus+schlüssel, die Kaffee+tasse). Son ekler ise çoğu zaman artikeli garanti eder!",
          en: "In compound nouns, the LAST noun decides the gender. Suffixes give near-100% reliable clues!",
          de: "Bei Komposita bestimmt immer das letzte Wort den Artikel. Suffixe verraten das Genus zuverlässig!",
        },
        quickList: [
          { key: "DIE", value: "-ung, -heit, -keit, -schaft, -tion, -tät, -ik, -ei, -ie, -anz, -enz (Übung, Freiheit, Musik, Bäckerei)" },
          { key: "DER", value: "-er, -or, -ling, -ismus, -ig, -ant, -ich + günler/aylar/mevsimler/alkoller (excl. das Bier!)" },
          { key: "DAS", value: "-chen, -lein, -ment, -um, -ma, -nis* + fiilden türeyenler (das Lesen, das Essen, das Leben)" },
        ],
        examples: [
          { de: "die Entscheidung (-ung) · der Lehrer (-er) · das Mädchen (-chen!) · das Zentrum (-um)", tr: "karar · öğretmen · kız çocuk · merkez", en: "decision · teacher · girl · center", highlight: "-ung · -er · -chen · -um" },
        ],
        tip: "Son ek '-chen / -lein' ise istisnasız DAS! (das Brötchen, das Mädchen, das Häuschen)",
      },
      {
        id: "wb-negation",
        title: "nicht vs kein & 'nicht' Cümlede Nereye Konur?",
        badge: "Negation",
        priority: "critical",
        summary: {
          tr: "Artikelsiz isim veya 'ein/eine' varsa → KEIN! Belirli artikel (der/die/das), iyelik (mein), sıfat, zarf veya fiil olumsuzlanıyorsa → NICHT! Tüm cümle olumsuzlanırken 'nicht' fiilden/edattan/Lokal'den ÖNCE, sona doğru durur.",
          en: "Use 'kein' for ein/unarticled nouns. Use 'nicht' for definite nouns, possessives, adjectives, adverbs, and verbs (before verb-end / prepositional / local complements).",
          de: "kein ersetzt ein / Nullartikel. 'nicht' steht vor dem Element, das verneint wird – bei Satznegation vor Lokalergänzung, Präp., Adjektiv oder Verbende!",
        },
        examples: [
          { de: "Ich habe kein Auto. / Ich habe mein Auto nicht gefunden.", tr: "Arabam yok. / Arabamı bulamadım.", en: "I have no car. / I didn't find my car.", highlight: "kein vs nicht" },
          { de: "Er geht heute Abend nicht ins Kino.", tr: "Bu akşam sinemaya gitmiyor. (Lokal 'ins Kino'dan ÖNCE!)", en: "He isn't going to the cinema tonight.", highlight: "nicht ins Kino" },
          { de: "Doch! (Olumsuz soruya EVET cevabı!)", tr: "Kommst du nicht? — Doch, ich komme! (Ja DEĞİL!)", en: "Aren't you coming? — Yes, I am! (Use Doch!)", highlight: "Doch!" },
        ],
        tip: "Olumsuz soruya (Kommst du nicht? / Hast du keine Zeit?) → EVET demek için DAİMA 'Doch!'",
      },
      {
        id: "wb-indef",
        title: "Indefinitpronomen: man / einem / einen & jeder / alle / einige",
        badge: "Pronomen",
        priority: "high",
        summary: {
          tr: "'man' SADECE Nominativ! Akkusativ'de 'einen', Dativ'de 'einem' olur! ('Sport tut einem gut!' / 'Das ärgert einen!').",
          en: "'man' exists ONLY in Nominative! Switch to 'einen' (Acc) and 'einem' (Dat). Also: jeder (Sg!) vs alle (Pl!).",
          de: "'man' nur im Nominativ! Akkusativ = 'einen', Dativ = 'einem'. 'jeder' steht immer im Singular, 'alle' im Plural!",
        },
        examples: [
          { de: "In Deutschland hilft einem die App sehr. (Dativ von man!)", tr: "Almanya'da uygulama insana çok yardımcı olur.", en: "In Germany the app helps one a lot.", highlight: "einem" },
          { de: "Jeder Schüler hat einen Test. / Alle Schüler haben Tests.", tr: "Her öğrencinin bir testi var (Tekil!). / Tüm öğrencilerin (Çoğul!).", en: "Every student has a test. / All students have tests.", highlight: "Jeder hat / Alle haben" },
        ],
        tip: "man (Nom) → einen (Akk) → einem (Dat)!",
      },
    ],
    tables: [
      {
        id: "wb-nvv",
        title: "Top 14 telc B1 Nomen-Verb-Verbindungen",
        headers: ["Kalıp", "Basit Fiil Karşılığı", "Türkçe", "İngilizce"],
        rows: [
          ["eine Entscheidung treffen", "entscheiden", "karar vermek", "make a decision"],
          ["eine Frage stellen", "fragen", "soru sormak", "ask a question"],
          ["Bescheid geben / sagen", "informieren", "haber vermek", "let know"],
          ["Rücksicht nehmen auf (+A)", "respektieren", "saygı/özen göstermek", "show consideration"],
          ["Platz nehmen", "sich setzen", "oturmak (kibar)", "take a seat"],
          ["Hilfe leisten", "helfen", "yardım etmek", "provide help"],
          ["Angst haben vor (+D)", "sich fürchten", "korkmak", "be afraid of"],
          ["Lust haben auf (+A) / zu", "mögen", "canı istemek", "feel like"],
          ["Schluss machen (mit)", "beenden", "bitirmek / bırakmak", "stop / end"],
          ["in Kontakt treten / bleiben", "kontaktieren", "iletişime geçmek", "get in touch"],
          ["zur Verfügung stehen / stellen", "verfügbar sein / bereitstellen", "emre amade olmak / sağlamak", "be / make available"],
          ["einen Termin vereinbaren", "abmachen", "randevu ayarlamak", "arrange an appointment"],
          ["Interesse haben an (+D)", "sich interessieren", "ilgilenmek", "be interested in"],
          ["einen Vorschlag machen", "vorschlagen", "öneri yapmak", "make a suggestion"],
        ],
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 16. REDEMITTEL & PRÜFUNGSSTRATEGIE (TELC B1)                       */
  /* ------------------------------------------------------------------ */
  {
    id: "redemittel",
    order: 16,
    icon: "★",
    shortLabel: "Redemittel",
    titleDe: "telc B1 Redemittel · Schreiben · Sprechen · Taktik",
    titleTr: "Sınav Kalıpları (Schreiben, Sprechen & Taktik)",
    titleEn: "telc B1 Exam Phrases, Writing & Speaking Templates",
    examWeight: "Çok Yüksek",
    examWeightEn: "Very High",
    relatedGrammarTags: ["wortschatz_alltag", "wortschatz_beruf"],
    accent: "amber",
    overview: {
      tr: "Yazılı (45 puan) ve Sözlü (75 puan) sınavda doğrudan kullanabileceğin hazır A-notu kalıplar! Selamlama/kapanış kuralları, 4 Leitpunkt taktiği ve Sprechen Teil 1-2-3 şablonu.",
      en: "Copy-ready A-grade formulas for telc B1 Schreiben (45 pts) and Sprechen (75 pts), plus last-minute Sprachbausteine checklist!",
      de: "Sofort einsetzbare Redemittel für Schreiben (informell/halbformell/formell) und Sprechen Teil 1–3 sowie die 30-Sekunden-Prüfungscheckliste!",
    },
    wallpaperLines: [
      { label: "SCHREIBEN", value: "4 Leitpunkte! Yoksa D kuralı → 0 PUAN!", tag: "neg" },
      { label: "ANREDE (Virgül!)", value: "Liebe/r ..., + küçük harf! (Sehr geehrte...)", tag: "nom" },
      { label: "SPRECHEN T2", value: "Meiner Meinung nach... · Ich stimme dir zu, aber...", tag: "conj" },
      { label: "SPRECHEN T3", value: "Wie wäre es, wenn wir ...? · Abgemacht!", tag: "modal" },
    ],
    rules: [
      {
        id: "red-schreiben",
        title: "Schreiben: Anrede, Küçük Harf Kuralı & 4 Leitpunkte (D-Kuralı!)",
        badge: "45 Puan",
        priority: "critical",
        summary: {
          tr: "telc B1'de 4 Leitpunkt'un TAMAMINA değinmelisin (yoksa Aufgabenbewältigung = D → TOPLAM 0 PUAN riski!). Selamlamada virgül sonrası İLK CÜMLE KÜÇÜK HARFLE başlar (İsim/Sie/Ich hariç!).",
          en: "Address ALL 4 Leitpunkte (missing content risks a D → 0/45!). After the salutation comma, start the first sentence lowercase (except nouns/Sie)!",
          de: "Alle 4 Leitpunkte ausführlich beantworten! Nach dem Komma in der Anrede klein weiterschreiben (außer Nomen / Sie)!",
        },
        quickList: [
          { key: "Informell (Du)", value: "Liebe Anna, / Lieber Tom, ... → Viele Grüße / Alles Gute / Bis bald [İsim] (virgül YOK!)" },
          { key: "Halbformell (Sie)", value: "Liebe Frau Müller, / Lieber Herr Weber, ... → Mit freundlichen Grüßen / Herzliche Grüße [Ad Soyad] (virgül YOK!)" },
          { key: "Formell (Sie)", value: "Sehr geehrte Damen und Herren, ... → Mit freundlichen Grüßen [Ad Soyad] (virgül YOK!)" },
          { key: "Başlangıç", value: "vielen Dank für deine/Ihre Nachricht. Ich schreibe dir/Ihnen, weil ..." },
          { key: "Kibar rica / soru", value: "Könnten Sie mir bitte mitteilen, ob ...? / Ich hätte noch eine Frage:" },
          { key: "Özür / Erteleme", value: "Es tut mir sehr leid, dass ... / Leider muss ich den Termin absagen/verschieben." },
        ],
        examples: [
          { de: "Sehr geehrte Frau Klein,\nvielen Dank für Ihr Angebot. Leider habe ich am Freitag keine Zeit.", tr: "Sayın Bayan Klein, teklifiniz için teşekkürler. Maalesef cuma günü vaktim yok.", en: "Dear Ms. Klein, thank you for your offer. Unfortunately I'm not free on Friday.", highlight: "vielen (küçük v!) · Ihr (büyük İ!)" },
        ],
        pitfall: {
          tr: "Kapanışta ('Mit freundlichen Grüßen') ASLA virgül konmaz! Ve resmî mektupta 'Sie / Ihr / Ihnen' HER ZAMAN büyük harfle yazılır!",
          en: "NO comma after 'Mit freundlichen Grüßen'! Always capitalize formal 'Sie / Ihr / Ihnen'.",
          de: "Kein Komma nach der Grußformel ('Mit freundlichen Grüßen')! Höflichkeitsform 'Sie / Ihr / Ihnen' großschreiben!",
        },
        tip: "Mektup bitince 2 dk kontrol: 1) 4 Leitpunkt var mı? 2) Virgül→küçük harf? 3) Fiil sonda (weil/dass/ob)? 4) Sie/Ihr büyük?",
      },
      {
        id: "red-sprechen",
        title: "Sprechen Teil 1 · 2 · 3 — Hazır Şablon (75 Puan!)",
        badge: "75 Puan",
        priority: "critical",
        summary: {
          tr: "Sözlüde sessiz kalma, partnerine soru sor ve bağlaç kullan! (zwar...aber, einerseits...andererseits, deshalb, obwohl, könnten wir...)",
          en: "Keep the conversation interactive: ask your partner questions, react to their opinion, and link arguments with connectors!",
          de: "Aktives Reagieren bringt Punkte: Nachfragen, zustimmen/widersprechen, Vor- und Nachteile nennen, Kompromiss vorschlagen!",
        },
        quickList: [
          { key: "T2 Görüş", value: "Ich bin der Meinung, dass ... · Einerseits ..., andererseits ... · Meiner Erfahrung nach ..." },
          { key: "T2 Tepki", value: "Das sehe ich genauso! · Da hast du recht, aber ... · Ich verstehe deinen Punkt, jedoch ..." },
          { key: "T3 Öneri", value: "Ich schlage vor, dass wir ... · Wie wäre es, wenn wir ...? · Hast du Lust, ... zu ...?" },
          { key: "T3 Karşı / Çözüm", value: "Gute Idee, aber ... · Vielleicht könnten wir stattdessen ... · Wann passt es dir am besten?" },
          { key: "T3 Kapanış", value: "Dann machen wir das so! · Prima, dann sind wir uns einig! · Ich freue mich schon!" },
        ],
        examples: [
          { de: "Wie wäre es, wenn wir uns am Samstag um 10 Uhr am Bahnhof treffen? — Super Idee, abgemacht!", tr: "Cumartesi saat 10'da istasyonda buluşmaya ne dersin? — Harika fikir, anlaştık!", en: "How about meeting Saturday at 10 at the station? — Great idea, deal!", highlight: "Wie wäre es, wenn" },
        ],
        tip: "Sözlü puan anahtarı: Her konuşmada 1 'deshalb/obwohl' + 1 'Wie wäre es, wenn...' + 1 partner sorusu!",
      },
      {
        id: "red-checklist",
        title: "Sınavda Son 30 Saniye Kontrol Listesi (Sprachbausteine!)",
        badge: "Exam Hack",
        priority: "high",
        summary: {
          tr: "Boşluğa bakınca şu 6 soruyu sırayla sor — %90 tuzağa düşmezsin!",
          en: "Run this 6-step diagnostic on every Sprachbausteine gap before picking your answer!",
          de: "Der 6-Punkte-Check für jede Lücke in Sprachbausteine Teil 1 und 2:",
        },
        quickList: [
          { key: "1. Fiil nerede?", value: "Sonda mı (weil/dass/ob/wenn/der)? Hemen 2'de mi (deshalb/trotzdem)? Yoksa 0 mı (aber/denn)?" },
          { key: "2. Edat & Hâl?", value: "Boşluktan önce edat/fiil var mı? (warten auf+A, teilnehmen an+D, wegen+G, Wo=D / Wohin=A)" },
          { key: "3. İsim Cinsiyet/Sayı?", value: "der/die/das/Plural? Dativ Plural +n? n-Deklination (den Kollegen/Herrn/Patienten)?" },
          { key: "4. Sıfat Tipi?", value: "Önde der (5× -e, gerisi -en) mi, ein mi, sıfır artikel mi?" },
          { key: "5. Zaman / Passiv?", value: "haben vs sein? nachdem → Plusquamperfekt? Passiv → worden (NOT geworden)?" },
          { key: "6. Çift Bağlaç / Anlam?", value: "sowohl...als auch, weder...noch (nicht yok!), zwar...aber, je...desto!" },
        ],
        examples: [
          { de: "telc B1 Geçme Şartı: Yazılı ≥ 135/225 (%60) VE Sözlü ≥ 45/75 (%60) = Toplam ≥ 180/300!", tr: "İki kısımdan da en az %60 almalısın — tekini kurtarmak yetmez!", en: "Pass gate: Written ≥ 135/225 (60%) AND Oral ≥ 45/75 (60%) = ≥ 180/300 total!", highlight: "135/225 · 45/75" },
        ],
        tip: "Sprachbausteine T2'de (Wortkasten) ÖNCE kolay edat/bağlaçları yerleştir, sonra kelime türüne (Fiil/Zarf/Bağlaç/İsim) göre ele!",
      },
    ],
    tables: [
      {
        id: "red-score-table",
        title: "telc Deutsch B1 Puan Dağılımı & Süreler",
        headers: ["Bölüm", "Görev", "Puan", "Süre"],
        rows: [
          ["Lesen T1–T3", "Global (5) · Detail (5) · Selektiv (10)", "75 P.", "90 dk (SB ile)"],
          ["Sprachbausteine T1–T2", "MC (10) · Wortkasten (10)", "30 P.", "(dahil)"],
          ["Hören T1–T3", "Global (5) · Detail (10) · Selektiv (5)", "75 P.", "~30 dk"],
          ["Schreiben", "1 Brief / E-Mail (4 Leitpunkte!)", "45 P.", "30 dk"],
          ["Sprechen T1–T3", "Kontakt (15) · Gespräch (30) · Plan (30)", "75 P.", "~15 dk (+20 dk prep)"],
          ["GEÇME BARAJI", "Yazılı ≥ 135 · Sözlü ≥ 45", "180 / 300", "≥ 60%"],
        ],
      },
    ],
  },
];
