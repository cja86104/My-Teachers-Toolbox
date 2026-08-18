"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/components/ui/use-toast";
import { AnalyticsEvents } from "@/components/analytics/GoogleAnalytics";

interface CompleteSignupErrorBody {
  error?: string;
}

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as CompleteSignupErrorBody;
    if (typeof body.error === "string" && body.error.length > 0) {
      return body.error;
    }
  } catch {
    // Fall through to the generic message.
  }
  return `Request failed (${response.status})`;
}

export function SignupForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const supabase = createClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Track signup attempt
    AnalyticsEvents.signupStarted();

    if (!agreedToTerms) {
      toast({
        title: "Terms Required",
        description:
          "Please agree to the Terms of Service and Privacy Policy to continue.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      // Email verification is intentionally disabled at the Supabase Auth
      // level (Authentication -> Providers -> Email -> "Confirm email" = OFF),
      // so signUp returns an authenticated session on the first response
      // and the new user is routed straight into classroom onboarding.
      // We deliberately do NOT pass emailRedirectTo here: there is no
      // verification round-trip to redirect back from.
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            agreed_to_terms: true,
            terms_agreed_at: new Date().toISOString(),
          },
        },
      });

      if (error) {
        toast({
          title: "Error",
          description: error.message,
          variant: "destructive",
        });
        return;
      }

      if (!data.session || !data.user) {
        // Defensive: this branch is unreachable while "Confirm email" is
        // disabled in Supabase. If it ever fires, the most likely cause is
        // that verification was re-enabled at the project level. Surface a
        // real error instead of silently stranding the user with a stale
        // "check your email" message.
        console.error(
          "[signup] signUp returned no session - is 'Confirm email' enabled in Supabase Auth?",
          {
            hasUser: Boolean(data.user),
            hasSession: Boolean(data.session),
          }
        );
        toast({
          title: "Sign-up incomplete",
          description:
            "We couldn't sign you in automatically. Please try signing in. If the problem continues, contact support.",
          variant: "destructive",
        });
        return;
      }

      // Profile creation + trial activation must run server-side because
      // the `profiles` table's RLS does not grant authenticated users a
      // direct INSERT path. The complete-signup route uses the service-role
      // client to write the user's own profile row and activate their
      // trial in a single authenticated call.
      const completeResponse = await fetch("/api/auth/complete-signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ full_name: fullName }),
      });

      if (!completeResponse.ok) {
        const message = await readErrorMessage(completeResponse);
        console.error(
          "[signup] complete-signup route failed:",
          completeResponse.status,
          message
        );
        toast({
          title: "Setup incomplete",
          description:
            "Your account was created but we couldn't finish setting it up. Please try signing in. If the problem persists, contact support.",
          variant: "destructive",
        });
        return;
      }

      // Track successful signup only after the profile is committed.
      AnalyticsEvents.signupCompleted();

      toast({
        title: "Welcome!",
        description: "Account created successfully.",
      });
      // Hard navigation for the same reason as components/auth/login-form.tsx:
      // the session identity has changed, and a soft transition can reuse
      // Router Cache entries fetched under the previous one.
      window.location.assign("/onboarding");
    } catch (err) {
      console.error("[signup] Unexpected error:", err);
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label
          className="text-slate-900 dark:text-slate-100"
          htmlFor="fullName"
        >
          Full Name
        </Label>
        <Input
          id="fullName"
          type="text"
          placeholder="Jane Smith"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
          disabled={loading}
        />
      </div>
      <div className="space-y-2">
        <Label className="text-slate-900 dark:text-slate-100" htmlFor="email">
          Email
        </Label>
        <Input
          id="email"
          type="email"
          placeholder="you@yourschool.org"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={loading}
        />
      </div>
      <div className="space-y-2">
        <Label
          className="text-slate-900 dark:text-slate-100"
          htmlFor="password"
        >
          Password
        </Label>
        <Input
          id="password"
          type="password"
          placeholder="********"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          disabled={loading}
          minLength={8}
        />
        <p className="text-xs text-muted-foreground">
          Must be at least 8 characters
        </p>
      </div>

      {/* Terms of Service Checkbox */}
      <div className="flex items-start space-x-3 py-2">
        <Checkbox
          id="terms"
          checked={agreedToTerms}
          onCheckedChange={(checked) => setAgreedToTerms(checked === true)}
          disabled={loading}
          className="mt-0.5"
        />
        <label
          htmlFor="terms"
          className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed cursor-pointer"
        >
          I agree to the{" "}
          <Link
            href="/terms"
            target="_blank"
            className="text-blue-600 hover:text-blue-700 underline"
          >
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link
            href="/privacy"
            target="_blank"
            className="text-blue-600 hover:text-blue-700 underline"
          >
            Privacy Policy
          </Link>
        </label>
      </div>

      <Button
        type="submit"
        className="w-full bg-gradient-to-r from-blue-500 to-sky-500 hover:from-blue-600 hover:to-sky-600"
        disabled={loading || !agreedToTerms}
      >
        {loading ? "Creating account..." : "Create Account"}
      </Button>

      <p className="text-xs text-center text-slate-500 dark:text-slate-400">
        By creating an account, you agree to receive product updates and
        marketing emails. You can unsubscribe at any time.
      </p>
    </form>
  );
}
