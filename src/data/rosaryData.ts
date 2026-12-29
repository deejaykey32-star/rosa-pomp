import {
  BeadColors,
  BeadKind,
  MysteryItem,
  PrayerMode,
  RosaryColorTheme,
  RosaryLanguage,
  RosaryLayoutType,
  RosaryPartId,
  RosaryVariation,
  VariationConfig,
} from '../types/rosary';

export const PART_ARTWORK: Record<RosaryPartId, string> = {
  joyful: '/src/assets/images/mystery_joyful_1796824763998.jpg',
  silence: '/src/assets/images/mystery_silence_1796824780227.jpg',
  luminous: '/src/assets/images/mystery_luminous_1796824779090.jpg',
  sorrowful: '/src/assets/images/mystery_sorrowful_1796824782477.jpg',
  glorious: '/src/assets/images/mystery_glorious_1796824832278.jpg',
};

export const PART_ORDER: RosaryPartId[] = [
  'joyful',
  'silence',
  'luminous',
  'sorrowful',
  'glorious',
];

export const LAYOUT_ORDER: RosaryLayoutType[] = [
  'linear-decade',
  'circle-decade',
  'circle-full',
  'cross-ten',
];

export const LANGUAGE_ORDER: RosaryLanguage[] = ['pl', 'en', 'la'];

export const THEME_ORDER: RosaryColorTheme[] = ['alabaster', 'nocturnal'];

export const PRAYER_MODE_ORDER: PrayerMode[] = ['rosary', 'chaplet'];

export const ALL_24_VARIATIONS: RosaryVariation[] = (() => {
  const list: RosaryVariation[] = [];
  let num = 1;
  for (const layout of LAYOUT_ORDER) {
    for (const language of LANGUAGE_ORDER) {
      for (const theme of THEME_ORDER) {
        list.push({
          id: `${layout}_${language}_${theme}`,
          number: num++,
          layout,
          language,
          theme,
        });
      }
    }
  }
  return list;
})();

export const ALL_18_VARIATIONS = ALL_24_VARIATIONS;

export const DEFAULT_THEME_BEAD_COLORS: Record<RosaryColorTheme, BeadColors> = {
  alabaster: {
    cross: '#8B5E2A',
    large: '#1E3A6D',
    small: '#E5DDD0',
    cord: '#9C8D79',
  },
  nocturnal: {
    cross: '#D4A853',
    large: '#8F2D3A',
    small: '#2A3142',
    cord: '#6B665D',
  },
};

export const COLOR_SWATCHES = [
  { name: 'Gold', hex: '#C6923A' },
  { name: 'Bronze', hex: '#8B5E2A' },
  { name: 'Lapis', hex: '#1E3A6D' },
  { name: 'Crimson', hex: '#8F2D3A' },
  { name: 'Forest', hex: '#1E5641' },
  { name: 'Ivory', hex: '#EAE2D3' },
  { name: 'Slate', hex: '#334155' },
  { name: 'Obsidian', hex: '#18181B' },
];

export const DEFAULT_BEAD_LABELS: Record<RosaryLanguage, Record<BeadKind, string>> = {
  pl: {
    cross: 'W',
    'large-intro': 'O',
    'small-intro': 'Z',
    'large-mystery': 'T',
    'small-decade': 'Z',
  },
  en: {
    cross: 'C',
    'large-intro': 'O',
    'small-intro': 'H',
    'large-mystery': 'M',
    'small-decade': 'H',
  },
  la: {
    cross: 'C',
    'large-intro': 'P',
    'small-intro': 'A',
    'large-mystery': 'M',
    'small-decade': 'A',
  },
};

export function getVariationId(
  layout: RosaryLayoutType,
  language: RosaryLanguage,
  theme: RosaryColorTheme
): string {
  return `${layout}_${language}_${theme}`;
}

export function createDefaultVariationConfig(
  language: RosaryLanguage,
  theme: RosaryColorTheme
): VariationConfig {
  return {
    colors: {
      ...DEFAULT_THEME_BEAD_COLORS[theme],
      byBeadId: {},
    },
    labels: {
      byKind: { ...DEFAULT_BEAD_LABELS[language] },
      byBeadId: {},
      showLetters: true,
      hiddenBeadIds: {},
    },
    descriptions: {},
  };
}

export interface LanguagePack {
  langName: string;
  langShort: string;
  nav: {
    diagram: string;
    editor: string;
    gallery: string;
    proposed: string;
    novena: string;
  };
  toolbar: {
    layoutLabel: string;
    languageLabel: string;
    themeLabel: string;
    variationCounter: string;
    downloadPdf: string;
    generatingPdf: string;
    downloadHtml: string;
    downloadSvg: string;
  };
  layouts: Record<RosaryLayoutType, { short: string; title: string; subtitle: string }>;
  themes: Record<RosaryColorTheme, { short: string; title: string }>;
  parts: Record<RosaryPartId, { name: string; short: string; subtitle: string }>;
  beadKinds: Record<BeadKind, string>;
  prayerTitles: {
    creed: string;
    ourFatherIntro: string;
    hailMaryIntro: [string, string, string];
    mysteryOurFather: string;
    hailMaryDecade: string;
    gloryBe: string;
    fatima: string;
    closingPompeian: string;
    subTuum: string;
    tripleInvocation: string;
  };
  prayerTexts: {
    signOfCross: string;
    salveRegina: string;
    creed: string;
    ourFather: string;
    hailMary: string;
    gloryBe: string;
    fatima: string;
    subTuum: string;
    pompeianPetitionTitle: string;
    pompeianPetitionText: string;
    pompeianThanksgivingTitle: string;
    pompeianThanksgivingText: string;
    tripleInvocationText: string;
  };
  prayerModes: {
    label: string;
    rosary: string;
    chaplet: string;
  };
  chaplet: {
    name: string;
    subtitle: string;
    beadKinds: Record<BeadKind, string>;
    titles: {
      cross: string;
      crossCompact: string;
      ourFatherIntro: string;
      smallIntro: [string, string, string];
      eternalFather: string;
      sorrowfulPassion: string;
      closingTitle: string;
      closingButton: string;
      tripleHolyGod: string;
    };
    texts: {
      opening: string;
      bloodAndWater: string;
      eternalFather: string;
      sorrowfulPassion: string;
      holyGod: string;
      closingOptional: string;
      jesusITrust: string;
    };
    decades: MysteryItem[];
  };
  mysteries: Record<Exclude<RosaryPartId, 'silence'>, MysteryItem[]>;
  controls: {
    prevBead: string;
    nextBead: string;
    resetDecade: string;
    decadeOfFive: string;
    beadProgress: string;
    markPartDone: string;
    partDone: string;
    openClosingPrayer: string;
    backToBeads: string;
    invocationTap: string;
    fruitLabel: string;
    legendTitle: string;
    clickBeadHint: string;
  };
  tts: {
    title: string;
    play: string;
    pause: string;
    resume: string;
    stop: string;
    speaking: string;
    paused: string;
    autoAdvance: string;
    settings: string;
    modeLabel: string;
    modeAuto: string;
    modeOnline: string;
    modeOffline: string;
    voiceLabel: string;
    voiceAutoOption: string;
    rateLabel: string;
    onlineTag: string;
    offlineTag: string;
    unsupported: string;
    noKeyHint: string;
  };
  editor: {
    title: string;
    subtitle: string;
    colorsHeading: string;
    crossColor: string;
    largeBeadColor: string;
    smallBeadColor: string;
    cordColor: string;
    resetColors: string;
    labelsByKindHeading: string;
    selectedBeadHeading: string;
    selectedBeadEmpty: string;
    selectedBeadColorLabel: string;
    selectedBeadLetterLabel: string;
    selectedBeadTitleLabel: string;
    selectedBeadTitlePlaceholder: string;
    selectedBeadDescLabel: string;
    selectedBeadDescPlaceholder: string;
    clearSingleDesc: string;
    variantScopeLabel: string;
    resetVariantAll: string;
    transparentLabel: string;
    useGroupColor: string;
    showLettersAll: string;
    noLettersAll: string;
    noLetterSingle: string;
    customLabelPlaceholder: string;
    clearSingleLabel: string;
    resetAllLabels: string;
    keyboardTitle: string;
    keyboardShow: string;
    keyboardHide: string;
    keyboardTargetLabel: string;
    keyboardTargetSelected: string;
    keyboardBackspace: string;
    keyboardClear: string;
    keyboardCaseUpper: string;
    keyboardCaseLower: string;
    keyboardNextElement: string;
    keyboardHint: string;
    keyboardAlphabets: {
      pl: string;
      gr: string;
      en: string;
      la: string;
    };
    exportHeading: string;
    exportDescription: string;
  };
  gallery: {
    title: string;
    subtitle: string;
    useCustomColorsToggle: string;
    useThemeDefaultsToggle: string;
    filterAllLayouts: string;
    activeLabel: string;
    selectVariation: string;
  };
  order: {
    eyebrow: string;
    title: string;
    description: string;
    phoneLabel: string;
    emailLabel: string;
    emailSubject: string;
  };
  presets: {
    heading: string;
    description: string;
    exportAllJson: string;
    exportCurrentJson: string;
    importJson: string;
    resetAllDefaults: string;
    resetAllConfirmTitle: string;
    resetAllConfirmYes: string;
    resetAllConfirmCancel: string;
    resetAllDoneNotice: string;
    importSuccessSingle: string;
    importSuccessAll: string;
    importError: string;
    exportSuccessNotice: string;
    restoreVariantDefault: string;
    restoreVariantProposed: string;
    restoredVariantDefaultNotice: string;
    restoredVariantProposedNotice: string;
    openProposedHint: string;
  };
  proposed: {
    title: string;
    subtitle: string;
    emptyHeading: string;
    emptyBody: string;
    sourceBuiltIn: string;
    sourceImported: string;
    loadFileButton: string;
    exportCurrentToPrepareButton: string;
    saveCurrentAsPreviewButton: string;
    openEditorButton: string;
    applyAllButton: string;
    applyCurrentOnlyButton: string;
    appliedNotice: string;
    clearLocalPreviewButton: string;
    variantsIncludedLabel: string;
    activeColorsTitle: string;
    customNotesTitle: string;
  };
  silence: {
    title: string;
    subtitle: string;
    durationNote: string;
    start: string;
    pause: string;
    resume: string;
    reset: string;
    remaining: string;
    elapsed: string;
    bellOn: string;
    bellOff: string;
    completedNotice: string;
    guidance: string;
  };
  novena: {
    title: string;
    subtitle: string;
    dayLabel: string;
    ofDays: string;
    petitionPhase: string;
    thanksgivingPhase: string;
    petitionRange: string;
    thanksgivingRange: string;
    daysRemainingTotal: string;
    daysRemainingPhase: string;
    startDateLabel: string;
    syncDateButton: string;
    intentionLabel: string;
    intentionPlaceholder: string;
    dailyPartsTitle: string;
    prayNow: string;
    completeDay: string;
    dayCompleted: string;
    nextDay: string;
    prevDay: string;
    closingPrayerSection: string;
    autoPhaseNote: string;
    resetNovena: string;
  };
}

export const LANGUAGE_PACKS: Record<RosaryLanguage, LanguagePack> = {
  pl: {
    langName: 'Polski',
    langShort: 'PL',
    nav: {
      diagram: 'Schemat',
      editor: 'Edytor',
      gallery: '24 Warianty',
      proposed: 'Propozycja',
      novena: 'Nowenna 54',
    },
    toolbar: {
      layoutLabel: 'Układ',
      languageLabel: 'Język',
      themeLabel: 'Wersja kolorów',
      variationCounter: 'Wariant',
      downloadPdf: 'Pobierz PDF (24 wersje)',
      generatingPdf: 'Generowanie PDF',
      downloadHtml: 'Pobierz HTML',
      downloadSvg: 'Eksportuj SVG',
    },
    layouts: {
      'linear-decade': {
        short: '1. Linia prosta',
        title: 'Typ 1: Paciorki na prostej linii',
        subtitle: 'Krzyżyk, wstęp i jedna dziesiątka ułożone liniowo',
      },
      'circle-decade': {
        short: '2. Koło (1 dziesiątka)',
        title: 'Typ 2: Wstęp w linii i dziesiątka w kole',
        subtitle: 'Krzyżyk i wstęp w jednej linii, a następnie dziesiątka ułożona w kole',
      },
      'circle-full': {
        short: '3. Koło (5 dziesiątek)',
        title: 'Typ 3: Pełny różaniec w kole',
        subtitle: 'Wstęp liniowy z krzyżykiem oraz koło 54 paciorków (50 małych i 4 duże)',
      },
      'cross-ten': {
        short: '4. Krzyżyk + 10',
        title: 'Typ 4: Krzyżyk i 10 paciorków',
        subtitle: 'Krótka dziesiątka różańca — wyłącznie krzyżyk i 10 paciorków w kole',
      },
    },
    themes: {
      alabaster: {
        short: 'Jasna (Pergamin)',
        title: 'Wersja I: Jasny Pergamin i Lapis',
      },
      nocturnal: {
        short: 'Ciemna (Onyks)',
        title: 'Wersja II: Wieczorny Onyks i Złoto',
      },
    },
    parts: {
      joyful: {
        name: 'Część Radosna',
        short: 'Radosne',
        subtitle: 'Tajemnice Wcielenia i dzieciństwa Jezusa',
      },
      silence: {
        name: 'Tajemnice Ciszy',
        short: 'Ciszy (33 min)',
        subtitle: 'Dokładnie 33:00: 3 min krzyż (3 lata działalności) + 59 paciorków i łącznik (60 × 30 s = 30:00 · 30 lat przygotowania)',
      },
      luminous: {
        name: 'Część Światła',
        short: 'Światła',
        subtitle: 'Tajemnice publicznej działalności Chrystusa',
      },
      sorrowful: {
        name: 'Część Bolesna',
        short: 'Bolesne',
        subtitle: 'Tajemnice Męki i Krzyża Zbawiciela',
      },
      glorious: {
        name: 'Część Chwalebna',
        short: 'Chwalebne',
        subtitle: 'Tajemnice Zmartwychwstania i chwały nieba',
      },
    },
    beadKinds: {
      cross: 'Krzyżyk',
      'large-intro': 'Duży paciorek (Wstęp)',
      'small-intro': 'Mały paciorek (Wstęp)',
      'large-mystery': 'Duży paciorek (Tajemnica)',
      'small-decade': 'Mały paciorek (Dziesiątka)',
    },
    prayerTitles: {
      creed: 'Znak Krzyża, Witaj Królowo i Skład Apostolski',
      ourFatherIntro: 'Ojcze Nasz (Wstęp)',
      hailMaryIntro: [
        'Zdrowaś Maryjo — o przymnożenie wiary',
        'Zdrowaś Maryjo — o przymnożenie nadziei',
        'Zdrowaś Maryjo — o przymnożenie miłości',
      ],
      mysteryOurFather: 'Zapowiedź Tajemnicy i Ojcze Nasz',
      hailMaryDecade: 'Zdrowaś Maryjo',
      gloryBe: 'Chwała Ojcu',
      fatima: 'Modlitwa Fatimska',
      closingPompeian: 'Zakończenie Różańca (Wersja Pompejańska)',
      subTuum: 'Pod Twoją obronę',
      tripleInvocation: 'Trzykrotne wezwanie pompejańskie',
    },
    prayerTexts: {
      signOfCross: 'W imię Ojca i Syna, i Ducha Świętego. Amen.',
      salveRegina:
        'Witaj, Królowo, Matko miłosierdzia, życie, słodyczy i nadziejo nasza, witaj! Do Ciebie wołamy, wygnańcy, synowie Ewy; do Ciebie wzdychamy, jęcząc i płacząc na tym łez padole. Przeto, Orędowniczko nasza, one miłosierne oczy Twoje na nas zwróć, a Jezusa, błogosławiony owoc żywota Twojego, po tym wygnaniu nam okaż. O łaskawa, o litościwa, o słodka Panno Maryjo!',
      creed:
        'Wierzę w Boga, Ojca wszechmogącego, Stworzyciela nieba i ziemi, i w Jezusa Chrystusa, Syna Jego jedynego, Pana naszego, który się począł z Ducha Świętego, narodził się z Maryi Panny, umęczon pod Ponckim Piłatem, ukrzyżowan, umarł i pogrzebion, zstąpił do piekieł, trzeciego dnia zmartwychwstał, wstąpił na niebiosa, siedzi po prawicy Boga Ojca wszechmogącego, stamtąd przyjdzie sądzić żywych i umarłych. Wierzę w Ducha Świętego, święty Kościół powszechny, świętych obcowanie, grzechów odpuszczenie, ciała zmartwychwstanie, żywot wieczny. Amen.',
      ourFather:
        'Ojcze nasz, któryś jest w niebie, święć się imię Twoje, przyjdź królestwo Twoje, bądź wola Twoja jako w niebie, tak i na ziemi. Chleba naszego powszedniego daj nam dzisiaj i odpuść nam nasze winy, jako i my odpuszczamy naszym winowajcom, i nie wódź nas na pokuszenie, ale nas zbaw ode złego. Amen.',
      hailMary:
        'Zdrowaś Maryjo, łaski pełna, Pan z Tobą, błogosławionaś Ty między niewiastami i błogosławiony owoc żywota Twojego, Jezus. Święta Maryjo, Matko Boża, módl się za nami grzesznymi teraz i w godzinę śmierci naszej. Amen.',
      gloryBe:
        'Chwała Ojcu i Synowi, i Duchowi Świętemu, jak była na początku, teraz i zawsze, i na wieki wieków. Amen.',
      fatima:
        'O mój Jezu, przebacz nam nasze grzechy, zachowaj nas od ognia piekielnego, zaprowadź wszystkie dusze do nieba i dopomóż szczególnie tym, którzy najbardziej potrzebują Twojego miłosierdzia.',
      subTuum:
        'Pod Twoją obronę uciekamy się, Święta Boża Rodzicielko, naszymi prośbami racz nie gardzić w potrzebach naszych, ale od wszelakich złych przygód racz nas zawsze wybawiać, Panno chwalebna i błogosławiona.',
      pompeianPetitionTitle: 'Modlitwa końcowa — Część Błagalna (Dni 1–27)',
      pompeianPetitionText:
        'O miłosierna Panno Różańcowa z Pompejów, powierzam Ci dziś z głęboką ufnością moją intencję w tej Nowennie. Wspomnij na wszystkie łaski wyproszone tym, którzy z Różańcem w dłoni uciekali się pod Twoją opiekę. Nie odrzucaj mojej pokornej prośby, lecz wejrzyj łaskawie na moje potrzeby i przedstaw je swojemu Synowi, Jezusowi Chrystusowi. Uproś mi pokój serca, siłę wiary i wysłuchanie tej modlitwy zgodnie z wolą Bożą. Amen.',
      pompeianThanksgivingTitle: 'Modlitwa końcowa — Część Dziękczynna (Dni 28–54)',
      pompeianThanksgivingText:
        'O Królowo Różańca Świętego z Pompejów, pełna dobroci i matczynej miłości, przyjmij moje gorące dziękczynienie za wszystkie łaski, którymi mnie obdarzasz. Zawierzam Ci moje życie i pragnę wiernie głosić Twoją opiekę oraz owocność modlitwy różańcowej. Błogosław mnie, moim bliskim i wszystkim, którzy proszą o Twoje wstawiennictwo, abyśmy wzrastali w miłości do Jezusa. Amen.',
      tripleInvocationText: 'Królowo Różańca Świętego, módl się za nami!',
    },
    prayerModes: {
      label: 'Wersja modlitwy',
      rosary: 'Różaniec',
      chaplet: 'Koronka do Miłosierdzia',
    },
    chaplet: {
      name: 'Koronka do Miłosierdzia Bożego',
      subtitle: 'Modlitwa podyktowana św. Siostrze Faustynie przez Pana Jezusa (Dz. 476)',
      beadKinds: {
        cross: 'Krzyżyk (Wstęp)',
        'large-intro': 'Duży paciorek (Ojcze nasz)',
        'small-intro': 'Małe paciorki (Zdrowaś / Wierzę / Wstęp)',
        'large-mystery': 'Duży paciorek (Ojcze Przedwieczny)',
        'small-decade': 'Mały paciorek (Dla Jego bolesnej męki)',
      },
      titles: {
        cross: 'Znak Krzyża i Modlitwa otwierająca',
        crossCompact: 'Znak Krzyża i Ojcze Przedwieczny',
        ourFatherIntro: 'Ojcze nasz (Wstęp Koronki)',
        smallIntro: [
          'Zdrowaś Maryjo (Wstęp Koronki)',
          'Wierzę w Boga — Skład Apostolski',
          'Akt ufności — O Krwi i Wodo',
        ],
        eternalFather: 'Ojcze Przedwieczny',
        sorrowfulPassion: 'Dla Jego bolesnej męki',
        closingTitle: 'Zakończenie Koronki do Miłosierdzia Bożego',
        closingButton: 'Zakończenie Koronki',
        tripleHolyGod: 'Trzykrotne wezwanie „Święty Boże”',
      },
      texts: {
        opening:
          'Skonałeś, Jezu, ale źródło życia wytrysnęło dla dusz i otworzyło się morze miłosierdzia dla całego świata. O źródło życia, niezgłębione miłosierdzie Boże, ogarnij cały świat i wylej się na nas.',
        bloodAndWater:
          'O Krwi i Wodo, któraś wytrysnęła z Serca Jezusowego jako zdrój miłosierdzia dla nas — ufam Tobie!',
        eternalFather:
          'Ojcze Przedwieczny, ofiaruję Ci Ciało i Krew, Duszę i Bóstwo najmilszego Syna Twojego, a Pana naszego Jezusa Chrystusa, na przebłaganie za grzechy nasze i całego świata.',
        sorrowfulPassion:
          'Dla Jego bolesnej męki, miej miłosierdzie dla nas i całego świata.',
        holyGod:
          'Święty Boże, Święty Mocny, Święty a Nieśmiertelny, zmiłuj się nad nami i nad całym światem.',
        closingOptional:
          'Boże Przedwieczny, w którym miłosierdzie jest niezgłębione, a skarbiec litości nieprzebrany, wejrzyj na nas łaskawie i pomnóż w nas miłosierdzie swoje, abyśmy w trudnych chwilach nie rozpaczali ani nie upadali na duchu, ale z wielką ufnością poddali się świętej woli Twojej, która jest Miłością i Miłosierdziem samym. Amen.',
        jesusITrust: 'Jezu, ufam Tobie!',
      },
      decades: [
        {
          number: 1,
          title: 'Ofiarowanie Męki Pańskiej — Źródło Miłosierdzia',
          fruit: 'Ufność w nieskończone miłosierdzie Boże',
          scripture: 'J 19, 34',
          reflection:
            'Z otwartego Serca Jezusa wypływa zdrój łaski i przebaczenia dla każdej duszy.',
        },
        {
          number: 2,
          title: 'Przebłaganie za grzechy nasze i całego świata',
          fruit: 'Skrucha serca i szczere nawrócenie',
          scripture: 'Dz. 476',
          reflection:
            'Ofiarujemy Ojcu Przedwiecznemu zasługi Jego Syna, prosząc o oczyszczenie i pokój sumienia.',
        },
        {
          number: 3,
          title: 'Modlitwa za konających i zagubionych grzeszników',
          fruit: 'Troska o zbawienie każdego człowieka',
          scripture: 'Dz. 811',
          reflection:
            'Stajemy duchowo przy osobach przechodzących do wieczności, wypraszając im łaskę pokoju.',
        },
        {
          number: 4,
          title: 'Miłosierdzie dla Kościoła, rodzin i cierpiących',
          fruit: 'Czynna miłość i wyobraźnia miłosierdzia',
          scripture: 'Dz. 1209',
          reflection:
            'Polecamy Bogu chorych, samotnych, nasze rodziny i wszystkich dźwigających trudny krzyż.',
        },
        {
          number: 5,
          title: 'Całkowite zawierzenie — „Jezu, ufam Tobie”',
          fruit: 'Pokój ducha i oddanie woli Bożej',
          scripture: 'Dz. 1541',
          reflection:
            'W chwili próby i radości powierzamy całe życie Bogu, który jest samą Miłością.',
        },
      ],
    },
    mysteries: {
      joyful: [
        {
          number: 1,
          title: 'Zwiastowanie Najświętszej Maryi Pannie',
          fruit: 'Pokora i otwartość na wolę Bożą',
          scripture: 'Łk 1, 26–38',
          reflection: 'Maryja odpowiada Bogu cichym „fiat”, przyjmując z ufnością powołanie do macierzyństwa.',
        },
        {
          number: 2,
          title: 'Nawiedzenie świętej Elżbiety',
          fruit: 'Miłość bliźniego i radosna służba',
          scripture: 'Łk 1, 39–56',
          reflection: 'W pośpiechu pełnym troski Maryja niesie Chrystusa oraz pomoc swojej krewnej Elżbiecie.',
        },
        {
          number: 3,
          title: 'Narodzenie Pana Jezusa w Betlejem',
          fruit: 'Ubóstwo ducha i wdzięczność',
          scripture: 'Łk 2, 1–20',
          reflection: 'W ciszy betlejemskiej nocy Słowo staje się Ciałem, przynosząc światu pokój.',
        },
        {
          number: 4,
          title: 'Ofiarowanie Pana Jezusa w świątyni',
          fruit: 'Posłuszeństwo i czystość serca',
          scripture: 'Łk 2, 22–38',
          reflection: 'Rodzice oddają Dziecię Bogu, a starzec Symeon rozpoznaje w Nim Światło dla narodów.',
        },
        {
          number: 5,
          title: 'Odnalezienie Pana Jezusa w świątyni',
          fruit: 'Gorliwe szukanie Boga w codzienności',
          scripture: 'Łk 2, 41–52',
          reflection: 'Po trzech dniach poszukiwań Maryja i Józef odnajdują Jezusa zasłuchanego w sprawy Ojca.',
        },
      ],
      luminous: [
        {
          number: 1,
          title: 'Chrzest Pana Jezusa w Jordanie',
          fruit: 'Wierność przyrzeczeniom chrzcielnym',
          scripture: 'Mt 3, 13–17',
          reflection: 'Nad wodami Jordanu otwiera się niebo, a głos Ojca potwierdza posłannictwo umiłowanego Syna.',
        },
        {
          number: 2,
          title: 'Objawienie Jezusa na weselu w Kanie',
          fruit: 'Ufność we wstawiennictwo Maryi',
          scripture: 'J 2, 1–12',
          reflection: 'Na słowo Matki Jezus przemienia wodę w wino, objawiając radość i obfitość Bożej łaski.',
        },
        {
          number: 3,
          title: 'Głoszenie Królestwa Bożego i wezwanie do nawrócenia',
          fruit: 'Pragnienie świętości i przemiany serca',
          scripture: 'Mk 1, 14–15',
          reflection: 'Chrystus wzywa każdego człowieka do porzucenia lęku i przyjęcia Dobrej Nowiny.',
        },
        {
          number: 4,
          title: 'Przemienienie na górze Tabor',
          fruit: 'Zasłuchanie w Słowo i kontemplacja',
          scripture: 'Łk 9, 28–36',
          reflection: 'W blasku chwały uczniowie umacniają wiarę przed nadchodzącą drogą krzyża.',
        },
        {
          number: 5,
          title: 'Ustanowienie Eucharystii',
          fruit: 'Cześć i miłość do Najświętszego Sakramentu',
          scripture: 'Mt 26, 26–29',
          reflection: 'Pod postaciami chleba i wina Jezus pozostaje pośród nas jako pokarm na życie wieczne.',
        },
      ],
      sorrowful: [
        {
          number: 1,
          title: 'Modlitwa Pana Jezusa w Ogrójcu',
          fruit: 'Żal za grzechy i zgoda z wolą Ojca',
          scripture: 'Łk 22, 39–46',
          reflection: 'W samotności Getsemani Jezus trwa na czuwaniu i powierza się całkowicie Ojcu.',
        },
        {
          number: 2,
          title: 'Biczowanie Pana Jezusa',
          fruit: 'Czystość, umartwienie i panowanie nad sobą',
          scripture: 'J 19, 1',
          reflection: 'Zbawiciel w cichości przyjmuje cierpienie, wynagradzając za ludzką słabość.',
        },
        {
          number: 3,
          title: 'Cierniem ukoronowanie Pana Jezusa',
          fruit: 'Odwaga w wyznawaniu prawdy',
          scripture: 'Mt 27, 27–31',
          reflection: 'Prawdziwy Król przyjmuje koronę z cierni, ucząc pokory pośród niezrozumienia.',
        },
        {
          number: 4,
          title: 'Dźwiganie krzyża na Kalwarię',
          fruit: 'Cierpliwość w codziennych doświadczeniach',
          scripture: 'J 19, 17',
          reflection: 'Idąc drogą boleści, Jezus wspiera każdego, kto niesie ciężar swojego życia.',
        },
        {
          number: 5,
          title: 'Śmierć Pana Jezusa na krzyżu',
          fruit: 'Miłość aż do końca i przebaczenie',
          scripture: 'J 19, 25–37',
          reflection: 'Z wysokości krzyża Chrystus powierza nam Maryję jako Matkę i oddaje życie dla naszego zbawienia.',
        },
      ],
      glorious: [
        {
          number: 1,
          title: 'Zmartwychwstanie Pana Jezusa',
          fruit: 'Żywa wiara i paschalna nadzieja',
          scripture: 'Mt 28, 1–10',
          reflection: 'Pusty grób zwiastuje zwycięstwo miłości nad ciemnością oraz początek nowego życia.',
        },
        {
          number: 2,
          title: 'Wniebowstąpienie Pana Jezusa',
          fruit: 'Tęsknota za niebem i odwaga świadectwa',
          scripture: 'Dz 1, 9–11',
          reflection: 'Chrystus wstępuje do Ojca, przygotowując miejsce uczniom i posyłając ich na cały świat.',
        },
        {
          number: 3,
          title: 'Zesłanie Ducha Świętego',
          fruit: 'Mądrość i odwaga apostolska',
          scripture: 'Dz 2, 1–13',
          reflection: 'Zgromadzeni na modlitwie wraz z Maryją otrzymują moc Ducha Pocieszyciela.',
        },
        {
          number: 4,
          title: 'Wniebowzięcie Najświętszej Maryi Panny',
          fruit: 'Łaska wytrwania i pokoju u kresu drogi',
          scripture: 'Ap 12, 1',
          reflection: 'Maryja z ciałem i duszą zostaje wzięta do chwały niebieskiej jako znak niezawodnej nadziei.',
        },
        {
          number: 5,
          title: 'Ukoronowanie Najświętszej Maryi Panny na Królową nieba i ziemi',
          fruit: 'Całkowite zawierzenie Matce Bożej',
          scripture: 'Ap 12, 1–5',
          reflection: 'Królowa Różańca Świętego wstawia się nieustannie za Kościołem i każdą powierzoną Jej rodziną.',
        },
      ],
    },
    controls: {
      prevBead: 'Poprzedni paciorek',
      nextBead: 'Następny paciorek',
      resetDecade: 'Od początku',
      decadeOfFive: 'Tajemnica',
      beadProgress: 'Paciorek',
      markPartDone: 'Zapisz część w Nowennie',
      partDone: 'Część zapisana na dziś',
      openClosingPrayer: 'Modlitwa końcowa',
      backToBeads: 'Wróć do paciorków',
      invocationTap: 'Odmów wezwanie',
      fruitLabel: 'Owoc tajemnicy',
      legendTitle: 'Legenda oznaczeń literowych',
      clickBeadHint: 'Kliknij dowolny paciorek na schemacie, aby przejść do modlitwy lub zmienić jego literę w edytorze.',
    },
    tts: {
      title: 'Lektor AI TTS',
      play: 'Odmów głosowo',
      pause: 'Pauza',
      resume: 'Wznów',
      stop: 'Zatrzymaj',
      speaking: 'Lektor odmawia…',
      paused: 'Wstrzymano',
      autoAdvance: 'Ciągłe odmawianie',
      settings: 'Głos i tempo',
      modeLabel: 'Tryb lektora',
      modeAuto: 'Auto',
      modeOnline: 'AI Online',
      modeOffline: 'Offline',
      voiceLabel: 'Wybór głosu',
      voiceAutoOption: 'Najlepszy głos dla języka',
      rateLabel: 'Tempo',
      onlineTag: 'AI Online',
      offlineTag: 'Offline',
      unsupported: 'Twoja przeglądarka nie obsługuje syntezy mowy.',
      noKeyHint: 'Darmowy lektor głosowy (AI Online i lokalny Offline — bez klucza API).',
    },
    editor: {
      title: 'Edytor kolorów i oznaczeń paciorków',
      subtitle: 'Dostosuj barwę krzyżyka, dużych i małych paciorków oraz wpisz własne litery na każdym paciorku.',
      colorsHeading: 'Kolory elementów różańca',
      crossColor: 'Kolor krzyżyka',
      largeBeadColor: 'Kolor dużych paciorków',
      smallBeadColor: 'Kolor małych paciorków',
      cordColor: 'Kolor sznurka / łańcuszka',
      resetColors: 'Przywróć paletę wersji',
      labelsByKindHeading: 'Oznaczenia literowe według typu',
      selectedBeadHeading: 'Wybrany element (kolor i litera)',
      selectedBeadEmpty: 'Kliknij krzyżyk lub dowolny paciorek na schemacie, aby zmienić jego kolor (w tym przezroczysty) oraz literę.',
      selectedBeadColorLabel: 'Kolor tego elementu',
      selectedBeadLetterLabel: 'Oznaczenie literowe',
      selectedBeadTitleLabel: 'Tytuł / nazwa tego elementu',
      selectedBeadTitlePlaceholder: 'Domyślny tytuł modlitwy…',
      selectedBeadDescLabel: 'Opis / treść dla tego elementu',
      selectedBeadDescPlaceholder: 'Wpisz własny opis, intencję lub tekst modlitwy dla tego krzyżyka / paciorka…',
      clearSingleDesc: 'Domyślny opis',
      variantScopeLabel: 'Niezależna edycja wariantu',
      resetVariantAll: 'Resetuj ten wariant',
      transparentLabel: 'Przezroczysty',
      useGroupColor: 'Kolor grupowy',
      showLettersAll: 'Z literami',
      noLettersAll: 'Bez liter',
      noLetterSingle: 'Bez litery',
      customLabelPlaceholder: 'np. W, O, Z, 1',
      clearSingleLabel: 'Domyślna',
      resetAllLabels: 'Resetuj litery',
      keyboardTitle: 'Niezależna klawiatura znaków',
      keyboardShow: 'Klawiatura',
      keyboardHide: 'Ukryj klawiaturę',
      keyboardTargetLabel: 'Wpisujesz do',
      keyboardTargetSelected: 'Wybrany element',
      keyboardBackspace: 'Usuń znak',
      keyboardClear: 'Wyczyść',
      keyboardCaseUpper: 'Wielkie',
      keyboardCaseLower: 'Małe',
      keyboardNextElement: 'Następny',
      keyboardHint: 'Klikaj litery (do 2 znaków na paciorek) — klawiatura działa niezależnie od języka systemu.',
      keyboardAlphabets: {
        pl: 'Polski',
        gr: 'Grecki',
        en: 'Angielski',
        la: 'Łaciński',
      },
      exportHeading: 'Eksport PDF, SVG i samodzielny plik HTML',
      exportDescription: 'Wygeneruj PDF ze wszystkimi 24 wariantami w Twojej kolorystyce i z oznaczeniami, zapisz bieżący schemat SVG lub pobierz kompletną aplikację HTML offline.',
    },
    gallery: {
      title: 'Galeria 24 rodzajów różańca',
      subtitle: '4 typy układów × 3 języki × 2 wersje kolorystyczne. Każdy wariant ma własne, niezależne kolory, litery i opisy każdego elementu.',
      useCustomColorsToggle: 'Własne edycje wariantów',
      useThemeDefaultsToggle: 'Domyślne palety wersji',
      filterAllLayouts: 'Wszystkie układy (24)',
      activeLabel: 'Aktywny wariant',
      selectVariation: 'Wybierz schemat',
    },
    order: {
      eyebrow: 'Rękodzieło na zamówienie',
      title: 'Zamów samodzielnie przygotowany różaniec koralikowy',
      description:
        'Możesz zamówić fizyczny, ręcznie wykonany różaniec koralikowy dokładnie według własnego projektu przygotowanego w aplikacji — z wybranym układem, kolorystyką koralików i krzyżyka oraz oznaczeniami literowymi. Aby złożyć zamówienie, skontaktuj się telefonicznie lub mailowo:',
      phoneLabel: 'Telefon do zamówień',
      emailLabel: 'E-mail do zamówień',
      emailSubject: 'Zamówienie koralikowego różańca — Rosarium',
    },
    presets: {
      heading: 'Eksport, import i reset wszystkich 24 wersji',
      description: 'Zapisz wszystkie lub bieżący wariant (kolory, przezroczystość, litery i opisy) do pliku JSON, wczytaj zapisaną konfigurację lub przywróć wszystkie 24 wersje do ustawień domyślnych.',
      exportAllJson: 'Eksportuj 24 wersje (JSON)',
      exportCurrentJson: 'Eksportuj ten wariant (JSON)',
      importJson: 'Importuj ustawienia (JSON)',
      resetAllDefaults: 'Przywróć wszystkie 24 wersje do domyślnych',
      resetAllConfirmTitle: 'Czy na pewno zresetować kolory, litery i opisy we wszystkich 24 wersjach do ustawień domyślnych?',
      resetAllConfirmYes: 'Tak, przywróć wszystkie',
      resetAllConfirmCancel: 'Anuluj',
      resetAllDoneNotice: 'Przywrócono wszystkie 24 wersje różańca do ustawień domyślnych.',
      importSuccessSingle: 'Zaimportowano ustawienia wariantu z pliku JSON.',
      importSuccessAll: 'Zaimportowano ustawienia wizualizacji z pliku JSON',
      importError: 'Nie udało się wczytać pliku — upewnij się, że to poprawny plik JSON wyeksportowany z aplikacji Rosarium.',
      exportSuccessNotice: 'Wyeksportowano plik JSON z ustawieniami wizualizacji.',
      restoreVariantDefault: 'Domyślne',
      restoreVariantProposed: 'Proponowana',
      restoredVariantDefaultNotice: 'Przywrócono ustawienia domyślne dla wariantu',
      restoredVariantProposedNotice: 'Przywrócono proponowaną wersję dla wariantu',
      openProposedHint: 'Wczytaj plik JSON z proponowaną wizualizacją',
    },
    proposed: {
      title: 'Proponowana wizualizacja',
      subtitle: 'Dedykowana sekcja prezentująca wzorcową konfigurację kolorów, liter i opisów z wyeksportowanego pliku JSON.',
      emptyHeading: 'Miejsce gotowe na proponowaną wizualizację',
      emptyBody: 'Wyeksportuj własne kolory, litery i opisy do pliku JSON i prześlij go w osobnym prompcie, aby na stałe wbudować propozycję w tej sekcji — lub wczytaj plik JSON już teraz poniżej, aby zobaczyć natychmiastowy podgląd.',
      sourceBuiltIn: 'Wbudowana propozycja wzorcowa',
      sourceImported: 'Wczytana lokalnie z pliku JSON',
      loadFileButton: 'Wczytaj plik JSON propozycji',
      exportCurrentToPrepareButton: 'Eksportuj obecne ustawienia (JSON)',
      saveCurrentAsPreviewButton: 'Użyj bieżącej edycji jako podglądu',
      openEditorButton: 'Otwórz Edytor',
      applyAllButton: 'Zastosuj propozycję w aplikacji',
      applyCurrentOnlyButton: 'Zastosuj tylko ten wariant',
      appliedNotice: 'Zastosowano proponowaną wizualizację w aplikacji.',
      clearLocalPreviewButton: 'Wyczyść lokalny podgląd',
      variantsIncludedLabel: 'Zawarte warianty w propozycji',
      activeColorsTitle: 'Kolory i litery w tym wariancie',
      customNotesTitle: 'Własne opisy elementów',
    },
    silence: {
      title: 'Tajemnice Ciszy — 33 minuty kontemplacji',
      subtitle: '33 minuty modlitwy na pamiątkę 33 lat życia Jezusa: 30 lat przygotowywania do Misji i 3 lata działalności publicznej.',
      durationNote: 'Dokładnie 33:00 (3 min krzyż = 3 lata działalności + 59 paciorków + łącznik = 60 × 30 s = 30:00)',
      start: 'Rozpocznij 33 min',
      pause: 'Wstrzymaj',
      resume: 'Wznów',
      reset: 'Zeruj stoper',
      remaining: 'Pozostało',
      elapsed: 'Upłynęło',
      bellOn: 'Dzwonek włączony',
      bellOff: 'Dzwonek wyciszony',
      completedNotice: 'Ukończono dokładnie 33:00 Tajemnic Ciszy (3 lata działalności i 30 lat przygotowywania Jezusa do Misji). Możesz zapisać tę część w Nowennie Pompejańskiej.',
      guidance: 'Jesteśmy w połowie czasu: każde 30 sekund (połowa minuty) na 59 paciorkach oraz powtórnym dużym paciorku-łączniku (60 × 30 s = dokładnie 30:00 — połowa godziny) nawiązuje do 30 lat przygotowywania Jezusa do Misji w Nazarecie, a 3 minuty na krzyżu (180 sekund — jak 180°, połowa pełnego okręgu 360°) — do 3 lat Jego publicznej działalności (łącznie dokładnie 33:00). W trybie „Cisza” słychać delikatny dźwięk wyłącznie na początku i na końcu.',
    },
    novena: {
      title: 'Nowenna Pompejańska — 54 dni',
      subtitle: 'Automatyczne przełączanie między częścią błagalną (dni 1–27) i dziękczynną (dni 28–54) wraz z modlitwami końcowymi.',
      dayLabel: 'Dzień',
      ofDays: 'z 54',
      petitionPhase: 'Część Błagalna',
      thanksgivingPhase: 'Część Dziękczynna',
      petitionRange: 'Dni 1–27 · Prośba o łaskę',
      thanksgivingRange: 'Dni 28–54 · Dziękczynienie',
      daysRemainingTotal: 'Pozostało dni łącznie',
      daysRemainingPhase: 'Pozostało w tej fazie',
      startDateLabel: 'Data rozpoczęcia nowenny',
      syncDateButton: 'Oblicz dzień z daty',
      intentionLabel: 'Twoja intencja nowenny',
      intentionPlaceholder: 'Wpisz jedną główną intencję, w której odmawiasz Nowennę Pompejańską...',
      dailyPartsTitle: 'Pięć części na wybrany dzień',
      prayNow: 'Otwórz',
      completeDay: 'Oznacz dzień jako ukończony',
      dayCompleted: 'Dzień ukończony',
      nextDay: 'Następny dzień',
      prevDay: 'Poprzedni dzień',
      closingPrayerSection: 'Modlitwa na zakończenie różańca (Wersja Pompejańska)',
      autoPhaseNote: 'Modlitwa końcowa zmienia się automatycznie w 28. dniu z błagalnej na dziękczynną.',
      resetNovena: 'Rozpocznij nową nowennę',
    },
  },

  en: {
    langName: 'English',
    langShort: 'EN',
    nav: {
      diagram: 'Diagram',
      editor: 'Editor',
      gallery: '24 Variants',
      proposed: 'Proposed',
      novena: '54-Day Novena',
    },
    toolbar: {
      layoutLabel: 'Layout',
      languageLabel: 'Language',
      themeLabel: 'Color Version',
      variationCounter: 'Variant',
      downloadPdf: 'Export PDF (24 variants)',
      generatingPdf: 'Generating PDF',
      downloadHtml: 'Download HTML',
      downloadSvg: 'Export SVG',
    },
    layouts: {
      'linear-decade': {
        short: '1. Straight Line',
        title: 'Type 1: Straight Line Diagram',
        subtitle: 'Cross, introduction, and a single decade along a straight line',
      },
      'circle-decade': {
        short: '2. Circle (1 Decade)',
        title: 'Type 2: Straight Intro & Circular Decade',
        subtitle: 'Cross and introduction in a straight line, followed by one decade in a circle',
      },
      'circle-full': {
        short: '3. Circle (5 Decades)',
        title: 'Type 3: Full 5-Decade Circle',
        subtitle: 'Linear intro stem with cross, followed by a 54-bead circle (50 small & 4 large)',
      },
      'cross-ten': {
        short: '4. Cross + 10',
        title: 'Type 4: Cross & 10 Beads',
        subtitle: 'Compact single-decade rosary — only the cross and 10 beads in a circle',
      },
    },
    themes: {
      alabaster: {
        short: 'Light (Parchment)',
        title: 'Version I: Alabaster Parchment & Lapis',
      },
      nocturnal: {
        short: 'Dark (Onyx)',
        title: 'Version II: Nocturnal Onyx & Gold',
      },
    },
    parts: {
      joyful: {
        name: 'Joyful Mysteries',
        short: 'Joyful',
        subtitle: 'Mysteries of the Incarnation and hidden life',
      },
      silence: {
        name: 'Mysteries of Silence',
        short: 'Silence (33 min)',
        subtitle: 'Exactly 33:00: 3 min cross (3 yrs ministry) + 59 beads & junction (60 × 30 s = 30:00 · 30 yrs preparation)',
      },
      luminous: {
        name: 'Luminous Mysteries',
        short: 'Luminous',
        subtitle: 'Mysteries of Christ’s public ministry',
      },
      sorrowful: {
        name: 'Sorrowful Mysteries',
        short: 'Sorrowful',
        subtitle: 'Mysteries of the Passion and Cross',
      },
      glorious: {
        name: 'Glorious Mysteries',
        short: 'Glorious',
        subtitle: 'Mysteries of the Resurrection and heavenly glory',
      },
    },
    beadKinds: {
      cross: 'Cross',
      'large-intro': 'Large Bead (Intro)',
      'small-intro': 'Small Bead (Intro)',
      'large-mystery': 'Large Bead (Mystery)',
      'small-decade': 'Small Bead (Decade)',
    },
    prayerTitles: {
      creed: 'Sign of the Cross, Hail Holy Queen & Apostles’ Creed',
      ourFatherIntro: 'Our Father (Introduction)',
      hailMaryIntro: [
        'Hail Mary — for an increase in Faith',
        'Hail Mary — for an increase in Hope',
        'Hail Mary — for an increase in Charity',
      ],
      mysteryOurFather: 'Mystery Announcement & Our Father',
      hailMaryDecade: 'Hail Mary',
      gloryBe: 'Glory Be',
      fatima: 'Fatima Prayer',
      closingPompeian: 'Closing Prayer (Pompeian Version)',
      subTuum: 'Under Thy Protection',
      tripleInvocation: 'Threefold Pompeian Invocation',
    },
    prayerTexts: {
      signOfCross: 'In the name of the Father, and of the Son, and of the Holy Spirit. Amen.',
      salveRegina:
        'Hail, Holy Queen, Mother of mercy, our life, our sweetness, and our hope. To thee do we cry, poor banished children of Eve. To thee do we send up our sighs, mourning and weeping in this valley of tears. Turn then, most gracious advocate, thine eyes of mercy toward us, and after this our exile, show unto us the blessed fruit of thy womb, Jesus. O clement, O loving, O sweet Virgin Mary.',
      creed:
        'I believe in God, the Father Almighty, Creator of heaven and earth, and in Jesus Christ, His only Son, our Lord, who was conceived by the Holy Spirit, born of the Virgin Mary, suffered under Pontius Pilate, was crucified, died and was buried; He descended into hell; on the third day He rose again from the dead; He ascended into heaven, and is seated at the right hand of God the Father Almighty; from there He will come to judge the living and the dead. I believe in the Holy Spirit, the holy catholic Church, the communion of saints, the forgiveness of sins, the resurrection of the body, and life everlasting. Amen.',
      ourFather:
        'Our Father, who art in heaven, hallowed be Thy name; Thy kingdom come; Thy will be done on earth as it is in heaven. Give us this day our daily bread; and forgive us our trespasses as we forgive those who trespass against us; and lead us not into temptation, but deliver us from evil. Amen.',
      hailMary:
        'Hail Mary, full of grace, the Lord is with thee; blessed art thou among women, and blessed is the fruit of thy womb, Jesus. Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen.',
      gloryBe:
        'Glory be to the Father, and to the Son, and to the Holy Spirit, as it was in the beginning, is now, and ever shall be, world without end. Amen.',
      fatima:
        'O my Jesus, forgive us our sins, save us from the fires of hell, lead all souls to heaven, especially those most in need of Thy mercy.',
      subTuum:
        'We fly to thy patronage, O holy Mother of God; despise not our petitions in our necessities, but deliver us always from all dangers, O glorious and blessed Virgin.',
      pompeianPetitionTitle: 'Closing Prayer — Petition Phase (Days 1–27)',
      pompeianPetitionText:
        'O Merciful Virgin of the Rosary of Pompeii, with humble trust I place my intention in your maternal hands during this Novena. Remember all who have sought your intercession through the Rosary and received consolation. Look kindly upon my need, present it before your Son Jesus Christ, and obtain for me peace, steadfast faith, and the grace I ask according to God’s holy will. Amen.',
      pompeianThanksgivingTitle: 'Closing Prayer — Thanksgiving Phase (Days 28–54)',
      pompeianThanksgivingText:
        'O Queen of the Most Holy Rosary of Pompeii, full of grace and maternal love, receive my heartfelt gratitude for every blessing bestowed through your intercession. I consecrate my days to gratitude and pledge to make devotion to the Rosary known. Bless me, my family, and all who turn to you, that we may grow ever closer to Jesus. Amen.',
      tripleInvocationText: 'Queen of the Most Holy Rosary, pray for us!',
    },
    prayerModes: {
      label: 'Prayer texts',
      rosary: 'Rosary',
      chaplet: 'Divine Mercy Chaplet',
    },
    chaplet: {
      name: 'Chaplet of Divine Mercy',
      subtitle: 'Prayer revealed to St. Faustina Kowalska by Our Lord (Diary 476)',
      beadKinds: {
        cross: 'Cross (Opening)',
        'large-intro': 'Large Bead (Our Father)',
        'small-intro': 'Small Beads (Hail Mary / Creed / Act of Trust)',
        'large-mystery': 'Large Bead (Eternal Father)',
        'small-decade': 'Small Bead (For the sake of His Passion)',
      },
      titles: {
        cross: 'Sign of the Cross & Opening Prayer',
        crossCompact: 'Sign of the Cross & Eternal Father',
        ourFatherIntro: 'Our Father (Chaplet Introduction)',
        smallIntro: [
          'Hail Mary (Chaplet Introduction)',
          'The Apostles’ Creed',
          'Invocation — O Blood and Water',
        ],
        eternalFather: 'Eternal Father',
        sorrowfulPassion: 'For the sake of His sorrowful Passion',
        closingTitle: 'Closing of the Chaplet of Divine Mercy',
        closingButton: 'Chaplet Closing',
        tripleHolyGod: 'Threefold “Holy God” Invocation',
      },
      texts: {
        opening:
          'You expired, Jesus, but the source of life gushed forth for souls, and the ocean of mercy opened up for the whole world. O Fount of Life, unfathomable Divine Mercy, envelop the whole world and empty Yourself out upon us.',
        bloodAndWater:
          'O Blood and Water, which gushed forth from the Heart of Jesus as a fount of mercy for us, I trust in You!',
        eternalFather:
          'Eternal Father, I offer You the Body and Blood, Soul and Divinity of Your Dearly Beloved Son, Our Lord, Jesus Christ, in atonement for our sins and those of the whole world.',
        sorrowfulPassion:
          'For the sake of His sorrowful Passion, have mercy on us and on the whole world.',
        holyGod:
          'Holy God, Holy Mighty One, Holy Immortal One, have mercy on us and on the whole world.',
        closingOptional:
          'Eternal God, in whom mercy is endless and the treasury of compassion inexhaustible, look kindly upon us and increase Your mercy in us, that in difficult moments we might not despair nor become despondent, but with great confidence submit ourselves to Your holy will, which is Love and Mercy itself. Amen.',
        jesusITrust: 'Jesus, I trust in You!',
      },
      decades: [
        {
          number: 1,
          title: 'Offering of the Passion — Fount of Mercy',
          fruit: 'Trust in God’s unfathomable mercy',
          scripture: 'John 19:34',
          reflection:
            'From the pierced Heart of Jesus flows an inexhaustible fount of grace and forgiveness.',
        },
        {
          number: 2,
          title: 'Atonement for our sins and the whole world',
          fruit: 'Contrition of heart and sincere renewal',
          scripture: 'Diary 476',
          reflection:
            'We offer the Eternal Father the merits of His beloved Son, asking for healing and peace.',
        },
        {
          number: 3,
          title: 'Prayer for the dying and sinners',
          fruit: 'Compassion for the salvation of every soul',
          scripture: 'Diary 811',
          reflection:
            'We unite ourselves in spirit with the dying, pleading for God’s merciful embrace.',
        },
        {
          number: 4,
          title: 'Mercy for the Church, families, and the suffering',
          fruit: 'Active charity and works of mercy',
          scripture: 'Diary 1209',
          reflection:
            'We entrust the sick, the lonely, our families, and all who carry heavy burdens to the Lord.',
        },
        {
          number: 5,
          title: 'Total Surrender — “Jesus, I trust in You”',
          fruit: 'Serenity of soul and abandonment to God’s will',
          scripture: 'Diary 1541',
          reflection:
            'In trial and in joy we place our entire lives into the hands of Love and Mercy itself.',
        },
      ],
    },
    mysteries: {
      joyful: [
        {
          number: 1,
          title: 'The Annunciation',
          fruit: 'Humility and openness to God’s will',
          scripture: 'Luke 1:26–38',
          reflection: 'Mary receives the messenger’s word in quiet surrender and consents to bear the Savior.',
        },
        {
          number: 2,
          title: 'The Visitation',
          fruit: 'Love of neighbor and joyful service',
          scripture: 'Luke 1:39–56',
          reflection: 'Mary journeys swiftly into the hill country to bring Christ’s joy and help to Elizabeth.',
        },
        {
          number: 3,
          title: 'The Nativity of Our Lord',
          fruit: 'Poverty of spirit and gratitude',
          scripture: 'Luke 2:1–20',
          reflection: 'In the stillness of Bethlehem, the Word becomes flesh and brings peace to humanity.',
        },
        {
          number: 4,
          title: 'The Presentation in the Temple',
          fruit: 'Obedience and purity of heart',
          scripture: 'Luke 2:22–38',
          reflection: 'Mary and Joseph offer Jesus to the Father, and Simeon recognizes the Light of the nations.',
        },
        {
          number: 5,
          title: 'The Finding of Jesus in the Temple',
          fruit: 'Perseverance in seeking God',
          scripture: 'Luke 2:41–52',
          reflection: 'After three days of searching, Jesus is found listening and teaching in His Father’s house.',
        },
      ],
      luminous: [
        {
          number: 1,
          title: 'The Baptism in the Jordan',
          fruit: 'Fidelity to baptismal grace',
          scripture: 'Matthew 3:13–17',
          reflection: 'The heavens open above the Jordan and the Father proclaims His beloved Son.',
        },
        {
          number: 2,
          title: 'The Wedding at Cana',
          fruit: 'Trust in Mary’s intercession',
          scripture: 'John 2:1–12',
          reflection: 'At Mary’s gentle word, Jesus turns water into wine, revealing the abundance of grace.',
        },
        {
          number: 3,
          title: 'The Proclamation of the Kingdom',
          fruit: 'Conversion of heart and courage',
          scripture: 'Mark 1:14–15',
          reflection: 'Jesus calls every heart to turn away from fear and welcome the Good News.',
        },
        {
          number: 4,
          title: 'The Transfiguration',
          fruit: 'Contemplation and listening to Christ',
          scripture: 'Luke 9:28–36',
          reflection: 'Radiant in glory on Mount Tabor, Christ strengthens His disciples for the way ahead.',
        },
        {
          number: 5,
          title: 'The Institution of the Eucharist',
          fruit: 'Reverence for the Blessed Sacrament',
          scripture: 'Matthew 26:26–29',
          reflection: 'Under bread and wine, Christ gives Himself completely as the food of eternal life.',
        },
      ],
      sorrowful: [
        {
          number: 1,
          title: 'The Agony in the Garden',
          fruit: 'Contrition and conformity to God’s will',
          scripture: 'Luke 22:39–46',
          reflection: 'In the stillness of Gethsemane, Jesus watches in prayer and surrenders to the Father.',
        },
        {
          number: 2,
          title: 'The Scourging at the Pillar',
          fruit: 'Purity and self-mastery',
          scripture: 'John 19:1',
          reflection: 'The Lord endures suffering in silent dignity for the healing of human weakness.',
        },
        {
          number: 3,
          title: 'The Crowning with Thorns',
          fruit: 'Moral courage and humility',
          scripture: 'Matthew 27:27–31',
          reflection: 'The true King accepts a crown of thorns, teaching quiet strength amid mockery.',
        },
        {
          number: 4,
          title: 'The Carrying of the Cross',
          fruit: 'Patience in daily trials',
          scripture: 'John 19:17',
          reflection: 'Walking the road to Calvary, Christ unites His strength with every burdened heart.',
        },
        {
          number: 5,
          title: 'The Crucifixion and Death',
          fruit: 'Selfless love and forgiveness',
          scripture: 'John 19:25–37',
          reflection: 'From the cross Jesus entrusts Mary to us as our Mother and gives His life in love.',
        },
      ],
      glorious: [
        {
          number: 1,
          title: 'The Resurrection',
          fruit: 'Living faith and Easter hope',
          scripture: 'Matthew 28:1–10',
          reflection: 'The empty tomb announces the victory of divine love over darkness and death.',
        },
        {
          number: 2,
          title: 'The Ascension',
          fruit: 'Desire for heaven and faithful witness',
          scripture: 'Acts 1:9–11',
          reflection: 'Christ ascends to the Father, preparing a dwelling place and sending His disciples forth.',
        },
        {
          number: 3,
          title: 'The Descent of the Holy Spirit',
          fruit: 'Wisdom and apostolic zeal',
          scripture: 'Acts 2:1–13',
          reflection: 'Gathered in prayer with Mary, the disciples receive the fire and peace of the Spirit.',
        },
        {
          number: 4,
          title: 'The Assumption of Mary',
          fruit: 'Grace of final perseverance',
          scripture: 'Revelation 12:1',
          reflection: 'Mary is taken body and soul into heavenly glory as a living sign of eternal hope.',
        },
        {
          number: 5,
          title: 'The Coronation of Mary',
          fruit: 'Devotion and trust in Our Lady',
          scripture: 'Revelation 12:1–5',
          reflection: 'Crowned Queen of Heaven and Earth, Mary intercedes unceasingly for all her children.',
        },
      ],
    },
    controls: {
      prevBead: 'Previous bead',
      nextBead: 'Next bead',
      resetDecade: 'Restart',
      decadeOfFive: 'Mystery',
      beadProgress: 'Bead',
      markPartDone: 'Save part in Novena',
      partDone: 'Part saved for today',
      openClosingPrayer: 'Closing prayer',
      backToBeads: 'Back to beads',
      invocationTap: 'Pray invocation',
      fruitLabel: 'Fruit of the mystery',
      legendTitle: 'Letter Code Legend',
      clickBeadHint: 'Click any bead on the diagram to pray it or customize its letter label in the editor.',
    },
    tts: {
      title: 'AI TTS Narrator',
      play: 'Recite aloud',
      pause: 'Pause',
      resume: 'Resume',
      stop: 'Stop',
      speaking: 'Reciting prayer…',
      paused: 'Paused',
      autoAdvance: 'Auto-advance beads',
      settings: 'Voice & speed',
      modeLabel: 'Voice engine',
      modeAuto: 'Auto',
      modeOnline: 'AI Online',
      modeOffline: 'Offline',
      voiceLabel: 'Voice',
      voiceAutoOption: 'Best voice for language',
      rateLabel: 'Speed',
      onlineTag: 'AI Online',
      offlineTag: 'Offline',
      unsupported: 'Speech synthesis is not supported in this browser.',
      noKeyHint: 'Free voice narrator (Neural Online & local Offline — no API key required).',
    },
    editor: {
      title: 'Bead Color & Letter Label Editor',
      subtitle: 'Customize the color of the cross, large beads, and small beads, and edit letter codes on any bead.',
      colorsHeading: 'Rosary Element Colors',
      crossColor: 'Cross color',
      largeBeadColor: 'Large beads color',
      smallBeadColor: 'Small beads color',
      cordColor: 'Cord / chain color',
      resetColors: 'Reset version palette',
      labelsByKindHeading: 'Default Letters by Bead Type',
      selectedBeadHeading: 'Selected Element (Color & Letter)',
      selectedBeadEmpty: 'Click the cross or any individual bead on the diagram to customize its color (including transparent) and letter label.',
      selectedBeadColorLabel: 'Element color',
      selectedBeadLetterLabel: 'Letter designation',
      selectedBeadTitleLabel: 'Element title / name',
      selectedBeadTitlePlaceholder: 'Default prayer title…',
      selectedBeadDescLabel: 'Element description / prayer note',
      selectedBeadDescPlaceholder: 'Enter a custom description, intention, or prayer text for this cross or bead…',
      clearSingleDesc: 'Default description',
      variantScopeLabel: 'Independent variant editing',
      resetVariantAll: 'Reset this variant',
      transparentLabel: 'Transparent',
      useGroupColor: 'Use group color',
      showLettersAll: 'With letters',
      noLettersAll: 'No letters',
      noLetterSingle: 'No letter',
      customLabelPlaceholder: 'e.g. C, O, H, 1',
      clearSingleLabel: 'Use default',
      resetAllLabels: 'Reset letters',
      keyboardTitle: 'Independent Character Keyboard',
      keyboardShow: 'Keyboard',
      keyboardHide: 'Hide keyboard',
      keyboardTargetLabel: 'Typing into',
      keyboardTargetSelected: 'Selected element',
      keyboardBackspace: 'Backspace',
      keyboardClear: 'Clear',
      keyboardCaseUpper: 'Uppercase',
      keyboardCaseLower: 'Lowercase',
      keyboardNextElement: 'Next',
      keyboardHint: 'Tap letters (up to 2 characters per bead) — works independently of your device keyboard.',
      keyboardAlphabets: {
        pl: 'Polish',
        gr: 'Greek',
        en: 'English',
        la: 'Latin',
      },
      exportHeading: 'Export PDF, SVG & Standalone HTML',
      exportDescription: 'Generate a PDF of all 24 variations with your colors and labels, save the current schematic as SVG, or download a single offline HTML file.',
    },
    gallery: {
      title: 'All 24 Rosary Variations',
      subtitle: '4 layouts × 3 languages × 2 color versions. Every single variation keeps its own independent colors, letters, and element descriptions.',
      useCustomColorsToggle: 'Per-variant custom edits',
      useThemeDefaultsToggle: 'Version default palettes',
      filterAllLayouts: 'All layouts (24)',
      activeLabel: 'Active variant',
      selectVariation: 'Load schematic',
    },
    order: {
      eyebrow: 'Handcrafted to Order',
      title: 'Order Your Self-Designed Beaded Rosary',
      description:
        'You can order a physical, handcrafted beaded rosary made to your own custom design prepared here — with your selected layout, bead and cross colors, and letter markings. Contact us by phone or email to place your order:',
      phoneLabel: 'Order by Phone',
      emailLabel: 'Order by Email',
      emailSubject: 'Custom Beaded Rosary Order — Rosarium',
    },
    presets: {
      heading: 'Export, Import & Reset All 24 Variations',
      description: 'Export all 24 variations or the active one (colors, transparency, letters, and descriptions) as JSON, import a saved file, or restore all 24 variations to defaults.',
      exportAllJson: 'Export all 24 (JSON)',
      exportCurrentJson: 'Export this variant (JSON)',
      importJson: 'Import settings (JSON)',
      resetAllDefaults: 'Restore all 24 variants to defaults',
      resetAllConfirmTitle: 'Reset colors, letters, and descriptions across all 24 variants back to default settings?',
      resetAllConfirmYes: 'Yes, restore all',
      resetAllConfirmCancel: 'Cancel',
      resetAllDoneNotice: 'All 24 rosary variations have been restored to their default settings.',
      importSuccessSingle: 'Imported variant settings from JSON file.',
      importSuccessAll: 'Imported visualization settings from JSON file',
      importError: 'Could not read file — please choose a valid JSON preset exported from Rosarium.',
      exportSuccessNotice: 'Exported JSON visualization preset file.',
      restoreVariantDefault: 'Default',
      restoreVariantProposed: 'Proposed',
      restoredVariantDefaultNotice: 'Restored default settings for variant',
      restoredVariantProposedNotice: 'Restored proposed version for variant',
      openProposedHint: 'Load proposed visualization JSON file',
    },
    proposed: {
      title: 'Proposed Visualization',
      subtitle: 'Dedicated showcase section for your curated color, letter, and description preset loaded from an exported JSON file.',
      emptyHeading: 'Ready for Your Proposed Visualization',
      emptyBody: 'Export your colors, letters, and descriptions as a JSON file and share it in a follow-up prompt to embed it here permanently — or load an exported JSON file right now to preview it immediately.',
      sourceBuiltIn: 'Built-in proposed preset',
      sourceImported: 'Loaded locally from JSON file',
      loadFileButton: 'Load proposed JSON file',
      exportCurrentToPrepareButton: 'Export current settings (JSON)',
      saveCurrentAsPreviewButton: 'Use current edits as preview',
      openEditorButton: 'Open Editor',
      applyAllButton: 'Apply proposal to app',
      applyCurrentOnlyButton: 'Apply this variant only',
      appliedNotice: 'Proposed visualization applied to your workspace.',
      clearLocalPreviewButton: 'Clear local preview',
      variantsIncludedLabel: 'Variants included in proposal',
      activeColorsTitle: 'Colors & letters in this variant',
      customNotesTitle: 'Custom element notes',
    },
    silence: {
      title: 'Mysteries of Silence — 33 Minutes of Contemplation',
      subtitle: '33 minutes of prayer commemorating the 33 years of Jesus’ life: 30 years of preparation for His Mission and 3 years of public ministry.',
      durationNote: 'Exactly 33:00 (3 min cross = 3 yrs ministry + 59 beads + junction = 60 × 30 s = 30:00)',
      start: 'Start 33 min',
      pause: 'Pause',
      resume: 'Resume',
      reset: 'Reset timer',
      remaining: 'Remaining',
      elapsed: 'Elapsed',
      bellOn: 'Bell enabled',
      bellOff: 'Bell muted',
      completedNotice: 'Exactly 33:00 of the Mysteries of Silence completed (3 years of ministry and 30 years of Jesus’ preparation for His Mission). You may record this part in your Pompeian Novena.',
      guidance: 'We are in the middle of time: each 30 seconds (half a minute) across 59 beads plus the repeated large junction bead (60 × 30 s = exactly 30:00 — half an hour) recalls Jesus’ 30 years of preparation for His Mission in Nazareth, while 3 minutes at the Cross (180 seconds — like 180°, half of a 360° circle) recalls His 3 years of public ministry (exactly 33:00 in total). In “Silence” mode a gentle tone sounds only at the start and end.',
    },
    novena: {
      title: 'Pompeian Novena — 54 Days',
      subtitle: 'Day-by-day countdown with automatic switch from Petition (Days 1–27) to Thanksgiving (Days 28–54) and closing prayers.',
      dayLabel: 'Day',
      ofDays: 'of 54',
      petitionPhase: 'Petition Phase',
      thanksgivingPhase: 'Thanksgiving Phase',
      petitionRange: 'Days 1–27 · Supplication',
      thanksgivingRange: 'Days 28–54 · Gratitude',
      daysRemainingTotal: 'Total days remaining',
      daysRemainingPhase: 'Days left in phase',
      startDateLabel: 'Novena start date',
      syncDateButton: 'Sync day from date',
      intentionLabel: 'Your Novena intention',
      intentionPlaceholder: 'Write the single intention for which you are praying this 54-day Pompeian Novena...',
      dailyPartsTitle: 'Five Parts for Selected Day',
      prayNow: 'Open',
      completeDay: 'Mark day complete',
      dayCompleted: 'Day completed',
      nextDay: 'Next day',
      prevDay: 'Previous day',
      closingPrayerSection: 'Pompeian Closing Prayer',
      autoPhaseNote: 'The closing prayer switches automatically on Day 28 from Petition to Thanksgiving.',
      resetNovena: 'Start new Novena',
    },
  },

  la: {
    langName: 'Latina',
    langShort: 'LA',
    nav: {
      diagram: 'Schema',
      editor: 'Editor',
      gallery: 'XXIV Formae',
      proposed: 'Proposita',
      novena: 'Novena LIV',
    },
    toolbar: {
      layoutLabel: 'Dispositio',
      languageLabel: 'Lingua',
      themeLabel: 'Colores',
      variationCounter: 'Forma',
      downloadPdf: 'Serva PDF (XXIV formae)',
      generatingPdf: 'Creatio PDF',
      downloadHtml: 'Serva HTML',
      downloadSvg: 'Serva SVG',
    },
    layouts: {
      'linear-decade': {
        short: '1. Linea Recta',
        title: 'Typus I: Linea Recta',
        subtitle: 'Crux, introductio et una decas in linea recta dispositae',
      },
      'circle-decade': {
        short: '2. Circulus (I Decas)',
        title: 'Typus II: Introductio in Linea et Decas in Circulo',
        subtitle: 'Crux et introductio in linea recta, deinde una decas in circulo',
      },
      'circle-full': {
        short: '3. Circulus (V Decades)',
        title: 'Typus III: Circulus Plenus V Decadum',
        subtitle: 'Introductio in linea recta cum cruce, deinde circulus LIV globulorum (L minorum et IV maiorum)',
      },
      'cross-ten': {
        short: '4. Crux + X',
        title: 'Typus IV: Crux et X Globuli',
        subtitle: 'Rosarium breve — sola crux et decem globuli in circulo',
      },
    },
    themes: {
      alabaster: {
        short: 'Clara (Membrana)',
        title: 'Forma I: Alabastrum et Lapis Lazuli',
      },
      nocturnal: {
        short: 'Nocturna (Onyx)',
        title: 'Forma II: Onyx Nocturnus et Aurum',
      },
    },
    parts: {
      joyful: {
        name: 'Mysteria Gaudiosa',
        short: 'Gaudiosa',
        subtitle: 'Mysteria Incarnationis et infantiae Domini',
      },
      silence: {
        name: 'Mysteria Silentii',
        short: 'Silentium (XXXIII min)',
        subtitle: 'Exacte XXXIII:00: III min crux (III anni) + LIX grana et coniunctio (LX × XXX s = XXX:00 · XXX anni)',
      },
      luminous: {
        name: 'Mysteria Lucis',
        short: 'Lucis',
        subtitle: 'Mysteria vitae publicae Christi',
      },
      sorrowful: {
        name: 'Mysteria Dolorosa',
        short: 'Dolorosa',
        subtitle: 'Mysteria Passionis et Crucis Domini',
      },
      glorious: {
        name: 'Mysteria Gloriosa',
        short: 'Gloriosa',
        subtitle: 'Mysteria Resurrectionis et gloriae caelestis',
      },
    },
    beadKinds: {
      cross: 'Crux',
      'large-intro': 'Globulus Maior (Introductio)',
      'small-intro': 'Globulus Minor (Introductio)',
      'large-mystery': 'Globulus Maior (Mysterium)',
      'small-decade': 'Globulus Minor (Decas)',
    },
    prayerTitles: {
      creed: 'Signum Crucis, Salve Regina et Symbolum Apostolorum',
      ourFatherIntro: 'Pater Noster (Introductio)',
      hailMaryIntro: [
        'Ave Maria — pro incremento Fidei',
        'Ave Maria — pro incremento Spei',
        'Ave Maria — pro incremento Caritatis',
      ],
      mysteryOurFather: 'Enuntiatio Mysterii et Pater Noster',
      hailMaryDecade: 'Ave Maria',
      gloryBe: 'Gloria Patri',
      fatima: 'Oratio Fatimae',
      closingPompeian: 'Oratio Finalis (Modus Pompeianus)',
      subTuum: 'Sub Tuum Praesidium',
      tripleInvocation: 'Invocatio Triplex Pompeiana',
    },
    prayerTexts: {
      signOfCross: 'In nomine Patris, et Filii, et Spiritus Sancti. Amen.',
      salveRegina:
        'Salve, Regina, Mater misericordiae, vita, dulcedo, et spes nostra, salve. Ad te clamamus, exsules filii Hevae. Ad te suspiramus, gementes et flentes in hac lacrimarum valle. Eia, ergo, advocata nostra, illos tuos misericordes oculos ad nos converte. Et Iesum, benedictum fructum ventris tui, nobis post hoc exsilium ostende. O clemens, O pia, O dulcis Virgo Maria.',
      creed:
        'Credo in Deum Patrem omnipotentem, Creatorem caeli et terrae. Et in Iesum Christum, Filium eius unicum, Dominum nostrum, qui conceptus est de Spiritu Sancto, natus ex Maria Virgine, passus sub Pontio Pilato, crucifixus, mortuus, et sepultus, descendit ad inferos, tertia die resurrexit a mortuis, ascendit ad caelos, sedet ad dexteram Dei Patris omnipotentis, inde venturus est iudicare vivos et mortuos. Credo in Spiritum Sanctum, sanctam Ecclesiam catholicam, sanctorum communionem, remissionem peccatorum, carnis resurrectionem, vitam aeternam. Amen.',
      ourFather:
        'Pater noster, qui es in caelis, sanctificetur nomen tuum. Adveniat regnum tuum. Fiat voluntas tua, sicut in caelo et in terra. Panem nostrum quotidianum da nobis hodie, et dimitte nobis debita nostra sicut et nos dimittimus debitoribus nostris. Et ne nos inducas in tentationem, sed libera nos a malo. Amen.',
      hailMary:
        'Ave Maria, gratia plena, Dominus tecum. Benedicta tu in mulieribus, et benedictus fructus ventris tui, Iesus. Sancta Maria, Mater Dei, ora pro nobis peccatoribus, nunc, et in hora mortis nostrae. Amen.',
      gloryBe:
        'Gloria Patri, et Filio, et Spiritui Sancto. Sicut erat in principio, et nunc, et semper, et in saecula saeculorum. Amen.',
      fatima:
        'O mi Iesu, dimitte nobis debita nostra, libera nos ab igne inferni, conduc in caelum omnes animas, praesertim illas quae maxime indigent misericordia tua.',
      subTuum:
        'Sub tuum praesidium confugimus, Sancta Dei Genetrix; nostras deprecationes ne despicias in necessitatibus, sed a periculis cunctis libera nos semper, Virgo gloriosa et benedicta.',
      pompeianPetitionTitle: 'Oratio Finalis — Pars Supplicationis (Dies I–XXVII)',
      pompeianPetitionText:
        'O misericors Virgo a Rosario Pompeiana, humili fiducia intentionem meam in hac Novena tibi commendo. Memento omnium qui per Rosarium auxilium tuum imploraverunt. Respice benigne ad necessitatem meam, offer eam Filio tuo Iesu Christo, et impetra mihi pacem cordis, firmitatem fidei et gratiam secundum voluntatem Dei. Amen.',
      pompeianThanksgivingTitle: 'Oratio Finalis — Pars Gratiarum Actionis (Dies XXVIII–LIV)',
      pompeianThanksgivingText:
        'O Regina Sacratissimi Rosarii Pompeiana, plena caritate et gratia, accipe gratias cordis mei pro omnibus beneficiis per intercessionem tuam acceptis. Vitam meam gratitudini devoveo et devotionem Rosarii fideliter propagare cupio. Benedic mihi, familiae meae et omnibus te invocantibus. Amen.',
      tripleInvocationText: 'Regina Sacratissimi Rosarii, ora pro nobis!',
    },
    prayerModes: {
      label: 'Modus orationis',
      rosary: 'Rosarium',
      chaplet: 'Corona Misericordiae',
    },
    chaplet: {
      name: 'Corona Divinae Misericordiae',
      subtitle: 'Oratio Sanctae Faustinae Kowalska a Domino revelata (Diarium 476)',
      beadKinds: {
        cross: 'Crux (Initium)',
        'large-intro': 'Globulus Maior (Pater Noster)',
        'small-intro': 'Globuli Minores (Ave / Credo / Fiducia)',
        'large-mystery': 'Globulus Maior (Pater Aeterne)',
        'small-decade': 'Globulus Minor (Pro dolorosa Passione)',
      },
      titles: {
        cross: 'Signum Crucis et Oratio Initialis',
        crossCompact: 'Signum Crucis et Pater Aeterne',
        ourFatherIntro: 'Pater Noster (Introductio Coronae)',
        smallIntro: [
          'Ave Maria (Introductio Coronae)',
          'Symbolum Apostolorum — Credo',
          'Invocatio — O Sanguis et Aqua',
        ],
        eternalFather: 'Pater Aeterne',
        sorrowfulPassion: 'Pro dolorosa Eius Passione',
        closingTitle: 'Oratio Finalis Coronae Divinae Misericordiae',
        closingButton: 'Oratio Finalis',
        tripleHolyGod: 'Triplex Invocatio „Sanctus Deus”',
      },
      texts: {
        opening:
          'Exspirasti, Iesu, sed fons vitae emanavit animabus et pelagus misericordiae apertum est toti mundo. O Fons Vitae, imperscrutabilis Divina Misericordia, amplectere totum mundum et effunde Te super nos.',
        bloodAndWater:
          'O Sanguis et Aqua, qui ex Corde Iesu tamquam fons misericordiae pro nobis emanastis, in Te confido!',
        eternalFather:
          'Pater Aeterne, offero Tibi Corpus et Sanguinem, Animam et Divinitatem dilectissimi Filii Tui, Domini nostri Iesu Christi, in propitiatione pro peccatis nostris et totius mundi.',
        sorrowfulPassion:
          'Pro dolorosa Eius Passione, miserere nobis et totius mundi.',
        holyGod:
          'Sanctus Deus, Sanctus Fortis, Sanctus Immortalis, miserere nobis et totius mundi.',
        closingOptional:
          'Deus Aeterne, in quo misericordia est infinita et thesaurus compassionis inexhaustus, respice benignus in nos et multiplica in nobis misericordiam Tuam, ut in momentis difficilibus non desperemus neque deficiamus, sed cum magna fiducia nos subdamus sanctae voluntati Tuae, quae est Amor et ipsa Misericordia. Amen.',
        jesusITrust: 'Iesu, in Te confido!',
      },
      decades: [
        {
          number: 1,
          title: 'Oblatio Passionis — Fons Misericordiae',
          fruit: 'Fiducia in infinitam misericordiam Dei',
          scripture: 'Io 19, 34',
          reflection:
            'Ex aperto Corde Iesu fons gratiae et veniae pro omni anima profluit.',
        },
        {
          number: 2,
          title: 'Propitiatio pro peccatis nostris et totius mundi',
          fruit: 'Contritio cordis et vera conversio',
          scripture: 'Diarium 476',
          reflection:
            'Patri Aeterno merita dilectissimi Filii offerimus, pacem et puritatem implorantes.',
        },
        {
          number: 3,
          title: 'Oratio pro morientibus et peccatoribus',
          fruit: 'Zelus pro salute omnium animarum',
          scripture: 'Diarium 811',
          reflection:
            'Pro morientibus supplicamus, ut misericordia Domini eos in pace suscipiat.',
        },
        {
          number: 4,
          title: 'Misericordia pro Ecclesia, familiis et dolentibus',
          fruit: 'Caritas operosa et opera misericordiae',
          scripture: 'Diarium 1209',
          reflection:
            'Aegrotos, afflictos, familias nostras et universam Ecclesiam Domino commendamus.',
        },
        {
          number: 5,
          title: 'Plena Fiducia — „Iesu, in Te confido”',
          fruit: 'Pax animi et plena submissio voluntati Dei',
          scripture: 'Diarium 1541',
          reflection:
            'In omnibus vitae momentis nos ipsos Amori et ipsi Misericordiae committimus.',
        },
      ],
    },
    mysteries: {
      joyful: [
        {
          number: 1,
          title: 'Annuntiatio Beatae Mariae Virginis',
          fruit: 'Humilitas et oboedientia',
          scripture: 'Lc 1, 26–38',
          reflection: 'Maria Verbum Dei humiliter accipit et voluntati Patris plene consentit.',
        },
        {
          number: 2,
          title: 'Visitatio Beatae Mariae Virginis',
          fruit: 'Caritas erga proximum',
          scripture: 'Lc 1, 39–56',
          reflection: 'Maria cum festinatione ad Elisabeth pergit, gaudium Salvatoris ferens.',
        },
        {
          number: 3,
          title: 'Nativitas Domini Nostri Iesu Christi',
          fruit: 'Paupertas spiritus',
          scripture: 'Lc 2, 1–20',
          reflection: 'In silentio noctis Bethlehem Verbum caro factum est et pacem mundo attulit.',
        },
        {
          number: 4,
          title: 'Praesentatio Iesu in Templo',
          fruit: 'Puritas cordis et oboedientia',
          scripture: 'Lc 2, 22–38',
          reflection: 'Parentes Puerum Deo offerunt et Simeon Lumen gentium agnoscit.',
        },
        {
          number: 5,
          title: 'Inventio Iesu in Templo',
          fruit: 'Studium quaerendi Deum',
          scripture: 'Lc 2, 41–52',
          reflection: 'Post triduum Iesus in domo Patris sui docens et audiens invenitur.',
        },
      ],
      luminous: [
        {
          number: 1,
          title: 'Baptisma Iesu in Iordane',
          fruit: 'Fidelitas gratiae baptismali',
          scripture: 'Mt 3, 13–17',
          reflection: 'Caeli aperiuntur et vox Patris Filium dilectum manifestat.',
        },
        {
          number: 2,
          title: 'Autorevelatio in nuptiis Canensibus',
          fruit: 'Fiducia in intercessionem Mariae',
          scripture: 'Io 2, 1–12',
          reflection: 'Ad preces Matris Iesus aquam in vinum convertit.',
        },
        {
          number: 3,
          title: 'Proclamatio Regni Dei',
          fruit: 'Conversio cordis',
          scripture: 'Mc 1, 14–15',
          reflection: 'Christus omnes ad paenitentiam et fidem Evangelii vocat.',
        },
        {
          number: 4,
          title: 'Transfiguratio Domini',
          fruit: 'Contemplatio gloriae Christi',
          scripture: 'Lc 9, 28–36',
          reflection: 'In monte Tabor discipuli splendorem Filii Dei intuentur.',
        },
        {
          number: 5,
          title: 'Institutio Eucharistiae',
          fruit: 'Amor erga Sanctissimum Sacramentum',
          scripture: 'Mt 26, 26–29',
          reflection: 'Sub speciebus panis et vini Christus se ipsum in cibum vitae aeternae tradit.',
        },
      ],
      sorrowful: [
        {
          number: 1,
          title: 'Agonia Iesu in Horto Gethsemani',
          fruit: 'Contritio et conformitas voluntati Dei',
          scripture: 'Lc 22, 39–46',
          reflection: 'In solitudine horti Iesus vigilat et se totum Patri commendat.',
        },
        {
          number: 2,
          title: 'Flagellatio Domini',
          fruit: 'Castitas et temperantia',
          scripture: 'Io 19, 1',
          reflection: 'Salvator dolores patienter sustinet pro humana infirmitate.',
        },
        {
          number: 3,
          title: 'Coronatio Spinis',
          fruit: 'Fortitudo in veritate',
          scripture: 'Mt 27, 27–31',
          reflection: 'Rex verus coronam spineam accipit, humilitatem docens.',
        },
        {
          number: 4,
          title: 'Baiulatio Crucis',
          fruit: 'Patientia in tribulationibus',
          scripture: 'Io 19, 17',
          reflection: 'In via Calvariae Christus omnes crucem portantes confirmat.',
        },
        {
          number: 5,
          title: 'Crucifixio et Mors Domini',
          fruit: 'Caritas usque in finem',
          scripture: 'Io 19, 25–37',
          reflection: 'E cruce Iesus Mariam Matrem nobis tradit et vitam suam pro mundo offert.',
        },
      ],
      glorious: [
        {
          number: 1,
          title: 'Resurrectio Domini',
          fruit: 'Fides viva et spes paschalis',
          scripture: 'Mt 28, 1–10',
          reflection: 'Sepulcrum vacuum victoriam amoris super tenebras nuntiat.',
        },
        {
          number: 2,
          title: 'Ascensio Domini in Caelum',
          fruit: 'Desiderium caelestium',
          scripture: 'Act 1, 9–11',
          reflection: 'Christus ad Patrem ascendit et discipulos in mundum mittit.',
        },
        {
          number: 3,
          title: 'Descensus Spiritus Sancti',
          fruit: 'Sapientia et zelus apostolicus',
          scripture: 'Act 2, 1–13',
          reflection: 'Cum Maria orantes virtutem Spiritus Paraclitus accipiunt.',
        },
        {
          number: 4,
          title: 'Assumptio Beatae Mariae Virginis',
          fruit: 'Perseverantia finalis',
          scripture: 'Ap 12, 1',
          reflection: 'Maria corpore et anima in gloriam caelestem assumitur.',
        },
        {
          number: 5,
          title: 'Coronatio Beatae Mariae Virginis',
          fruit: 'Fiducia filialis in Reginam Rosarii',
          scripture: 'Ap 12, 1–5',
          reflection: 'Regina caeli et terrae pro Ecclesia et familiis perpetuo intercedit.',
        },
      ],
    },
    controls: {
      prevBead: 'Globulus prior',
      nextBead: 'Globulus sequens',
      resetDecade: 'Ab initio',
      decadeOfFive: 'Mysterium',
      beadProgress: 'Globulus',
      markPartDone: 'Serva partem in Novena',
      partDone: 'Pars hodie servata',
      openClosingPrayer: 'Oratio finalis',
      backToBeads: 'Redi ad globulos',
      invocationTap: 'Recita invocationem',
      fruitLabel: 'Fructus mysterii',
      legendTitle: 'Index Litterarum',
      clickBeadHint: 'Elige quemvis globulum in schemate ut ores vel litteram eius mutes.',
    },
    tts: {
      title: 'Lector Vocalis AI TTS',
      play: 'Recita voce',
      pause: 'Intermitte',
      resume: 'Perge',
      stop: 'Siste',
      speaking: 'Oratio recitatur…',
      paused: 'Intermissum',
      autoAdvance: 'Continuus cursus',
      settings: 'Vox et rhythmus',
      modeLabel: 'Modus vocis',
      modeAuto: 'Auto',
      modeOnline: 'AI Online',
      modeOffline: 'Offline',
      voiceLabel: 'Vox lectoris',
      voiceAutoOption: 'Optima vox pro lingua',
      rateLabel: 'Rhythmus',
      onlineTag: 'AI Online',
      offlineTag: 'Offline',
      unsupported: 'Synthesim vocis hoc navigatrum non sustinet.',
      noKeyHint: 'Lector gratuitus sine clave API (Online et Offline).',
    },
    editor: {
      title: 'Editor Colorum et Litterarum',
      subtitle: 'Mutare potes colorem crucis, globulorum maiorum et minorum atque litteras singulorum globulorum.',
      colorsHeading: 'Colores Elementorum',
      crossColor: 'Color crucis',
      largeBeadColor: 'Color globulorum maiorum',
      smallBeadColor: 'Color globulorum minorum',
      cordColor: 'Color funiculi',
      resetColors: 'Restitue colores',
      labelsByKindHeading: 'Litterae Secundum Genus',
      selectedBeadHeading: 'Elementum Electum (Color et Littera)',
      selectedBeadEmpty: 'Elige crucem vel quemvis globulum in schemate ut colorem (etiam pellucidum) et litteram mutes.',
      selectedBeadColorLabel: 'Color huius elementi',
      selectedBeadLetterLabel: 'Littera',
      selectedBeadTitleLabel: 'Titulus huius elementi',
      selectedBeadTitlePlaceholder: 'Titulus communis orationis…',
      selectedBeadDescLabel: 'Descriptio / textus huius elementi',
      selectedBeadDescPlaceholder: 'Scribe propriam descriptionem vel intentionem pro hac cruce aut globulo…',
      clearSingleDesc: 'Descriptio communis',
      variantScopeLabel: 'Editio separata formae',
      resetVariantAll: 'Restitue hanc formam',
      transparentLabel: 'Pellucidus',
      useGroupColor: 'Color communis',
      showLettersAll: 'Cum litteris',
      noLettersAll: 'Sine litteris',
      noLetterSingle: 'Sine littera',
      customLabelPlaceholder: 'ex. C, P, A, I',
      clearSingleLabel: 'Usus communis',
      resetAllLabels: 'Restitue litteras',
      keyboardTitle: 'Claviatura Litterarum Separata',
      keyboardShow: 'Claviatura',
      keyboardHide: 'Cela claviaturam',
      keyboardTargetLabel: 'Locus scriptionis',
      keyboardTargetSelected: 'Elementum electum',
      keyboardBackspace: 'Dele',
      keyboardClear: 'Purga',
      keyboardCaseUpper: 'Maiores',
      keyboardCaseLower: 'Minores',
      keyboardNextElement: 'Sequens',
      keyboardHint: 'Elige litteras (usque ad II signa in globulo) — claviatura separata sine systemate.',
      keyboardAlphabets: {
        pl: 'Polonica',
        gr: 'Graeca',
        en: 'Anglica',
        la: 'Latina',
      },
      exportHeading: 'Exportatio PDF, SVG et Fasciculus HTML',
      exportDescription: 'Crea PDF omnium XXIV formarum, serva schema SVG vel deprome totum opus in uno fasciculo HTML.',
    },
    gallery: {
      title: 'XXIV Formae Rosarii',
      subtitle: 'IV dispositiones × III linguae × II colores. Quaeque forma suos proprios colores, litteras et descriptiones servat.',
      useCustomColorsToggle: 'Editiones propriae formarum',
      useThemeDefaultsToggle: 'Colores communes',
      filterAllLayouts: 'Omnes (XXIV)',
      activeLabel: 'Forma activa',
      selectVariation: 'Aperi schema',
    },
    order: {
      eyebrow: 'Opus Manuale',
      title: 'Compara Rosarium e Globulis a Te Compositum',
      description:
        'Rosarium manuale e globulis secundum formam, colores et litteras a te hic electas comparare potes. Ad ordinem mittendum per telephonum vel epistulam electronicam nos adi:',
      phoneLabel: 'Telephonum',
      emailLabel: 'Epistula electronica',
      emailSubject: 'Ordo Rosarii — Rosarium',
    },
    presets: {
      heading: 'Exportatio, Importatio et Restitutio XXIV Formarum',
      description: 'Serva omnes XXIV formas aut formam activam in fasciculo JSON, importa fasciculum servatum vel restitue omnes formas ad initium.',
      exportAllJson: 'Exporta XXIV formas (JSON)',
      exportCurrentJson: 'Exporta hanc formam (JSON)',
      importJson: 'Importa JSON',
      resetAllDefaults: 'Restitue omnes XXIV formas',
      resetAllConfirmTitle: 'Visne restituere colores, litteras et descriptiones omnium XXIV formarum ad statum pristinum?',
      resetAllConfirmYes: 'Ita, restitue omnes',
      resetAllConfirmCancel: 'Abroga',
      resetAllDoneNotice: 'Omnes XXIV formae Rosarii ad statum pristinum restitutae sunt.',
      importSuccessSingle: 'Forma ex fasciculo JSON feliciter importata est.',
      importSuccessAll: 'Formae ex fasciculo JSON feliciter importatae sunt',
      importError: 'Fasciculus JSON invalidus est — elige fasciculum ex Rosarium exportatum.',
      exportSuccessNotice: 'Fasciculus JSON cum coloribus et litteris exportatus est.',
      restoreVariantDefault: 'Pristina',
      restoreVariantProposed: 'Proposita',
      restoredVariantDefaultNotice: 'Status pristinus restitutus est pro forma',
      restoredVariantProposedNotice: 'Forma proposita restituta est pro forma',
      openProposedHint: 'Aperi fasciculum JSON formae propositae',
    },
    proposed: {
      title: 'Forma Proposita',
      subtitle: 'Sectio propria pro forma exemplari colorum, litterarum et descriptionum ex fasciculo JSON.',
      emptyHeading: 'Locus paratus pro Forma Proposita',
      emptyBody: 'Exporta colores et litteras tuas in fasciculo JSON et mitte in proximo nuntio, aut aperi fasciculum JSON hic statim ad inspiciendum.',
      sourceBuiltIn: 'Forma proposita inclusa',
      sourceImported: 'Ex fasciculo JSON locali lecta',
      loadFileButton: 'Aperi fasciculum JSON',
      exportCurrentToPrepareButton: 'Exporta configurationem (JSON)',
      saveCurrentAsPreviewButton: 'Utere editione praesenti',
      openEditorButton: 'Aperi Editorem',
      applyAllButton: 'Adhibe formam propositam',
      applyCurrentOnlyButton: 'Adhibe hanc formam tantum',
      appliedNotice: 'Forma proposita feliciter adhibita est.',
      clearLocalPreviewButton: 'Purga conspectum localem',
      variantsIncludedLabel: 'Formae in propositione inclusae',
      activeColorsTitle: 'Colores et litterae huius formae',
      customNotesTitle: 'Descriptiones propriae',
    },
    silence: {
      title: 'Mysteria Silentii — XXXIII Minutae Contemplationis',
      subtitle: 'Triginta tres minutae orationis in memoriam XXXIII annorum vitae Iesu: XXX anni praeparationis ad Missionem et III anni ministerii publici.',
      durationNote: 'Exacte XXXIII:00 (III min crux = III anni ministerii + LIX grana + coniunctio = LX × XXX s = XXX:00)',
      start: 'Incipe XXXIII min',
      pause: 'Siste',
      resume: 'Perge',
      reset: 'Redde ad initium',
      remaining: 'Reliquum',
      elapsed: 'Transactum',
      bellOn: 'Campanula activa',
      bellOff: 'Campanula silens',
      completedNotice: 'Exacte XXXIII:00 Mysteriorum Silentii completa sunt (III anni ministerii et XXX anni praeparationis Iesu). Serva hanc partem in Novena.',
      guidance: 'In medio temporis sumus: singula XXX secunda (dimidia minuta) in LIX granis et reditu ad granum magnum coniunctionis (LX × XXX s = exacte XXX:00 — dimidia hora) commemorant XXX annos praeparationis Iesu ad Missionem Nazareth, et III minutae in Cruce (CLXXX secunda — ut CLXXX°, dimidium circuli CCCLX°) III annos ministerii publici (exacte XXXIII:00). In modo „Silentium” sonitus auditur tantum in initio et in fine.',
    },
    novena: {
      title: 'Novena Pompeiana — LIV Dies',
      subtitle: 'Numeratio dierum cum transitione automatica inter partem supplicationis (I–XXVII) et gratiarum actionis (XXVIII–LIV).',
      dayLabel: 'Dies',
      ofDays: 'ex LIV',
      petitionPhase: 'Pars Supplicationis',
      thanksgivingPhase: 'Pars Gratiarum Actionis',
      petitionRange: 'Dies I–XXVII · Petitio',
      thanksgivingRange: 'Dies XXVIII–LIV · Gratiarum actio',
      daysRemainingTotal: 'Dies reliqui totius novenae',
      daysRemainingPhase: 'Dies reliqui huius partis',
      startDateLabel: 'Dies initii novenae',
      syncDateButton: 'Computa ex die',
      intentionLabel: 'Intentio tua',
      intentionPlaceholder: 'Scribe intentionem tuam pro Novena Pompeiana...',
      dailyPartsTitle: 'Quinque Partes Diei Electi',
      prayNow: 'Aperi',
      completeDay: 'Signa diem completum',
      dayCompleted: 'Dies completus',
      nextDay: 'Dies sequens',
      prevDay: 'Dies prior',
      closingPrayerSection: 'Oratio Finalis Pompeiana',
      autoPhaseNote: 'Die XXVIII oratio finalis automatice a supplicatione ad gratiarum actionem transit.',
      resetNovena: 'Incipe novam novenam',
    },
  },
};
