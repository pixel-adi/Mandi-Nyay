import type { Metadata, Viewport } from "next";
import {
  Noto_Sans,
  Noto_Sans_Bengali,
  Noto_Sans_Devanagari,
  Noto_Sans_Kannada,
  Noto_Sans_Malayalam,
  Noto_Sans_Tamil,
} from "next/font/google";
import "./globals.css";
import { LocaleProvider } from "@/lib/i18n/locale-provider";
import { TransactionProvider } from "@/transactions/transaction-provider";
import { VoiceAgentProvider } from "@/voice/voice-provider";
import { BrandSplash } from "@/components/ui/brand-splash";

const notoSans = Noto_Sans({
  variable: "--font-noto-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const notoDevanagari = Noto_Sans_Devanagari({
  variable: "--font-noto-devanagari",
  subsets: ["devanagari", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const notoKannada = Noto_Sans_Kannada({
  variable: "--font-noto-kannada",
  subsets: ["kannada"],
  weight: ["400", "500", "600", "700"],
});

const notoMalayalam = Noto_Sans_Malayalam({
  variable: "--font-noto-malayalam",
  subsets: ["malayalam"],
  weight: ["400", "500", "600", "700"],
});

const notoTamil = Noto_Sans_Tamil({
  variable: "--font-noto-tamil",
  subsets: ["tamil"],
  weight: ["400", "500", "600", "700"],
});

const notoBengali = Noto_Sans_Bengali({
  variable: "--font-noto-bengali",
  subsets: ["bengali"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Mandi Nyay — Har Fasal Ka Sahi Hisaab",
  description:
    "Voice-first financial assistant for small and marginal Indian farmers across 7 languages.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#23583E",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const fontVars = [
    notoDevanagari.variable,
    notoSans.variable,
    notoKannada.variable,
    notoMalayalam.variable,
    notoTamil.variable,
    notoBengali.variable,
  ].join(" ");

  return (
    <html lang="hi" className={`${fontVars} h-full antialiased`}>
      <body
        className={`${notoDevanagari.className} font-sans min-h-full bg-[var(--mn-background)] sm:bg-[#EAE6DC] text-[var(--mn-dark-text)]`}
      >
        <div className="relative mx-auto flex min-h-dvh w-full max-w-[412px] flex-col overflow-x-clip bg-[var(--mn-background)] sm:shadow-[0_12px_48px_rgba(33,48,39,0.08)]">
          <LocaleProvider>
            <TransactionProvider>
              <VoiceAgentProvider>
                <BrandSplash />
                {children}
              </VoiceAgentProvider>
            </TransactionProvider>
          </LocaleProvider>
        </div>
      </body>
    </html>
  );
}
