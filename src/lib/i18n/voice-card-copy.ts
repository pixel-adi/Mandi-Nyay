import type { Locale } from "./dictionaries";

export interface VoiceCardCopy {
  languageBadge: string;
  newChat: string;
  listen: string;
  hearing: string;
  liveHisaab: string;
  payable: string;
  paid: string;
  due: string;
  fairRate: string;
  belowMsp: string;
  cut: string;
  details: string;
  liveAuditActive: string;
  parchi: string;
  mic: string;
  close: string;
  keepSpoken: string;
  useParchi: string;
  savePromptQuestion: string;
  savePromptYes: string;
  savePromptLater: string;
  readingParchi: string;
  savedConversations: string;
}

const VOICE_CARD_COPY: Record<Locale, VoiceCardCopy> = {
  hi: {
    languageBadge: "हिन्दी",
    newChat: "नया",
    listen: "सुनें",
    hearing: "सुन रहा हूँ: ",
    liveHisaab: "लाइव हिसाब",
    payable: "मिलने थे",
    paid: "मिले",
    due: "बाकी",
    fairRate: "सही भाव",
    belowMsp: "MSP से कम",
    cut: "कटौती",
    details: "पूरा विवरण",
    liveAuditActive: "सभी आंकड़े सुरक्षित",
    parchi: "पर्ची",
    mic: "बोलें",
    close: "बंद करें",
    keepSpoken: "बोला हुआ रखें",
    useParchi: "पर्ची मानें",
    savePromptQuestion: "क्या इस सौदे की पक्की पर्ची सेव करें? (बाद में देखने के लिए)",
    savePromptYes: "हाँ, पर्ची सेव करें",
    savePromptLater: "बाद में",
    readingParchi: "पर्ची पढ़ रहा है...",
    savedConversations: "पुरानी बातचीत",
  },
  mr: {
    languageBadge: "मराठी",
    newChat: "नवीन",
    listen: "ऐका",
    hearing: "ऐकत आहे: ",
    liveHisaab: "थेट हिशोब",
    payable: "येणे रक्कम",
    paid: "मिळाले",
    due: "बाकी",
    fairRate: "योग्य दर",
    belowMsp: "MSP पेक्षा कमी",
    cut: "कपात",
    details: "पूर्ण तपशील",
    liveAuditActive: "सर्व आकडे सुरक्षित",
    parchi: "पावती",
    mic: "बोला",
    close: "बंद करा",
    keepSpoken: "बोललेले ठेवा",
    useParchi: "पावती माना",
    savePromptQuestion: "या व्यवहाराची पक्की पावती सेव करायची का?",
    savePromptYes: "होय, पावती सेव करा",
    savePromptLater: "नंतर",
    readingParchi: "पावती वाचत आहे...",
    savedConversations: "मागील संभाषण",
  },
  kn: {
    languageBadge: "ಕನ್ನಡ",
    newChat: "ಹೊಸದು",
    listen: "ಕೇಳಿ",
    hearing: "ಕೇಳಿಸುತ್ತಿದೆ: ",
    liveHisaab: "ನೇರ ಲೆಕ್ಕ",
    payable: "ಬರಬೇಕಾದ್ದು",
    paid: "ಸಿಕ್ಕಿದ್ದು",
    due: "ಬಾಕಿ",
    fairRate: "ಸರಿಯಾದ ದರ",
    belowMsp: "MSP ಗಿಂತ ಕಡಿಮೆ",
    cut: "ಕಡಿತ",
    details: "ಪೂರ್ಣ ವಿವರ",
    liveAuditActive: "ಲೆಕ್ಕ ಸುರಕ್ಷಿತವಾಗಿದೆ",
    parchi: "ರಶೀದಿ",
    mic: "ಮಾತನಾಡಿ",
    close: "ಮುಚ್ಚಿ",
    keepSpoken: "ಹೇಳಿದ್ದು ಇರಲಿ",
    useParchi: "ರಶೀದಿ ಬಳಸಿ",
    savePromptQuestion: "ಈ ಮಾರಾಟದ ಪಕ್ಕಾ ರಶೀದಿಯನ್ನು ಸೇವ್ ಮಾಡಬೇಕೆ?",
    savePromptYes: "ಹೌದು, ರಶೀದಿ ಸೇವ್ ಮಾಡಿ",
    savePromptLater: "ನಂತರ",
    readingParchi: "ರಶೀದಿ ಓದುತ್ತಿದೆ...",
    savedConversations: "ಹಳೆಯ ಮಾತುಕತೆ",
  },
  ta: {
    languageBadge: "தமிழ்",
    newChat: "புதியது",
    listen: "கேளுங்கள்",
    hearing: "கேட்கிறது: ",
    liveHisaab: "நேரடி கணக்கு",
    payable: "வரவேண்டியது",
    paid: "பெற்றது",
    due: "மீதி",
    fairRate: "நியாய விலை",
    belowMsp: "MSP விட குறைவு",
    cut: "கழிவு",
    details: "முழு விவரம்",
    liveAuditActive: "கணக்கு பாதுகாப்பானது",
    parchi: "ரசீது",
    mic: "பேசுங்கள்",
    close: "மூடு",
    keepSpoken: "சொன்னதை வை",
    useParchi: "ரசீதை பயன்படுத்து",
    savePromptQuestion: "இந்த விற்பனையின் ரசீதை சேமிக்கவா?",
    savePromptYes: "ஆம், ரசீதை சேமி",
    savePromptLater: "பிறகு",
    readingParchi: "ரசீதை படிக்கிறது...",
    savedConversations: "பழைய உரையாடல்",
  },
  ml: {
    languageBadge: "മലയാളം",
    newChat: "പുതിയത്",
    listen: "കേൾക്കുക",
    hearing: "കേൾക്കുന്നു: ",
    liveHisaab: "തത്സമയ കണക്ക്",
    payable: "ലഭിക്കേണ്ടത്",
    paid: "ലഭിച്ചത്",
    due: "ബാക്കി",
    fairRate: "നല്ല വില",
    belowMsp: "MSP-നേക്കാൾ കുറവ്",
    cut: "കിഴിവ്",
    details: "മുഴുവൻ വിവരം",
    liveAuditActive: "കണക്ക് സുരക്ഷിതമാണ്",
    parchi: "രസീത്",
    mic: "സംസാരിക്കുക",
    close: "അടയ്ക്കുക",
    keepSpoken: "പറഞ്ഞത് വയ്ക്കുക",
    useParchi: "രസീത് ഉപയോഗിക്കുക",
    savePromptQuestion: "ഈ വിൽപ്പനയുടെ രസീത് സേവ് ചെയ്യണോ?",
    savePromptYes: "അതെ, രസീത് സേവ് ചെയ്യുക",
    savePromptLater: "പിന്നീട്",
    readingParchi: "രസീത് വായിക്കുന്നു...",
    savedConversations: "പഴയ സംഭാഷണങ്ങൾ",
  },
  bn: {
    languageBadge: "বাংলা",
    newChat: "নতুন",
    listen: "শুনুন",
    hearing: "শুনছি: ",
    liveHisaab: "লাইভ হিসাব",
    payable: "পাওনা",
    paid: "পেয়েছেন",
    due: "বাকি",
    fairRate: "সঠিক দর",
    belowMsp: "MSP-এর কম",
    cut: "কর্তন",
    details: "সম্পূর্ণ বিবরণ",
    liveAuditActive: "হিসাব সুরক্ষিত",
    parchi: "রসিদ",
    mic: "বলুন",
    close: "বন্ধ করুন",
    keepSpoken: "বলাটাই রাখুন",
    useParchi: "রসিদ মানুন",
    savePromptQuestion: "এই বিক্রির পাকা রসিদ সেভ করবেন?",
    savePromptYes: "হ্যাঁ, রসিদ সেভ করুন",
    savePromptLater: "পরে",
    readingParchi: "রসিদ পড়া হচ্ছে...",
    savedConversations: "পুরনো কথোপকথন",
  },
  en: {
    languageBadge: "English",
    newChat: "New",
    listen: "Listen",
    hearing: "Hearing: ",
    liveHisaab: "Live Hisaab",
    payable: "Payable",
    paid: "Paid",
    due: "Due",
    fairRate: "Fair Rate",
    belowMsp: "Below MSP",
    cut: "cut",
    details: "Details",
    liveAuditActive: "Live audit active",
    parchi: "Parchi",
    mic: "Mic",
    close: "Close",
    keepSpoken: "Keep Spoken",
    useParchi: "Use Parchi",
    savePromptQuestion: "Save this sale's Pakki Parchi so you can access it later?",
    savePromptYes: "Yes, Save Parchi",
    savePromptLater: "Not now",
    readingParchi: "Reading parchi...",
    savedConversations: "Saved Conversations",
  },
};

export function getVoiceCardCopy(locale: Locale): VoiceCardCopy {
  return VOICE_CARD_COPY[locale] ?? VOICE_CARD_COPY.en;
}
