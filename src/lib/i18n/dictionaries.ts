export type Locale = "hi" | "mr" | "en";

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
    trialBadge: string;
  };
  languages: {
    hi: { label: string; native: string; hint: string };
    mr: { label: string; native: string; hint: string };
    en: { label: string; native: string; hint: string };
  };
  nav: {
    home: string;
    voice: string;
    history: string;
    profile: string;
  };
  home: {
    greeting: string;
    subtitle: string;
    startVoiceCta: string;
    startVoiceDesc: string;
    uploadReceiptCta: string;
    uploadReceiptDesc: string;
    casesTitle: string;
    casesSubtitle: string;
    caseShortfallTitle: string;
    caseShortfallDesc: string;
    casePartialTitle: string;
    casePartialDesc: string;
    caseNetWeightTitle: string;
    caseNetWeightDesc: string;
    caseReceiptTitle: string;
    caseReceiptDesc: string;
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
      retry: string;
    };
    transcriptTitle: string;
    transcriptEmpty: string;
    promptHint: string;
    micActivePill: string;
    micMutedPill: string;
    notConfiguredTitle: string;
    notConfiguredDesc: string;
    capturedTitle: string;
    sampleTitle: string;
    samples: string[];
  };
  review: {
    title: string;
    subtitle: string;
    voiceBtn: string;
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
    breakdownTitle: string;
    grossAmount: string;
    quantityDeduction: string;
    monetaryDeduction: string;
    expectedPayment: string;
    totalReceived: string;
    pendingPromised: string;
    shortfallLabel: string;
    extraLabel: string;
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
    emptyTitle: string;
    emptyDesc: string;
    tryDemoBtn: string;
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
  common: {
    changeLanguage: string;
    back: string;
  };
}

export const dictionaries: Record<Locale, TranslationDictionary> = {
  hi: {
    brand: {
      name: "मंडी न्याय",
      tagline: "हर फसल का सही हिसाब",
    },
    steps: {
      speak: "1. बोलें",
      check: "2. जांचें",
      result: "3. सही हिसाब",
    },
    welcome: {
      headline: "अपनी फसल की बिक्री का पूरा और सही हिसाब रखें",
      subheadline:
        "बोलकर अपनी उपज, वजन, भाव और कटौती बताएं। हम तुरंत सही भुगतान की जांच करेंगे।",
      chooseLanguage: "अपनी भाषा चुनें",
      continueBtn: "आगे बढ़ें",
      trustNote: "आपका माइक्रोफ़ोन केवल आपके दबाने पर ही चालू होगा।",
      trialBadge: "बिना लॉगिन के तुरंत उपयोग करें",
    },
    languages: {
      hi: { label: "Hindi", native: "हिन्दी", hint: "बोलकर हिसाब करें" },
      mr: { label: "Marathi", native: "मराठी", hint: "बोलून हिशोब करा" },
      en: { label: "English", native: "English", hint: "Voice crop accounting" },
    },
    nav: {
      home: "होम",
      voice: "बोलें",
      history: "हिसाब",
      profile: "सेटिंग्स",
    },
    home: {
      greeting: "नमस्ते किसान भाई",
      subtitle: "आज किस फसल का हिसाब करना है?",
      startVoiceCta: "बोलकर नया हिसाब शुरू करें",
      startVoiceDesc: "वजन, भाव, भाड़ा और मिले पैसे आराम से बोलकर बताएं",
      uploadReceiptCta: "मंडी पर्ची की फोटो जांचें",
      uploadReceiptDesc: "कागज की पर्ची से वजन और भाव का मिलान करें",
      casesTitle: "मंडी के आम उदाहरण (1 टैप में देखें)",
      casesSubtitle: "अपनी स्थिति जैसा उदाहरण चुनें या सीधे बोलें",
      caseShortfallTitle: "कम पैसे मिले (25 क्विंटल गेहूँ)",
      caseShortfallDesc: "₹2,600 का बिना कारण अंतर पकड़ें",
      casePartialTitle: "एडवांस और बकाया बाकी",
      casePartialDesc: "सोयाबीन में नकद + बाद में मिलने वाले पैसे",
      caseNetWeightTitle: "तुलवाई व हमाली कटौती",
      caseNetWeightDesc: "शुद्ध वजन पर दोहरी कटौती से बचें",
      caseReceiptTitle: "पर्ची और बोली में फर्क",
      caseReceiptDesc: "पर्ची पर 24 क्विंटल बनाम 25 क्विंटल जांचें",
      recentTitle: "आपके सहेजे गए हिसाब",
      recentEmpty: "अभी कोई सहेजा गया हिसाब नहीं है। बोलकर पहला हिसाब शुरू करें।",
      viewAll: "सभी देखें",
    },
    voice: {
      title: "आवाज़ से हिसाब",
      subtitle: "मंडी न्याय सहायक से बात करें",
      micNotice: "माइक केवल आपके टैप करने पर चालू होता है",
      states: {
        disconnected: "बातचीत शुरू करने के लिए माइक दबाएं",
        connecting: "सहायक से जुड़ रहे हैं...",
        listening: "सुन रहे हैं — अपनी बिक्री के बारे में बोलें",
        speaking: "सहायक बोल रहा है...",
        muted: "माइक बंद है — बातचीत जुड़ी हुई है",
        error: "आवाज़ कनेक्शन में समस्या आई — आप नीचे बोलने के उदाहरण भी आज़मा सकते हैं",
      },
      actions: {
        start: "बात शुरू करें",
        stop: "बात रोकें",
        mute: "माइक बंद करें",
        unmute: "माइक चालू करें",
        reviewDraft: "विवरण जांचें",
        retry: "फिर से कोशिश करें",
      },
      transcriptTitle: "बातचीत का विवरण",
      transcriptEmpty:
        "माइक दबाकर बोलें, या नीचे दिए गए किसी उदाहरण पर टैप करके तुरंत आज़माएं:",
      promptHint: "साफ आवाज़ में फसल, वजन, भाव और मिले पैसे बताएं।",
      micActivePill: "माइक चालू",
      micMutedPill: "माइक बंद",
      notConfiguredTitle: "डेमो / बिना कुंजी मोड",
      notConfiguredDesc:
        "लाइव माइक के लिए सर्वर कुंजी चाहिए, लेकिन आप नीचे दिए उदाहरण बोलकर तुरंत हिसाब बना सकते हैं।",
      capturedTitle: "पकड़ी गई जानकारी (जांच के लिए तैयार)",
      sampleTitle: "बोलने के उदाहरण (1 टैप में आज़माएं):",
      samples: [
        "मैंने 25 क्विंटल गेहूँ ₹2,400 के भाव बेचा, 100 किलो कटा, ₹2,000 भाड़ा लगा, ₹53,000 मिले",
        "15 क्विंटल सोयाबीन ₹4,200 के भाव बेचा, ₹30,000 मिले",
      ],
    },
    review: {
      title: "विवरण जांचें और पुष्टि करें",
      subtitle: "सही हिसाब निकालने से पहले सभी संख्याएं जांच लें",
      voiceBtn: "बोलकर बदलें",
      quickPresetsLabel: "25 क्विंटल गेहूँ उदाहरण भरें",
      cropSection: "1. फसल और वजन",
      cropLabel: "फसल का नाम",
      cropPlaceholder: "जैसे: गेहूँ",
      grossWeightLabel: "कुल वजन",
      weightUnitLabel: "वजन की इकाई",
      rateLabel: "भाव (₹)",
      rateUnitLabel: "भाव की इकाई",
      netWeightLabel: "पक्का / शुद्ध वजन (यदि कड़ता पहले से घटा हो)",
      netWeightPlaceholder: "जरूरी हो तभी भरें",
      deductionsSection: "2. कटौती और खर्च",
      addWeightDeduction: "+ वजन (किलो)",
      addRupeeDeduction: "+ खर्च (₹)",
      noDeductions: "कोई कटौती नहीं जोड़ी गई है।",
      paymentsSection: "3. मिले हुए पैसे",
      addPayment: "+ भुगतान जोड़ें",
      pendingPromise: "बाद में मिलेंगे (बकाया वादा)",
      submitBtn: "सही हिसाब निकालें",
      submittingBtn: "हिसाब हो रहा है...",
      missingError: "कृपया फसल का नाम, वजन और भाव भरें।",
      units: {
        quintal: "क्विंटल (100 किलो)",
        kg: "किलो (kg)",
        tonne: "टन (1000 किलो)",
      },
      paymentModes: {
        cash: "नकद",
        upi: "UPI",
        bank: "बैंक",
        advance: "एडवांस",
      },
    },
    reconcile: {
      title: "आपका सही हिसाब",
      noDataTitle: "अभी कोई हिसाब नहीं निकला है",
      noDataDesc: "पहले अपनी फसल की बिक्री की जानकारी भरें या बोलें।",
      goToReview: "विवरण भरने जाएं",
      listenBtn: "हिसाब सुनें",
      stopListenBtn: "आवाज़ रोकें",
      breakdownTitle: "पूरी गणना (रुपयों में)",
      grossAmount: "कुल फसल मूल्य",
      quantityDeduction: "वजन कटौती",
      monetaryDeduction: "भाड़ा / मंडी खर्च",
      expectedPayment: "आपको मिलने चाहिए",
      totalReceived: "आपको मिले",
      pendingPromised: "बकाया वादा",
      shortfallLabel: "कम मिले (अंतर)",
      extraLabel: "अधिक मिले",
      editBtn: "विवरण सुधारें",
      checkReceiptBtn: "पर्ची मिलाएं",
      saveHistoryBtn: "हिसाब सहेजें",
      savedHistoryBtn: "हिसाब सहेजा गया ✓",
      shareBtn: "PDF डाउनलोड / शेयर करें",
      outcomes: {
        MATCHED: {
          title: "हिसाब बिल्कुल सही मिला",
          summary: "आपको मिला पैसा और सही गणना पूरी तरह मेल खाते हैं।",
        },
        UNEXPLAINED_SHORTFALL: {
          title: "कम पैसे मिले हैं",
          summary:
            "तय वजन और खर्च घटाने के बाद भी आपको पूरे पैसे नहीं मिले हैं।",
        },
        PARTIALLY_PAID: {
          title: "आंशिक भुगतान (कुछ बकाया बाकी)",
          summary:
            "कुछ पैसे मिल चुके हैं और बाकी पैसे व्यापारी द्वारा बाद में देने का वादा है।",
        },
        HIGHER_PAYMENT: {
          title: "तय से अधिक पैसे मिले",
          summary: "आपको गणना से थोड़ा अधिक भुगतान मिला है।",
        },
        MISSING_INFORMATION: {
          title: "पूरी जानकारी नहीं है",
          summary: "सही हिसाब के लिए वजन या भाव की जानकारी अधूरी है।",
        },
        SOURCE_CONFLICT: {
          title: "पर्ची और आपकी बात में अंतर",
          summary: "मंडी की पर्ची और आपके बताए वजन या भाव में फर्क है।",
        },
      },
    },
    receipt: {
      title: "मंडी पर्ची की जांच",
      subtitle: "अपनी पर्ची की फोटो अपलोड करें और अपने हिसाब से मिलाएं",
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
      title: "हिसाब सहेजें और शेयर करें",
      subtitle: "पक्का हिसाब PDF में डाउनलोड करें या WhatsApp पर भेजें",
      noDataTitle: "अभी कोई हिसाब तैयार नहीं है",
      noDataDesc: "PDF बनाने से पहले विवरण जांचें और हिसाब निकालें।",
      downloadPdf: "PDF रिपोर्ट डाउनलोड करें",
      downloadingPdf: "PDF बन रहा है...",
      downloadedPdf: "PDF डाउनलोड हो गया ✓",
      copyBtn: "सारांश कॉपी करें",
      copiedBtn: "कॉपी हो गया ✓",
      shareBtn: "शेयर करें",
      viewHistory: "सहेजे गए हिसाब देखें",
    },
    history: {
      title: "सहेजे गए हिसाब",
      subtitle: "आपके फोन में सुरक्षित बिक्री रिकॉर्ड",
      newBtn: "+ नया हिसाब",
      emptyTitle: "अभी कोई सहेजा गया हिसाब नहीं है",
      emptyDesc:
        "हिसाब निकालने के बाद 'हिसाब सहेजें' दबाएं ताकि रिकॉर्ड यहां सुरक्षित रहे।",
      tryDemoBtn: "25 क्विंटल गेहूँ उदाहरण देखें",
      expected: "मिलने थे",
      received: "मिले",
      diff: "अंतर",
    },
    profile: {
      title: "सेटिंग्स और गोपनीयता",
      subtitle: "भाषा चुनें और माइक्रोफ़ोन सुरक्षा देखें",
      modeTitle: "उपयोग मोड",
      openBadge: "खुला मोड — बिना लॉगिन के सभी सुविधाएं चालू",
      openDesc:
        "बोलकर हिसाब, पर्ची जांच, PDF डाउनलोड और इतिहास बिना किसी लॉगिन के तुरंत उपलब्ध हैं।",
      languageTitle: "अपनी भाषा चुनें",
      active: "चुनी हुई",
      privacyTitle: "माइक्रोफ़ोन और डेटा सुरक्षा",
      privacyDesc:
        "माइक्रोफ़ोन कभी चुपचाप चालू नहीं होता। केवल आपके बटन दबाने पर ही रिकॉर्डिंग शुरू होती है।",
      clearBtn: "सहेजा गया इतिहास साफ करें",
      clearedBtn: "इतिहास साफ हो गया ✓",
    },
    common: {
      changeLanguage: "भाषा बदलें",
      back: "वापस",
    },
  },
  mr: {
    brand: {
      name: "मंडी न्याय",
      tagline: "हर फसल का सही हिसाब",
    },
    steps: {
      speak: "1. बोला",
      check: "2. तपासा",
      result: "3. अचूक हिशोब",
    },
    welcome: {
      headline: "तुमच्या शेतमाल विक्रीचा अचूक आणि पारदर्शक हिशोब",
      subheadline:
        "बोलून पीक, वजन, दर आणि कपात सांगा. आम्ही लगेच योग्य रकमेची तपासणी करू.",
      chooseLanguage: "तुमची भाषा निवडा",
      continueBtn: "पुढे जा",
      trustNote: "तुम्ही बटण दाबल्यावरच मायक्रोफोन सुरू होईल.",
      trialBadge: "लॉगिनशिवाय लगेच वापरा",
    },
    languages: {
      hi: { label: "Hindi", native: "हिन्दी", hint: "बोलकर हिसाब करें" },
      mr: { label: "Marathi", native: "मराठी", hint: "बोलून हिशोब करा" },
      en: { label: "English", native: "English", hint: "Voice crop accounting" },
    },
    nav: {
      home: "होम",
      voice: "बोला",
      history: "हिशोब",
      profile: "सेटिंग्ज",
    },
    home: {
      greeting: "नमस्कार शेतकरी मित्र",
      subtitle: "आज कोणत्या पिकाचा हिशोब करायचा आहे?",
      startVoiceCta: "बोलून नवीन हिशोब सुरू करा",
      startVoiceDesc: "वजन, दर, भाडे आणि मिळालेले पैसे सहज बोलून सांगा",
      uploadReceiptCta: "मंडी पावती तपासा",
      uploadReceiptDesc: "कागदी पावतीवरील वजन आणि दराशी जुळवा",
      casesTitle: "मंडीतील नेहमीची उदाहरणे (1 टॅपमध्ये पहा)",
      casesSubtitle: "तुमच्या परिस्थितीनुसार उदाहरण निवडा किंवा थेट बोला",
      caseShortfallTitle: "कमी पैसे मिळाले (25 क्विंटल गहू)",
      caseShortfallDesc: "₹2,600 चा न समजणारा फरक ओळखा",
      casePartialTitle: "अ‍ॅडव्हान्स आणि बाकी रक्कम",
      casePartialDesc: "सोयाबीनमध्ये रोख + नंतर मिळणारे पैसे",
      caseNetWeightTitle: "वजन कपात आणि हमाली",
      caseNetWeightDesc: "निव्वळ वजनावर दुहेरी कपात टाळा",
      caseReceiptTitle: "पावती आणि बोलण्यात फरक",
      caseReceiptDesc: "पावतीवर 24 क्विंटल विरुद्ध 25 क्विंटल तपासा",
      recentTitle: "तुमचे जतन केलेले हिशोब",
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
        listening: "ऐकत आहे — तुमच्या विक्रीबद्दल बोला",
        speaking: "सहाय्यक बोलत आहे...",
        muted: "माइक बंद आहे — संभाषण सुरू आहे",
        error: "कनेक्शनमध्ये अडचण आली — तुम्ही खालील उदाहरणे वापरू शकता",
      },
      actions: {
        start: "बोलणे सुरू करा",
        stop: "थांबवा",
        mute: "माइक बंद करा",
        unmute: "माइक सुरू करा",
        reviewDraft: "तपशील तपासा",
        retry: "पुन्हा प्रयत्न करा",
      },
      transcriptTitle: "संभाषणाचा तपशील",
      transcriptEmpty:
        "माइक दाबून बोला, किंवा खालील उदाहरणावर टॅप करून लगेच पहा:",
      promptHint: "स्पष्ट आवाजात पीक, वजन, दर आणि मिळालेले पैसे सांगा.",
      micActivePill: "माइक सुरू",
      micMutedPill: "माइक बंद",
      notConfiguredTitle: "डेमो / की-शिवाय मोड",
      notConfiguredDesc:
        "लाइव्ह कॉलसाठी सर्व्हर की आवश्यक आहे, पण खालील उदाहरणे टॅप करून तुम्ही हिशोब तपासू शकता.",
      capturedTitle: "नोंदवलेली माहिती (तपासण्यासाठी तयार)",
      sampleTitle: "बोलण्याची उदाहरणे (1 टॅपमध्ये पहा):",
      samples: [
        "मी 25 क्विंटल गहू ₹2,400 दराने विकला, 100 किलो कपाती झाली, ₹2,000 भाडे लागले, ₹53,000 मिळाले",
        "15 क्विंटल सोयाबीन ₹4,200 दराने विकले, ₹30,000 मिळाले",
      ],
    },
    review: {
      title: "तपशील तपासा आणि निश्चित करा",
      subtitle: "अचूक हिशोब काढण्यापूर्वी सर्व आकडे तपासा",
      voiceBtn: "बोलून बदला",
      quickPresetsLabel: "25 क्विंटल गहू उदाहरण भरा",
      cropSection: "1. पीक आणि वजन",
      cropLabel: "पिकाचे नाव",
      cropPlaceholder: "उदा. गहू",
      grossWeightLabel: "एकूण वजन",
      weightUnitLabel: "वजनाचे एकक",
      rateLabel: "दर (₹)",
      rateUnitLabel: "दराचे एकक",
      netWeightLabel: "निव्वळ वजन (कपात आधीच वजा केली असल्यास)",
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
      units: {
        quintal: "क्विंटल (100 किलो)",
        kg: "किलो (kg)",
        tonne: "टन (1000 किलो)",
      },
      paymentModes: {
        cash: "रोख",
        upi: "UPI",
        bank: "बँक",
        advance: "अ‍ॅडव्हान्स",
      },
    },
    reconcile: {
      title: "तुमचा अचूक हिशोब",
      noDataTitle: "अद्याप हिशोब काढलेला नाही",
      noDataDesc: "प्रथम तुमच्या विक्रीचा तपशील भरा किंवा बोला.",
      goToReview: "तपशील भरण्यासाठी जा",
      listenBtn: "हिशोब ऐका",
      stopListenBtn: "आवाज थांबवा",
      breakdownTitle: "संपूर्ण हिशोब (रुपयांमध्ये)",
      grossAmount: "एकूण मालाची किंमत",
      quantityDeduction: "वजन कपात",
      monetaryDeduction: "भाडे / मंडी खर्च",
      expectedPayment: "तुम्हाला मिळायला हवेत",
      totalReceived: "तुम्हाला मिळाले",
      pendingPromised: "बाकी येणे",
      shortfallLabel: "कमी मिळाले (फरक)",
      extraLabel: "जास्त मिळाले",
      editBtn: "तपशील बदला",
      checkReceiptBtn: "पावती तपासा",
      saveHistoryBtn: "हिशोब जतन करा",
      savedHistoryBtn: "हिशोब जतन झाला ✓",
      shareBtn: "PDF डाउनलोड / शेअर करा",
      outcomes: {
        MATCHED: {
          title: "हिशोब बरोबर जुळला",
          summary: "मिळालेली रक्कम आणि अचूक हिशोब पूर्णपणे जुळतात.",
        },
        UNEXPLAINED_SHORTFALL: {
          title: "कमी पैसे मिळाले आहेत",
          summary:
            "वजन आणि खर्च वजा करूनही तुम्हाला ठरलेली पूर्ण रक्कम मिळालेली नाही.",
        },
        PARTIALLY_PAID: {
          title: "अपूर्ण पैसे (काही बाकी)",
          summary:
            "काही रक्कम मिळाली आहे आणि उरलेली रक्कम नंतर देण्याचे ठरले आहे.",
        },
        HIGHER_PAYMENT: {
          title: "अपेक्षेपेक्षा जास्त पैसे मिळाले",
          summary: "तुम्हाला हिशोबापेक्षा थोडे जास्त पैसे मिळाले आहेत.",
        },
        MISSING_INFORMATION: {
          title: "माहिती अपूर्ण आहे",
          summary: "अचूक हिशोबासाठी वजन किंवा दर भरणे आवश्यक आहे.",
        },
        SOURCE_CONFLICT: {
          title: "पावती आणि तुमच्या माहितीत फरक",
          summary: "मंडी पावतीवरील वजन किंवा दर तुमच्या नोंदीपेक्षा वेगळे आहेत.",
        },
      },
    },
    receipt: {
      title: "मंडी पावती तपासणी",
      subtitle: "पावतीचा फोटो अपलोड करा आणि तुमच्या हिशोबाशी जुळवा",
      uploadTitle: "पावतीचा फोटो काढा किंवा निवडा",
      uploadLoading: "पावती वाचत आहे...",
      uploadHint: "JPG, PNG किंवा PDF",
      demoBtn: "उदाहरण पावती पहा",
      detectedTitle: "पावतीवरून मिळालेली माहिती",
      compareTitle: "पावती विरुद्ध तुमचा हिशोब",
      noFields: "पावतीवर स्पष्ट आकडे सापडले नाहीत. कृपया तपशील हाताने भरा.",
      farmerLabel: "तुमची नोंद",
      receiptLabel: "पावतीवरील नोंद",
      applyBtn: "पावतीचा आकडा वापरा",
      continueBtn: "तपशील तपासणीकडे जा",
      matched: "जुळले",
      conflict: "फरक आढळला",
    },
    share: {
      title: "हिशोब जतन आणि शेअर करा",
      subtitle: "अधिकृत PDF रिपोर्ट डाउनलोड करा किंवा WhatsApp वर पाठवा",
      noDataTitle: "अद्याप कोणताही हिशोब तयार नाही",
      noDataDesc: "PDF तयार करण्यापूर्वी तपशील तपासून हिशोब काढा.",
      downloadPdf: "PDF रिपोर्ट डाउनलोड करा",
      downloadingPdf: "PDF तयार होत आहे...",
      downloadedPdf: "PDF डाउनलोड झाला ✓",
      copyBtn: "मजकूर कॉपी करा",
      copiedBtn: "कॉपी झाले ✓",
      shareBtn: "शेअर करा",
      viewHistory: "जतन केलेले हिशोब पहा",
    },
    history: {
      title: "जतन केलेले हिशोब",
      subtitle: "तुमच्या डिव्हाइसवर सुरक्षित विक्री नोंदी",
      newBtn: "+ नवीन हिशोब",
      emptyTitle: "अद्याप कोणताही हिशोब जतन केलेला नाही",
      emptyDesc:
        "हिशोब काढल्यानंतर 'हिशोब जतन करा' दाबा म्हणजे नोंद येथे राहील.",
      tryDemoBtn: "25 क्विंटल गहू उदाहरण पहा",
      expected: "येणे होते",
      received: "मिळाले",
      diff: "फरक",
    },
    profile: {
      title: "सेटिंग्ज आणि गोपनीयता",
      subtitle: "भाषा निवडा आणि मायक्रोफोन सुरक्षितता पहा",
      modeTitle: "वापर मोड",
      openBadge: "खुला मोड — लॉगिनशिवाय सर्व सुविधा सुरू",
      openDesc:
        "बोलून हिशोब, पावती तपासणी, PDF डाउनलोड आणि इतिहास लॉगिनशिवाय लगेच वापरता येतात.",
      languageTitle: "तुमची भाषा निवडा",
      active: "निवडलेली",
      privacyTitle: "मायक्रोफोन आणि डेटा सुरक्षा",
      privacyDesc:
        "मायक्रोफोन कधीही परवानगीशिवाय सुरू होत नाही. तुम्ही बटण दाबल्यावरच रेकॉर्डिंग सुरू होते.",
      clearBtn: "जतन केलेला इतिहास पुसा",
      clearedBtn: "इतिहास पुसला गेला ✓",
    },
    common: {
      changeLanguage: "भाषा बदला",
      back: "मागे",
    },
  },
  en: {
    brand: {
      name: "Mandi Nyay",
      tagline: "Har Fasal Ka Sahi Hisaab",
    },
    steps: {
      speak: "1. Speak",
      check: "2. Check",
      result: "3. Result",
    },
    welcome: {
      headline: "Clear, trusted accounting for every crop sale",
      subheadline:
        "Speak naturally about your crop, weight, rate, and deductions. We verify your exact expected payment.",
      chooseLanguage: "Choose your language",
      continueBtn: "Continue",
      trustNote: "Your microphone only turns on when you tap to speak.",
      trialBadge: "Open Access — No Login Needed",
    },
    languages: {
      hi: { label: "Hindi", native: "हिन्दी", hint: "बोलकर हिसाब करें" },
      mr: { label: "Marathi", native: "मराठी", hint: "बोलून हिशोब करा" },
      en: { label: "English", native: "English", hint: "Voice crop accounting" },
    },
    nav: {
      home: "Home",
      voice: "Speak",
      history: "History",
      profile: "Settings",
    },
    home: {
      greeting: "Namaste Farmer",
      subtitle: "Which crop sale would you like to check today?",
      startVoiceCta: "Start Voice Hisaab",
      startVoiceDesc: "Speak weight, rate, transport, and payment received",
      uploadReceiptCta: "Check Mandi Receipt",
      uploadReceiptDesc: "Compare paper slip figures with your sale",
      casesTitle: "Common Mandi Cases (1-Tap Preview)",
      casesSubtitle: "Pick a real-world situation or start speaking",
      caseShortfallTitle: "Shortfall Found (25 qtl Wheat)",
      caseShortfallDesc: "Spot the ₹2,600 unexplained difference",
      casePartialTitle: "Advance + Pending Balance",
      casePartialDesc: "Soybean with advance, cash & promised due",
      caseNetWeightTitle: "Net Weight + Mandi Fees",
      caseNetWeightDesc: "Prevent double deduction on net weight",
      caseReceiptTitle: "Paper Parchi Mismatch",
      caseReceiptDesc: "Compare 24 qtl on slip vs 25 qtl spoken",
      recentTitle: "Your Saved Records",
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
        error: "Voice connection issue — you can also tap a sample phrase below",
      },
      actions: {
        start: "Start Talking",
        stop: "End Call",
        mute: "Mute Mic",
        unmute: "Unmute Mic",
        reviewDraft: "Check Details",
        retry: "Try Again",
      },
      transcriptTitle: "Conversation",
      transcriptEmpty:
        "Tap Start to speak, or tap a sample phrase below to try voice-to-draft capture:",
      promptHint: "Speak clearly about crop, weight, rate, deductions, and amount paid.",
      micActivePill: "Mic Live",
      micMutedPill: "Mic Muted",
      notConfiguredTitle: "Preview Mode (No Server Key)",
      notConfiguredDesc:
        "Live audio requires a server Sarvam key, or tap a sample phrase below to test instant field extraction.",
      capturedTitle: "Captured Details (Ready to Check)",
      sampleTitle: "Try a sample phrase (1 tap):",
      samples: [
        "I sold 25 quintals of wheat at ₹2,400 per quintal, 100 kg deducted, ₹2,000 transport, received ₹53,000",
        "Sold 15 quintals soybean at ₹4,200 per quintal, received ₹30,000",
      ],
    },
    review: {
      title: "Check & Confirm Details",
      subtitle: "Verify every number before calculating your payment",
      voiceBtn: "Change by Voice",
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
      units: {
        quintal: "Quintal (100 kg)",
        kg: "Kilogram (kg)",
        tonne: "Tonne (1000 kg)",
      },
      paymentModes: {
        cash: "Cash",
        upi: "UPI",
        bank: "Bank",
        advance: "Advance",
      },
    },
    reconcile: {
      title: "Your Exact Hisaab",
      noDataTitle: "No Calculation Yet",
      noDataDesc: "Enter or speak your crop sale details first.",
      goToReview: "Go to Check Details",
      listenBtn: "Listen to Hisaab",
      stopListenBtn: "Stop Audio",
      breakdownTitle: "Payment Breakdown",
      grossAmount: "Gross Crop Value",
      quantityDeduction: "Quantity Deduction",
      monetaryDeduction: "Transport & Mandi Fees",
      expectedPayment: "Expected Payment",
      totalReceived: "Total Received",
      pendingPromised: "Pending Promise",
      shortfallLabel: "Unexplained Shortfall",
      extraLabel: "Extra Received",
      editBtn: "Edit Details",
      checkReceiptBtn: "Check Receipt",
      saveHistoryBtn: "Save Record",
      savedHistoryBtn: "Saved to History ✓",
      shareBtn: "Download PDF / Share",
      outcomes: {
        MATCHED: {
          title: "Payment Matched",
          summary: "The received payment matches the expected calculation.",
        },
        UNEXPLAINED_SHORTFALL: {
          title: "Unexplained Shortfall",
          summary:
            "You received less than expected, and the gap is not explained by recorded deductions.",
        },
        PARTIALLY_PAID: {
          title: "Partially Paid",
          summary: "Part of the payment is still pending as promised by the buyer.",
        },
        HIGHER_PAYMENT: {
          title: "Higher Payment Received",
          summary: "You received more than the calculated expected payment.",
        },
        MISSING_INFORMATION: {
          title: "Missing Information",
          summary: "Required crop weight or rate details are missing.",
        },
        SOURCE_CONFLICT: {
          title: "Source Conflict",
          summary: "Values on the receipt differ from your confirmed sale figures.",
        },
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
      newBtn: "+ New Hisaab",
      emptyTitle: "No saved crop sales yet",
      emptyDesc:
        "Calculate a sale and tap Save Record to keep a copy here.",
      tryDemoBtn: "Try 25 Quintal Wheat Demo",
      expected: "Expected",
      received: "Received",
      diff: "Diff",
    },
    profile: {
      title: "Settings & Privacy",
      subtitle: "Language, open preview storage, and mic privacy",
      modeTitle: "Access Mode",
      openBadge: "Open Preview Mode — No Login Required",
      openDesc:
        "Voice capture, receipt comparison, PDF export, and history are immediately open with zero sign-in.",
      languageTitle: "Preferred Language",
      active: "Active",
      privacyTitle: "Microphone & Data Privacy",
      privacyDesc:
        "The microphone never activates silently. Recording starts only when you tap Start Talking.",
      clearBtn: "Clear Local History",
      clearedBtn: "Local History Cleared ✓",
    },
    common: {
      changeLanguage: "Change language",
      back: "Back",
    },
  },
};
