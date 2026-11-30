export type Locale = "hi" | "mr" | "kn" | "ml" | "ta" | "bn" | "en";

export const SUPPORTED_LOCALES: Locale[] = [
  "hi",
  "mr",
  "kn",
  "ml",
  "ta",
  "bn",
  "en",
];

export function isSupportedLocale(val: string): val is Locale {
  return (SUPPORTED_LOCALES as string[]).includes(val);
}

export interface LanguageMeta {
  code: Locale;
  native: string;
  english: string;
}

export const LANGUAGE_LIST: LanguageMeta[] = [
  { code: "hi", native: "हिन्दी", english: "Hindi" },
  { code: "mr", native: "मराठी", english: "Marathi" },
  { code: "kn", native: "ಕನ್ನಡ", english: "Kannada" },
  { code: "ml", native: "മലയാളം", english: "Malayalam" },
  { code: "ta", native: "தமிழ்", english: "Tamil" },
  { code: "bn", native: "বাংলা", english: "Bengali" },
  { code: "en", native: "English", english: "English" },
];

export interface TranslationDictionary {
  brand: {
    name: string;
    tagline: string;
  };
  steps: {
    speak: string;
    check: string;
    result: string;
  };
  welcome: {
    headline: string;
    subheadline: string;
    chooseLanguage: string;
    continueBtn: string;
    trustNote: string;
  };
  nav: {
    home: string;
    voice: string;
    history: string;
    profile: string;
  };
  home: {
    greeting: string;
    justSpeakTitle: string;
    justSpeakSub: string;
    startVoiceCta: string;
    intentNewSale: string;
    intentHistory: string;
    intentReceipt: string;
    intentPending: string;
    trySayingTitle: string;
    swipeHint: string;
    speakLink: string;
    cardSaleBadge: string;
    cardSaleQuote: string;
    cardShortfallBadge: string;
    cardShortfallQuote: string;
    cardReceiptBadge: string;
    cardReceiptQuote: string;
    recentTitle: string;
    recentEmpty: string;
    viewAll: string;
  };
  voice: {
    title: string;
    subtitle: string;
    micNotice: string;
    states: {
      disconnected: string;
      connecting: string;
      listening: string;
      speaking: string;
      muted: string;
      error: string;
    };
    actions: {
      start: string;
      stop: string;
      mute: string;
      unmute: string;
      reviewDraft: string;
      calcAndSave: string;
    };
    transcriptTitle: string;
    transcriptEmpty: string;
    promptHint: string;
    micActivePill: string;
    micMutedPill: string;
    notConfiguredTitle: string;
    notConfiguredDesc: string;
    capturedTitle: string;
    understoodLabel: string;
    newSaleIntent: string;
    langDetectedPill: string;
    checklistLabels: {
      crop: string;
      quantity: string;
      rate: string;
      weightCut: string;
      transportFee: string;
      amountPaid: string;
    };
    sampleTitle: string;
    samples: string[];
  };
  review: {
    title: string;
    subtitle: string;
    voiceBtn: string;
    listenHint: string;
    voiceCorrectionHint: string;
    quickPresetsLabel: string;
    cropSection: string;
    cropLabel: string;
    cropPlaceholder: string;
    grossWeightLabel: string;
    weightUnitLabel: string;
    rateLabel: string;
    rateUnitLabel: string;
    netWeightLabel: string;
    netWeightPlaceholder: string;
    deductionsSection: string;
    addWeightDeduction: string;
    addRupeeDeduction: string;
    noDeductions: string;
    paymentsSection: string;
    addPayment: string;
    pendingPromise: string;
    submitBtn: string;
    submittingBtn: string;
    missingError: string;
    units: {
      quintal: string;
      kg: string;
      tonne: string;
    };
    paymentModes: {
      cash: string;
      upi: string;
      bank: string;
      advance: string;
    };
  };
  reconcile: {
    title: string;
    noDataTitle: string;
    noDataDesc: string;
    goToReview: string;
    listenBtn: string;
    stopListenBtn: string;
    grossAmount: string;
    quantityDeduction: string;
    monetaryDeduction: string;
    expectedPayment: string;
    totalReceived: string;
    shortfallLabel: string;
    extraLabel: string;
    reasonsTitle: string;
    reason1: string;
    reason2: string;
    askBuyerPrefix: string;
    askBuyerSuffix: string;
    neutralNote: string;
    addRemainingBtn: string;
    editBtn: string;
    checkReceiptBtn: string;
    saveHistoryBtn: string;
    savedHistoryBtn: string;
    shareBtn: string;
    outcomes: Record<
      | "MATCHED"
      | "UNEXPLAINED_SHORTFALL"
      | "PARTIALLY_PAID"
      | "HIGHER_PAYMENT"
      | "MISSING_INFORMATION"
      | "SOURCE_CONFLICT",
      { title: string; summary: string }
    >;
  };
  receipt: {
    title: string;
    subtitle: string;
    uploadTitle: string;
    uploadLoading: string;
    uploadHint: string;
    demoBtn: string;
    detectedTitle: string;
    compareTitle: string;
    noFields: string;
    farmerLabel: string;
    receiptLabel: string;
    applyBtn: string;
    continueBtn: string;
    matched: string;
    conflict: string;
  };
  share: {
    title: string;
    subtitle: string;
    noDataTitle: string;
    noDataDesc: string;
    downloadPdf: string;
    downloadingPdf: string;
    downloadedPdf: string;
    copyBtn: string;
    copiedBtn: string;
    shareBtn: string;
    viewHistory: string;
  };
  history: {
    title: string;
    subtitle: string;
    newBtn: string;
    searchPlaceholder: string;
    receiptsCount: string;
    voiceAskPill: string;
    chips: {
      all: string;
      shortfall: string;
      matched: string;
      partial: string;
      allTime: string;
      today: string;
      days7: string;
      days30: string;
    };
    emptyTitle: string;
    emptyDesc: string;
    tryDemoBtn: string;
    loadSampleBtn: string;
    expected: string;
    received: string;
    diff: string;
  };
  profile: {
    title: string;
    subtitle: string;
    modeTitle: string;
    openBadge: string;
    openDesc: string;
    languageTitle: string;
    active: string;
    privacyTitle: string;
    privacyDesc: string;
    clearBtn: string;
    clearedBtn: string;
  };
  calculator: {
    title: string;
  };
  common: {
    changeLanguage: string;
    back: string;
  };
}

export const dictionaries: Record<Locale, TranslationDictionary> = {
  hi: {
    brand: { name: "मंडी न्याय", tagline: "हर फसल का सही हिसाब" },
    steps: { speak: "1. बोलें", check: "2. जांचें", result: "3. सही हिसाब" },
    welcome: {
      headline: "बोलकर अपनी फसल का सही हिसाब जानें",
      subheadline: "वजन, भाव और कटौती बोलें — तुरंत सही भुगतान जांचें।",
      chooseLanguage: "अपनी भाषा चुनें",
      continueBtn: "शुरू करें",
      trustNote: "माइक केवल आपके दबाने पर चालू होगा।",
    },
    nav: { home: "होम", voice: "बोलें", history: "रिकॉर्ड", profile: "सेटिंग्स" },
    home: {
      greeting: "नमस्ते, किसान भाई",
      justSpeakTitle: "बस बोलिए",
      justSpeakSub: "कुछ चुनना नहीं है — साथी खुद समझ जाएगा",
      startVoiceCta: "बोलकर हिसाब शुरू करें",
      intentNewSale: "नई बिक्री",
      intentHistory: "पुराना हिसाब",
      intentReceipt: "पर्ची जाँच",
      intentPending: "बाकी पैसा",
      trySayingTitle: "ऐसे बोलकर देखें",
      swipeHint: "सरकाएँ →",
      speakLink: "बोलें",
      cardSaleBadge: "नई बिक्री",
      cardSaleQuote: "“मैंने 25 क्विंटल गेहूँ 2400 के भाव बेचा”",
      cardShortfallBadge: "अंतर समझें",
      cardShortfallQuote: "“मुझे ₹53,000 ही क्यों मिले?”",
      cardReceiptBadge: "पर्ची मिलाएं",
      cardReceiptQuote: "“मंडी की पर्ची फोटो से जांचें”",
      recentTitle: "हाल के हिसाब",
      recentEmpty: "अभी कोई सहेजा गया हिसाब नहीं है। बोलकर पहला हिसाब शुरू करें।",
      viewAll: "सभी देखें",
    },
    voice: {
      title: "आवाज़ से हिसाब",
      subtitle: "मंडी न्याय साथी से बात करें",
      micNotice: "माइक केवल आपके टैप करने पर चालू होता है",
      states: {
        disconnected: "बातचीत शुरू करने के लिए माइक दबाएं",
        connecting: "साथी से जुड़ रहे हैं...",
        listening: "सुन रहे हैं — अपनी बिक्री बोलें",
        speaking: "साथी बोल रहा है...",
        muted: "माइक बंद है — बातचीत जुड़ी है",
        error: "कनेक्शन में समस्या — नीचे दिए उदाहरण आज़माएं",
      },
      actions: {
        start: "बात शुरू करें",
        stop: "बात रोकें",
        mute: "माइक बंद करें",
        unmute: "माइक चालू करें",
        reviewDraft: "विवरण जांचें",
        calcAndSave: "पक्की पर्ची बनाएं व सहेजें",
      },
      transcriptTitle: "बातचीत का विवरण",
      transcriptEmpty: "माइक दबाकर बोलें, या नीचे दिए उदाहरण पर टैप करें:",
      promptHint: "साफ आवाज़ में फसल, वजन, भाव और मिले पैसे बताएं।",
      micActivePill: "माइक चालू",
      micMutedPill: "माइक बंद",
      notConfiguredTitle: "डेमो / बिना कुंजी मोड",
      notConfiguredDesc: "लाइव माइक के लिए सर्वर कुंजी चाहिए, या नीचे उदाहरण टैप करें।",
      capturedTitle: "पकड़ी गई जानकारी",
      understoodLabel: "समझ गया",
      newSaleIntent: "नई बिक्री का हिसाब",
      langDetectedPill: "भाषा: हिंदी",
      checklistLabels: {
        crop: "फसल",
        quantity: "वजन",
        rate: "भाव",
        weightCut: "वजन कटौती",
        transportFee: "भाड़ा / खर्च",
        amountPaid: "मिली रकम",
      },
      sampleTitle: "बोलने के उदाहरण (1 टैप में आज़माएं):",
      samples: [
        "मैंने 25 क्विंटल गेहूँ ₹2,400 के भाव बेचा, 100 किलो कटा, ₹2,000 भाड़ा लगा, ₹53,000 मिले",
        "15 क्विंटल सोयाबीन ₹4,200 के भाव बेचा, ₹30,000 मिले",
      ],
    },
    review: {
      title: "सुनकर पक्का करें",
      subtitle: "सही हिसाब से पहले संख्याएं जांच लें",
      voiceBtn: "बोलकर बदलें",
      listenHint: "गणना से पहले अपना पूरा हिसाब सुनकर जांचें",
      voiceCorrectionHint: "कुछ गलत है? बोलकर बदलें — जैसे “भाव 2200 था”",
      quickPresetsLabel: "25 क्विंटल गेहूँ उदाहरण भरें",
      cropSection: "1. फसल और वजन",
      cropLabel: "फसल का नाम",
      cropPlaceholder: "जैसे: गेहूँ",
      grossWeightLabel: "कुल वजन",
      weightUnitLabel: "इकाई",
      rateLabel: "भाव (₹)",
      rateUnitLabel: "भाव इकाई",
      netWeightLabel: "शुद्ध वजन (यदि कड़ता पहले से घटा हो)",
      netWeightPlaceholder: "जरूरी हो तभी भरें",
      deductionsSection: "2. कटौती और खर्च",
      addWeightDeduction: "+ वजन (किलो)",
      addRupeeDeduction: "+ खर्च (₹)",
      noDeductions: "कोई कटौती नहीं जोड़ी गई।",
      paymentsSection: "3. मिले हुए पैसे",
      addPayment: "+ भुगतान जोड़ें",
      pendingPromise: "बाद में मिलेंगे (बकाया वादा)",
      submitBtn: "सही हिसाब निकालें",
      submittingBtn: "हिसाब हो रहा है...",
      missingError: "कृपया फसल, वजन और भाव भरें।",
      units: { quintal: "क्विंटल (100 किलो)", kg: "किलो (kg)", tonne: "टन (1000 किलो)" },
      paymentModes: { cash: "नकद", upi: "UPI", bank: "बैंक", advance: "एडवांस" },
    },
    reconcile: {
      title: "आपका सही हिसाब",
      noDataTitle: "अभी कोई हिसाब नहीं निकला",
      noDataDesc: "पहले बिक्री की जानकारी भरें या बोलें।",
      goToReview: "विवरण भरने जाएं",
      listenBtn: "हिसाब सुनें",
      stopListenBtn: "आवाज़ रोकें",
      grossAmount: "कुल फसल मूल्य",
      quantityDeduction: "वजन कटौती",
      monetaryDeduction: "भाड़ा / मंडी खर्च",
      expectedPayment: "आपको मिलने चाहिए",
      totalReceived: "आपको मिले",
      shortfallLabel: "कम मिले (अंतर)",
      extraLabel: "अधिक मिले",
      reasonsTitle: "अंतर की कुछ संभावित वजहें",
      reason1: "कोई हमाली, तुलाई या मंडी शुल्क जो यहां दर्ज नहीं है",
      reason2: "कोई पुराना एडवांस या उधारी जो इस रकम में जोड़ी गई हो",
      askBuyerPrefix: "व्यापारी से पूछ सकते हैं:",
      askBuyerSuffix: "किस बात के कटे?",
      neutralNote: "यह आपके दिए आंकड़ों का हिसाब है, किसी पर आरोप नहीं।",
      addRemainingBtn: "+ बाकी रकम मिली — जोड़ें",
      editBtn: "विवरण सुधारें",
      checkReceiptBtn: "पर्ची मिलाएं",
      saveHistoryBtn: "हिसाब सहेजें",
      savedHistoryBtn: "हिसाब सहेजा गया ✓",
      shareBtn: "PDF डाउनलोड / शेयर करें",
      outcomes: {
        MATCHED: { title: "हिसाब बिल्कुल सही मिला", summary: "मिला पैसा और सही गणना पूरी तरह मेल खाते हैं।" },
        UNEXPLAINED_SHORTFALL: { title: "कम पैसे मिले हैं", summary: "तय वजन और खर्च घटाने के बाद भी पूरे पैसे नहीं मिले।" },
        PARTIALLY_PAID: { title: "आंशिक भुगतान (बकाया बाकी)", summary: "कुछ पैसे मिले हैं और बाकी बाद में देने का वादा है।" },
        HIGHER_PAYMENT: { title: "तय से अधिक पैसे मिले", summary: "गणना से थोड़ा अधिक भुगतान मिला है।" },
        MISSING_INFORMATION: { title: "पूरी जानकारी नहीं है", summary: "वजन या भाव की जानकारी अधूरी है।" },
        SOURCE_CONFLICT: { title: "पर्ची और बात में अंतर", summary: "मंडी पर्ची और आपके बताए वजन में फर्क है।" },
      },
    },
    receipt: {
      title: "मंडी पर्ची जाँच",
      subtitle: "पर्ची की फोटो अपलोड करें और अपने हिसाब से मिलाएं",
      uploadTitle: "पर्ची की फोटो लें या चुनें",
      uploadLoading: "पर्ची पढ़ी जा रही है...",
      uploadHint: "JPG, PNG या PDF",
      demoBtn: "उदाहरण पर्ची आज़माएं",
      detectedTitle: "पर्ची से मिली जानकारी",
      compareTitle: "पर्ची बनाम आपका हिसाब",
      noFields: "पर्ची से साफ संख्या नहीं मिली। कृपया विवरण स्क्रीन पर भरें।",
      farmerLabel: "आपका विवरण",
      receiptLabel: "पर्ची पर लिखा",
      applyBtn: "पर्ची वाला मान भरें",
      continueBtn: "विवरण जांच पर जाएं",
      matched: "मेल खाया",
      conflict: "अंतर मिला",
    },
    share: {
      title: "हिसाब सहेजें व शेयर करें",
      subtitle: "पक्का हिसाब PDF में डाउनलोड करें या WhatsApp पर भेजें",
      noDataTitle: "अभी कोई हिसाब तैयार नहीं",
      noDataDesc: "PDF बनाने से पहले हिसाब निकालें।",
      downloadPdf: "PDF रिपोर्ट डाउनलोड करें",
      downloadingPdf: "PDF बन रहा है...",
      downloadedPdf: "PDF डाउनलोड हो गया ✓",
      copyBtn: "सारांश कॉपी करें",
      copiedBtn: "कॉपी हो गया ✓",
      shareBtn: "शेयर करें",
      viewHistory: "सहेजे गए हिसाब देखें",
    },
    history: {
      title: "मेरे रिकॉर्ड",
      subtitle: "आपके फोन में सुरक्षित पर्चियां",
      newBtn: "नया हिसाब",
      searchPlaceholder: "फसल खोजें (जैसे: गेहूँ, सोयाबीन)...",
      receiptsCount: "पर्चियां",
      voiceAskPill: "पूछें: “पिछली बार गेहूँ किस भाव बिका?”",
      chips: { all: "सभी", shortfall: "कम पैसे", matched: "सही मिला", partial: "बकाया", allTime: "पूरा समय", today: "आज", days7: "7 दिन", days30: "30 दिन" },
      emptyTitle: "अभी कोई सहेजा गया हिसाब नहीं है",
      emptyDesc: "हिसाब निकालने के बाद 'हिसाब सहेजें' दबाएं।",
      tryDemoBtn: "25 क्विंटल गेहूँ उदाहरण देखें",
      loadSampleBtn: "नमूना इतिहास भरें (डेमो)",
      expected: "मिलने थे",
      received: "मिले",
      diff: "अंतर",
    },
    profile: {
      title: "सेटिंग्स और गोपनीयता",
      subtitle: "भाषा चुनें और माइक्रोफ़ोन सुरक्षा देखें",
      modeTitle: "उपयोग मोड",
      openBadge: "खुला मोड — बिना लॉगिन के सभी सुविधाएं चालू",
      openDesc: "बोलकर हिसाब, पर्ची जांच, PDF डाउनलोड और इतिहास बिना लॉगिन उपलब्ध हैं।",
      languageTitle: "अपनी भाषा चुनें",
      active: "चुनी हुई",
      privacyTitle: "माइक्रोफ़ोन और डेटा सुरक्षा",
      privacyDesc: "माइक केवल आपके बटन दबाने पर ही चालू होता है।",
      clearBtn: "सहेजा गया इतिहास साफ करें",
      clearedBtn: "इतिहास साफ हो गया ✓",
    },
    calculator: { title: "मंडी कैलकुलेटर" },
    common: { changeLanguage: "भाषा बदलें", back: "वापस" },
  },

  mr: {
    brand: { name: "मंडी न्याय", tagline: "हर फसल का सही हिसाब" },
    steps: { speak: "1. बोला", check: "2. तपासा", result: "3. अचूक हिशोब" },
    welcome: {
      headline: "बोलून तुमच्या शेतमालाचा अचूक हिशोब करा",
      subheadline: "वजन, दर आणि कपात बोला — लगेच योग्य रक्कम तपासा.",
      chooseLanguage: "तुमची भाषा निवडा",
      continueBtn: "सुरू करा",
      trustNote: "तुम्ही बटण दाबल्यावरच माइक सुरू होईल.",
    },
    nav: { home: "होम", voice: "बोला", history: "हिशोब", profile: "सेटिंग्ज" },
    home: {
      greeting: "नमस्कार, शेतकरी मित्र",
      justSpeakTitle: "फक्त बोला",
      justSpeakSub: "काही निवडायची गरज नाही — सहाय्यक स्वतः समजेल",
      startVoiceCta: "बोलून हिशोब सुरू करा",
      intentNewSale: "नवीन विक्री",
      intentHistory: "जुना हिशोब",
      intentReceipt: "पावती तपासणी",
      intentPending: "बाकी पैसे",
      trySayingTitle: "असे बोलून पहा",
      swipeHint: "सरकवा →",
      speakLink: "बोला",
      cardSaleBadge: "नवीन विक्री",
      cardSaleQuote: "“मी 25 क्विंटल गहू 2400 दराने विकला”",
      cardShortfallBadge: "फरक समजून घ्या",
      cardShortfallQuote: "“मला ₹53,000 च का मिळाले?”",
      cardReceiptBadge: "पावती जुळवा",
      cardReceiptQuote: "“मंडी पावती फोटोने तपासा”",
      recentTitle: "अलीकडील हिशोब",
      recentEmpty: "अद्याप कोणताही हिशोब जतन केलेला नाही. बोलून सुरुवात करा.",
      viewAll: "सर्व पहा",
    },
    voice: {
      title: "आवाजाने हिशोब",
      subtitle: "मंडी न्याय सहाय्यकाशी बोला",
      micNotice: "तुम्ही टॅप केल्यावरच माइक सुरू होतो",
      states: {
        disconnected: "संभाषण सुरू करण्यासाठी माइक दाबा",
        connecting: "सहाय्यकाशी जोडत आहे...",
        listening: "ऐकत आहे — विक्रीबद्दल बोला",
        speaking: "सहाय्यक बोलत आहे...",
        muted: "माइक बंद आहे — सत्र सुरू आहे",
        error: "अडचण आली — खालील उदाहरणे पहा",
      },
      actions: {
        start: "बोलणे सुरू करा",
        stop: "थांबवा",
        mute: "माइक बंद करा",
        unmute: "माइक सुरू करा",
        reviewDraft: "तपशील तपासा",
        calcAndSave: "पक्की पावती बनवा व जतन करा",
      },
      transcriptTitle: "संभाषणाचा तपशील",
      transcriptEmpty: "माइक दाबून बोला, किंवा खालील उदाहरणावर टॅप करा:",
      promptHint: "स्पष्ट आवाजात पीक, वजन, दर आणि मिळालेले पैसे सांगा.",
      micActivePill: "माइक सुरू",
      micMutedPill: "माइक बंद",
      notConfiguredTitle: "डेमो / की-शिवाय मोड",
      notConfiguredDesc: "लाइव्ह कॉलसाठी सर्व्हर की आवश्यक आहे, किंवा खालील उदाहरण टॅप करा.",
      capturedTitle: "नोंदवलेली माहिती",
      understoodLabel: "समजले",
      newSaleIntent: "नवीन विक्रीचा हिशोब",
      langDetectedPill: "भाषा: मराठी",
      checklistLabels: {
        crop: "पीक",
        quantity: "वजन",
        rate: "दर",
        weightCut: "वजन कपात",
        transportFee: "भाडे / खर्च",
        amountPaid: "मिळालेली रक्कम",
      },
      sampleTitle: "बोलण्याची उदाहरणे (1 टॅपमध्ये पहा):",
      samples: [
        "मी 25 क्विंटल गहू ₹2,400 दराने विकला, 100 किलो कपाती झाली, ₹2,000 भाडे लागले, ₹53,000 मिळाले",
        "15 क्विंटल सोयाबीन ₹4,200 दराने विकले, ₹30,000 मिळाले",
      ],
    },
    review: {
      title: "ऐकून निश्चित करा",
      subtitle: "हिशोबापूर्वी सर्व आकडे तपासा",
      voiceBtn: "बोलून बदला",
      listenHint: "हिशोबापूर्वी तुमचा संपूर्ण तपशील ऐकून तपासा",
      voiceCorrectionHint: "काही चूक आहे? बोलून बदला — उदा. “दर 2200 होता”",
      quickPresetsLabel: "25 क्विंटल गहू उदाहरण भरा",
      cropSection: "1. पीक आणि वजन",
      cropLabel: "पिकाचे नाव",
      cropPlaceholder: "उदा. गहू",
      grossWeightLabel: "एकूण वजन",
      weightUnitLabel: "एकक",
      rateLabel: "दर (₹)",
      rateUnitLabel: "दर एकक",
      netWeightLabel: "निव्वळ वजन (कपात आधीच वजा असल्यास)",
      netWeightPlaceholder: "गरज असल्यास भरा",
      deductionsSection: "2. कपात आणि खर्च",
      addWeightDeduction: "+ वजन (किलो)",
      addRupeeDeduction: "+ खर्च (₹)",
      noDeductions: "कोणतीही कपात जोडलेली नाही.",
      paymentsSection: "3. मिळालेले पैसे",
      addPayment: "+ रक्कम जोडा",
      pendingPromise: "नंतर मिळणार (बाकी)",
      submitBtn: "अचूक हिशोब काढा",
      submittingBtn: "हिशोब होत आहे...",
      missingError: "कृपया पिकाचे नाव, वजन आणि दर भरा.",
      units: { quintal: "क्विंटल (100 किलो)", kg: "किलो (kg)", tonne: "टन (1000 किलो)" },
      paymentModes: { cash: "रोख", upi: "UPI", bank: "बँक", advance: "अ‍ॅडव्हान्स" },
    },
    reconcile: {
      title: "तुमचा अचूक हिशोब",
      noDataTitle: "अद्याप हिशोब काढलेला नाही",
      noDataDesc: "प्रथम विक्रीचा तपशील भरा किंवा बोला.",
      goToReview: "तपशील भरण्यासाठी जा",
      listenBtn: "हिशोब ऐका",
      stopListenBtn: "आवाज थांबवा",
      grossAmount: "एकूण मालाची किंमत",
      quantityDeduction: "वजन कपात",
      monetaryDeduction: "भाडे / मंडी खर्च",
      expectedPayment: "तुम्हाला मिळायला हवेत",
      totalReceived: "तुम्हाला मिळाले",
      shortfallLabel: "कमी मिळाले (फरक)",
      extraLabel: "जास्त मिळाले",
      reasonsTitle: "फरकाची काही संभाव्य कारणे",
      reason1: "हमाली, तोलाई किंवा मंडी शुल्क जे येथे नोंदवलेले नाही",
      reason2: "कोणतीही जुनी उधारी किंवा अ‍ॅडव्हान्स वजा केला असावा",
      askBuyerPrefix: "व्यापाऱ्याला विचारू शकता:",
      askBuyerSuffix: "कशासाठी वजा केले?",
      neutralNote: "हा तुमच्या आकडेवारीचा हिशोब आहे, कोणावर आरोप नाही.",
      addRemainingBtn: "+ उरलेली रक्कम मिळाली — जोडा",
      editBtn: "तपशील बदला",
      checkReceiptBtn: "पावती तपासा",
      saveHistoryBtn: "हिशोब जतन करा",
      savedHistoryBtn: "हिशोब जतन झाला ✓",
      shareBtn: "PDF डाउनलोड / शेअर करा",
      outcomes: {
        MATCHED: { title: "हिशोब बरोबर जुळला", summary: "मिळालेली रक्कम आणि अचूक हिशोब पूर्ण जुळतात." },
        UNEXPLAINED_SHORTFALL: { title: "कमी पैसे मिळाले आहेत", summary: "वजन आणि खर्च वजा करूनही पूर्ण रक्कम मिळालेली नाही." },
        PARTIALLY_PAID: { title: "अपूर्ण पैसे (काही बाकी)", summary: "काही रक्कम मिळाली असून उरलेली नंतर मिळणार आहे." },
        HIGHER_PAYMENT: { title: "अपेक्षेपेक्षा जास्त पैसे", summary: "हिशोबापेक्षा थोडे जास्त पैसे मिळाले आहेत." },
        MISSING_INFORMATION: { title: "माहिती अपूर्ण आहे", summary: "वजन किंवा दर भरणे आवश्यक आहे." },
        SOURCE_CONFLICT: { title: "पावती आणि माहितीत फरक", summary: "पावतीवरील वजन किंवा दर वेगळे आहेत." },
      },
    },
    receipt: {
      title: "मंडी पावती तपासणी",
      subtitle: "पावतीचा फोटो अपलोड करा आणि जुळवा",
      uploadTitle: "पावतीचा फोटो काढा किंवा निवडा",
      uploadLoading: "पावती वाचत आहे...",
      uploadHint: "JPG, PNG किंवा PDF",
      demoBtn: "उदाहरण पावती पहा",
      detectedTitle: "पावतीवरून मिळालेली माहिती",
      compareTitle: "पावती विरुद्ध तुमचा हिशोब",
      noFields: "स्पष्ट आकडे सापडले नाहीत. कृपया तपशील हाताने भरा.",
      farmerLabel: "तुमची नोंद",
      receiptLabel: "पावतीवरील नोंद",
      applyBtn: "पावतीचा आकडा वापरा",
      continueBtn: "तपशील तपासणीकडे जा",
      matched: "जुळले",
      conflict: "फरक आढळला",
    },
    share: {
      title: "हिशोब जतन आणि शेअर करा",
      subtitle: "PDF रिपोर्ट डाउनलोड करा किंवा शेअर करा",
      noDataTitle: "हिशोब तयार नाही",
      noDataDesc: "PDF आधी तपशील तपासून हिशोब काढा.",
      downloadPdf: "PDF रिपोर्ट डाउनलोड करा",
      downloadingPdf: "PDF तयार होत आहे...",
      downloadedPdf: "PDF डाउनलोड झाला ✓",
      copyBtn: "मजकूर कॉपी करा",
      copiedBtn: "कॉपी झाले ✓",
      shareBtn: "शेअर करा",
      viewHistory: "जतन केलेले हिशोब पहा",
    },
    history: {
      title: "माझे रेकॉर्ड",
      subtitle: "तुमच्या फोनवर सुरक्षित पावत्या",
      newBtn: "नवीन हिशोब",
      searchPlaceholder: "पीक शोधा (उदा. गहू, सोयाबीन)...",
      receiptsCount: "पावत्या",
      voiceAskPill: "विचारा: “मागच्या वेळी गहू कोणत्या दराने विकला?”",
      chips: { all: "सर्व", shortfall: "कमी पैसे", matched: "जुळले", partial: "बाकी", allTime: "सर्व", today: "आज", days7: "7 दिवस", days30: "30 दिवस" },
      emptyTitle: "अद्याप कोणताही हिशोब जतन केलेला नाही",
      emptyDesc: "हिशोब काढल्यानंतर 'हिशोब जतन करा' दाबा.",
      tryDemoBtn: "25 क्विंटल गहू उदाहरण पहा",
      loadSampleBtn: "नमुना इतिहास भरा (डेमो)",
      expected: "येणे होते",
      received: "मिळाले",
      diff: "फरक",
    },
    profile: {
      title: "सेटिंग्ज आणि गोपनीयता",
      subtitle: "भाषा निवडा आणि मायक्रोफोन सुरक्षितता पहा",
      modeTitle: "वापर मोड",
      openBadge: "खुला मोड — लॉगिनशिवाय सर्व सुविधा सुरू",
      openDesc: "बोलून हिशोब, पावती तपासणी, PDF डाउनलोड आणि इतिहास लॉगिनशिवाय उपलब्ध आहेत.",
      languageTitle: "तुमची भाषा निवडा",
      active: "निवडलेली",
      privacyTitle: "मायक्रोफोन आणि डेटा सुरक्षा",
      privacyDesc: "तुम्ही बटण दाबल्यावरच माइक सुरू होतो.",
      clearBtn: "जतन केलेला इतिहास पुसा",
      clearedBtn: "इतिहास पुसला गेला ✓",
    },
    calculator: { title: "मंडी कॅल्क्युलेटर" },
    common: { changeLanguage: "भाषा बदला", back: "मागे" },
  },

  kn: {
    brand: { name: "ಮಂಡಿ ನ್ಯಾಯ", tagline: "ಪ್ರತಿ ಬೆಳೆಗೂ ಸರಿಯಾದ ಲೆಕ್ಕ" },
    steps: { speak: "1. ಮಾತನಾಡಿ", check: "2. ಪರಿಶೀಲಿಸಿ", result: "3. ಫಲಿತಾಂಶ" },
    welcome: {
      headline: "ಮಾತನಾಡಿ ನಿಮ್ಮ ಬೆಳೆ ಮಾರಾಟದ ಸರಿಯಾದ ಲೆಕ್ಕ ತಿಳಿಯಿರಿ",
      subheadline: "ತೂಕ, ದರ ಮತ್ತು ಕಡಿತವನ್ನು ಹೇಳಿ — ತಕ್ಷಣ ಸರಿಯಾದ ಹಣ ಪರಿಶೀಲಿಸಿ.",
      chooseLanguage: "ನಿಮ್ಮ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ",
      continueBtn: "ಪ್ರಾರಂಭಿಸಿ",
      trustNote: "ನೀವು ಒತ್ತಿದಾಗ ಮಾತ್ರ ಮೈಕ್ ಆನ್ ಆಗುತ್ತದೆ.",
    },
    nav: { home: "ಹೋಮ್", voice: "ಮಾತನಾಡಿ", history: "ದಾಖಲೆಗಳು", profile: "ಸೆಟ್ಟಿಂಗ್ಸ್" },
    home: {
      greeting: "ನಮಸ್ಕಾರ, ರೈತ ಬಂಧು",
      justSpeakTitle: "ಸರಳವಾಗಿ ಮಾತನಾಡಿ",
      justSpeakSub: "ಏನೂ ಆಯ್ಕೆ ಮಾಡಬೇಕಾಗಿಲ್ಲ — ಸಹಾಯಕ ತಾನೇ ಅರ್ಥಮಾಡಿಕೊಳ್ಳುತ್ತಾನೆ",
      startVoiceCta: "ಮಾತನಾಡಿ ಲೆಕ್ಕ ಪ್ರಾರಂಭಿಸಿ",
      intentNewSale: "ಹೊಸ ಮಾರಾಟ",
      intentHistory: "ಹಳೆಯ ಲೆಕ್ಕ",
      intentReceipt: "ರಶೀದಿ ಪರಿಶೀಲನೆ",
      intentPending: "ಬಾಕಿ ಹಣ",
      trySayingTitle: "ಹೀಗೆ ಹೇಳಿ ನೋಡಿ",
      swipeHint: "ಸ್ವೈಪ್ →",
      speakLink: "ಮಾತನಾಡಿ",
      cardSaleBadge: "ಹೊಸ ಮಾರಾಟ",
      cardSaleQuote: "“25 ಕ್ವಿಂಟಾಲ್ ಗೋಧಿ ₹2,400 ದರದಲ್ಲಿ ಮಾರಾಟ”",
      cardShortfallBadge: "ವ್ಯತ್ಯಾಸ ತಿಳಿಯಿರಿ",
      cardShortfallQuote: "“ನನಗೆ ₹53,000 ಮಾತ್ರ ಏಕೆ ಸಿಕ್ಕಿತು?”",
      cardReceiptBadge: "ರಶೀದಿ ಹೋಲಿಸಿ",
      cardReceiptQuote: "“ಮಂಡಿ ಚೀಟಿ ಫೋಟೋ ಮೂಲಕ ಪರಿಶೀಲಿಸಿ”",
      recentTitle: "ಇತ್ತೀಚಿನ ಲೆಕ್ಕಗಳು",
      recentEmpty: "ಇನ್ನೂ ಯಾವುದೇ ಉಳಿಸಿದ ಲೆಕ್ಕವಿಲ್ಲ. ಮಾತನಾಡಿ ಪ್ರಾರಂಭಿಸಿ.",
      viewAll: "ಎಲ್ಲಾ ನೋಡಿ",
    },
    voice: {
      title: "ಧ್ವನಿ ಲೆಕ್ಕ",
      subtitle: "ಮಂಡಿ ನ್ಯಾಯ ಸಹಾಯಕರೊಂದಿಗೆ ಮಾತನಾಡಿ",
      micNotice: "ನೀವು ಟ್ಯಾಪ್ ಮಾಡಿದಾಗ ಮಾತ್ರ ಮೈಕ್ ಆನ್ ಆಗುತ್ತದೆ",
      states: {
        disconnected: "ಮಾತನಾಡಲು ಮೈಕ್ ಒತ್ತಿರಿ",
        connecting: "ಸಂಪರ್ಕಿಸಲಾಗುತ್ತಿದೆ...",
        listening: "ಕೇಳುತ್ತಿದೆ — ನಿಮ್ಮ ಮಾರಾಟದ ಬಗ್ಗೆ ಹೇಳಿ",
        speaking: "ಸಹಾಯಕ ಮಾತನಾಡುತ್ತಿದೆ...",
        muted: "ಮೈಕ್ ಮ್ಯೂಟ್ ಆಗಿದೆ — ಕರೆ ಚಾಲ್ತಿಯಲ್ಲಿದೆ",
        error: "ಸಂಪರ್ಕ ಸಮಸ್ಯೆ — ಕೆಳಗಿನ ಉದಾಹರಣೆ ಟ್ಯಾಪ್ ಮಾಡಿ",
      },
      actions: {
        start: "ಮಾತನಾಡಲು ಪ್ರಾರಂಭಿಸಿ",
        stop: "ನಿಲ್ಲಿಸಿ",
        mute: "ಮೈಕ್ ಮ್ಯೂಟ್",
        unmute: "ಮೈಕ್ ಆನ್",
        reviewDraft: "ವಿವರ ಪರಿಶೀಲಿಸಿ",
        calcAndSave: "ರಶೀದಿ ಲೆಕ್ಕ ಹಾಕಿ ಉಳಿಸಿ",
      },
      transcriptTitle: "ಸಂಭಾಷಣೆ",
      transcriptEmpty: "ಮೈಕ್ ಒತ್ತಿ ಮಾತನಾಡಿ, ಅಥವಾ ಕೆಳಗಿನ ಉದಾಹರಣೆ ಟ್ಯಾಪ್ ಮಾಡಿ:",
      promptHint: "ಬೆಳೆ, ತೂಕ, ದರ ಮತ್ತು ಸಿಕ್ಕ ಹಣವನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಹೇಳಿ.",
      micActivePill: "ಮೈಕ್ ಆನ್",
      micMutedPill: "ಮೈಕ್ ಮ್ಯೂಟ್",
      notConfiguredTitle: "ಪೂರ್ವವೀಕ್ಷಣೆ ಮೋಡ್",
      notConfiguredDesc: "ಲೈವ್ ಕರೆಗೆ ಸರ್ವರ್ ಕೀ ಅಗತ್ಯವಿದೆ, ಅಥವಾ ಕೆಳಗಿನ ಉದಾಹರಣೆ ಟ್ಯಾಪ್ ಮಾಡಿ.",
      capturedTitle: "ಸೆರೆಹಿಡಿದ ವಿವರಗಳು",
      understoodLabel: "ಅರ್ಥವಾಯಿತು",
      newSaleIntent: "ಹೊಸ ಬೆಳೆ ಮಾರಾಟ ಲೆಕ್ಕ",
      langDetectedPill: "ಭಾಷೆ: ಕನ್ನಡ",
      checklistLabels: { crop: "ಬೆಳೆ", quantity: "ತೂಕ", rate: "ದರ", weightCut: "ತೂಕ ಕಡಿತ", transportFee: "ಸಾಗಣೆ / ಶುಲ್ಕ", amountPaid: "ಸಿಕ್ಕ ಹಣ" },
      sampleTitle: "ಉದಾಹರಣೆ ವಾಕ್ಯಗಳು (1 ಟ್ಯಾಪ್):",
      samples: [
        "I sold 25 quintals of wheat at ₹2,400 per quintal, 100 kg deducted, ₹2,000 transport, received ₹53,000",
        "Sold 15 quintals soybean at ₹4,200 per quintal, received ₹30,000",
      ],
    },
    review: {
      title: "ಕೇಳಿ ಖಚಿತಪಡಿಸಿ",
      subtitle: "ಲೆಕ್ಕ ಹಾಕುವ ಮೊದಲು ಎಲ್ಲಾ ಸಂಖ್ಯೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ",
      voiceBtn: "ಮಾತಿನಿಂದ ಬದಲಿಸಿ",
      listenHint: "ಲೆಕ್ಕ ಹಾಕುವ ಮೊದಲು ನಿಮ್ಮ ವಿವರಗಳನ್ನು ಕೇಳಿರಿ",
      voiceCorrectionHint: "ಏನಾದರೂ ತಪ್ಪಿದೆಯೇ? ಟೈಪ್ ಬದಲು ಮಾತನಾಡಿ ಬದಲಿಸಿ",
      quickPresetsLabel: "25 ಕ್ವಿಂಟಾಲ್ ಗೋಧಿ ಉದಾಹರಣೆ ತುಂಬಿ",
      cropSection: "1. ಬೆಳೆ ಮತ್ತು ತೂಕ",
      cropLabel: "ಬೆಳೆ ಹೆಸರು",
      cropPlaceholder: "ಉದಾ. ಗೋಧಿ",
      grossWeightLabel: "ಒಟ್ಟು ತೂಕ",
      weightUnitLabel: "ಘಟಕ",
      rateLabel: "ದರ (₹)",
      rateUnitLabel: "ದರ ಘಟಕ",
      netWeightLabel: "ನಿವ್ವಳ ತೂಕ (ಐಚ್ಛಿಕ)",
      netWeightPlaceholder: "ಕಡಿತ ಈಗಾಗಲೇ ಕಳೆದಿದ್ದರೆ ಮಾತ್ರ",
      deductionsSection: "2. ಕಡಿತ ಮತ್ತು ಖರ್ಚು",
      addWeightDeduction: "+ ತೂಕ (kg)",
      addRupeeDeduction: "+ ಶುಲ್ಕ (₹)",
      noDeductions: "ಯಾವುದೇ ಕಡಿತ ಸೇರಿಸಿಲ್ಲ.",
      paymentsSection: "3. ಸ್ವೀಕರಿಸಿದ ಹಣ",
      addPayment: "+ ಹಣ ಸೇರಿಸಿ",
      pendingPromise: "ನಂತರ ಬರಲಿದೆ (ಬಾಕಿ)",
      submitBtn: "ಸರಿಯಾದ ಲೆಕ್ಕ ಹಾಕಿ",
      submittingBtn: "ಲೆಕ್ಕಾಚಾರ ನಡೆಯುತ್ತಿದೆ...",
      missingError: "ದಯವಿಟ್ಟು ಬೆಳೆ, ತೂಕ ಮತ್ತು ದರ ನಮೂದಿಸಿ.",
      units: { quintal: "ಕ್ವಿಂಟಾಲ್ (100 kg)", kg: "ಕಿಲೋಗ್ರಾಂ (kg)", tonne: "ಟನ್ (1000 kg)" },
      paymentModes: { cash: "ನಗದು", upi: "UPI", bank: "ಬ್ಯಾಂಕ್", advance: "ಮುಂಗಡ" },
    },
    reconcile: {
      title: "ನಿಮ್ಮ ಸರಿಯಾದ ಲೆಕ್ಕ",
      noDataTitle: "ಇನ್ನೂ ಯಾವುದೇ ಲೆಕ್ಕಾಚಾರವಿಲ್ಲ",
      noDataDesc: "ಮೊದಲು ಮಾರಾಟದ ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ ಅಥವಾ ಮಾತನಾಡಿ.",
      goToReview: "ವಿವರಗಳಿಗೆ ಹೋಗಿ",
      listenBtn: "ಲೆಕ್ಕ ಕೇಳಿ",
      stopListenBtn: "ಧ್ವನಿ ನಿಲ್ಲಿಸಿ",
      grossAmount: "ಒಟ್ಟು ಬೆಳೆ ಮೌಲ್ಯ",
      quantityDeduction: "ತೂಕ ಕಡಿತ",
      monetaryDeduction: "ಸಾಗಣೆ / ಮಂಡಿ ಶುಲ್ಕ",
      expectedPayment: "ಬರಬೇಕಾದ ಹಣ",
      totalReceived: "ಸಿಕ್ಕ ಹಣ",
      shortfallLabel: "ಕಡಿಮೆ ಸಿಕ್ಕಿದೆ (ವ್ಯತ್ಯಾಸ)",
      extraLabel: "ಹೆಚ್ಚು ಸಿಕ್ಕಿದೆ",
      reasonsTitle: "ವ್ಯತ್ಯಾಸಕ್ಕೆ ಸಂಭವನೀಯ ಕಾರಣಗಳು",
      reason1: "ಇಲ್ಲಿ ದಾಖಲಾಗದ ಹಮಾಲಿ, ತೂಕ ಅಥವಾ ಮಂಡಿ ಶುಲ್ಕ",
      reason2: "ಹಿಂದಿನ ಮುಂಗಡ ಅಥವಾ ಸಾಲದ ಹೊಂದಾಣಿಕೆ",
      askBuyerPrefix: "ವ್ಯಾಪಾರಿಯನ್ನು ಕೇಳಬಹುದು:",
      askBuyerSuffix: "ಯಾವುದಕ್ಕಾಗಿ ಕಡಿತವಾಯಿತು?",
      neutralNote: "ಇದು ನಿಮ್ಮ ಅಂಕಿಅಂಶಗಳ ಆಧಾರದ ಲೆಕ್ಕ, ಯಾರ ಮೇಲೂ ಆರೋಪವಲ್ಲ.",
      addRemainingBtn: "+ ಉಳಿದ ಹಣ ಸೇರಿಸಿ",
      editBtn: "ವಿವರ ತಿದ್ದಿ",
      checkReceiptBtn: "ರಶೀದಿ ಪರಿಶೀಲಿಸಿ",
      saveHistoryBtn: "ದಾಖಲೆ ಉಳಿಸಿ",
      savedHistoryBtn: "ಉಳಿಸಲಾಗಿದೆ ✓",
      shareBtn: "PDF ಡೌನ್‌ಲೋಡ್ / ಹಂಚಿ",
      outcomes: {
        MATCHED: { title: "ಲೆಕ್ಕ ಸರಿಯಾಗಿದೆ", summary: "ಸಿಕ್ಕ ಹಣ ಮತ್ತು ನಿರೀಕ್ಷಿತ ಲೆಕ್ಕ ಸಂಪೂರ್ಣ ಹೊಂದಾಣಿಕೆಯಾಗಿದೆ." },
        UNEXPLAINED_SHORTFALL: { title: "ಕಡಿಮೆ ಹಣ ಸಿಕ್ಕಿದೆ", summary: "ಕಡಿತ ಕಳೆದ ನಂತರವೂ ನಿರೀಕ್ಷಿತ ಹಣಕ್ಕಿಂತ ಕಡಿಮೆ ಸಿಕ್ಕಿದೆ." },
        PARTIALLY_PAID: { title: "ಭಾಗಶಃ ಪಾವತಿ", summary: "ಸ್ವಲ್ಪ ಹಣ ಸಿಕ್ಕಿದೆ ಮತ್ತು ಬಾಕಿ ಹಣ ಭರವಸೆ ನೀಡಲಾಗಿದೆ." },
        HIGHER_PAYMENT: { title: "ಹೆಚ್ಚು ಹಣ ಸಿಕ್ಕಿದೆ", summary: "ನಿರೀಕ್ಷಿತ ಲೆಕ್ಕಕ್ಕಿಂತ ಸ್ವಲ್ಪ ಹೆಚ್ಚು ಹಣ ಸಿಕ್ಕಿದೆ." },
        MISSING_INFORMATION: { title: "ಮಾಹಿತಿ ಅಪೂರ್ಣವಾಗಿದೆ", summary: "ತೂಕ ಅಥವಾ ದರ ವಿವರಗಳು ಬಾಕಿ ಇವೆ." },
        SOURCE_CONFLICT: { title: "ರಶೀದಿ ವ್ಯತ್ಯಾಸ", summary: "ರಶೀದಿಯಲ್ಲಿರುವ ಅಂಕಿಗಳು ನಿಮ್ಮ ನಮೂದಿಗಿಂತ ಭಿನ್ನವಾಗಿವೆ." },
      },
    },
    receipt: {
      title: "ರಶೀದಿ ಹೋಲಿಕೆ",
      subtitle: "ಮಂಡಿ ಚೀಟಿ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ನಿಮ್ಮ ಲೆಕ್ಕದೊಂದಿಗೆ ಹೋಲಿಸಿ",
      uploadTitle: "ಫೋಟೋ ತೆಗೆಯಿರಿ ಅಥವಾ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
      uploadLoading: "ರಶೀದಿ ಓದುತ್ತಿದೆ...",
      uploadHint: "JPG, PNG ಅಥವಾ PDF",
      demoBtn: "ಡೆಮೋ ರಶೀದಿ ಪ್ರಯತ್ನಿಸಿ",
      detectedTitle: "ರಶೀದಿಯಲ್ಲಿ ಸಿಕ್ಕ ವಿವರ",
      compareTitle: "ರಶೀದಿ vs ರೈತರ ವಿವರ",
      noFields: "ಸಂಖ್ಯೆಗಳು ಸ್ಪಷ್ಟವಾಗಿಲ್ಲ. ದಯವಿಟ್ಟು ಕೈಯಾರೆ ನಮೂದಿಸಿ.",
      farmerLabel: "ರೈತ",
      receiptLabel: "ರಶೀದಿ",
      applyBtn: "ರಶೀದಿ ಮೌಲ್ಯ ಬಳಸಿ",
      continueBtn: "ಪರಿಶೀಲನೆಗೆ ಮುಂದುವರಿಯಿರಿ",
      matched: "ಹೊಂದಾಣಿಕೆ",
      conflict: "ವ್ಯತ್ಯಾಸ",
    },
    share: {
      title: "ಉಳಿಸಿ ಮತ್ತು ಹಂಚಿ",
      subtitle: "ಅಧಿಕೃತ PDF ವರದಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ",
      noDataTitle: "ಯಾವುದೇ ಲೆಕ್ಕ ಸಿದ್ಧವಿಲ್ಲ",
      noDataDesc: "PDF ಮೊದಲು ಲೆಕ್ಕಾಚಾರ ಪೂರ್ಣಗೊಳಿಸಿ.",
      downloadPdf: "PDF ವರದಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ",
      downloadingPdf: "PDF ತಯಾರಾಗುತ್ತಿದೆ...",
      downloadedPdf: "PDF ಡೌನ್‌ಲೋಡ್ ಆಯಿತು ✓",
      copyBtn: "ಸಾರಾಂಶ ಕಾಪಿ",
      copiedBtn: "ಕಾಪಿ ಆಯಿತು ✓",
      shareBtn: "ಹಂಚಿ",
      viewHistory: "ಉಳಿಸಿದ ದಾಖಲೆ ನೋಡಿ",
    },
    history: {
      title: "ಉಳಿಸಿದ ರಶೀದಿಗಳು",
      subtitle: "ನಿಮ್ಮ ಫೋನ್‌ನಲ್ಲಿ ಸುರಕ್ಷಿತ ದಾಖಲೆಗಳು",
      newBtn: "ಹೊಸ ಲೆಕ್ಕ",
      searchPlaceholder: "ಬೆಳೆ ಹುಡುಕಿ (ಉದಾ. Wheat, Soybean)...",
      receiptsCount: "ರಶೀದಿಗಳು",
      voiceAskPill: "ಕೇಳಿ: “ಕಳೆದ ಬಾರಿ ಗೋಧಿ ದರ ಎಷ್ಟಿತ್ತು?”",
      chips: { all: "ಎಲ್ಲಾ", shortfall: "ಕಡಿಮೆ ಹಣ", matched: "ಸರಿ", partial: "ಬಾಕಿ", allTime: "ಎಲ್ಲಾ ಸಮಯ", today: "ಇಂದು", days7: "7 ದಿನ", days30: "30 ದಿನ" },
      emptyTitle: "ಇನ್ನೂ ಯಾವುದೇ ಉಳಿಸಿದ ರಶೀದಿ ಇಲ್ಲ",
      emptyDesc: "ಲೆಕ್ಕ ಹಾಕಿದ ನಂತರ 'ದಾಖಲೆ ಉಳಿಸಿ' ಒತ್ತಿ.",
      tryDemoBtn: "25 ಕ್ವಿಂಟಾಲ್ ಗೋಧಿ ಉದಾಹರಣೆ",
      loadSampleBtn: "ನಮೂನೆ ಇತಿಹಾಸ ತುಂಬಿ (ಡೆಮೋ)",
      expected: "ಬರಬೇಕಾದದ್ದು",
      received: "ಸಿಕ್ಕಿದ್ದು",
      diff: "ವ್ಯತ್ಯಾಸ",
    },
    profile: {
      title: "ಸೆಟ್ಟಿಂಗ್ಸ್ ಮತ್ತು ಗೌಪ್ಯತೆ",
      subtitle: "ಭಾಷೆ ಮತ್ತು ಮೈಕ್ ಗೌಪ್ಯತೆ ನಿಯಂತ್ರಣ",
      modeTitle: "ಪ್ರವೇಶ ಮೋಡ್",
      openBadge: "ತೆರೆದ ಪೂರ್ವವೀಕ್ಷಣೆ — ಲಾಗಿನ್ ಅಗತ್ಯವಿಲ್ಲ",
      openDesc: "ಲಾಗಿನ್ ಇಲ್ಲದೆಯೇ ಧ್ವನಿ ಲೆಕ್ಕ, ರಶೀದಿ ಮತ್ತು PDF ಬಳಸಬಹುದು.",
      languageTitle: "ಭಾಷೆ ಆಯ್ಕೆ",
      active: "ಸಕ್ರಿಯ",
      privacyTitle: "ಮೈಕ್ ಮತ್ತು ಡೇಟಾ ಗೌಪ್ಯತೆ",
      privacyDesc: "ನೀವು ಒತ್ತಿದಾಗ ಮಾತ್ರ ಮೈಕ್ ರೆಕಾರ್ಡ್ ಮಾಡುತ್ತದೆ.",
      clearBtn: "ಸ್ಥಳೀಯ ಇತಿಹಾಸ ಅಳಿಸಿ",
      clearedBtn: "ಇತಿಹಾಸ ಅಳಿಸಲಾಗಿದೆ ✓",
    },
    calculator: { title: "ಮಂಡಿ ಕ್ಯಾಲ್ಕುಲೇಟರ್" },
    common: { changeLanguage: "ಭಾಷೆ ಬದಲಿಸಿ", back: "ಹಿಂದೆ" },
  },

  ml: {
    brand: { name: "മണ്ടി ന്യായ്", tagline: "ഓരോ വിളയ്ക്കും കൃത്യമായ കണക്ക്" },
    steps: { speak: "1. പറയുക", check: "2. പരിശോധിക്കുക", result: "3. ഫലം" },
    welcome: {
      headline: "സംസാരിച്ച് നിങ്ങളുടെ വിള വിൽപ്പനയുടെ കൃത്യമായ കണക്ക് അറിയൂ",
      subheadline: "തൂക്കം, നിരക്ക്, കിഴിവുകൾ എന്നിവ പറയൂ — ഉടൻ ശരിയായ തുക പരിശോധിക്കാം.",
      chooseLanguage: "നിങ്ങളുടെ ഭാഷ തിരഞ്ഞെടുക്കുക",
      continueBtn: "തുടങ്ങുക",
      trustNote: "നിങ്ങൾ ടാപ്പ് ചെയ്യുമ്പോൾ മാത്രമേ മൈക്ക് ഓൺ ആകൂ.",
    },
    nav: { home: "ഹോം", voice: "പറയുക", history: "രേഖകൾ", profile: "സെറ്റിംഗ്സ്" },
    home: {
      greeting: "നമസ്കാരം, കർഷക സുഹൃത്തേ",
      justSpeakTitle: "നേരിട്ട് സംസാരിക്കൂ",
      justSpeakSub: "ഒന്നും തിരഞ്ഞെടുക്കേണ്ട — സഹായി സ്വയം മനസ്സിലാക്കും",
      startVoiceCta: "സംസാരിച്ച് കണക്ക് തുടങ്ങൂ",
      intentNewSale: "പുതിയ വിൽപ്പന",
      intentHistory: "പഴയ കണക്ക്",
      intentReceipt: "രസീത് പരിശോധന",
      intentPending: "ബാക്കി തുക",
      trySayingTitle: "ഇങ്ങനെ പറഞ്ഞു നോക്കൂ",
      swipeHint: "സ്വൈപ്പ് →",
      speakLink: "പറയുക",
      cardSaleBadge: "പുതിയ വിൽപ്പന",
      cardSaleQuote: "“25 ക്വിന്റൽ ഗോതമ്പ് ₹2,400 നിരക്കിൽ വിറ്റു”",
      cardShortfallBadge: "വ്യത്യാസം അറിയുക",
      cardShortfallQuote: "“എനിക്ക് ₹53,000 മാത്രം എന്തുകൊണ്ട് കിട്ടി?”",
      cardReceiptBadge: "രസീത് ഒത്തുനോക്കൂ",
      cardReceiptQuote: "“മണ്ടി രസീത് ഫോട്ടോ വഴി പരിശോധിക്കൂ”",
      recentTitle: "സമീപകാല കണക്കുകൾ",
      recentEmpty: "ഇതുവരെ രേഖകളൊന്നുമില്ല. സംസാരിച്ച് തുടങ്ങൂ.",
      viewAll: "എല്ലാം കാണുക",
    },
    voice: {
      title: "ശബ്ദ കണക്ക്",
      subtitle: "മണ്ടി ന്യായ് സഹായിയോട് സംസാരിക്കൂ",
      micNotice: "നിങ്ങൾ ടാപ്പ് ചെയ്യുമ്പോൾ മാത്രമേ മൈക്ക് പ്രവർത്തിക്കൂ",
      states: {
        disconnected: "സംസാരിക്കാൻ മൈക്ക് ടാപ്പ് ചെയ്യുക",
        connecting: "ബന്ധിപ്പിക്കുന്നു...",
        listening: "കേൾക്കുന്നു — വിൽപ്പനയെക്കുറിച്ച് പറയൂ",
        speaking: "സഹായി സംസാരിക്കുന്നു...",
        muted: "മൈക്ക് മ്യൂട്ട് ആണ്",
        error: "കണക്ഷൻ പ്രശ്നം — താഴെയുള്ള ഉദാഹരണം പരീക്ഷിക്കൂ",
      },
      actions: {
        start: "സംസാരിക്കുക",
        stop: "നിർത്തുക",
        mute: "മ്യൂട്ട്",
        unmute: "അൺമ്യൂട്ട്",
        reviewDraft: "വിവരങ്ങൾ പരിശോധിക്കുക",
        calcAndSave: "രസീത് കണക്കാക്കി സേവ് ചെയ്യുക",
      },
      transcriptTitle: "സംഭാഷണം",
      transcriptEmpty: "മൈക്ക് അമർത്തി സംസാരിക്കുക, അല്ലെങ്കിൽ ഉദാഹരണം ടാപ്പ് ചെയ്യുക:",
      promptHint: "വിള, തൂക്കം, നിരക്ക്, ലഭിച്ച തുക എന്നിവ വ്യക്തമായി പറയൂ.",
      micActivePill: "മൈക്ക് ഓൺ",
      micMutedPill: "മ്യൂട്ട്",
      notConfiguredTitle: "പ്രിവ്യൂ മോഡ്",
      notConfiguredDesc: "തത്സമയ കോളിന് കീ ആവശ്യമാണ്, അല്ലെങ്കിൽ ഉദാഹരണം ടാപ്പ് ചെയ്യുക.",
      capturedTitle: "രേഖപ്പെടുത്തിയ വിവരങ്ങൾ",
      understoodLabel: "മനസ്സിലായി",
      newSaleIntent: "പുതിയ വിള വിൽപ്പന കണക്ക്",
      langDetectedPill: "ഭാഷ: മലയാളം",
      checklistLabels: { crop: "വിള", quantity: "തൂക്കം", rate: "നിരക്ക്", weightCut: "തൂക്ക കിഴിവ്", transportFee: "യാത്ര / ഫീസ്", amountPaid: "ലഭിച്ച തുക" },
      sampleTitle: "ഉദാഹരണങ്ങൾ (1 ടാപ്പ്):",
      samples: [
        "I sold 25 quintals of wheat at ₹2,400 per quintal, 100 kg deducted, ₹2,000 transport, received ₹53,000",
        "Sold 15 quintals soybean at ₹4,200 per quintal, received ₹30,000",
      ],
    },
    review: {
      title: "കേട്ട് ഉറപ്പിക്കുക",
      subtitle: "കണക്കാക്കുന്നതിന് മുമ്പ് സംഖ്യകൾ പരിശോധിക്കുക",
      voiceBtn: "സംസാരിച്ച് മാറ്റുക",
      listenHint: "കണക്കാക്കുന്നതിന് മുമ്പ് നിങ്ങളുടെ വിവരങ്ങൾ കേൾക്കൂ",
      voiceCorrectionHint: "തെറ്റുണ്ടോ? ടൈപ്പ് ചെയ്യാതെ സംസാരിച്ച് മാറ്റൂ",
      quickPresetsLabel: "25 ക്വിന്റൽ ഗോതമ്പ് ഉദാഹരണം നിറയ്ക്കുക",
      cropSection: "1. വിളയും തൂക്കവും",
      cropLabel: "വിളയുടെ പേര്",
      cropPlaceholder: "ഉദാ. ഗോതമ്പ്",
      grossWeightLabel: "ആകെ തൂക്കം",
      weightUnitLabel: "യൂണിറ്റ്",
      rateLabel: "നിരക്ക് (₹)",
      rateUnitLabel: "നിരക്ക് യൂണിറ്റ്",
      netWeightLabel: "നെറ്റ് തൂക്കം (ഓപ്ഷണൽ)",
      netWeightPlaceholder: "കിഴിവ് ഇതിനകം കുറച്ചെങ്കിൽ മാത്രം",
      deductionsSection: "2. കിഴിവുകളും ചെലവുകളും",
      addWeightDeduction: "+ തൂക്കം (kg)",
      addRupeeDeduction: "+ ഫീസ് (₹)",
      noDeductions: "കിഴിവുകളൊന്നും ചേർത്തിട്ടില്ല.",
      paymentsSection: "3. ലഭിച്ച തുക",
      addPayment: "+ തുക ചേർക്കുക",
      pendingPromise: "പിന്നീട് ലഭിക്കും (ബാക്കി)",
      submitBtn: "കൃത്യമായ കണക്ക് കാണുക",
      submittingBtn: "കണക്കാക്കുന്നു...",
      missingError: "ദയവായി വിള, തൂക്കം, നിരക്ക് എന്നിവ നൽകുക.",
      units: { quintal: "ക്വിന്റൽ (100 kg)", kg: "കിലോഗ്രാം (kg)", tonne: "ടൺ (1000 kg)" },
      paymentModes: { cash: "പണം", upi: "UPI", bank: "ബാങ്ക്", advance: "അഡ്വാൻസ്" },
    },
    reconcile: {
      title: "നിങ്ങളുടെ കൃത്യമായ കണക്ക്",
      noDataTitle: "ഇതുവരെ കണക്കുകളൊന്നുമില്ല",
      noDataDesc: "ആദ്യം വിൽപ്പന വിവരങ്ങൾ നൽകുക.",
      goToReview: "വിവരങ്ങളിലേക്ക് പോകുക",
      listenBtn: "കണക്ക് കേൾക്കുക",
      stopListenBtn: "നിർത്തുക",
      grossAmount: "ആകെ വിള മൂല്യം",
      quantityDeduction: "തൂക്ക കിഴിവ്",
      monetaryDeduction: "യാത്ര / മണ്ടി ചെലവ്",
      expectedPayment: "ലഭിക്കേണ്ട തുക",
      totalReceived: "ലഭിച്ച തുക",
      shortfallLabel: "കുറവ് (വ്യത്യാസം)",
      extraLabel: "കൂടുതൽ ലഭിച്ചത്",
      reasonsTitle: "വ്യത്യാസത്തിനുള്ള സാധ്യതയുള്ള കാരണങ്ങൾ",
      reason1: "ഇവിടെ രേഖപ്പെടുത്താത്ത ഹമാലി അല്ലെങ്കിൽ മണ്ടി ഫീസ്",
      reason2: "പഴയ അഡ്വാൻസ് അല്ലെങ്കിൽ വായ്പ കുറച്ചത്",
      askBuyerPrefix: "വ്യാപാരിയോട് ചോദിക്കാം:",
      askBuyerSuffix: "എന്തിനാണ് കുറച്ചത്?",
      neutralNote: "ഇത് നിങ്ങളുടെ കണക്കുകളുടെ അടിസ്ഥാനത്തിലാണ്, ആരോപണമല്ല.",
      addRemainingBtn: "+ ബാക്കി തുക ചേർക്കുക",
      editBtn: "തിരുത്തുക",
      checkReceiptBtn: "രസീത് പരിശോധിക്കുക",
      saveHistoryBtn: "രേഖ സേവ് ചെയ്യുക",
      savedHistoryBtn: "സേവ് ചെയ്തു ✓",
      shareBtn: "PDF ഡൗൺലോഡ് / ഷെയർ",
      outcomes: {
        MATCHED: { title: "കണക്ക് കൃത്യമാണ്", summary: "ലഭിച്ച തുകയും കണക്കും പൂർണ്ണമായി യോജിക്കുന്നു." },
        UNEXPLAINED_SHORTFALL: { title: "തുക കുറവാണ്", summary: "ചെലവുകൾ കുറച്ച ശേഷവും പ്രതീക്ഷിച്ചതിലും കുറവാണ് ലഭിച്ചത്." },
        PARTIALLY_PAID: { title: "ഭാഗിക പേയ്മെന്റ്", summary: "കുറച്ചു തുക ലഭിച്ചു, ബാക്കി പിന്നീട് ലഭിക്കും." },
        HIGHER_PAYMENT: { title: "കൂടുതൽ തുക ലഭിച്ചു", summary: "കണക്കാക്കിയതിലും കൂടുതൽ തുക ലഭിച്ചു." },
        MISSING_INFORMATION: { title: "വിവരങ്ങൾ അപൂർണ്ണമാണ്", summary: "തൂക്കമോ നിരക്കോ നൽകിയിട്ടില്ല." },
        SOURCE_CONFLICT: { title: "രസീത് വ്യത്യാസം", summary: "രസീതിലെ സംഖ്യകൾ നിങ്ങളുടെ വിവരങ്ങളിൽ നിന്ന് വ്യത്യസ്തമാണ്." },
      },
    },
    receipt: {
      title: "രസീത് പരിശോധന",
      subtitle: "മണ്ടി രസീത് അപ്‌ലോഡ് ചെയ്ത് ഒത്തുനോക്കൂ",
      uploadTitle: "ഫോട്ടോ എടുക്കുക അല്ലെങ്കിൽ അപ്‌ലോഡ് ചെയ്യുക",
      uploadLoading: "രസീത് വായിക്കുന്നു...",
      uploadHint: "JPG, PNG അല്ലെങ്കിൽ PDF",
      demoBtn: "ഡെമോ രസീത് പരീക്ഷിക്കുക",
      detectedTitle: "രസീതിൽ നിന്ന് ലഭിച്ച വിവരങ്ങൾ",
      compareTitle: "രസീതും കർഷകന്റെ വിവരവും",
      noFields: "സംഖ്യകൾ വ്യക്തമല്ല. ദയവായി നേരിട്ട് നൽകുക.",
      farmerLabel: "കർഷകൻ",
      receiptLabel: "രസീത്",
      applyBtn: "രസീത് വില ഉപയോഗിക്കുക",
      continueBtn: "തുടരുക",
      matched: "യോജിച്ചു",
      conflict: "വ്യത്യാസം",
    },
    share: {
      title: "സേവ് & ഷെയർ",
      subtitle: "PDF റിപ്പോർട്ട് ഡൗൺലോഡ് ചെയ്യുക",
      noDataTitle: "കണക്ക് തയ്യാറല്ല",
      noDataDesc: "PDF-ന് മുമ്പ് കണക്ക് പൂർത്തിയാക്കുക.",
      downloadPdf: "PDF റിപ്പോർട്ട് ഡൗൺലോഡ്",
      downloadingPdf: "തയ്യാറാക്കുന്നു...",
      downloadedPdf: "ഡൗൺലോഡ് ചെയ്തു ✓",
      copyBtn: "കോപ്പി ചെയ്യുക",
      copiedBtn: "കോപ്പി ചെയ്തു ✓",
      shareBtn: "ഷെയർ",
      viewHistory: "രേഖകൾ കാണുക",
    },
    history: {
      title: "സേവ് ചെയ്ത രസീതുകൾ",
      subtitle: "നിങ്ങളുടെ ഫോണിലെ സുരക്ഷിത രേഖകൾ",
      newBtn: "പുതിയ കണക്ക്",
      searchPlaceholder: "വിള തിരയുക (Wheat, Soybean)...",
      receiptsCount: "രസീതുകൾ",
      voiceAskPill: "ചോദിക്കൂ: “കഴിഞ്ഞ തവണ ഗോതമ്പിന് എന്ത് വില കിട്ടി?”",
      chips: { all: "എല്ലാം", shortfall: "കുറവ്", matched: "ശരി", partial: "ബാക്കി", allTime: "എല്ലാം", today: "ഇന്ന്", days7: "7 ദിവസം", days30: "30 ദിവസം" },
      emptyTitle: "ഇതുവരെ രസീതുകളൊന്നുമില്ല",
      emptyDesc: "കണക്ക് ശേഷം 'രേഖ സേവ് ചെയ്യുക' അമർത്തുക.",
      tryDemoBtn: "25 ക്വിന്റൽ ഗോതമ്പ് ഉദാഹരണം",
      loadSampleBtn: "സാമ്പിൾ ചരിത്രം ചേർക്കുക (ഡെമോ)",
      expected: "ലഭിക്കേണ്ടത്",
      received: "ലഭിച്ചത്",
      diff: "വ്യത്യാസം",
    },
    profile: {
      title: "സെറ്റിംഗ്സ് & സ്വകാര്യത",
      subtitle: "ഭാഷയും മൈക്ക് സ്വകാര്യതയും",
      modeTitle: "ആക്സസ് മോഡ്",
      openBadge: "ഓപ്പൺ പ്രിവ്യൂ — ലോഗിൻ ആവശ്യമില്ല",
      openDesc: "ലോഗിൻ ഇല്ലാതെ തന്നെ എല്ലാ സൗകര്യങ്ങളും ലഭ്യമാണ്.",
      languageTitle: "ഭാഷ തിരഞ്ഞെടുക്കുക",
      active: "സജീവം",
      privacyTitle: "മൈക്കും ഡാറ്റ സുരക്ഷയും",
      privacyDesc: "നിങ്ങൾ അമർത്തുമ്പോൾ മാത്രമേ മൈക്ക് റെക്കോർഡ് ചെയ്യൂ.",
      clearBtn: "ലോക്കൽ ചരിത്രം മായ്ക്കുക",
      clearedBtn: "മായ്ച്ചു ✓",
    },
    calculator: { title: "മണ്ടി കാൽക്കുലേറ്റർ" },
    common: { changeLanguage: "ഭാഷ മാറ്റുക", back: "പിന്നിലേക്ക്" },
  },

  ta: {
    brand: { name: "மண்டி நியாய்", tagline: "ஒவ்வொரு பயிருக்கும் சரியான கணக்கு" },
    steps: { speak: "1. பேசுங்கள்", check: "2. சரிபாருங்கள்", result: "3. முடிவு" },
    welcome: {
      headline: "பேசி உங்கள் பயிர் விற்பனையின் சரியான கணக்கை அறியுங்கள்",
      subheadline: "எடை, விலை மற்றும் கழிவுகளைச் சொல்லுங்கள் — உடனே சரியான தொகையைச் சரிபார்ப்போம்.",
      chooseLanguage: "உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்",
      continueBtn: "தொடங்குங்கள்",
      trustNote: "நீங்கள் அழுத்தினால் மட்டுமே மைக் ஆன் ஆகும்.",
    },
    nav: { home: "முகப்பு", voice: "பேசு", history: "பதிவுகள்", profile: "அமைப்புகள்" },
    home: {
      greeting: "வணக்கம், விவசாய நண்பரே",
      justSpeakTitle: "சும்மா பேசுங்கள்",
      justSpeakSub: "எதையும் தேர்ந்தெடுக்க வேண்டாம் — உதவியாளர் புரிந்துகொள்வார்",
      startVoiceCta: "பேசி கணக்கைத் தொடங்குங்கள்",
      intentNewSale: "புதிய விற்பனை",
      intentHistory: "பழைய கணக்கு",
      intentReceipt: "ரசீது சரிபார்ப்பு",
      intentPending: "நிலுவை பணம்",
      trySayingTitle: "இப்படிப் பேசிப் பாருங்கள்",
      swipeHint: "நகர்த்தவும் →",
      speakLink: "பேசு",
      cardSaleBadge: "புதிய விற்பனை",
      cardSaleQuote: "“25 குவிண்டால் கோதுமை ₹2,400 விலைக்கு விற்றேன்”",
      cardShortfallBadge: "குறைவை அறிக",
      cardShortfallQuote: "“எனக்கு ₹53,000 மட்டும் ஏன் கிடைத்தது?”",
      cardReceiptBadge: "ரசீது ஒப்பிடு",
      cardReceiptQuote: "“மண்டி ரசீதை புகைப்படம் மூலம் சரிபார்க்கவும்”",
      recentTitle: "சமீபத்திய கணக்குகள்",
      recentEmpty: "இன்னும் சேமிக்கப்பட்ட கணக்குகள் இல்லை. பேசித் தொடங்குங்கள்.",
      viewAll: "அனைத்தும் பார்",
    },
    voice: {
      title: "குரல் கணக்கு",
      subtitle: "மண்டி நியாய் உதவியாளரிடம் பேசுங்கள்",
      micNotice: "நீங்கள் தட்டினால் மட்டுமே மைக் இயங்கும்",
      states: {
        disconnected: "பேச மைக் பொத்தானை அழுத்தவும்",
        connecting: "இணைகிறது...",
        listening: "கேட்கிறது — விற்பனை விவரத்தைச் சொல்லுங்கள்",
        speaking: "உதவியாளர் பேசுகிறார்...",
        muted: "மைக் மியூட்டில் உள்ளது",
        error: "இணைப்பு சிக்கல் — கீழே உள்ள உதாரணத்தைத் தட்டவும்",
      },
      actions: {
        start: "பேசத் தொடங்கு",
        stop: "நிறுத்து",
        mute: "மைக் மியூட்",
        unmute: "மைக் ஆன்",
        reviewDraft: "விவரங்களைச் சரிபார்",
        calcAndSave: "ரசீதைக் கணக்கிட்டு சேமி",
      },
      transcriptTitle: "உரையாடல்",
      transcriptEmpty: "மைக்கை அழுத்திப் பேசுங்கள் அல்லது உதாரணத்தைத் தட்டுங்கள்:",
      promptHint: "பயிர், எடை, விலை மற்றும் பெற்ற தொகையைத் தெளிவாகச் சொல்லுங்கள்.",
      micActivePill: "மைக் ஆன்",
      micMutedPill: "மியூட்",
      notConfiguredTitle: "முன்னோட்ட முறை",
      notConfiguredDesc: "நேரடி அழைப்பிற்கு சர்வர் விசை தேவை, அல்லது உதாரணத்தைத் தட்டவும்.",
      capturedTitle: "பதிவான விவரங்கள்",
      understoodLabel: "புரிந்தது",
      newSaleIntent: "புதிய பயிர் விற்பனை கணக்கு",
      langDetectedPill: "மொழி: தமிழ்",
      checklistLabels: { crop: "பயிர்", quantity: "எடை", rate: "விலை", weightCut: "எடை கழிவு", transportFee: "வாடகை / கட்டணம்", amountPaid: "பெற்ற தொகை" },
      sampleTitle: "உதாரண வாக்கியங்கள் (1 தட்டு):",
      samples: [
        "I sold 25 quintals of wheat at ₹2,400 per quintal, 100 kg deducted, ₹2,000 transport, received ₹53,000",
        "Sold 15 quintals soybean at ₹4,200 per quintal, received ₹30,000",
      ],
    },
    review: {
      title: "கேட்டு உறுதிப்படுத்துங்கள்",
      subtitle: "கணக்கிடும் முன் எண்களைச் சரிபாருங்கள்",
      voiceBtn: "பேசி மாற்று",
      listenHint: "கணக்கிடும் முன் உங்கள் விவரங்களைக் கேளுங்கள்",
      voiceCorrectionHint: "தவறு உள்ளதா? தட்டச்சு செய்யாமல் பேசி மாற்றவும்",
      quickPresetsLabel: "25 குவிண்டால் கோதுமை உதாரணத்தை நிரப்பு",
      cropSection: "1. பயிர் மற்றும் எடை",
      cropLabel: "பயிர் பெயர்",
      cropPlaceholder: "எ.கா. கோதுமை",
      grossWeightLabel: "மொத்த எடை",
      weightUnitLabel: "அலகு",
      rateLabel: "விலை (₹)",
      rateUnitLabel: "விலை அலகு",
      netWeightLabel: "நிகர எடை (விருப்பத்தேர்வு)",
      netWeightPlaceholder: "கழிவு ஏற்கனவே கழிந்திருந்தால் மட்டும்",
      deductionsSection: "2. கழிவுகள் மற்றும் கட்டணங்கள்",
      addWeightDeduction: "+ எடை (kg)",
      addRupeeDeduction: "+ கட்டணம் (₹)",
      noDeductions: "கழிவுகள் எதுவும் சேர்க்கப்படவில்லை.",
      paymentsSection: "3. பெற்ற தொகை",
      addPayment: "+ தொகை சேர்",
      pendingPromise: "பின்னர் கிடைக்கும் (நிலுவை)",
      submitBtn: "சரியான கணக்கைக் கணக்கிடு",
      submittingBtn: "கணக்கிடுகிறது...",
      missingError: "பயிர், எடை மற்றும் விலையை உள்ளிடவும்.",
      units: { quintal: "குவிண்டால் (100 kg)", kg: "கிலோ (kg)", tonne: "டன் (1000 kg)" },
      paymentModes: { cash: "ரொக்கம்", upi: "UPI", bank: "வங்கி", advance: "முன்பணம்" },
    },
    reconcile: {
      title: "உங்கள் சரியான கணக்கு",
      noDataTitle: "கணக்கு எதுவும் இல்லை",
      noDataDesc: "முதலில் விற்பனை விவரங்களை உள்ளிடவும்.",
      goToReview: "விவரங்களுக்குச் செல்லவும்",
      listenBtn: "கணக்கைக் கேளுங்கள்",
      stopListenBtn: "நிறுத்து",
      grossAmount: "மொத்த பயிர் மதிப்பு",
      quantityDeduction: "எடை கழிவு",
      monetaryDeduction: "வாடகை / மண்டி கட்டணம்",
      expectedPayment: "கிடைக்க வேண்டிய தொகை",
      totalReceived: "பெற்ற தொகை",
      shortfallLabel: "குறைவு (வேறுபாடு)",
      extraLabel: "கூடுதலாகப் பெற்றது",
      reasonsTitle: "வேறுபாட்டிற்கான சாத்தியமான காரணங்கள்",
      reason1: "இங்கு பதிவாகாத கூலி அல்லது மண்டி கட்டணம்",
      reason2: "பழைய முன்பணம் அல்லது கடன் கழிக்கப்பட்டிருக்கலாம்",
      askBuyerPrefix: "வியாபாரியிடம் கேட்கலாம்:",
      askBuyerSuffix: "எதற்காக கழிக்கப்பட்டது?",
      neutralNote: "இது உங்கள் தரவுகளின் அடிப்படையிலான கணக்கு, குற்றச்சாட்டு அல்ல.",
      addRemainingBtn: "+ மீதி தொகையைச் சேர்",
      editBtn: "திருத்து",
      checkReceiptBtn: "ரசீதைச் சரிபார்",
      saveHistoryBtn: "பதிவைச் சேமி",
      savedHistoryBtn: "சேமிக்கப்பட்டது ✓",
      shareBtn: "PDF பதிவிறக்கம் / பகிர்",
      outcomes: {
        MATCHED: { title: "கணக்கு சரியாக உள்ளது", summary: "பெற்ற தொகையும் எதிர்பார்த்த கணக்கும் முழுமையாகப் பொருந்துகின்றன." },
        UNEXPLAINED_SHORTFALL: { title: "குறைவான தொகை", summary: "கழிவுகள் போகவும் எதிர்பார்த்த தொகையை விடக் குறைவாகக் கிடைத்துள்ளது." },
        PARTIALLY_PAID: { title: "பகுதி பணம்", summary: "ஒரு பகுதி கிடைத்துள்ளது, மீதி பின்னர் தரப்படும்." },
        HIGHER_PAYMENT: { title: "அதிக தொகை கிடைத்தது", summary: "கணக்கிட்டதை விடச் சற்று அதிக தொகை கிடைத்துள்ளது." },
        MISSING_INFORMATION: { title: "தகவல் முழுமையற்றது", summary: "எடை அல்லது விலை விவரம் இல்லை." },
        SOURCE_CONFLICT: { title: "ரசீது வேறுபாடு", summary: "ரசீதில் உள்ள எண்கள் உங்கள் பதிவிலிருந்து மாறுபடுகின்றன." },
      },
    },
    receipt: {
      title: "ரசீது ஒப்பீடு",
      subtitle: "மண்டி ரசீதை பதிவேற்றி ஒப்பிடுங்கள்",
      uploadTitle: "புகைப்படம் எடுக்கவும் அல்லது பதிவேற்றவும்",
      uploadLoading: "ரசீதைப் படிக்கிறது...",
      uploadHint: "JPG, PNG அல்லது PDF",
      demoBtn: "மாதிரி ரசீதை முயற்சி செய்",
      detectedTitle: "ரசீதில் கண்டறியப்பட்ட விவரம்",
      compareTitle: "ரசீது vs விவசாயி பதிவு",
      noFields: "எண்கள் தெளிவாக இல்லை. தயவுசெய்து கைமுறையாக உள்ளிடவும்.",
      farmerLabel: "விவசாயி",
      receiptLabel: "ரசீது",
      applyBtn: "ரசீது மதிப்பைப் பயன்படுத்து",
      continueBtn: "தொடரவும்",
      matched: "பொருந்தியது",
      conflict: "வேறுபாடு",
    },
    share: {
      title: "சேமி & பகிர்",
      subtitle: "அதிகாரப்பூர்வ PDF அறிக்கையைப் பதிவிறக்கவும்",
      noDataTitle: "கணக்கு தயாராக இல்லை",
      noDataDesc: "PDF-க்கு முன் கணக்கை முடிக்கவும்.",
      downloadPdf: "PDF அறிக்கை பதிவிறக்கம்",
      downloadingPdf: "உருவாக்குகிறது...",
      downloadedPdf: "பதிவிறக்கப்பட்டது ✓",
      copyBtn: "நகலெடு",
      copiedBtn: "நகலெடுக்கப்பட்டது ✓",
      shareBtn: "பகிர்",
      viewHistory: "பதிவுகளைப் பார்",
    },
    history: {
      title: "சேமித்த ரசீதுகள்",
      subtitle: "உங்கள் தொலைபேசியில் பாதுகாப்பான பதிவுகள்",
      newBtn: "புதிய கணக்கு",
      searchPlaceholder: "பயிர் தேடுங்கள் (Wheat, Soybean)...",
      receiptsCount: "ரசீதுகள்",
      voiceAskPill: "கேளுங்கள்: “கடந்த முறை கோதுமை விலை என்ன?”",
      chips: { all: "அனைத்தும்", shortfall: "குறைவு", matched: "சரி", partial: "நிலுவை", allTime: "எல்லா நேரமும்", today: "இன்று", days7: "7 நாட்கள்", days30: "30 நாட்கள்" },
      emptyTitle: "சேமித்த ரசீதுகள் இல்லை",
      emptyDesc: "கணக்கிட்ட பிறகு 'பதிவைச் சேமி' என்பதை அழுத்தவும்.",
      tryDemoBtn: "25 குவிண்டால் கோதுமை உதாரணம்",
      loadSampleBtn: "மாதிரி வரலாற்றை ஏற்று (டெமோ)",
      expected: "வரவேண்டியது",
      received: "கிடைத்தது",
      diff: "வேறுபாடு",
    },
    profile: {
      title: "அமைப்புகள் & தனியுரிமை",
      subtitle: "மொழி மற்றும் மைக் தனியுரிமை",
      modeTitle: "அணுகல் முறை",
      openBadge: "திறந்த முன்னோட்டம் — உள்நுழைவு தேவையில்லை",
      openDesc: "உள்நுழைவு இல்லாமல் அனைத்து வசதிகளையும் பயன்படுத்தலாம்.",
      languageTitle: "மொழியைத் தேர்ந்தெடுக்கவும்",
      active: "செயலில்",
      privacyTitle: "மைக் & தரவு தனியுரிமை",
      privacyDesc: "நீங்கள் அழுத்தினால் மட்டுமே மைக் பதிவு செய்யும்.",
      clearBtn: "உள்ளூர் வரலாற்றை அழி",
      clearedBtn: "அழிக்கப்பட்டது ✓",
    },
    calculator: { title: "மண்டி கால்குலேட்டர்" },
    common: { changeLanguage: "மொழி மாற்று", back: "பின்" },
  },

  bn: {
    brand: { name: "মান্ডি ন্যায়", tagline: "প্রতিটি ফসলের সঠিক হিসাব" },
    steps: { speak: "1. বলুন", check: "2. যাচাই", result: "3. ফলাফল" },
    welcome: {
      headline: "কথা বলে আপনার ফসল বিক্রির সঠিক হিসাব জানুন",
      subheadline: "ওজন, দর ও কাটা টাকা বলুন — সাথে সাথে সঠিক পাওনা যাচাই করুন।",
      chooseLanguage: "আপনার ভাষা বেছে নিন",
      continueBtn: "শুরু করুন",
      trustNote: "আপনি চাপলে তবেই মাইক চালু হবে।",
    },
    nav: { home: "হোম", voice: "বলুন", history: "রেকর্ড", profile: "সেটিংস" },
    home: {
      greeting: "নমস্কার, কৃষক ভাই",
      justSpeakTitle: "শুধু বলুন",
      justSpeakSub: "কিছু বাছাই করতে হবে না — সহকারী নিজেই বুঝে নেবে",
      startVoiceCta: "কথা বলে হিসাব শুরু করুন",
      intentNewSale: "নতুন বিক্রি",
      intentHistory: "পুরনো হিসাব",
      intentReceipt: "রসিদ যাচাই",
      intentPending: "বাকি টাকা",
      trySayingTitle: "এভাবে বলে দেখুন",
      swipeHint: "সরান →",
      speakLink: "বলুন",
      cardSaleBadge: "নতুন বিক্রি",
      cardSaleQuote: "“25 কুইন্টাল গম ₹2,400 দরে বিক্রি করেছি”",
      cardShortfallBadge: "পার্থক্য বুঝুন",
      cardShortfallQuote: "“আমাকে শুধু ₹53,000 কেন দেওয়া হলো?”",
      cardReceiptBadge: "রসিদ মেলান",
      cardReceiptQuote: "“মান্ডির স্লিপ ছবি তুলে যাচাই করুন”",
      recentTitle: "সাম্প্রতিক হিসাব",
      recentEmpty: "এখনো কোনো সংরক্ষিত হিসাব নেই। কথা বলে শুরু করুন।",
      viewAll: "সব দেখুন",
    },
    voice: {
      title: "কথায় হিসাব",
      subtitle: "মান্ডি ন্যায় সহকারীর সাথে কথা বলুন",
      micNotice: "আপনি ট্যাপ করলেই কেবল মাইক চালু হয়",
      states: {
        disconnected: "কথা বলতে মাইক বাটনে চাপ দিন",
        connecting: "সংযোগ হচ্ছে...",
        listening: "শুনছি — আপনার বিক্রির কথা বলুন",
        speaking: "সহকারী কথা বলছে...",
        muted: "মাইক মিউট আছে",
        error: "সংযোগে সমস্যা — নিচের উদাহরণ ট্যাপ করুন",
      },
      actions: {
        start: "কথা শুরু করুন",
        stop: "থামান",
        mute: "মাইক মিউট",
        unmute: "মাইক চালু",
        reviewDraft: "তথ্য যাচাই করুন",
        calcAndSave: "রসিদ হিসাব করে সেভ করুন",
      },
      transcriptTitle: "কথোপকথন",
      transcriptEmpty: "মাইক চেপে বলুন, অথবা নিচের উদাহরণ ট্যাপ করুন:",
      promptHint: "ফসল, ওজন, দর এবং প্রাপ্ত টাকা পরিষ্কারভাবে বলুন।",
      micActivePill: "মাইক চালু",
      micMutedPill: "মিউট",
      notConfiguredTitle: "প্রিভিউ মোড",
      notConfiguredDesc: "লাইভ কলের জন্য সার্ভার কী প্রয়োজন, অথবা উদাহরণ ট্যাপ করুন।",
      capturedTitle: "সংগৃহীত তথ্য",
      understoodLabel: "বুঝেছি",
      newSaleIntent: "নতুন ফসল বিক্রির হিসাব",
      langDetectedPill: "ভাষা: বাংলা",
      checklistLabels: { crop: "ফসল", quantity: "ওজন", rate: "দর", weightCut: "ওজন কাটা", transportFee: "ভাড়া / খরচ", amountPaid: "প্রাপ্ত টাকা" },
      sampleTitle: "নমুনা বাক্য (১ ট্যাপ):",
      samples: [
        "I sold 25 quintals of wheat at ₹2,400 per quintal, 100 kg deducted, ₹2,000 transport, received ₹53,000",
        "Sold 15 quintals soybean at ₹4,200 per quintal, received ₹30,000",
      ],
    },
    review: {
      title: "শুনে নিশ্চিত করুন",
      subtitle: "হিসাবের আগে সব সংখ্যা যাচাই করে নিন",
      voiceBtn: "কথা বলে বদলান",
      listenHint: "হিসাবের আগে আপনার তথ্য শুনে নিন",
      voiceCorrectionHint: "ভুল আছে? টাইপ না করে কথা বলে বদলান",
      quickPresetsLabel: "25 কুইন্টাল গমের উদাহরণ ভরুন",
      cropSection: "1. ফসল ও ওজন",
      cropLabel: "ফসলের নাম",
      cropPlaceholder: "যেমন: গম",
      grossWeightLabel: "মোট ওজন",
      weightUnitLabel: "একক",
      rateLabel: "দর (₹)",
      rateUnitLabel: "দর একক",
      netWeightLabel: "নিট ওজন (ঐচ্ছিক)",
      netWeightPlaceholder: "কাটা ওজন আগেই বাদ থাকলে",
      deductionsSection: "2. কাটা ও খরচ",
      addWeightDeduction: "+ ওজন (kg)",
      addRupeeDeduction: "+ খরচ (₹)",
      noDeductions: "কোনো কাটা যোগ করা হয়নি।",
      paymentsSection: "3. প্রাপ্ত টাকা",
      addPayment: "+ পেমেন্ট যোগ করুন",
      pendingPromise: "পরে পাওয়া যাবে (বাকি)",
      submitBtn: "সঠিক হিসাব বের করুন",
      submittingBtn: "হিসাব হচ্ছে...",
      missingError: "অনুগ্রহ করে ফসল, ওজন ও দর লিখুন।",
      units: { quintal: "কুইন্টাল (100 kg)", kg: "কেজি (kg)", tonne: "টন (1000 kg)" },
      paymentModes: { cash: "নগদ", upi: "UPI", bank: "ব্যাংক", advance: "অগ্রিম" },
    },
    reconcile: {
      title: "আপনার সঠিক হিসাব",
      noDataTitle: "এখনো কোনো হিসাব নেই",
      noDataDesc: "প্রথমে বিক্রির তথ্য দিন বা বলুন।",
      goToReview: "তথ্য যাচাইয়ে যান",
      listenBtn: "হিসাব শুনুন",
      stopListenBtn: "থামান",
      grossAmount: "মোট ফসলের দাম",
      quantityDeduction: "ওজন কাটা",
      monetaryDeduction: "ভাড়া / মান্ডি খরচ",
      expectedPayment: "পাওয়ার কথা ছিল",
      totalReceived: "পেয়েছেন",
      shortfallLabel: "কম পেয়েছেন (পার্থক্য)",
      extraLabel: "বেশি পেয়েছেন",
      reasonsTitle: "পার্থক্যের সম্ভাব্য কারণ",
      reason1: "হামালি, ওজন বা মান্ডি ফি যা এখানে লেখা হয়নি",
      reason2: "পুরনো অগ্রিম বা ধার এই টাকা থেকে কাটা হয়েছে",
      askBuyerPrefix: "ব্যবসায়ীকে জিজ্ঞাসা করতে পারেন:",
      askBuyerSuffix: "কিসের জন্য কাটা হলো?",
      neutralNote: "এটি আপনার দেওয়া তথ্যের হিসাব, কারো বিরুদ্ধে অভিযোগ নয়।",
      addRemainingBtn: "+ বাকি টাকা যোগ করুন",
      editBtn: "সংশোধন করুন",
      checkReceiptBtn: "রসিদ দেখুন",
      saveHistoryBtn: "হিসাব সেভ করুন",
      savedHistoryBtn: "সেভ হয়েছে ✓",
      shareBtn: "PDF ডাউনলোড / শেয়ার",
      outcomes: {
        MATCHED: { title: "হিসাব মিলে গেছে", summary: "প্রাপ্ত টাকা এবং সঠিক হিসাব পুরোপুরি মিলে গেছে।" },
        UNEXPLAINED_SHORTFALL: { title: "কম টাকা পেয়েছেন", summary: "খরচ বাদ দেওয়ার পরেও প্রত্যাশিত টাকার চেয়ে কম পেয়েছেন।" },
        PARTIALLY_PAID: { title: "আংশিক পেমেন্ট", summary: "কিছু টাকা পাওয়া গেছে, বাকি পরে দেওয়া হবে।" },
        HIGHER_PAYMENT: { title: "বেশি টাকা পেয়েছেন", summary: "হিসাবের চেয়ে কিছু বেশি টাকা পেয়েছেন।" },
        MISSING_INFORMATION: { title: "তথ্য অসম্পূর্ণ", summary: "ওজন বা দর দেওয়া হয়নি।" },
        SOURCE_CONFLICT: { title: "রসিদে গরমিল", summary: "রসিদের সংখ্যা আপনার তথ্যের সাথে মিলছে না।" },
      },
    },
    receipt: {
      title: "রসিদ তুলনা",
      subtitle: "মান্ডি স্লিপ আপলোড করে আপনার হিসাবের সাথে মেলান",
      uploadTitle: "ছবি তুলুন বা আপলোড করুন",
      uploadLoading: "রসিদ পড়া হচ্ছে...",
      uploadHint: "JPG, PNG বা PDF",
      demoBtn: "ডেমো রসিদ দেখুন",
      detectedTitle: "রসিদ থেকে প্রাপ্ত তথ্য",
      compareTitle: "রসিদ বনাম আপনার তথ্য",
      noFields: "স্পষ্ট সংখ্যা পাওয়া যায়নি। অনুগ্রহ করে নিজে লিখুন।",
      farmerLabel: "কৃষক",
      receiptLabel: "রসিদ",
      applyBtn: "রসিদের মান বসান",
      continueBtn: "এগিয়ে যান",
      matched: "মিলেছে",
      conflict: "পার্থক্য",
    },
    share: {
      title: "সেভ ও শেয়ার",
      subtitle: "অফিশিয়াল PDF রিপোর্ট ডাউনলোড করুন",
      noDataTitle: "কোনো হিসাব তৈরি নেই",
      noDataDesc: "PDF-এর আগে হিসাব সম্পন্ন করুন।",
      downloadPdf: "PDF রিপোর্ট ডাউনলোড",
      downloadingPdf: "তৈরি হচ্ছে...",
      downloadedPdf: "ডাউনলোড হয়েছে ✓",
      copyBtn: "কপি করুন",
      copiedBtn: "কপি হয়েছে ✓",
      shareBtn: "শেয়ার",
      viewHistory: "সংরক্ষিত রেকর্ড দেখুন",
    },
    history: {
      title: "সংরক্ষিত রসিদ",
      subtitle: "আপনার ফোনে নিরাপদ রেকর্ড",
      newBtn: "নতুন হিসাব",
      searchPlaceholder: "ফসল খুঁজুন (Wheat, Soybean)...",
      receiptsCount: "রসিদ",
      voiceAskPill: "জিজ্ঞাসা করুন: “আগের বার গমের দর কত ছিল?”",
      chips: { all: "সব", shortfall: "কম টাকা", matched: "সঠিক", partial: "বাকি", allTime: "সব সময়", today: "আজ", days7: "7 দিন", days30: "30 দিন" },
      emptyTitle: "কোনো সংরক্ষিত রসিদ নেই",
      emptyDesc: "হিসাবের পর 'হিসাব সেভ করুন' চাপুন।",
      tryDemoBtn: "25 কুইন্টাল গম উদাহরণ",
      loadSampleBtn: "নমুনা ইতিহাস ভরুন (ডেমো)",
      expected: "পাওনা",
      received: "প্রাপ্ত",
      diff: "পার্থক্য",
    },
    profile: {
      title: "সেটিংস ও গোপনীয়তা",
      subtitle: "ভাষা এবং মাইক গোপনীয়তা",
      modeTitle: "অ্যাক্সেস মোড",
      openBadge: "ওপেন প্রিভিউ — লগইন লাগবে না",
      openDesc: "লগইন ছাড়াই সব সুবিধা ব্যবহার করা যাবে।",
      languageTitle: "ভাষা বেছে নিন",
      active: "সক্রিয়",
      privacyTitle: "মাইক ও ডেটা সুরক্ষা",
      privacyDesc: "আপনি চাপলে তবেই মাইক রেকর্ড করে।",
      clearBtn: "লোকাল ইতিহাস মুছুন",
      clearedBtn: "মুছে ফেলা হয়েছে ✓",
    },
    calculator: { title: "মান্ডি ক্যালকুলেটার" },
    common: { changeLanguage: "ভাষা বদলান", back: "পিছনে" },
  },

  en: {
    brand: { name: "Mandi Nyay", tagline: "Har Fasal Ka Sahi Hisaab" },
    steps: { speak: "1. Speak", check: "2. Check", result: "3. Result" },
    welcome: {
      headline: "Know your exact crop payout — just by speaking",
      subheadline: "Speak weight, rate, and deductions. Verify every rupee in seconds.",
      chooseLanguage: "Choose your language",
      continueBtn: "Get Started",
      trustNote: "Your microphone only turns on when you tap to speak.",
    },
    nav: { home: "Home", voice: "Speak", history: "Records", profile: "Settings" },
    home: {
      greeting: "Namaste, Farmer",
      justSpeakTitle: "Just Speak",
      justSpeakSub: "No forms needed — your assistant understands naturally",
      startVoiceCta: "Start Voice Hisaab",
      intentNewSale: "New Sale",
      intentHistory: "Past Records",
      intentReceipt: "Check Receipt",
      intentPending: "Pending Due",
      trySayingTitle: "Try saying",
      swipeHint: "Swipe →",
      speakLink: "Speak",
      cardSaleBadge: "New Sale",
      cardSaleQuote: "“Sold 25 qtl wheat at ₹2,400/qtl”",
      cardShortfallBadge: "Spot Shortfall",
      cardShortfallQuote: "“Why did I only get ₹53,000?”",
      cardReceiptBadge: "Receipt Check",
      cardReceiptQuote: "“Compare paper parchi by photo”",
      recentTitle: "Recent Receipts",
      recentEmpty: "No saved sales yet. Tap Speak to start your first hisaab.",
      viewAll: "View all",
    },
    voice: {
      title: "Voice Hisaab",
      subtitle: "Speak with Mandi Nyay Assistant",
      micNotice: "Mic activates only when you tap Start",
      states: {
        disconnected: "Tap Start to begin voice conversation",
        connecting: "Connecting to assistant...",
        listening: "Listening — speak about your crop sale",
        speaking: "Assistant is speaking...",
        muted: "Microphone muted — session connected",
        error: "Voice issue — tap a sample phrase below",
      },
      actions: {
        start: "Start Talking",
        stop: "End Call",
        mute: "Mute Mic",
        unmute: "Unmute Mic",
        reviewDraft: "Check Details",
        calcAndSave: "Calculate & Save Receipt",
      },
      transcriptTitle: "Conversation",
      transcriptEmpty: "Tap Start to speak, or tap a sample phrase below:",
      promptHint: "Speak clearly about crop, weight, rate, deductions, and amount paid.",
      micActivePill: "Mic Live",
      micMutedPill: "Mic Muted",
      notConfiguredTitle: "Preview Mode (No Server Key)",
      notConfiguredDesc: "Live audio requires a server Sarvam key, or tap a sample phrase below.",
      capturedTitle: "Captured Details",
      understoodLabel: "Understood",
      newSaleIntent: "New Crop Sale Hisaab",
      langDetectedPill: "Lang: EN",
      checklistLabels: { crop: "Crop", quantity: "Quantity", rate: "Rate", weightCut: "Weight Cut", transportFee: "Transport / Fee", amountPaid: "Amount Paid" },
      sampleTitle: "Try a sample phrase (1 tap):",
      samples: [
        "I sold 25 quintals of wheat at ₹2,400 per quintal, 100 kg deducted, ₹2,000 transport, received ₹53,000",
        "Sold 15 quintals soybean at ₹4,200 per quintal, received ₹30,000",
      ],
    },
    review: {
      title: "Listen & Confirm",
      subtitle: "Verify every number before calculating your payment",
      voiceBtn: "Change by Voice",
      listenHint: "Hear your entered figures read back before calculating",
      voiceCorrectionHint: "Something off? Tap to speak a correction instead of typing",
      quickPresetsLabel: "Fill 25 Quintal Wheat Example",
      cropSection: "1. Crop & Weight",
      cropLabel: "Crop Name",
      cropPlaceholder: "e.g. Wheat (गेहूँ)",
      grossWeightLabel: "Gross Weight",
      weightUnitLabel: "Weight Unit",
      rateLabel: "Rate (₹)",
      rateUnitLabel: "Rate Unit",
      netWeightLabel: "Net Weight (optional, if kadta already subtracted)",
      netWeightPlaceholder: "Leave blank if using gross weight",
      deductionsSection: "2. Deductions & Charges",
      addWeightDeduction: "+ Weight (kg)",
      addRupeeDeduction: "+ Fee (₹)",
      noDeductions: "No deductions added yet.",
      paymentsSection: "3. Payments Received",
      addPayment: "+ Add Payment",
      pendingPromise: "Promised later (pending)",
      submitBtn: "Calculate Exact Hisaab",
      submittingBtn: "Calculating...",
      missingError: "Please enter crop name, weight, and rate first.",
      units: { quintal: "Quintal (100 kg)", kg: "Kilogram (kg)", tonne: "Tonne (1000 kg)" },
      paymentModes: { cash: "Cash", upi: "UPI", bank: "Bank", advance: "Advance" },
    },
    reconcile: {
      title: "Your Exact Hisaab",
      noDataTitle: "No Calculation Yet",
      noDataDesc: "Enter or speak your crop sale details first.",
      goToReview: "Go to Check Details",
      listenBtn: "Listen to Hisaab",
      stopListenBtn: "Stop Audio",
      grossAmount: "Gross Crop Value",
      quantityDeduction: "Quantity Deduction",
      monetaryDeduction: "Transport & Mandi Fees",
      expectedPayment: "Expected Payment",
      totalReceived: "Total Received",
      shortfallLabel: "Unexplained Shortfall",
      extraLabel: "Extra Received",
      reasonsTitle: "Possible reasons for the difference",
      reason1: "Unrecorded hamali, weighing, or mandi fee",
      reason2: "An earlier advance or loan adjusted in this payout",
      askBuyerPrefix: "You can politely ask the buyer:",
      askBuyerSuffix: "What was deducted?",
      neutralNote: "This calculation is based on your figures, not an accusation.",
      addRemainingBtn: "+ Record Remaining Payment",
      editBtn: "Edit Details",
      checkReceiptBtn: "Check Receipt",
      saveHistoryBtn: "Save Record",
      savedHistoryBtn: "Saved to History ✓",
      shareBtn: "Download PDF / Share",
      outcomes: {
        MATCHED: { title: "Payment Matched", summary: "The received payment matches the expected calculation." },
        UNEXPLAINED_SHORTFALL: { title: "Unexplained Shortfall", summary: "You received less than expected, and the gap is not explained by recorded deductions." },
        PARTIALLY_PAID: { title: "Partially Paid", summary: "Part of the payment is still pending as promised by the buyer." },
        HIGHER_PAYMENT: { title: "Higher Payment Received", summary: "You received more than the calculated expected payment." },
        MISSING_INFORMATION: { title: "Missing Information", summary: "Required crop weight or rate details are missing." },
        SOURCE_CONFLICT: { title: "Source Conflict", summary: "Values on the receipt differ from your confirmed sale figures." },
      },
    },
    receipt: {
      title: "Receipt Comparison",
      subtitle: "Upload a mandi parchi to compare against your sale",
      uploadTitle: "Take Photo or Upload Parchi",
      uploadLoading: "Reading receipt...",
      uploadHint: "JPG, PNG, or PDF",
      demoBtn: "Try Demo Mandi Receipt",
      detectedTitle: "Detected Receipt Details",
      compareTitle: "Receipt vs. Farmer Values",
      noFields: "No structured numbers detected. Please enter figures in Check Details.",
      farmerLabel: "Farmer",
      receiptLabel: "Receipt",
      applyBtn: "Use Receipt Value",
      continueBtn: "Continue to Check Details",
      matched: "Matched",
      conflict: "Conflict",
    },
    share: {
      title: "Save & Share Proof",
      subtitle: "Download an official PDF report or share summary text",
      noDataTitle: "No Reconciled Sale Ready",
      noDataDesc: "Calculate your hisaab first before downloading a PDF.",
      downloadPdf: "Download PDF Hisaab Report",
      downloadingPdf: "Generating PDF...",
      downloadedPdf: "PDF Downloaded ✓",
      copyBtn: "Copy Summary",
      copiedBtn: "Copied ✓",
      shareBtn: "Share",
      viewHistory: "View Saved History",
    },
    history: {
      title: "Saved Records",
      subtitle: "Private sale records on this device",
      newBtn: "New Hisaab",
      searchPlaceholder: "Search crop (e.g. Wheat, Soybean)...",
      receiptsCount: "Receipts",
      voiceAskPill: "Ask by voice: “What rate did I get for wheat?”",
      chips: { all: "All", shortfall: "Shortfall", matched: "Matched", partial: "Partial", allTime: "All Time", today: "Today", days7: "7 Days", days30: "30 Days" },
      emptyTitle: "No saved crop sales yet",
      emptyDesc: "Calculate a sale and tap Save Record to keep a copy here.",
      tryDemoBtn: "Try 25 Quintal Wheat Demo",
      loadSampleBtn: "Load Sample History (Demo)",
      expected: "Expected",
      received: "Received",
      diff: "Diff",
    },
    profile: {
      title: "Settings & Privacy",
      subtitle: "Language, open preview storage, and mic privacy",
      modeTitle: "Access Mode",
      openBadge: "Open Preview Mode — No Login Required",
      openDesc: "Voice capture, receipt comparison, PDF export, and history are immediately open with zero sign-in.",
      languageTitle: "Preferred Language",
      active: "Active",
      privacyTitle: "Microphone & Data Privacy",
      privacyDesc: "The microphone never activates silently. Recording starts only when you tap Start Talking.",
      clearBtn: "Clear Local History",
      clearedBtn: "Local History Cleared ✓",
    },
    calculator: { title: "Mandi Calculator" },
    common: { changeLanguage: "Change language", back: "Back" },
  },
};
