"use client";

import React, { useEffect, useState } from "react";
import { ShieldCheck, Database, Globe, Trash2, Mic, LogIn, LogOut } from "lucide-react";
import { MobileShell } from "@/components/layout/mobile-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/lib/i18n/locale-provider";
import type { Locale } from "@/lib/i18n/dictionaries";
import { isSupabaseConfigured } from "@/db/supabase-config";
import { createSupabaseBrowserClient } from "@/auth/supabase-browser";
import { clearLocalSales } from "@/db/local-history";
import { cn } from "@/lib/cn";

const LOCALES: Array<{ code: Locale; label: string }> = [
  { code: "hi", label: "हिन्दी (Hindi)" },
  { code: "mr", label: "मराठी (Marathi)" },
  { code: "en", label: "English" },
];

export default function ProfilePage() {
  const { locale, setLocale } = useLocale();
  const [cleared, setCleared] = useState(false);
  const [email, setEmail] = useState("");
  const [authStatus, setAuthStatus] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const supabaseReady = isSupabaseConfigured();

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => {
      setUserEmail(data.user?.email ?? null);
    });
  }, []);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createSupabaseBrowserClient();
    if (!supabase || !email.trim()) return;
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
    });
    setAuthStatus(
      error
        ? error.message
        : "Check your email for the Supabase sign-in link."
    );
  };

  const handleSignOut = async () => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    setUserEmail(null);
    setAuthStatus("Signed out. Local Trial Mode remains available.");
  };

  const handleClearLocal = () => {
    clearLocalSales();
    window.dispatchEvent(new Event("mandi-nyay-history-change"));
    setCleared(true);
    setTimeout(() => setCleared(false), 2500);
  };

  return (
    <MobileShell title="Profile & Privacy">
      <div className="space-y-4">
        <div>
          <h1 className="text-lg font-bold text-[var(--mn-dark-text)]">
            Profile & Privacy
          </h1>
          <p className="text-xs text-[var(--mn-muted-text)]">
            Language, trial storage, and microphone privacy controls
          </p>
        </div>

        {/* Account / Sync Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <Database className="h-4 w-4 text-[var(--mn-primary)]" />
              <span>Account & Storage Mode</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs text-[var(--mn-muted-text)]">
            <div className="inline-flex rounded-full bg-[var(--mn-warm-accent-soft)] px-3 py-1 font-semibold text-[var(--mn-dark-text)]">
              {supabaseReady
                ? "Supabase Cloud Sync Configured"
                : "Local Trial Mode (Supabase keys not set)"}
            </div>
            <p>
              {supabaseReady
                ? "Your confirmed records can sync privately to your Supabase account with Row Level Security."
                : "You can test all voice, review, reconciliation, and history features locally without signing in. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to enable cloud sync."}
            </p>
            {supabaseReady && (
              <div className="pt-2 space-y-2 border-t border-[var(--mn-border)]">
                {userEmail ? (
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-[var(--mn-dark-text)]">
                      Signed in: {userEmail}
                    </span>
                    <Button size="sm" variant="outline" onClick={handleSignOut}>
                      <LogOut className="h-3.5 w-3.5" />
                      <span>Sign Out</span>
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSignIn} className="flex gap-2">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="farmer@example.com"
                      className="min-h-10 flex-1 rounded-xl border border-[var(--mn-border)] bg-[var(--mn-background)] px-3 text-xs"
                    />
                    <Button type="submit" size="sm">
                      <LogIn className="h-3.5 w-3.5" />
                      <span>Sign In</span>
                    </Button>
                  </form>
                )}
                {authStatus && (
                  <p className="text-[11px] text-[var(--mn-primary)]">
                    {authStatus}
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Language Preference */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <Globe className="h-4 w-4 text-[var(--mn-primary)]" />
              <span>Preferred Language</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2">
            {LOCALES.map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => setLocale(item.code)}
                className={cn(
                  "flex min-h-11 items-center justify-between rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer",
                  locale === item.code
                    ? "border-[var(--mn-primary)] bg-[var(--mn-soft-green)] text-[var(--mn-primary)]"
                    : "border-[var(--mn-border)] bg-[var(--mn-surface)] text-[var(--mn-dark-text)]"
                )}
              >
                <span>{item.label}</span>
                {locale === item.code && <span>Active</span>}
              </button>
            ))}
          </CardContent>
        </Card>

        {/* Privacy Guarantees */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <ShieldCheck className="h-4 w-4 text-[var(--mn-primary)]" />
              <span>Microphone & Data Privacy</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs text-[var(--mn-muted-text)]">
            <div className="flex items-start gap-2">
              <Mic className="mt-0.5 h-4 w-4 shrink-0 text-[var(--mn-primary)]" />
              <span>
                The microphone never activates silently. Recording starts only
                when you tap Start Talking, and an indicator remains visible.
              </span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleClearLocal}
              className="w-full text-[var(--mn-danger)] border-[var(--mn-danger)]/30"
            >
              <Trash2 className="h-4 w-4" />
              <span>
                {cleared
                  ? "Local Trial History Cleared"
                  : "Clear Local Trial History"}
              </span>
            </Button>
          </CardContent>
        </Card>
      </div>
    </MobileShell>
  );
}
