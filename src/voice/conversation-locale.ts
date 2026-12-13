import type { Locale } from "@/lib/i18n/dictionaries";

const EXPLICIT_SWITCH_PATTERNS: Array<{ pattern: RegExp; locale: Locale }> = [
  {
    pattern:
      /(?:speak|talk|switch|change|reply|baat|bol|बोल|बोला|बात).{0,20}\bkannada\b|\bkannada\b.{0,20}(?:mein|me|baat|bol|speak|talk)|ಕನ್ನಡದಲ್ಲಿ\s*ಮಾತನಾಡಿ|कन्नड़\s*(?:में|मे)/i,
    locale: "kn",
  },
  {
    pattern:
      /(?:speak|talk|switch|change|reply|baat|bol|बोल|बोला|बात).{0,20}\bmarathi\b|\bmarathi\b.{0,20}(?:mein|me|baat|bol|speak|talk)|मराठीत\s*बोला|मराठी\s*(?:में|मे)/i,
    locale: "mr",
  },
  {
    pattern:
      /(?:speak|talk|switch|change|reply|baat|bol|बोल|बोला|बात).{0,20}\btamil\b|\btamil\b.{0,20}(?:mein|me|baat|bol|speak|talk)|தமிழில்\s*பேசு|तमिल\s*(?:में|मे)/i,
    locale: "ta",
  },
  {
    pattern:
      /(?:speak|talk|switch|change|reply|baat|bol|बोल|बोला|बात).{0,20}\bmalayalam\b|\bmalayalam\b.{0,20}(?:mein|me|baat|bol|speak|talk)|മലയാളത്തിൽ|मलयालम\s*(?:में|मे)/i,
    locale: "ml",
  },
  {
    pattern:
      /(?:speak|talk|switch|change|reply|baat|bol|बोल|बोला|बात).{0,20}\b(?:bengali|bangla)\b|\b(?:bengali|bangla)\b.{0,20}(?:mein|me|baat|bol|speak|talk)|বাংলায়|बंगाली\s*(?:में|मे)/i,
    locale: "bn",
  },
  {
    pattern:
      /(?:speak|talk|switch|change|reply|baat|bol|बोल|बोला|बात).{0,20}\bhindi\b|\bhindi\b.{0,20}(?:mein|me|baat|bol|speak|talk)|हिंदी\s*(?:में|मे)|हिन्दी\s*(?:में|मे)/i,
    locale: "hi",
  },
  {
    pattern:
      /(?:speak|talk|switch|change|reply|baat|bol|बोल|बोला|बात).{0,20}\benglish\b|\benglish\b.{0,20}(?:mein|me|baat|bol|speak|talk)|इंग्लिश\s*(?:में|मे)|अंग्रेज़ी\s*(?:में|मे)/i,
    locale: "en",
  },
];

const MARATHI_MARKERS =
  /ळ|आहेत|आहे|मिळाले|मिळाली|तुमचा|तुमचे|तुम्हाला|विकले|दराने|दरात|कांदा|गहू|पावती|हिशोब|कपात|वजा/;
const HINDI_MARKERS =
  /हैं|चाहिए|मिलने|बेचा|रुपये\s*मिले|हिसाब|पर्ची|कटौती|भाड़ा|गेहूँ|गेहूं|प्याज|बाकी\s*हैं|भाई\s*साहब/;
const HINGLISH_MARKERS =
  /\b(gehu|gehun|pyaz|pyaaz|kanda|dhan|sarson|becha|bhav|karda|kadta|bhada|mila|mile|hazar|hazaar|lakh|baaki|hisaab|parchi|namaste|bhai)\b/i;

/**
 * Detects whether a user or assistant conversation message signals a language switch.
 * Returns the new Locale if a confident change is detected, or null to keep the current UI locale.
 */
export function detectConversationLocale(
  rawText: string,
  role: "user" | "assistant",
  currentLocale: Locale
): Locale | null {
  const text = rawText.trim();
  if (!text) return null;

  // 1. Explicit language switch commands take highest priority
  for (const { pattern, locale } of EXPLICIT_SWITCH_PATTERNS) {
    if (pattern.test(text)) {
      return locale !== currentLocale ? locale : null;
    }
  }

  // 2. Unambiguous non-Devanagari Indian scripts
  if (/[\u0C80-\u0CFF]{3,}/.test(text)) {
    return currentLocale !== "kn" ? "kn" : null;
  }
  if (/[\u0B80-\u0BFF]{3,}/.test(text)) {
    return currentLocale !== "ta" ? "ta" : null;
  }
  if (/[\u0D00-\u0D7F]{3,}/.test(text)) {
    return currentLocale !== "ml" ? "ml" : null;
  }
  if (/[\u0980-\u09FF]{3,}/.test(text)) {
    return currentLocale !== "bn" ? "bn" : null;
  }

  // 3. Devanagari script (Hindi vs. Marathi disambiguation)
  if (/[\u0900-\u097F]{3,}/.test(text)) {
    const hasMarathi = MARATHI_MARKERS.test(text);
    const hasHindi = HINDI_MARKERS.test(text);
    if (hasMarathi && !hasHindi) {
      return currentLocale !== "mr" ? "mr" : null;
    }
    if (hasHindi && !hasMarathi) {
      return currentLocale !== "hi" ? "hi" : null;
    }
    // Generic Devanagari when currently in non-Devanagari locale -> switch to Hindi
    if (currentLocale !== "hi" && currentLocale !== "mr") {
      return "hi";
    }
    return null;
  }

  // 4. Pure English assistant reply (never switch on Hinglish user input!)
  if (
    role === "assistant" &&
    currentLocale !== "en" &&
    /[A-Za-z]{4,}\s+[A-Za-z]{3,}/.test(text) &&
    !HINGLISH_MARKERS.test(text) &&
    !/[\u0900-\u0DFF]/.test(text)
  ) {
    return "en";
  }

  return null;
}
