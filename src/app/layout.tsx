import type { Metadata, Viewport } from "next";
import { Noto_Sans_Devanagari, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { LocaleProvider } from "@/lib/i18n/locale-provider";
import { TransactionProvider } from "@/transactions/transaction-provider";
import { VoiceAgentProvider } from "@/voice/voice-provider";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const notoDevanagari = Noto_Sans_Devanagari({
  variable: "--font-noto-devanagari",
  subsets: ["devanagari", "latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Mandi Nyay — Har Fasal Ka Sahi Hisaab",
  description:
    "Voice-first financial assistant for small and marginal Indian farmers in Hindi, Marathi, and English.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#245C43",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="hi"
      className={`${plusJakarta.variable} ${notoDevanagari.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[var(--mn-background)] text-[var(--mn-dark-text)]">
        <LocaleProvider>
          <TransactionProvider>
            <VoiceAgentProvider>{children}</VoiceAgentProvider>
          </TransactionProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
