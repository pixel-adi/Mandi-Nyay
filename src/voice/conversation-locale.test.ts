import { describe, expect, it } from "vitest";
import { detectConversationLocale } from "./conversation-locale";

describe("Conversation Locale Auto-Detector", () => {
  it("switches from Hindi to Kannada when Kannada script is detected", () => {
    expect(
      detectConversationLocale("25 ಕ್ವಿಂಟಾಲ್ ಗೋಧಿ ಮಾರಾಟ ಮಾಡಿದ್ದೇನೆ", "user", "hi")
    ).toBe("kn");
  });

  it("switches from Hindi to Marathi on Marathi script markers", () => {
    expect(
      detectConversationLocale("२५ क्विंटल कांदा २४०० दराने विकले, ५३००० मिळाले", "user", "hi")
    ).toBe("mr");
  });

  it("switches on explicit language change requests", () => {
    expect(detectConversationLocale("Kannada mein baat karo", "user", "hi")).toBe("kn");
    expect(detectConversationLocale("मराठीत बोला", "user", "hi")).toBe("mr");
    expect(detectConversationLocale("Please speak in Tamil", "user", "en")).toBe("ta");
  });

  it("protects Hinglish users from accidentally flipping to English", () => {
    expect(
      detectConversationLocale("25 quintal gehu 2400 ke bhav becha, 50k mile", "user", "hi")
    ).toBeNull();
  });

  it("switches to English when assistant replies in pure English", () => {
    expect(
      detectConversationLocale(
        "Your total payable amount after deductions is ₹55,600.",
        "assistant",
        "hi"
      )
    ).toBe("en");
  });
});
