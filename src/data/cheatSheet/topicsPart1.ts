import type { CheatTopic } from "./types.ts";

export const CHEAT_TOPICS_PART_1: CheatTopic[] = [
  /* ------------------------------------------------------------------ */
  /* 1. KONNEKTOREN & WORTSTELLUNG                                      */
  /* ------------------------------------------------------------------ */
  {
    id: "konnektoren",
    order: 1,
    icon: "⇄",
    shortLabel: "Konnektoren",
    titleDe: "Konnektoren & Wortstellung",
    titleTr: "Bağlaçlar & Cümle Sıralaması",
    titleEn: "Connectors & Word Order",
    examWeight: "Çok Yüksek",
    examWeightEn: "Very High",
    relatedGrammarTags: ["konnektoren", "nebensaetze"],
    accent: "orange",
    overview: {
      tr: "B1 sınavının kalbi: Bağlaç Pozisyon 0 mı (ADUSO), Pozisyon 1 mi (deshalb, trotzdem, dann), yoksa fiili EN SONA atan yan cümle (weil, obwohl) mi? Tüm kurallar tek bakışta!",
      en: "The heart of telc B1: Is the connector Position 0 (ADUSO), Position 1 (deshalb, trotzdem, dann), or verb-final (weil, obwohl)?",
      de: "Die wichtigste Regel für Sprachbausteine: Steht der Konnektor auf Position 0, Position 1 (Inversion) oder schickt er das Verb ans Ende?",
    },
    wallpaperLines: [
      { label: "POS 0 · ADUSO", value: "aber · denn · und · sondern · oder", tag: "pos0" },
      { label: "POS 1 · ADVERB", value: "deshalb · trotzdem · dann · sonst + VERB", tag: "pos1" },
      { label: "ENDE · NEBENSATZ", value: "weil · obwohl · dass · wenn ... VERB (Ende)", tag: "ende" },
      { label: "TeKaMoLo", value: "Temporal → Kausal → Modal → Lokal", tag: "tekamolo" },
    ],
    rules: [
      {
        id: "konn-pos0",
        title: "Position 0: ADUSO (Sıfırıncı Pozisyon)",
        badge: "Pos 0",
        priority: "critical",
        summary: {
          tr: "ADUSO bağlaçları cümle sırasını HİÇ bozmaz! Kendisinden sonra normal sıra gelir: Özne + Çekimli Fiil.",
          en: "ADUSO coordinating conjunctions take Position 0 and never change word order: Subject + Finite Verb.",
          de: "Diese 5 Konnektoren besetzen Position 0: Danach folgt direkt Subjekt + Verb (Position 2).",
        },
        formula: [
          { text: "Hauptsatz 1", role: "plain" },
          { text: ",", role: "plain" },
          { text: "denn / aber / sondern / und / oder", role: "pos0", note: { tr: "Pozisyon 0 (sayılmaz)", en: "Position 0 (uncounted)", de: "Position 0" } },
          { text: "Subjekt (Pos 1)", role: "subj" },
          { text: "VERB (Pos 2)", role: "verb" },
          { text: "Rest", role: "plain" },
        ],
        examples: [
          { de: "Ich bleibe heute zu Hause, denn ich bin sehr müde.", tr: "Bugün evde kalıyorum, çünkü çok yorgunum.", en: "I am staying home today because I am very tired.", highlight: "denn ich bin" },
          { de: "Er kauft kein Auto, sondern er fährt lieber Fahrrad.", tr: "Araba almıyor, aksine bisiklete binmeyi tercih ediyor.", en: "He isn't buying a car; instead he prefers cycling.", highlight: "sondern er fährt" },
          { de: "Wir können ins Kino gehen oder wir bleiben hier.", tr: "Sinemaya gidebiliriz ya da burada kalabiliriz.", en: "We can go to the cinema or stay here.", highlight: "oder wir bleiben" },
        ],
        pitfall: {
          tr: "DİKKAT: 'sondern' sadece ÖNÜNDE olumsuzluk (nicht/kein) varsa kullanılır! Yoksa 'aber' kullan.",
          en: "TRAP: Use 'sondern' ONLY after a negation (nicht/kein) expressing 'but rather'. Otherwise use 'aber'.",
          de: "Falle: 'sondern' steht nur nach einer Verneinung (nicht / kein) als Korrektur!",
        },
        tip: "ADUSO ezberle: Aber, Denn, Und, Sondern, Oder — fiil asla yer değiştirmez!",
      },
      {
        id: "konn-pos1",
        title: "Position 1: Konjunktionaladverbien (İnversion!)",
        badge: "Pos 1 → Verb",
        priority: "critical",
        summary: {
          tr: "Bu kelimeler Pozisyon 1'i işgal eder. Hemen ARKASINDAN çekimli fiil (Pos 2), sonra özne gelir!",
          en: "Conjunctive adverbs occupy Position 1, so the conjugated verb MUST follow immediately in Position 2 (inversion).",
          de: "Konjunktionaladverbien stehen auf Position 1 → direkt danach kommt das Verb (Inversion)!",
        },
        formula: [
          { text: "deshalb / trotzdem / dann / danach", role: "pos1", note: { tr: "Pozisyon 1", en: "Position 1", de: "Position 1" } },
          { text: "VERB (Pos 2)", role: "verb", note: { tr: "Hemen fiil gelir!", en: "Verb immediately!", de: "Verb sofort!" } },
          { text: "Subjekt (Pos 3)", role: "subj" },
          { text: "Rest", role: "plain" },
        ],
        examples: [
          { de: "Es regnet stark, deshalb nehme ich den Regenschirm mit.", tr: "Şiddetli yağmur yağıyor, bu yüzden şemsiyeyi yanıma alıyorum.", en: "It's raining heavily; therefore I'm taking the umbrella.", highlight: "deshalb nehme ich" },
          { de: "Ich war krank. Trotzdem bin ich zur Prüfung gegangen.", tr: "Hastaydım. Yine de sınava gittim.", en: "I was sick. Nevertheless I went to the exam.", highlight: "Trotzdem bin ich" },
          { de: "Zieh dich warm an, sonst wirst du noch krank!", tr: "Kalın giyin, yoksa hasta olursun!", en: "Dress warmly, otherwise you'll get sick!", highlight: "sonst wirst du" },
        ],
        quickList: [
          { key: "deshalb / daher / deswegen", value: "bu yüzden (sonuç)", note: "Neden → Sonuç" },
          { key: "trotzdem / dennoch", value: "buna rağmen / yine de", note: "Zıtlık (obwohl karşılığı)" },
          { key: "dann / danach / anschließend", value: "sonra / ardından", note: "Zaman sırası" },
          { key: "außerdem / zudem / überdies", value: "ayrıca / bundan başka", note: "Ekleme" },
          { key: "sonst / andernfalls", value: "yoksa / aksi takdirde", note: "Uyarı / sonuç" },
          { key: "allerdings / jedoch", value: "ancak / fakat", note: "Kısıtlama / zıtlık" },
          { key: "dafür / stattdessen", value: "buna karşılık / bunun yerine", note: "Alternatif" },
          { key: "nämlich", value: "çünkü / zira (DİKKAT: Pos 3!)", note: "HİÇBİR ZAMAN Pos 1 değil!" },
        ],
        pitfall: {
          tr: "B1 TUZAĞI: 'nämlich' ASLA başta durmaz! 'Ich komme nicht, ich habe nämlich keine Zeit.'",
          en: "B1 TRAP: 'nämlich' NEVER starts a clause! Put it after the verb (Pos 3).",
          de: "Falle: 'nämlich' steht niemals auf Position 1, sondern im Mittelfeld nach dem Verb!",
        },
        tip: "deshalb/trotzdem/sonst gördüğünde: Virgül veya nokta → BAĞLAÇ → FİİL → ÖZNE!",
      },
      {
        id: "konn-tekamolo",
        title: "TeKaMoLo & Satzklammer (Cümle İskeleti)",
        badge: "Satzbau",
        priority: "critical",
        summary: {
          tr: "Almanca ana cümlede tümleçler Te-Ka-Mo-Lo sırasını izler. Modal/Perfekt/Ayrılabilir fiillerin ikinci parçası EN SONA gider (Satzklammer).",
          en: "Middle-field adverbs follow Te-Ka-Mo-Lo (Time → Cause → Manner → Place), framed by the verb bracket (Satzklammer).",
          de: "Angaben im Mittelfeld folgen TeKaMoLo. Modalverb/Hilfsverb/Präfix bilden die Satzklammer bis ans Satzende.",
        },
        formula: [
          { text: "Subjekt / Pos 1", role: "subj" },
          { text: "VERB (Pos 2)", role: "verb" },
          { text: "Temporal (Wann?)", role: "tekamolo" },
          { text: "Kausal (Warum?)", role: "tekamolo" },
          { text: "Modal (Wie?)", role: "tekamolo" },
          { text: "Lokal (Wohin/Wo?)", role: "tekamolo" },
          { text: "Verb-Ende", role: "ende" },
        ],
        examples: [
          { de: "Ich fahre morgen wegen der Prüfung mit dem Zug nach Berlin.", tr: "Yarın sınav yüzünden trenle Berlin'e gidiyorum.", en: "I'm going to Berlin tomorrow by train because of the exam.", highlight: "morgen · wegen der Prüfung · mit dem Zug · nach Berlin" },
          { de: "Am Wochenende möchte ich endlich meine Oma besuchen.", tr: "Hafta sonu nihayet anneannemi ziyaret etmek istiyorum.", en: "At the weekend I finally want to visit my grandma.", highlight: "möchte ... besuchen" },
        ],
        pitfall: {
          tr: "Zamir (es/ihn/mir) varsa: Önce KISA zamirler, sonra uzun isimler! İki zamirde Akkusativ önce gelir: 'Ich gebe es dir.'",
          en: "Pronouns go right after the verb. With two pronouns, Accusative comes BEFORE Dative: 'Ich gebe es dir.'",
          de: "Bei zwei Pronomen steht Akkusativ vor Dativ ('Ich gebe es ihm'), bei Nomen Dativ vor Akkusativ ('Ich gebe dem Mann das Buch').",
        },
        tip: "TeKaMoLo = Wann? → Warum? → Wie? → Wo/Wohin?",
      },
      {
        id: "konn-comparison",
        title: "Aynı Anlam, 3 Farklı Yapı (Dönüşüm Tablosu)",
        badge: "Exam Gold",
        priority: "critical",
        summary: {
          tr: "telc B1'de anlamı aynı tutup yapıyı değiştirmen istenir: sebep, zıtlık, amaç, sonuç ve zaman bağlaçlarının üçlü karşılıklarını bil!",
          en: "telc B1 tests rewriting the same meaning across Subjunktoren, Konjunktionaladverbien, and Prepositions.",
          de: "Auf B1-Niveau musst du dieselbe Beziehung als Nebensatz, Hauptsatz-Adverb oder Präposition erkennen.",
        },
        examples: [
          { de: "Obwohl es regnet, gehe ich spazieren. = Es regnet, trotzdem gehe ich spazieren. = Trotz des Regens gehe ich spazieren.", tr: "Yağmur yağmasına rağmen yürüyüşe çıkıyorum.", en: "Even though it's raining, I go for a walk.", highlight: "Obwohl / trotzdem / Trotz" },
          { de: "Weil er krank ist, bleibt er im Bett. = Er ist krank, deshalb bleibt er im Bett. = Wegen seiner Krankheit bleibt er im Bett.", tr: "Hasta olduğu için yatakta kalıyor.", en: "Because he's sick, he stays in bed.", highlight: "Weil / deshalb / Wegen" },
        ],
        tip: "Sınavda en sık çıkan 3'lü: weil ↔ deshalb ↔ wegen | obwohl ↔ trotzdem ↔ trotz!",
      },
    ],
    tables: [
      {
        id: "konn-trios",
        title: "B1 Bağlaç Üçlüsü (Nebensatz ↔ Pos 0/1 ↔ Präposition)",
        headers: ["Anlam", "Yan Cümle (Fiil Ende)", "Ana Cümle (Pos 0 / 1)", "İsim ile (Präposition)"],
        rows: [
          ["Sebep (Kausal)", "weil / da", "denn (0) · deshalb / daher / deswegen (1)", "wegen + Genitiv"],
          ["Zıtlık (Konzessiv)", "obwohl / obgleich", "aber (0) · trotzdem / dennoch (1)", "trotz + Genitiv"],
          ["Zaman (Önce)", "bevor / ehe", "vorher / davor (1)", "vor + Dativ"],
          ["Zaman (Sonra)", "nachdem (+Vorzeitigkeit)", "dann / danach / anschließend (1)", "nach + Dativ"],
          ["Zaman (Süre)", "während / solange", "gleichzeitig / dabei (1)", "während + Genitiv"],
          ["Amaç (Final)", "damit / um ... zu", "dafür (1)", "für + Akk / zu + Dat"],
          ["Sonuç (Konsekutiv)", "sodass / so ... dass", "deshalb / folglich / also (1)", "infolge + Genitiv"],
          ["Şart (Konditional)", "wenn / falls", "sonst (negativ, 1) / dann (1)", "bei + Dativ"],
        ],
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 2. DOPPELKONNEKTOREN                                               */
  /* ------------------------------------------------------------------ */
  {
    id: "doppelkonnektoren",
    order: 2,
    icon: "⟷",
    shortLabel: "Doppelkonnektoren",
    titleDe: "Zweiteilige / Doppelkonnektoren",
    titleTr: "Çift Bağlaçlar (Doppelkonnektoren)",
    titleEn: "Paired / Double Connectors",
    examWeight: "Çok Yüksek",
    examWeightEn: "Very High",
    relatedGrammarTags: ["konnektoren"],
    accent: "amber",
    labId: "doppel",
    overview: {
      tr: "Kullanıcının özel isteği ve telc B1 Sprachbausteine/Schreiben'in en garantili puan kapısı! Tüm 10 çift bağlaç, fiil uyumu ve 'je ... desto' kuralı.",
      en: "Every single German double connector pair, exact verb-position rules, singular/plural agreement traps, and 'je ... desto'.",
      de: "Alle 10 wichtigen Doppelkonnektoren mit Verbstellung, Numerus-Kongruenz und Komparativregel bei je ... desto.",
    },
    wallpaperLines: [
      { label: "TOPLAMA (+/+)", value: "sowohl ... als auch · nicht nur ... sondern auch", tag: "conj" },
      { label: "SEÇENEK / NEG.", value: "entweder ... oder · weder ... noch", tag: "conj" },
      { label: "ZITLIK", value: "zwar ... aber · einerseits ... andererseits", tag: "pos1" },
      { label: "ORANTI", value: "je + Komp. ... , desto/umso + Komp. + VERB", tag: "verb" },
    ],
    rules: [
      {
        id: "dop-pos",
        title: "Toplama Çiftleri: sowohl ... als auch & nicht nur ... sondern auch",
        badge: "+ / +",
        priority: "critical",
        summary: {
          tr: "İkisi de 'hem ... hem de' / 'sadece ... değil aynı zamanda ...' anlamı verir. 'sowohl ... als auch' çoğu zaman ÇOĞUL fiil alır; 'nicht nur ... sondern auch' ise en yakın özneye uyar.",
          en: "Both express addition ('both ... and' / 'not only ... but also'). Watch verb agreement carefully!",
          de: "Beide drücken eine Aufzählung aus. Bei zwei Subjekten steht nach 'sowohl ... als auch' meistens der Plural.",
        },
        examples: [
          { de: "Ich spreche sowohl Deutsch als auch Englisch fließend.", tr: "Hem Almanca hem İngilizceyi akıcı konuşuyorum.", en: "I speak both German and English fluently.", highlight: "sowohl Deutsch als auch Englisch" },
          { de: "Er hat nicht nur gut gelernt, sondern er hat auch die Prüfung bestanden.", tr: "Sadece iyi çalışmadı, aynı zamanda sınavı da geçti.", en: "Not only did he study well, he also passed the exam.", highlight: "nicht nur ... sondern ... auch" },
          { de: "Sowohl der Chef als auch die Mitarbeiter kommen pünktlich.", tr: "Hem patron hem de çalışanlar zamanında geliyor.", en: "Both the boss and the employees arrive on time.", highlight: "kommen (Plural!)" },
        ],
        pitfall: {
          tr: "Çift bağlaçta İKİ PARÇA da aynı tür öğeden önce gelmelidir: İsim + İsim, Sıfat + Sıfat veya Cümle + Cümle!",
          en: "Keep both halves parallel: Noun + Noun, Adjective + Adjective, or Clause + Clause.",
          de: "Parallele Struktur beachten: Beide Teile verbinden gleichwertige Satzglieder!",
        },
        tip: "sowohl ... als auch → sade ve şık 'hem...hem'. Yazma ve konuşmada ekstra puan!",
      },
      {
        id: "dop-neg-choice",
        title: "Seçenek & Olumsuzluk: entweder ... oder & weder ... noch",
        badge: "Choice / −−",
        priority: "critical",
        summary: {
          tr: "'entweder ... oder' = ya ... ya da. 'weder ... noch' = ne ... ne de (KENDİSİ OLUMSUZDUR, bir daha 'nicht/kein' EKLEME!).",
          en: "'entweder ... oder' means 'either ... or'. 'weder ... noch' means 'neither ... nor' — never add 'nicht/kein'!",
          de: "'weder ... noch' verneint bereits beide Teile — kein zusätzliches 'nicht' oder 'kein' verwenden!",
        },
        examples: [
          { de: "Entweder wir fahren mit dem Zug, oder wir nehmen das Auto.", tr: "Ya trenle gideriz ya da arabayı alırız.", en: "Either we go by train or we take the car.", highlight: "Entweder ... oder" },
          { de: "Entweder fahren wir mit dem Zug oder wir nehmen das Auto.", tr: "(Inversion opsiyonu da doğrudur!)", en: "Inversion after 'Entweder' is also valid!", highlight: "Entweder fahren wir" },
          { de: "Sie trinkt weder Kaffee noch Tee.", tr: "Ne kahve ne de çay içer.", en: "She drinks neither coffee nor tea.", highlight: "weder Kaffee noch Tee" },
        ],
        pitfall: {
          tr: "DEV HATA: 'Sie trinkt weder keinen Kaffee noch Tee' YANLIŞ! 'weder ... noch' zaten olumsuzdur.",
          en: "MAJOR ERROR: Double negation! Never say 'weder keinen Kaffee' — say 'weder Kaffee noch Tee'.",
          de: "Falle: Keine doppelte Verneinung! Nicht 'nicht/kein' zusammen mit 'weder ... noch'!",
        },
        tip: "weder ... noch = sıfır nicht/kein! Olumsuzluğu kendi taşır.",
      },
      {
        id: "dop-contrast",
        title: "Zıtlık Çiftleri: zwar ... aber & einerseits ... andererseits",
        badge: "Contrast",
        priority: "critical",
        summary: {
          tr: "'zwar ... aber' (gerçi/evet ... ama) telc B1 Sprechen Teil 2 ve Schreiben'de altın standarttır! 'einerseits ... andererseits' = bir yandan ... öte yandan (ikisinde de hemen fiil gelir!).",
          en: "'zwar ... aber' ('admittedly ... but') and 'einerseits ... andererseits' ('on the one hand ... on the other hand') are B1 speaking/writing gold!",
          de: "Perfekt für Argumentationen in Sprechen Teil 2: 'zwar ... aber' und 'einerseits ... andererseits'.",
        },
        formula: [
          { text: "Einerseits", role: "pos1" },
          { text: "ist", role: "verb" },
          { text: "der Job stressig,", role: "plain" },
          { text: "andererseits", role: "pos1" },
          { text: "macht", role: "verb" },
          { text: "er viel Spaß.", role: "plain" },
        ],
        examples: [
          { de: "Die Wohnung ist zwar teuer, aber sie liegt sehr zentral.", tr: "Daire gerçi pahalı ama çok merkezi.", en: "The apartment is admittedly expensive, but it's very central.", highlight: "zwar teuer, aber" },
          { de: "Einerseits spart man Zeit, andererseits kostet das Ticket mehr.", tr: "Bir yandan zaman kazanılıyor, öte yandan bilet daha pahalı.", en: "On one hand it saves time; on the other hand the ticket costs more.", highlight: "Einerseits spart man ... andererseits kostet" },
        ],
        tip: "'einerseits + VERB ... , andererseits + VERB ...' — her iki yarıda da fiil 2. sıradadır!",
      },
      {
        id: "dop-je-desto",
        title: "Orantı Çifti: je ... desto / umso (En Çok Test Edilen!)",
        badge: "B1 Top Trap",
        priority: "critical",
        summary: {
          tr: "'Ne kadar ... o kadar ...'. İlk kısım YAN CÜMLE (fiil EN SONA), ikinci kısım ANA CÜMLE (desto/umso + Komparativ + HEMEN FİİL!).",
          en: "'The more ..., the more ...'. First half is subordinate (verb at END); second half is main (desto/umso + comparative + VERB!).",
          de: "Die klassische B1-Falle: 'je' + Komparativ (Verb am ENDE), 'desto/umso' + Komparativ + VERB direkt danach!",
        },
        formula: [
          { text: "Je", role: "conj" },
          { text: "mehr / schneller (Komp.)", role: "adj" },
          { text: "ich übe", role: "ende", note: { tr: "Fiil SONDA!", en: "Verb at END!", de: "Verb am Ende!" } },
          { text: ",", role: "plain" },
          { text: "desto / umso", role: "pos1" },
          { text: "besser (Komp.)", role: "adj" },
          { text: "spreche", role: "verb", note: { tr: "Komp. sonrası HEMEN fiil!", en: "VERB right after comp!", de: "Verb direkt danach!" } },
          { text: "ich Deutsch.", role: "subj" },
        ],
        examples: [
          { de: "Je früher wir abfahren, desto weniger Stau haben wir.", tr: "Ne kadar erken çıkarsak o kadar az trafik olur.", en: "The earlier we leave, the less traffic we'll have.", highlight: "Je früher ... abfahren, desto weniger Stau haben" },
          { de: "Je älter man wird, umso wichtiger wird die Gesundheit.", tr: "İnsan ne kadar yaşlanırsa sağlık o kadar önemli olur.", en: "The older one gets, the more important health becomes.", highlight: "umso wichtiger wird" },
        ],
        pitfall: {
          tr: "BÜYÜK TUZAK: 'desto' ve 'umso' eş anlamlıdır, 'je ... je' YANLIŞ! Ayrıca 'desto'dan sonra fiil hemen gelmez, önce Komparativ sıfat gelir!",
          en: "TRAP: Never say 'je ... je'! Put the comparative right after 'desto/umso', THEN the verb.",
          de: "Nicht 'je ... je' sagen! Auf 'desto/umso' folgt zuerst der Komparativ, dann das Verb.",
        },
        tip: "Je [Komp] ... VERB, desto [Komp] VERB Subjekt!",
      },
    ],
    tables: [
      {
        id: "dop-summary",
        title: "10 Çift Bağlaç — Hızlı Referans",
        headers: ["Çift Bağlaç", "Türkçe", "İngilizce", "Fiil Sırası / Not"],
        rows: [
          ["sowohl ... als auch", "hem ... hem de", "both ... and", "Genelde Plural fiil (2 özne)"],
          ["nicht nur ... sondern auch", "sadece ... değil, ... da", "not only ... but also", "Vurgu artırır; paralel yapı"],
          ["entweder ... oder", "ya ... ya da", "either ... or", "Entweder Pos 0 veya Pos 1"],
          ["weder ... noch", "ne ... ne de", "neither ... nor", "Kendi olumsuz! nicht/kein YOK"],
          ["zwar ... aber", "gerçi/evet ... ama", "admittedly ... but", "zwar Pos 3 (veya 1), aber Pos 0"],
          ["einerseits ... andererseits", "bir yandan ... öte yandan", "on one hand ... other", "İki tarafta da inversion (Pos 1)"],
          ["je ... desto / umso", "ne kadar ... o kadar", "the more ... the more", "je→Ende | desto+Komp.+VERB"],
          ["teils ... teils", "kısmen ... kısmen", "partly ... partly", "İki tarafta da kısmi durum"],
          ["mal ... mal / bald ... bald", "bazen ... bazen", "sometimes ... sometimes", "Değişkenlik anlatır"],
          ["nicht ... sondern", "... değil, aksine ...", "not ... but rather", "Düzeltme yapar"],
        ],
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 3. NEBENSÄTZE                                                      */
  /* ------------------------------------------------------------------ */
  {
    id: "nebensaetze",
    order: 3,
    icon: "⮑",
    shortLabel: "Nebensätze",
    titleDe: "Nebensätze & Subjunktoren",
    titleTr: "Yan Cümleler (Fiil En Sonda!)",
    titleEn: "Subordinate Clauses",
    examWeight: "Çok Yüksek",
    examWeightEn: "Very High",
    relatedGrammarTags: ["nebensaetze", "konnektoren"],
    accent: "cobalt",
    overview: {
      tr: "Her yan cümlede virgül zorunludur ve çekimli fiil EN SONA gider! Yan cümle başa gelirse ana cümle hemen FİİL ile başlar (Verb-Verb-Regel!).",
      en: "Comma is mandatory and the finite verb moves to the very end! If the subordinate clause comes first, the main clause starts immediately with the verb.",
      de: "Im Nebensatz steht das konjugierte Verb ganz am Ende. Steht der Nebensatz vorne, gilt die Verb-Verb-Regel!",
    },
    wallpaperLines: [
      { label: "VERB-VERB-REGEL", value: "Weil ich müde bin, BLEIBE ich hier.", tag: "verb" },
      { label: "WENN vs ALS", value: "als = geçmişte 1× | wenn = bugün/tekrar", tag: "conj" },
      { label: "NACHDEM", value: "Plusquamperfekt / Perfekt → Prät. / Präs.", tag: "partizip" },
      { label: "DAMIT / SODASS", value: "damit = amaç | sodass = sonuç", tag: "ende" },
    ],
    rules: [
      {
        id: "neb-verb-verb",
        title: "Altın Kural: Fiil-Virgül-Fiil (Verb-Verb-Regel)",
        badge: "Core Rule",
        priority: "critical",
        summary: {
          tr: "Yan cümle 1. sıraya konduğunda bütün yan cümle Pozisyon 1 sayılır. Dolayısıyla virgülden sonra hemen ANA CÜMLENİN çekimli fiili gelir!",
          en: "When a subordinate clause comes first, the whole clause counts as Position 1, so the main clause starts with its verb.",
          de: "Der vorangestellte Nebensatz besetzt Position 1 → direkt nach dem Komma steht das Verb des Hauptsatzes!",
        },
        formula: [
          { text: "Weil / Obwohl / Wenn", role: "conj" },
          { text: "Subjekt + Rest", role: "plain" },
          { text: "VERB 1 (Ende)", role: "ende" },
          { text: ",", role: "plain" },
          { text: "VERB 2 (Pos 2!)", role: "verb" },
          { text: "Subjekt + Rest", role: "subj" },
        ],
        examples: [
          { de: "Wenn es morgen schön ist, machen wir einen Ausflug.", tr: "Yarın hava güzel olursa gezi yapacağız.", en: "If the weather is nice tomorrow, we'll take a trip.", highlight: "ist, machen" },
          { de: "Obwohl der Kurs schwer war, habe ich alles verstanden.", tr: "Kurs zor olmasına rağmen her şeyi anladım.", en: "Even though the course was hard, I understood everything.", highlight: "war, habe" },
        ],
        pitfall: {
          tr: "Ayrılabilir fiiller yan cümlede BİRLEŞİR: 'Ich weiß, dass er morgen ankommt.' (ASLA 'kommt an'!)",
          en: "Separable verbs REJOIN at the end of a subordinate clause: '... dass er morgen ankommt.'",
          de: "Trennbare Verben stehen im Nebensatz wieder zusammen am Ende: '... weil der Zug pünktlich abfährt.'",
        },
        tip: "Yan cümle başta → '... Fiil, Fiil Özne!'",
      },
      {
        id: "neb-wenn-als-wann",
        title: "wenn · als · wann — 3'lü B1 Klasiği",
        badge: "Top Trap",
        priority: "critical",
        summary: {
          tr: "'als' = geçmişte TEK seferlik olay. 'wenn' = şart (eğer), şimdiki/gelecek zaman veya geçmişte TEKRARLANAN olay (her ne zaman). 'wann' = sadece soru (doğrudan veya dolaylı)!",
          en: "'als' = single past event. 'wenn' = conditional ('if'), present/future, or repeated past events. 'wann' = questions only!",
          de: "als = einmalig in der Vergangenheit | wenn = Gegenwart/Zukunft/wiederholt/Bedingung | wann = Fragewort.",
        },
        examples: [
          { de: "Als ich ein Kind war, lebten wir in İzmir.", tr: "Çocukken İzmir'de yaşıyorduk. (geçmişte 1 dönem/kez)", en: "When I was a child, we lived in İzmir.", highlight: "Als ich ein Kind war" },
          { de: "Immer wenn ich nach Berlin fuhr, besuchte ich meinen Onkel.", tr: "Ne zaman Berlin'e gitsem amcamı ziyaret ederdim. (tekrar!)", en: "Whenever I went to Berlin, I visited my uncle.", highlight: "Immer wenn" },
          { de: "Können Sie mir sagen, wann der Bus abfährt?", tr: "Otobüsün ne zaman kalktığını söyleyebilir misiniz?", en: "Can you tell me when the bus departs?", highlight: "wann der Bus" },
        ],
        tip: "Soru varsa = wann | Geçmişte 1× = als | Diğer her şey = wenn!",
      },
      {
        id: "neb-nachdem-bevor",
        title: "nachdem (Zeitenfolge!), bevor, während, seitdem, bis, sobald",
        badge: "Temporal",
        priority: "critical",
        summary: {
          tr: "'nachdem'de zaman uyumu ZORUNLUDUR! Ana cümle Präteritum/Perfekt ise → nachdem + Plusquamperfekt! Ana cümle Präsens/Futur ise → nachdem + Perfekt!",
          en: "'nachdem' requires tense shifting (anteriority): Präteritum/Perfekt → Plusquamperfekt; Präsens/Futur → Perfekt!",
          de: "Zeitenfolge bei 'nachdem': Hauptsatz Präteritum/Perfekt → nachdem + Plusquamperfekt; Hauptsatz Präsens → nachdem + Perfekt.",
        },
        examples: [
          { de: "Nachdem er gegessen hat, trinkt er einen Espresso.", tr: "Yedikten sonra bir espresso içer. (Perfekt → Präsens)", en: "After he has eaten, he drinks an espresso.", highlight: "gegessen hat, trinkt" },
          { de: "Nachdem sie den Brief gelesen hatte, rief sie sofort an.", tr: "Mektubu okuduktan sonra hemen aradı. (Plusq. → Prät.)", en: "After she had read the letter, she called right away.", highlight: "gelesen hatte, rief" },
          { de: "Seitdem ich in Deutschland wohne, koche ich öfter.", tr: "Almanya'da yaşadığımdan beri daha sık yemek yapıyorum.", en: "Since living in Germany, I cook more often.", highlight: "Seitdem" },
        ],
        pitfall: {
          tr: "ASLA 'nachdem'de iki tarafta aynı geçmiş zamanı kullanma! 'Nachdem ich ankam, schlief ich' → YANLIŞ! 'Nachdem ich angekommen war, schlief ich.'",
          en: "Never pair identical past tenses with 'nachdem': shift the 'nachdem' clause one step earlier!",
          de: "Nie Präteritum + Präteritum bei 'nachdem'! Immer eine Zeitstufe zurückgehen.",
        },
        tip: "nachdem = 1 adım ÖNCEKİ zaman (hatte/war + P.II → Präteritum).",
      },
      {
        id: "neb-dass-ob-damit-sodass",
        title: "dass vs ob · damit vs sodass · indem · falls · ohne dass",
        badge: "All Subjunktoren",
        priority: "high",
        summary: {
          tr: "'dass' = kesin bilgi ('...dığını/diğini'). 'ob' = belirsiz Ja/Nein ('...ıp ...madığını'). 'damit' = amaç ('...sin diye'). 'sodass' = sonuç ('böylece / o kadar ... ki').",
          en: "'dass' = factual 'that', 'ob' = indirect 'whether/if', 'damit' = purpose 'so that', 'sodass' = result 'so that / with the result that'.",
          de: "Unterscheide sicher: dass (Fakt) vs ob (Frage), damit (Ziel) vs sodass (Folge), indem (Art und Weise).",
        },
        examples: [
          { de: "Ich weiß, dass du kommst. / Ich weiß nicht, ob du kommst.", tr: "Geldiğini biliyorum. / Gelip gelmediğini bilmiyorum.", en: "I know that you're coming. / I don't know if you're coming.", highlight: "dass / ob" },
          { de: "Ich erkläre es langsam, damit meine Eltern es verstehen.", tr: "Ailem anlasın diye yavaş açıklıyorum. (amaç — farklı özne)", en: "I explain slowly so that my parents understand.", highlight: "damit" },
          { de: "Er sprach so leise, dass niemand ihn verstehen konnte.", tr: "O kadar kısık konuştu ki kimse onu anlayamadı. (sonuç)", en: "He spoke so quietly that nobody could understand him.", highlight: "so leise, dass" },
          { de: "Du sparst Geld, indem du selbst kochst.", tr: "Kendi yemeğini yaparak para biriktirirsin. (yöntem)", en: "You save money by cooking yourself.", highlight: "indem" },
        ],
        tip: "indem = '-erek / -arak' (nasıl? sorusunun cevabı). Falls = '-erse / eğer' (gerçek şart).",
      },
    ],
    tables: [
      {
        id: "neb-all-table",
        title: "B1'in Tüm Yan Cümle Bağlaçları",
        headers: ["Kategori", "Subjunktor", "Türkçe", "Özel Not"],
        rows: [
          ["Sebep", "weil, da", "çünkü / ...dığı için", "'da' genelde cümle başında & daha resmî"],
          ["Zıtlık", "obwohl, obgleich", "...masına rağmen", "Karşıtı: trotzdem (Pos 1)"],
          ["Şart", "wenn, falls", "eğer / -se", "falls = olası durum ('in case')"],
          ["Amaç", "damit", "...sin diye / için", "Farklı özne! Aynı özne → um ... zu"],
          ["Sonuç", "sodass / so ... dass", "böylece / o kadar ... ki", "Ayrı da yazılabilir: so laut, dass ..."],
          ["Zaman", "als, wenn, bevor, ehe, nachdem, während, seit(dem), bis, sobald, solange", "iken, önce, sonra, -den beri, -e kadar, -r -mez, sürece", "nachdem → Zeitenfolge!"],
          ["Bilgi / Şüphe", "dass / ob", "...dığı / ...ıp ...madığı", "ob → Ja/Nein sorusundan gelir"],
          ["Yöntem", "indem", "...-erek / ...-arak", "Türkçede '-erek' çevirisinin birebiri!"],
          ["Olumsuz / Alternatif", "ohne dass / (an)statt dass", "...-meden / ...-mek yerine", "Aynı özne → ohne zu / anstatt zu"],
        ],
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 4. INFINITIV MIT ZU                                                */
  /* ------------------------------------------------------------------ */
  {
    id: "infinitivsaetze",
    order: 4,
    icon: "zu",
    shortLabel: "Infinitiv + zu",
    titleDe: "Infinitiv mit zu · um / ohne / anstatt zu",
    titleTr: "zu + Mastar & um/ohne/anstatt ... zu",
    titleEn: "Infinitive Clauses with zu",
    examWeight: "Yüksek",
    examWeightEn: "High",
    relatedGrammarTags: ["infinitiv_mit_zu"],
    accent: "emerald",
    overview: {
      tr: "İki cümlenin ÖZNESİ AYNIYSA 'dass/damit' yerine kısa ve şık 'zu + Infinitiv' kullan! Ayrılabilir fiilde 'zu' önekin HEMEN ortasına girer: aufzustehen!",
      en: "When both clauses share the same subject, replace 'dass/damit' with concise 'zu + infinitive'. Watch separable verbs: aufzustehen!",
      de: "Bei gleichem Subjekt wird 'dass/damit' häufig durch Infinitiv mit 'zu' ersetzt. Bei trennbaren Verben steht 'zu' zwischen Präfix und Stamm.",
    },
    wallpaperLines: [
      { label: "AYNI ÖZNE", value: "Ich hoffe, die Prüfung zu bestehen.", tag: "ende" },
      { label: "TRENNBAR", value: "auf + zu + stehen → aufzustehen!", tag: "verb" },
      { label: "UM ... ZU", value: "Ich übe, um B1 zu bestehen. (amaç)", tag: "conj" },
      { label: "OHNE / ANSTATT ZU", value: "ohne zu fragen · anstatt zu warten", tag: "neg" },
    ],
    rules: [
      {
        id: "inf-zu-basics",
        title: "zu + Infinitiv: Ne Zaman Kullanılır?",
        badge: "Core",
        priority: "critical",
        summary: {
          tr: "Şu yapılar 'zu + Infinitiv' ister: hoffen, versuchen, planen, vergessen, versprechen, empfehlen, bitten, Lust/Zeit/Angst haben, Es ist wichtig/schwer/leicht...",
          en: "Common triggers: hoffen, versuchen, vergessen, planen, Lust/Zeit/Angst haben, es ist wichtig/möglich/schwer...",
          de: "Typische Auslöser: Verben (versuchen, hoffen, vergessen), Nomen (Lust, Zeit, Angst) und Adjektive (wichtig, schwer).",
        },
        examples: [
          { de: "Ich habe heute keine Zeit, ins Fitnessstudio zu gehen.", tr: "Bugün spor salonuna gitmeye vaktim yok.", en: "I don't have time to go to the gym today.", highlight: "zu gehen" },
          { de: "Es ist wichtig, jeden Tag 20 Minuten zu lesen.", tr: "Her gün 20 dakika okumak önemlidir.", en: "It is important to read 20 minutes every day.", highlight: "zu lesen" },
          { de: "Sie hat vergessen, früh aufzustehen.", tr: "Erken kalkmayı unuttu. (AYRILABİLİR: auf-zu-stehen!)", en: "She forgot to get up early.", highlight: "aufzustehen" },
        ],
        pitfall: {
          tr: "İki mastar varsa 'zu' sondan bir önce gelir: '... um das Buch lesen zu können'. Ayrılabilir fiillerde ortadadır: 'einzukaufen'!",
          en: "With separable verbs, 'zu' goes INSIDE (einzukaufen). With reflexive verbs, 'sich' stays at the start of the infinitive phrase.",
          de: "Trennbare Verben: 'einzukaufen'! Zweiteilig: 'bezahlen zu müssen'!",
        },
        tip: "Ayrılabilir = ön ek + ZU + fiil (mitzukommen, einzukaufen, anzurufen)!",
      },
      {
        id: "inf-um-ohne-anstatt",
        title: "um ... zu · ohne ... zu · (an)statt ... zu vs damit / ohne dass",
        badge: "Subjekt-Test",
        priority: "critical",
        summary: {
          tr: "İki cümlenin öznesi AYNIYSA → um/ohne/anstatt ... zu (kısa). Özneler FARKLIYSA → damit / ohne dass / anstatt dass (fiil sonda)!",
          en: "Same subject → um/ohne/anstatt ... zu. Different subjects → damit / ohne dass / anstatt dass!",
          de: "Gleiches Subjekt → um/ohne/anstatt ... zu | Verschiedene Subjekte → damit / ohne dass / anstatt dass!",
        },
        examples: [
          { de: "Ich lerne Deutsch, um in Deutschland zu arbeiten. (ICH = ICH)", tr: "Almanya'da çalışmak için Almanca öğreniyorum.", en: "I learn German in order to work in Germany.", highlight: "um ... zu arbeiten" },
          { de: "Er erklärt es langsam, damit die Schüler es verstehen. (ER ≠ SCHÜLER)", tr: "Öğrenciler anlasın diye yavaş açıklıyor.", en: "He explains slowly so the students understand.", highlight: "damit ... verstehen" },
          { de: "Er ging weg, ohne sich zu verabschieden.", tr: "Vedalaşmadan gitti.", en: "He left without saying goodbye.", highlight: "ohne sich zu verabschieden" },
          { de: "Anstatt zu lernen, spielt er Computerspiele.", tr: "Ders çalışmak yerine bilgisayar oyunu oynuyor.", en: "Instead of studying, he plays video games.", highlight: "Anstatt zu lernen" },
        ],
        tip: "Sınavda ilk soru: İki fiilin öznesi AYNI mı? Evet = ...zu | Hayır = damit/dass!",
      },
      {
        id: "inf-no-zu",
        title: "Hangi Fiillerde 'zu' ASLA Kullanılmaz?",
        badge: "Exception",
        priority: "high",
        summary: {
          tr: "Modalverben, gehen/fahren/kommen, sehen/hören/fühlen, lassen ve bleiben fiilleriyle 'zu' YASAK! (helfen/lernen: kısa ifadede zu yok, uzun cümlede opsiyonel.)",
          en: "No 'zu' with modal verbs, motion verbs (gehen/kommen/fahren), perception verbs (sehen/hören), lassen, bleiben. (helfen/lernen: bare in short phrases, optional 'zu' in longer ones.)",
          de: "Kein 'zu' nach Modalverben, gehen/fahren/kommen, sehen/hören, lassen und bleiben (helfen/lernen: kurz ohne 'zu', erweitert oft mit 'zu').",
        },
        examples: [
          { de: "Ich gehe heute einkaufen. (NOT: zu einkaufen!)", tr: "Bugün alışverişe gidiyorum.", en: "I'm going shopping today.", highlight: "gehe ... einkaufen" },
          { de: "Ich höre meine Nachbarin Klavier spielen.", tr: "Komşumun piyano çaldığını duyuyorum.", en: "I hear my neighbor playing piano.", highlight: "höre ... spielen" },
          { de: "Wir lassen das Auto reparieren.", tr: "Arabayı tamir ettiriyoruz.", en: "We are having the car repaired.", highlight: "lassen ... reparieren" },
        ],
        tip: "Modals + gehen + sehen + hören + lassen + bleiben = ZU YOK!",
      },
    ],
    tables: [
      {
        id: "inf-compare",
        title: "Özne Kontrol Tablosu",
        headers: ["Anlam", "Aynı Özne (Subjekt A = A)", "Farklı Özne (Subjekt A ≠ B)"],
        rows: [
          ["Amaç (in order to)", "um ... zu + Infinitiv", "damit ... Verb (Ende)"],
          ["Yokluk (without)", "ohne ... zu + Infinitiv", "ohne dass ... Verb (Ende)"],
          ["Yerine (instead of)", "(an)statt ... zu + Infinitiv", "(an)statt dass ... Verb (Ende)"],
          ["İfade (that)", "... , ... zu + Infinitiv", "... , dass ... Verb (Ende)"],
        ],
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 5. INDIREKTE FRAGEN                                                */
  /* ------------------------------------------------------------------ */
  {
    id: "indirekte_fragen",
    order: 5,
    icon: "?",
    shortLabel: "Indir. Fragen",
    titleDe: "Indirekte Fragen (ob & W-Wörter)",
    titleTr: "Dolaylı Sorular (ob & W-Soruları)",
    titleEn: "Indirect Questions",
    examWeight: "Yüksek",
    examWeightEn: "High",
    relatedGrammarTags: ["indirekte_fragen", "nebensaetze"],
    accent: "violet",
    overview: {
      tr: "Resmî telc B1 e-postalarında ve Sprechen'de 'Könnten Sie mir sagen, ...' ile başlayan cümleler hem kibarlık hem gramer puanı kazandırır!",
      en: "Essential for polite B1 emails and speaking: start with 'Könnten Sie mir sagen, ...', use 'ob' for yes/no or the W-word, and send the verb to the end!",
      de: "Sehr wichtig für höfliche E-Mails und Gespräche: Ja/Nein-Fragen werden mit 'ob', W-Fragen mit dem W-Wort eingeleitet – Verb am Ende!",
    },
    wallpaperLines: [
      { label: "JA/NEIN → OB", value: "Ich weiß nicht, ob er kommt.", tag: "conj" },
      { label: "W-FRAGE", value: "Wissen Sie, wann der Zug abfährt?", tag: "ende" },
      { label: "SATZZEICHEN", value: "Wissen Sie, ...? | Ich frage mich, ...", tag: "plain" },
      { label: "HÖFLICH", value: "Könnten Sie mir sagen / mitteilen, ...", tag: "modal" },
    ],
    rules: [
      {
        id: "ind-ob-w",
        title: "Ja/Nein → ob · W-Frage → W-Wort (Fiil En Sonda!)",
        badge: "ob vs W",
        priority: "critical",
        summary: {
          tr: "Sorunun cevabı 'Evet/Hayır' ise 'ob' kullan! Soru kelimesi varsa (wann, wo, wohin, wie, wie viel, warum, welcher...) aynı kelimeyi kullan. Çekimli fiil EN SONA!",
          en: "Yes/No question → 'ob'. W-question → keep the W-word. Always send the finite verb to the end.",
          de: "Ja/Nein-Frage → 'ob'! W-Frage → W-Wort bleibt stehen! Das konjugierte Verb wandert ans Ende.",
        },
        examples: [
          { de: "Haben Sie noch ein Zimmer frei? → Könnten Sie mir sagen, ob Sie noch ein Zimmer frei haben?", tr: "Boş odanız var mı? → Boş odanız olup olmadığını söyleyebilir misiniz?", en: "Could you tell me whether you still have a room free?", highlight: "ob ... haben?" },
          { de: "Wie viel kostet der Kurs? → Ich möchte gern wissen, wie viel der Kurs kostet.", tr: "Kursun ne kadar tuttuğunu öğrenmek istiyorum.", en: "I would like to know how much the course costs.", highlight: "wie viel der Kurs kostet." },
          { de: "Wann beginnt das Konzert? → Weißt du, wann das Konzert beginnt?", tr: "Konserin ne zaman başladığını biliyor musun?", en: "Do you know when the concert starts?", highlight: "wann ... beginnt?" },
        ],
        pitfall: {
          tr: "NOKTALAMA: Ana cümle soruysa '?', düz cümleyse '.' koy! ('Ich möchte wissen, ... .' — soru işareti YOK!)",
          en: "Punctuation follows the MAIN clause! 'Ich möchte wissen, ... .' takes a period, not a question mark.",
          de: "Satzzeichen richtet sich nach dem Hauptsatz: 'Ich weiß nicht, ob er kommt.' (Punkt!)",
        },
        tip: "Evet/Hayır sorusu mu? → OB! Başında 'Ich weiß nicht' varsa → nokta!",
      },
      {
        id: "ind-starters",
        title: "Sınavda Hazır Kullanacağın Kibar Kalıplar (Schreiben & Sprechen)",
        badge: "Redemittel",
        priority: "high",
        summary: {
          tr: "Bilgi isteme maillerinde (telc Schreiben!) bu 5 giriş cümlesi seni doğrudan A notuna taşır.",
          en: "Five polite starters that elevate any telc B1 information-request email.",
          de: "Fünf elegante Einleitungen für höfliche Bitten und Nachfragen in der B1-Prüfung.",
        },
        quickList: [
          { key: "Könnten Sie mir bitte sagen, ...", value: "Bana söyleyebilir misiniz ...?" },
          { key: "Könnten Sie mir mitteilen, ...", value: "Bana bildirebilir misiniz ...? (formell)" },
          { key: "Ich möchte gern wissen, ...", value: "Bilmek istiyorum ki ... (.)" },
          { key: "Ich hätte noch eine Frage: Wissen Sie, ...", value: "Bir sorum daha var: ...?" },
          { key: "Haben Sie eine Idee, ...", value: "Bir fikriniz var mı ...?" },
        ],
        examples: [
          { de: "Könnten Sie mir mitteilen, bis wann ich mich anmelden muss?", tr: "Ne zamana kadar kayıt olmam gerektiğini bildirebilir misiniz?", en: "Could you let me know by when I must register?", highlight: "bis wann ... muss?" },
        ],
        tip: "Resmî mailde 'Könnten Sie mir mitteilen, ob ...?' = garantili puan!",
      },
    ],
    tables: [
      {
        id: "ind-table",
        title: "Sık Kullanılan W-Kelimeleri",
        headers: ["W-Wort", "Türkçe", "Örnek", "Dikkat"],
        rows: [
          ["wo / wohin / woher", "nerede / nereye / nereden", "wo du wohnst / wohin du fährst", "Yer / yön farkı!"],
          ["wann / bis wann / seit wann", "ne zaman / ne zamana dek / ne zamandan beri", "seit wann du lernst", "Edat öne gelir"],
          ["wie / wie viel / wie viele / wie lange", "nasıl / ne kadar / kaç tane / ne kadar süre", "wie lange es dauert", "İkisini birden taşı!"],
          ["warum / weshalb / wozu", "neden / niçin / ne amaçla", "warum er fehlt", "Fiil en sona"],
          ["was für ein / welcher", "ne tür bir / hangi", "welchen Kurs Sie empfehlen", "Kasus uyumu şart!"],
          ["ob", "...-ıp ...-madığı", "ob es noch Plätze gibt", "Sadece Ja/Nein sorusu"],
        ],
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 6. RELATIVSÄTZE                                                    */
  /* ------------------------------------------------------------------ */
  {
    id: "relativsaetze",
    order: 6,
    icon: "↻",
    shortLabel: "Relativsätze",
    titleDe: "Relativsätze (Nom · Akk · Dat · Gen · Präp · was/wo)",
    titleTr: "İlgi Cümlecikleri (Relativsätze)",
    titleEn: "Relative Clauses",
    examWeight: "Çok Yüksek",
    examWeightEn: "Very High",
    relatedGrammarTags: ["relativsaetze", "nebensaetze"],
    accent: "cobalt",
    labId: "cases",
    overview: {
      tr: "İki aşamalı altın formül: 1) Öndeki ismin CİNSİYET/SAYISI (Genus/Numerus) → 2) Yan cümledeki fiilin/edatın istediği HÂL (Kasus)!",
      en: "Two-step formula: 1) Gender & number from the noun in the main clause → 2) Case from the verb or preposition inside the relative clause!",
      de: "Zwei-Schritt-Regel: Genus/Numerus kommt vom Bezugswort im Hauptsatz, der Kasus vom Verb/Präposition im Relativsatz!",
    },
    wallpaperLines: [
      { label: "FORMÜL", value: "Genus/Numerus (önden) + Kasus (fiilden)", tag: "nom" },
      { label: "ÖZEL 5 HÂL", value: "Dat.Pl: denen | Gen: dessen (m/n) · deren (f/Pl)", tag: "gen" },
      { label: "PRÄPOSITION", value: "der Freund, mit DEM ich arbeite", tag: "prep" },
      { label: "WAS / WO", value: "alles/nichts/etwas → was | Şehir/Ülke → wo", tag: "conj" },
    ],
    rules: [
      {
        id: "rel-2step",
        title: "2 Adım Kuralı + Özel 5 Zamir (denen / dessen / deren)",
        badge: "Core Rule",
        priority: "critical",
        summary: {
          tr: "Relativpronomen neredeyse 'der/die/das' ile aynıdır. Sadece 5 yer değişir: Dativ Plural 'denen', Genitiv m/n 'dessen', Genitiv f/Pl 'deren'!",
          en: "Relative pronouns match 'der/die/das' EXCEPT in 5 spots: Dat.Pl 'denen', Gen.m/n 'dessen', Gen.f/Pl 'deren'!",
          de: "Wie der bestimmte Artikel – außer: Dativ Plural 'denen', Genitiv mask./neutr. 'dessen', Genitiv fem./Plural 'deren'!",
        },
        examples: [
          { de: "Das ist der Kollege, der mir geholfen hat. (m / Nom)", tr: "Bu bana yardım eden iş arkadaşı.", en: "That's the colleague who helped me.", highlight: "der" },
          { de: "Das ist der Kollege, den ich gestern getroffen habe. (m / Akk)", tr: "Bu dün karşılaştığım iş arkadaşı.", en: "That's the colleague whom I met yesterday.", highlight: "den" },
          { de: "Das ist der Kollege, dem ich das Buch gegeben habe. (m / Dat)", tr: "Bu kitabı verdiğim iş arkadaşı.", en: "That's the colleague to whom I gave the book.", highlight: "dem" },
          { de: "Die Frau, deren Auto kaputt ist, fährt heute Bus. (f / Gen!)", tr: "Arabası bozuk olan kadın bugün otobüse biniyor.", en: "The woman whose car is broken takes the bus today.", highlight: "deren Auto" },
          { de: "Die Freunde, denen ich vertraue, wohnen in Köln. (Pl / Dat!)", tr: "Güvendiğim arkadaşlar Köln'de yaşıyor.", en: "The friends whom I trust live in Cologne.", highlight: "denen" },
        ],
        pitfall: {
          tr: "GENİTİV TUZAĞI: 'dessen/deren'den sonra İSİM ARTİKELSİZ gelir! 'der Mann, dessen Hund bellt' (NOT: dessen der Hund!).",
          en: "After 'dessen/deren', the following noun takes NO article! ('dessen Hund', NOT 'dessen der Hund').",
          de: "Nach 'dessen / deren' steht das nächste Nomen OHNE Artikel: 'der Mann, dessen Fahrrad weg ist'.",
        },
        tip: "Özel 5: denen (Dat.Pl) · dessen (m/n Gen) · deren (f/Pl Gen)! 'der Mann, dessen ...'",
      },
      {
        id: "rel-prep",
        title: "Edatlı Relativsätze (Präposition + Relativpronomen)",
        badge: "Präp",
        priority: "critical",
        summary: {
          tr: "Fiilin edatı (warten auf, sprechen mit, sich interessieren für) varsa, edat Relativpronomen'in HEMEN ÖNÜNE konur ve hâlini belirler!",
          en: "If the verb inside the relative clause takes a preposition, place it right BEFORE the relative pronoun — it dictates the case!",
          de: "Die Präposition steht immer direkt vor dem Relativpronomen und bestimmt dessen Kasus!",
        },
        examples: [
          { de: "Der Kurs, für den ich mich angemeldet habe, beginnt Montag.", tr: "Kayıt olduğum kurs pazartesi başlıyor.", en: "The course I registered for starts Monday.", highlight: "für den" },
          { de: "Die Stadt, in der ich wohne, ist sehr ruhig.", tr: "Yaşadığım şehir çok sakin. (wohnen in + Dat)", en: "The city in which I live is very quiet.", highlight: "in der" },
          { de: "Die Freunde, mit denen wir reisen, kommen aus Wien.", tr: "Birlikte seyahat ettiğimiz arkadaşlar Viyana'dan.", en: "The friends with whom we travel are from Vienna.", highlight: "mit denen" },
        ],
        tip: "Verb + Präp tablosunu bilirsen bu sorular 3 saniyede çözülür!",
      },
      {
        id: "rel-was-wo",
        title: "Ne Zaman 'was' ve 'wo' Kullanılır?",
        badge: "was / wo",
        priority: "high",
        summary: {
          tr: "'alles, nichts, etwas, viel, das' veya tüm bir cümle sonrası → 'was'! Şehir/ülke (artikelsiz) veya 'hier/dort' sonrası → 'wo' (bulunma) / 'wohin' (yön)!",
          en: "Use 'was' after alles/nichts/etwas/viel/das/superlatives/whole clauses. Use 'wo' after place names without articles!",
          de: "was nach alles, nichts, etwas, viel, das, Superlativen oder ganzen Sätzen | wo nach Städten/Ländern ohne Artikel.",
        },
        examples: [
          { de: "Alles, was du gesagt hast, stimmt.", tr: "Söylediğin her şey doğru.", en: "Everything you said is true.", highlight: "Alles, was" },
          { de: "Er hat die Prüfung bestanden, was mich sehr freut.", tr: "Sınavı geçti, ki bu beni çok sevindiriyor.", en: "He passed the exam, which makes me very happy.", highlight: ", was mich" },
          { de: "München, wo ich studiere, ist ziemlich teuer.", tr: "Okuduğum Münih oldukça pahalı.", en: "Munich, where I study, is quite expensive.", highlight: "München, wo" },
        ],
        tip: "alles/nichts/etwas/viel + , was! (ASLA 'das'!)",
      },
    ],
    tables: [
      {
        id: "rel-table",
        title: "Relativpronomen Tam Tablosu",
        headers: ["Kasus", "Maskulin (der)", "Feminin (die)", "Neutral (das)", "Plural (die)"],
        rows: [
          ["Nominativ", "der", "die", "das", "die"],
          ["Akkusativ", "den", "die", "das", "die"],
          ["Dativ", "dem", "der", "dem", "denen ★"],
          ["Genitiv", "dessen ★", "deren ★", "dessen ★", "deren ★"],
        ],
        footnote: {
          tr: "★ işaretli 5 form normal belirteçten farklıdır ve telc B1'de en çok test edilenlerdir!",
          en: "The 5 starred forms differ from definite articles and are heavily tested in B1.",
          de: "Die 5 markierten Formen weichen vom bestimmten Artikel ab!",
        },
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 7. DEKLINATION (ARTIKEL, PRONOMEN, N-DEKLINATION, KASUS)          */
  /* ------------------------------------------------------------------ */
  {
    id: "deklination",
    order: 7,
    icon: "◆",
    shortLabel: "Deklination",
    titleDe: "4 Kasus · Artikel · Pronomen · n-Deklination",
    titleTr: "Çekimler: Artikel, Zamir & n-Deklination",
    titleEn: "Declension: Articles, Pronouns & n-Declension",
    examWeight: "Çok Yüksek",
    examWeightEn: "Very High",
    relatedGrammarTags: ["n_deklination", "adjektivdeklination"],
    accent: "crimson",
    labId: "cases",
    overview: {
      tr: "Tüm Almanca çekim sisteminin anahtarı: der/die/das, ein/kein/mein, Personal- ve Reflexivpronomen, Genitiv -s/-es ve B1 sınavının gizli tuzağı n-Deklination!",
      en: "Complete declension blueprint: definite/indefinite/possessive articles, personal & reflexive pronouns, Genitive, and weak nouns (n-Deklination).",
      de: "Alle Kasusformen auf einen Blick: Artikelwörter, Personal- und Reflexivpronomen, Genitiv und die häufig geprüfte n-Deklination.",
    },
    wallpaperLines: [
      { label: "NOM / AKK", value: "m: der → den | ein → einen (Diğerleri sabit!)", tag: "akk" },
      { label: "DATIV", value: "dem · der · dem · den (+n isimde!)", tag: "dat" },
      { label: "GENITIV", value: "des (+s/es) · der · des (+s/es) · der", tag: "gen" },
      { label: "n-DEKLINATION", value: "den/dem/des Studenten · Kollegen · Kunden", tag: "nom" },
    ],
    rules: [
      {
        id: "dek-dativ-n",
        title: "Dativ Plural '+n' ve Genitiv '+(e)s' Kuralları",
        badge: "4 Kasus",
        priority: "critical",
        summary: {
          tr: "Dativ Plural'da ismin sonu zaten '-n' veya '-s' ile bitmiyorsa sonuna '-n' ekle! Genitiv maskulin/neutral isimlere '-(e)s' ekle (tek heceli genelde '-es': des Tages, des Mannes).",
          en: "Add '-n' to dative plural nouns unless they already end in -n/-s. Add '-(e)s' to masc./neut. genitive nouns.",
          de: "Dativ Plural bekommt ein '-n' (außer auf -n/-s). Mask./Neutr. Genitiv bekommt '-s/-es'!",
        },
        examples: [
          { de: "Ich spiele mit den Kindern und den Freunden. (Dat.Pl +n)", tr: "Çocuklarla ve arkadaşlarla oynuyorum.", en: "I'm playing with the children and friends.", highlight: "Kindern · Freunden" },
          { de: "Die Farbe des Autos gefällt mir sehr. (Gen.n +s)", tr: "Arabanın rengi çok hoşuma gidiyor.", en: "I really like the color of the car.", highlight: "des Autos" },
          { de: "Am Ende des Tages bin ich müde. (Gen.m +es)", tr: "Günün sonunda yorgunum.", en: "At the end of the day I'm tired.", highlight: "des Tages" },
        ],
        tip: "Autos / Cafés / Handys / Babys → Dat.Pl'de -n almaz (zaten -s ile biter)!",
      },
      {
        id: "dek-n-dek",
        title: "n-Deklination (Zayıf Eril İsimler — Dev B1 Tuzağı!)",
        badge: "B1 Trap",
        priority: "critical",
        summary: {
          tr: "Çoğu maskulin canlı isim (-e, -ent, -ant, -ist, -oge, -at + birkaç özel isim) Nominativ Singular HARİÇ TÜM hâllerde (Akk/Dat/Gen) '-(e)n' alır!",
          en: "Weak masculine nouns take '-(e)n' in EVERY case except Nominative Singular (Akk, Dat, Gen, and Plural)!",
          de: "Maskuline Nomen auf -e, -ent, -ant, -ist, -oge + Ausnahmen bekommen im Akk/Dat/Gen die Endung '-(e)n'!",
        },
        quickList: [
          { key: "-e ile bitenler", value: "der Junge, Kollege, Kunde, Löwe, Affe, Experte, Deutsche, Türke" },
          { key: "-ent / -ant / -ist", value: "der Student, Patient, Präsident, Elefant, Praktikant, Journalist, Polizist, Tourist" },
          { key: "-oge / -graf / -at", value: "der Biologe, Fotograf, Demokrat, Diplomat, Automat" },
          { key: "EZBERLE (Özel 5!)", value: "der Mensch → den Menschen · der Herr → den Herrn (Sg!) / die Herren (Pl!) · der Nachbar → den Nachbarn · der Bauer · der Architekt" },
          { key: "ÖZEL (+ns Genitiv!)", value: "der Name → des Namens · der Gedanke → des Gedankens · der Buchstabe · das Herz → dem Herzen / des Herzens!" },
        ],
        examples: [
          { de: "Ich frage den Kollegen nach dem Weg. (Akk!)", tr: "İş arkadaşına yolu soruyorum.", en: "I ask the colleague for the way.", highlight: "den Kollegen" },
          { de: "Das Medikament hilft dem Patienten sofort. (Dat!)", tr: "İlaç hastaya hemen yardım ediyor.", en: "The medicine helps the patient immediately.", highlight: "dem Patienten" },
          { de: "Guten Tag, ich möchte mit Herrn Müller sprechen!", tr: "İyi günler, Bay Müller ile görüşmek istiyorum! (Sg: Herrn!)", en: "Hello, I'd like to speak with Mr. Müller!", highlight: "Herrn Müller" },
        ],
        pitfall: {
          tr: "EN SIK HATA: 'Herr' tekilde '-n' alır (mit Herrn Schmidt), çoğulda '-en' (die Herren)! Ve 'der Name' → 'im Namen' / 'des Namens'!",
          en: "Watch 'Herr': singular takes '-n' (Herrn), plural takes '-en' (die Herren). 'Name' takes '-ns' in Genitive!",
          de: "Achtung: Singular 'Herrn', Plural 'Herren'! Bei 'Name/Gedanke/Buchstabe' im Genitiv '-ns'!",
        },
        tip: "Kural: Maskulin + -e/-ent/-ist/-ant + Akk/Dat/Gen → SONUNA -(e)n YAPISTIR!",
      },
      {
        id: "dek-pronouns",
        title: "Personalpronomen & Reflexivpronomen (mich vs mir)",
        badge: "Pronomen",
        priority: "high",
        summary: {
          tr: "Dönüşlü zamir 'sich' sadece 'ich' ve 'du' formlarında Akk/Dat ayrılır: ich wasche MICH (tüm vücut) vs ich wasche MIR die Hände (Akk nesne varsa Dat!).",
          en: "Reflexive pronouns only differ in Akk vs Dat for 'ich' (mich/mir) and 'du' (dich/dir). When another Akk object exists, the reflexive shifts to Dativ!",
          de: "Nur bei 'ich' und 'du' unterscheiden sich Akk (mich/dich) und Dat (mir/dir). Gibt es ein Akkusativobjekt → Reflexivpronomen im Dativ!",
        },
        examples: [
          { de: "Ich ziehe mich schnell an. / Ich ziehe mir den Mantel an.", tr: "Çabuk giyiniyorum. / Paltomu giyiyorum (den Mantel = Akk → mir = Dat!)", en: "I get dressed quickly. / I put my coat on.", highlight: "mich vs mir den Mantel" },
          { de: "Du solltest dir mehr Zeit nehmen.", tr: "Kendine daha fazla zaman ayırmalısın.", en: "You should take more time for yourself.", highlight: "dir mehr Zeit" },
        ],
        tip: "Cümlede başka bir Akkusativ nesne var mı? Evet → mir / dir! Yok → mich / dich!",
      },
    ],
    tables: [
      {
        id: "dek-articles",
        title: "Belirli Artikel (der/die/das) & Belirsiz (ein/kein/mein)",
        headers: ["Kasus", "Maskulin", "Feminin", "Neutral", "Plural"],
        rows: [
          ["Nominativ", "der · ein · kein", "die · eine · keine", "das · ein · kein", "die · — · keine"],
          ["Akkusativ", "den · einen · keinen", "die · eine · keine", "das · ein · kein", "die · — · keine"],
          ["Dativ", "dem · einem · keinem", "der · einer · keiner", "dem · einem · keinem", "den (+n) · — · keinen (+n)"],
          ["Genitiv", "des (+s/es) · eines", "der · einer", "des (+s/es) · eines", "der · — · keiner"],
        ],
      },
      {
        id: "dek-personal",
        title: "Personalpronomen & Reflexivpronomen",
        headers: ["Nominativ", "Akkusativ", "Dativ", "Reflexiv (Akk / Dat)"],
        rows: [
          ["ich", "mich", "mir", "mich / mir"],
          ["du", "dich", "dir", "dich / dir"],
          ["er / es / sie", "ihn / es / sie", "ihm / ihm / ihr", "sich"],
          ["wir", "uns", "uns", "uns"],
          ["ihr", "euch", "euch", "euch"],
          ["sie / Sie", "sie / Sie", "ihnen / Ihnen", "sich"],
        ],
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 8. ADJEKTIVDEKLINATION & KOMPARATION                               */
  /* ------------------------------------------------------------------ */
  {
    id: "adjektivdeklination",
    order: 8,
    icon: "Aa",
    shortLabel: "Adjektive",
    titleDe: "Adjektivdeklination & Komparation",
    titleTr: "Sıfat Çekimi (3 Tip) & Karşılaştırma",
    titleEn: "Adjective Declension & Comparison",
    examWeight: "Çok Yüksek",
    examWeightEn: "Very High",
    relatedGrammarTags: ["adjektivdeklination"],
    accent: "emerald",
    labId: "adj",
    overview: {
      tr: "3 basit soruda sıfır hata: 1) Önde ne var? (der / ein / sıfır) → 2) Hangi hâl? → 3) Cinsiyet? Altın kural: Sinyal ek (-r/-s/-n/-m/-e) BİR KEZ gösterilir!",
      en: "Zero-error 3-step check: 1) Article type (definite / indefinite / none) → 2) Case → 3) Gender. Signal ending shows once!",
      de: "Drei Typen (bestimmt, unbestimmt, Nullartikel): Im Nominativ/Akkusativ zeigt das Adjektiv das Signal nur dann, wenn der Artikel es nicht hat.",
    },
    wallpaperLines: [
      { label: "BELİRLİ (der)", value: "Nom.Sg + Akk.f/n → -e | DİĞER HEPSİ → -en!", tag: "adj" },
      { label: "BELİRSİZ (ein)", value: "Nom.Sg: -er/-e/-es · Akk.f/n: -e/-es | Akk.m/Dat/Gen/Pl → -en!", tag: "adj" },
      { label: "NULLARTIKEL", value: "Sıfat, artikel sonunu taklit eder (Gen.m/n → -en)", tag: "adj" },
      { label: "KOMPARATION", value: "schneller ALS ≠ so schnell WIE | gut-besser-am besten", tag: "conj" },
    ],
    rules: [
      {
        id: "adj-der-rule",
        title: "Tip 1 (Belirli: der/dieser/jeder/welcher) — 5 Tane '-e', Gerisi '-en'!",
        badge: "En Kolayı!",
        priority: "critical",
        summary: {
          tr: "Tencere (Kasserolle) kuralı: Belirli artikel varsa sadece Nom Singular (m/f/n) ve Akk Singular (f/n) '-e' alır. DİĞER TÜM 11 HÜCRE '-en' alır!",
          en: "After der/die/das/dieser/jeder/welcher: only 5 cells take '-e' (Nom Sg m/f/n, Akk Sg f/n). ALL other 11 cells take '-en'!",
          de: "Nach bestimmtem Artikel gibt es nur 5× '-e' (Nom Sg + Akk f/n). Alle anderen 11 Formen enden auf '-en'!",
        },
        examples: [
          { de: "der alte Mann · die alte Frau · das alte Haus (Nom → -e)", tr: "yaşlı adam · yaşlı kadın · eski ev", en: "the old man · woman · house", highlight: "-e" },
          { de: "Ich sehe den alten Mann. / Ich helfe der alten Frau. (→ -en!)", tr: "Yaşlı adamı görüyorum. / Yaşlı kadına yardım ediyorum.", en: "I see the old man. / I help the old woman.", highlight: "alten" },
          { de: "Die neuen Bücher liegen auf dem großen Tisch. (Pl / Dat → -en!)", tr: "Yeni kitaplar büyük masanın üstünde.", en: "The new books are on the big table.", highlight: "neuen · großen" },
        ],
        tip: "Dativ mi? Genitiv mi? Plural mı? Akk Maskulin mi? Düşünme → '-EN' yapıştır!",
      },
      {
        id: "adj-ein-rule",
        title: "Tip 2 (Belirsiz: ein/kein/mein/dein/unser...) — Karma Çekim",
        badge: "Sinyal Kuralı",
        priority: "critical",
        summary: {
          tr: "ein/mein/kein maskulin ve neutral'da cinsiyetini gösteremediği için sıfat devralır: ein guter Mann (der→er), ein gutes Kind (das→es), eine gute Frau (-e). Akk.m, Dat, Gen ve Plural → '-en'!",
          en: "Because ein/mein/kein lack endings on Nom.m and Nom/Akk.n, the adjective shows them (-er / -es). Dat, Gen, Akk.m, and Plural take '-en'!",
          de: "Der unbestimmte Artikel zeigt kein Genus in Nom.m & Nom/Akk.n → Adjektiv übernimmt (-er / -es). Alle Dat/Gen/Plural/Akk.m = -en!",
        },
        examples: [
          { de: "ein netter Freund · eine nette Freundin · ein nettes Kind", tr: "hoş bir erkek arkadaş · kız arkadaş · çocuk", en: "a nice friend (m) · (f) · child", highlight: "netter · nette · nettes" },
          { de: "Ich habe einen neuen Job gefunden! (Akk.m → -en)", tr: "Yeni bir iş buldum!", en: "I found a new job!", highlight: "einen neuen" },
          { de: "Keine guten Ideen? (Plural mit kein/mein → -en!)", tr: "İyi fikir yok mu?", en: "No good ideas?", highlight: "guten" },
        ],
        pitfall: {
          tr: "DEV TUZAK: 'viele, einige, wenige, mehrere, andere' → BELİRSİZ miktar sıfatlarıdır, artikel DEĞİL! Bu yüzden 'viele gute Freunde' (NOT: guten!)!",
          en: "TRAP: Words like viele/einige/wenige/mehrere/andere are NOT articles — use Nullartikel endings: 'viele gute Freunde'!",
          de: "Nach viele / einige / wenige / mehrere folgt die starke Endung (Nullartikel): 'viele nette Leute'!",
        },
        tip: "ein / mein / kein + Dativ veya Plural → HER ZAMAN '-en'!",
      },
      {
        id: "adj-komparation",
        title: "Komparativ & Superlativ (als vs wie + Düzensiz 6'lı)",
        badge: "Comparison",
        priority: "high",
        summary: {
          tr: "Eşitlikte: 'so + Positiv + WIE' (genauso groß wie). Farkta: 'Komparativ + ALS' (größer als). Superlativ: 'am -sten' (zarf) veya 'der/die/das -ste' (isim önünde)!",
          en: "Equality: 'so + Adj + wie'. Difference: 'Comp + als'. Superlative: 'am -sten' (adverb) or 'der/die/das -ste' (before noun)!",
          de: "Gleichheit: so ... wie | Unterschied: Komparativ + als | Superlativ: am -sten (prädikativ) / der -ste (attributiv).",
        },
        quickList: [
          { key: "gut → besser → am besten", value: "iyi → daha iyi → en iyi" },
          { key: "gern → lieber → am liebsten", value: "severek → daha çok → en çok" },
          { key: "viel → mehr → am meisten", value: "çok → daha fazla → en fazla" },
          { key: "hoch → höher → am höchsten", value: "yüksek (c düşer!)" },
          { key: "nah → näher → am nächsten", value: "yakın (ch gelir!)" },
          { key: "teuer / dunkel → teurer / dunkler", value: "pahalı / karanlık (-e- düşer!)" },
        ],
        examples: [
          { de: "Mein Fahrrad ist genauso schnell wie dein Roller.", tr: "Bisikletim senin scooter'ın kadar hızlı.", en: "My bike is just as fast as your scooter.", highlight: "genauso schnell wie" },
          { de: "Heute ist es kälter als gestern, aber am kältesten war es Montag.", tr: "Bugün dünden soğuk, ama en soğuk pazartesiydi.", en: "Today is colder than yesterday, but Monday was coldest.", highlight: "kälter als · am kältesten" },
        ],
        tip: "Eşit = WIE | Farklı = ALS! (Almancada 'als wie' asla birlikte olmaz!)",
      },
    ],
    tables: [
      {
        id: "adj-matrix",
        title: "Adjektivdeklination 3'lü Tam Tablo",
        headers: ["Kasus / Tip", "Maskulin", "Feminin", "Neutral", "Plural"],
        rows: [
          ["der · Nom", "-e", "-e", "-e", "-en"],
          ["der · Akk", "-en", "-e", "-e", "-en"],
          ["der · Dat / Gen", "-en", "-en", "-en", "-en"],
          ["ein · Nom", "-er", "-e", "-es", "-en (keine/meine)"],
          ["ein · Akk", "-en", "-e", "-es", "-en"],
          ["ein · Dat / Gen", "-en", "-en", "-en", "-en"],
          ["Ø · Nom", "-er", "-e", "-es", "-e"],
          ["Ø · Akk", "-en", "-e", "-es", "-e"],
          ["Ø · Dat", "-em", "-er", "-em", "-en"],
          ["Ø · Gen", "-en ★", "-er", "-en ★", "-er"],
        ],
        footnote: {
          tr: "★ Nullartikel Genitiv m/n'de '-s' zaten isimde olduğu için sıfat '-en' alır: 'trotz starken Regens'!",
          en: "In Ø Genitive masc/neut, the noun shows '-s', so the adjective takes '-en' (e.g. 'kaltes Wasser' → 'kalten Wassers').",
          de: "Im Nullartikel-Genitiv m/n trägt das Nomen schon '-s/-es', daher bekommt das Adjektiv '-en'!",
        },
      },
    ],
  },
];
