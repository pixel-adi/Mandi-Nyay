export type Locale = "hi" | "mr" | "en";

export interface TranslationDictionary {
  brand: {
    name: string;
    tagline: string;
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
    demoBannerTitle: string;
    demoBannerDesc: string;
    demoBannerAction: string;
    recentTitle: string;
    recentEmpty: string;
    quickStepsTitle: string;
    step1: string;
    step2: string;
    step3: string;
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
  };
  common: {
    changeLanguage: string;
    back: string;
    comingSoonMilestone: string;
  };
}

export const dictionaries: Record<Locale, TranslationDictionary> = {
  hi: {
    brand: {
      name: "मंडी न्याय",
      tagline: "हर फसल का सही हिसाब",
    },
    welcome: {
      headline: "अपनी फसल की बिक्री का पूरा और सही हिसाब रखें",
      subheadline:
        "बोलकर अपनी उपज, वजन, भाव और कटौती बताएं। हम तुरंत सही भुगतान की जांच करेंगे।",
      chooseLanguage: "अपनी भाषा चुनें",
      continueBtn: "आगे बढ़ें",
      trustNote: "आपका माइक्रोफ़ोन केवल आपके दबाने पर ही चालू होगा।",
      trialBadge: "बिना लॉगिन के डेमो मोड उपलब्ध",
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
      profile: "प्रोफ़ाइल",
    },
    home: {
      greeting: "नमस्ते किसान भाई",
      subtitle: "आज किस फसल का हिसाब करना है?",
      startVoiceCta: "बोलकर नया हिसाब शुरू करें",
      startVoiceDesc: "वजन, भाव, भाड़ा और मिले पैसे बोलकर बताएं",
      uploadReceiptCta: "मंडी पर्ची की फोटो जांचें",
      uploadReceiptDesc: "पर्ची से वजन और भाव का मिलान करें",
      demoBannerTitle: "25 क्विंटल गेहूँ उदाहरण देखें",
      demoBannerDesc: "₹2,400/क्विंटल पर सही भुगतान और ₹2,600 का अंतर समझें",
      demoBannerAction: "उदाहरण खोलें",
      recentTitle: "हाल के हिसाब",
      recentEmpty: "अभी कोई सहेजा गया हिसाब नहीं है। बोलकर पहला हिसाब शुरू करें।",
      quickStepsTitle: "यह कैसे काम करता है",
      step1: "1. अपनी भाषा में फसल बिक्री की बात बोलें",
      step2: "2. स्क्रीन पर वजन, भाव और कटौती की पुष्टि करें",
      step3: "3. सही भुगतान और अंतर का साफ नतीजा पाएं",
    },
    voice: {
      title: "आवाज़ से हिसाब",
      subtitle: "मंडी न्याय सहायक से बात करें",
      micNotice: "माइक केवल आपके टैप करने पर चालू होता है",
      states: {
        disconnected: "बातचीत शुरू करने के लिए माइक दबाएं",
        connecting: "सर्वम संवाद से जुड़ रहे हैं...",
        listening: "सुन रहे हैं — अपनी बिक्री के बारे में बोलें",
        speaking: "सहायक बोल रहा है...",
        muted: "माइक म्यूट है — सत्र जुड़ा हुआ है",
        error: "कनेक्शन में समस्या आई",
      },
      actions: {
        start: "बात शुरू करें",
        stop: "बात रोकें",
        mute: "माइक म्यूट करें",
        unmute: "माइक चालू करें",
        reviewDraft: "विवरण जांचें",
        retry: "फिर से कोशिश करें",
      },
      transcriptTitle: "बातचीत का विवरण",
      transcriptEmpty:
        "उदाहरण: “मैंने 25 क्विंटल गेहूँ ₹2,400 के भाव बेचा, 100 किलो कटा और ₹2,000 भाड़ा लगा, ₹53,000 मिले।”",
      promptHint: "साफ आवाज़ में फसल, वजन, भाव और मिले पैसे बताएं।",
      micActivePill: "माइक चालू",
      micMutedPill: "माइक बंद",
      notConfiguredTitle: "लाइव सर्वम एजेंट कनेक्शन तैयार है",
      notConfiguredDesc:
        "लाइव कॉल शुरू करने के लिए .env.local में Sarvam credentials जोड़ें। नीचे आप UI और माइक नियंत्रण देख सकते हैं।",
    },
    common: {
      changeLanguage: "भाषा बदलें",
      back: "वापस",
      comingSoonMilestone: "अगले चरण में जुड़ रहा है",
    },
  },
  mr: {
    brand: {
      name: "मंडी न्याय",
      tagline: "हर फसल का सही हिसाब",
    },
    welcome: {
      headline: "तुमच्या शेतमाल विक्रीचा अचूक आणि पारदर्शक हिशोब",
      subheadline:
        "बोलून पीक, वजन, दर आणि कपात सांगा. आम्ही लगेच योग्य रकमेची तपासणी करू.",
      chooseLanguage: "तुमची भाषा निवडा",
      continueBtn: "पुढे जा",
      trustNote: "तुम्ही बटण दाबल्यावरच मायक्रोफोन सुरू होईल.",
      trialBadge: "लॉगिनशिवाय डेमो मोड उपलब्ध",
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
      profile: "प्रोफाइल",
    },
    home: {
      greeting: "नमस्कार शेतकरी मित्र",
      subtitle: "आज कोणत्या पिकाचा हिशोब करायचा आहे?",
      startVoiceCta: "बोलून नवीन हिशोब सुरू करा",
      startVoiceDesc: "वजन, दर, भाडे आणि मिळालेले पैसे सांगा",
      uploadReceiptCta: "मंडी पावती तपासा",
      uploadReceiptDesc: "पावतीवरील वजन आणि दराशी जुळवा",
      demoBannerTitle: "25 क्विंटल गहू उदाहरण पहा",
      demoBannerDesc: "₹2,400/क्विंटल दराने अचूक हिशोब आणि ₹2,600 चा फरक समजून घ्या",
      demoBannerAction: "उदाहरण उघडा",
      recentTitle: "अलीकडील हिशोब",
      recentEmpty: "अद्याप कोणताही हिशोब जतन केलेला नाही. बोलून सुरुवात करा.",
      quickStepsTitle: "हे कसे काम करते",
      step1: "1. तुमच्या भाषेत विक्रीची माहिती बोला",
      step2: "2. स्क्रीनवर वजन, दर आणि कपात तपासा",
      step3: "3. अचूक रक्कम आणि फरकाचा स्पष्ट निकाल पहा",
    },
    voice: {
      title: "आवाजाने हिशोब",
      subtitle: "मंडी न्याय सहाय्यकाशी बोला",
      micNotice: "तुम्ही टॅप केल्यावरच माइक सुरू होतो",
      states: {
        disconnected: "संभाषण सुरू करण्यासाठी माइक दाबा",
        connecting: "सर्वम संवादाशी जोडत आहे...",
        listening: "ऐकत आहे — तुमच्या विक्रीबद्दल बोला",
        speaking: "सहाय्यक बोलत आहे...",
        muted: "माइक म्यूट आहे — सत्र सुरू आहे",
        error: "कनेक्शनमध्ये अडचण आली",
      },
      actions: {
        start: "बोलणे सुरू करा",
        stop: "थांबवा",
        mute: "माइक म्यूट करा",
        unmute: "माइक सुरू करा",
        reviewDraft: "तपशील तपासा",
        retry: "पुन्हा प्रयत्न करा",
      },
      transcriptTitle: "संभाषणाचा तपशील",
      transcriptEmpty:
        "उदाहरण: “मी 25 क्विंटल गहू ₹2,400 दराने विकला, 100 किलो वजा झाले आणि ₹2,000 भाडे लागले, ₹53,000 मिळाले.”",
      promptHint: "स्पष्ट आवाजात पीक, वजन, दर आणि मिळालेले पैसे सांगा.",
      micActivePill: "माइक सुरू",
      micMutedPill: "माइक बंद",
      notConfiguredTitle: "लाइव्ह सर्वम एजंट कनेक्शन तयार आहे",
      notConfiguredDesc:
        "लाइव्ह कॉलसाठी .env.local मध्ये Sarvam credentials जोडा. खाली तुम्ही UI आणि माइक नियंत्रणे पाहू शकता.",
    },
    common: {
      changeLanguage: "भाषा बदला",
      back: "मागे",
      comingSoonMilestone: "पुढील टप्प्यात उपलब्ध",
    },
  },
  en: {
    brand: {
      name: "Mandi Nyay",
      tagline: "Har Fasal Ka Sahi Hisaab",
    },
    welcome: {
      headline: "Clear, trusted accounting for every crop sale",
      subheadline:
        "Speak naturally about your crop, weight, rate, and deductions. We verify your exact expected payment.",
      chooseLanguage: "Choose your language",
      continueBtn: "Continue",
      trustNote: "Your microphone only turns on when you tap to speak.",
      trialBadge: "Try in Demo Mode before signing in",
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
      profile: "Profile",
    },
    home: {
      greeting: "Namaste Farmer",
      subtitle: "Which crop sale would you like to check today?",
      startVoiceCta: "Start Voice Hisaab",
      startVoiceDesc: "Speak weight, rate, transport, and payment received",
      uploadReceiptCta: "Check Mandi Receipt",
      uploadReceiptDesc: "Compare paper slip figures with your sale",
      demoBannerTitle: "See 25 Quintal Wheat Example",
      demoBannerDesc: "Verify ₹2,400/qtl math and spot the ₹2,600 shortfall",
      demoBannerAction: "Open Example",
      recentTitle: "Recent Records",
      recentEmpty: "No saved sales yet. Tap Speak to start your first hisaab.",
      quickStepsTitle: "How it works",
      step1: "1. Speak your crop sale details in Hindi, Marathi, or English",
      step2: "2. Confirm weight, rate, and deductions on screen",
      step3: "3. Get a clear reconciliation result and save proof",
    },
    voice: {
      title: "Voice Hisaab",
      subtitle: "Speak with Mandi Nyay Assistant",
      micNotice: "Mic activates only when you tap Start",
      states: {
        disconnected: "Tap Start to begin voice conversation",
        connecting: "Connecting to Sarvam Samvaad...",
        listening: "Listening — speak about your crop sale",
        speaking: "Assistant is speaking...",
        muted: "Microphone muted — session connected",
        error: "Connection issue occurred",
      },
      actions: {
        start: "Start Talking",
        stop: "End Call",
        mute: "Mute Mic",
        unmute: "Unmute Mic",
        reviewDraft: "Review Details",
        retry: "Try Again",
      },
      transcriptTitle: "Live Conversation",
      transcriptEmpty:
        "Example: “I sold 25 quintals of wheat at ₹2,400 per quintal, 100 kg deducted, ₹2,000 transport, and received ₹53,000.”",
      promptHint: "Speak clearly about crop, weight, rate, deductions, and amount paid.",
      micActivePill: "Mic Live",
      micMutedPill: "Mic Muted",
      notConfiguredTitle: "Sarvam Agent Interface Ready",
      notConfiguredDesc:
        "Add Sarvam credentials in .env.local to connect the live agent. Microphone and session controls are ready below.",
    },
    common: {
      changeLanguage: "Change language",
      back: "Back",
      comingSoonMilestone: "Coming in next milestone",
    },
  },
};
