"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/components/ui/use-toast";
import { AnalyticsEvents } from "@/components/analytics/GoogleAnalytics";

export function SignupForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const supabase = createClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Track signup attempt
    AnalyticsEvents.signupStarted();
    
    if (!agreedToTerms) {
      toast({
        title: "Terms Required",
        description: "Please agree to the Terms of Service and Privacy Policy to continue.",
        variant: "destructive",
      });
      return;
    }
    
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            agreed_to_terms: true,
            terms_agreed_at: new Date().toISOString(),
          },
          emailRedirectTo: `${window.location.origin}/callback`,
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

      // If session exists, email verification is disabled — user is authenticated immediately
      if (data.session && data.user) {
        // Track successful signup
        AnalyticsEvents.signupCompleted();

        // Upsert the profile now that we have a valid session (RLS requires auth.uid())
        const { error: profileError } = await supabase.from("profiles").upsert(
          {
            id: data.user.id,
            email: data.user.email!,
            full_name: fullName,
            terms_accepted_at: new Date().toISOString(),
          },
          { onConflict: "id" }
        );

        if (profileError) {
          console.error("Profile creation error:", profileError.message, profileError.code, profileError.details);
          toast({
            title: "Setup incomplete",
            description: "Your account was created but we couldn't save your profile. Please try signing in — if the problem persists, contact support.",
            variant: "destructive",
          });
          return;
        }

        // Activate 14-day free trial via server route (uses admin client).
        // Fire-and-forget: don't block the signup UX on this.
        fetch("/api/auth/activate-trial", { method: "POST" }).catch((err) =>
          console.error("Trial activation request failed:", err)
        );

        toast({
          title: "Welcome!",
          description: "Account created successfully.",
        });
        router.push("/onboarding");
        router.refresh();
      } else if (data.user) {
        // Email verification is ON — profile will be created after the user confirms their email
        // Do not attempt the upsert here: no session means RLS will reject it
        AnalyticsEvents.signupCompleted();
        toast({
          title: "Almost there!",
          description: "Account created! Please check your email to verify your account.",
        });
      }
    } catch (error) {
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
        <Label className="text-slate-900 dark:text-slate-100" htmlFor="fullName">
          Full Name
        </Label>
        <Input
          id="fullName"
          type="text"
          placeholder="John Doe"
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
          placeholder="name@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={loading}
        />
      </div>
      <div className="space-y-2">
        <Label className="text-slate-900 dark:text-slate-100" htmlFor="password">
          Password
        </Label>
        <Input
          id="password"
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          disabled={loading}
          minLength={6}
        />
        <p className="text-xs text-muted-foreground">
          Must be at least 6 characters
        </p>
      </div>
      
      {/* Terms of Service Checkbox */}
      <div className="flex items-start space-x-3 py-2">
        <Checkbox
          id="terms"
          checked={agreedToTerms}
          onCheckedChange={(checked) => setAgreedToTerms(checked as boolean)}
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
            className="text-orange-600 hover:text-orange-700 underline"
          >
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link
            href="/privacy"
            target="_blank"
            className="text-orange-600 hover:text-orange-700 underline"
          >
            Privacy Policy
          </Link>
        </label>
      </div>
      
      <Button 
        type="submit" 
        className="w-full bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600" 
        disabled={loading || !agreedToTerms}
      >
        {loading ? "Creating account..." : "Create Account"}
      </Button>
      
      <p className="text-xs text-center text-slate-500 dark:text-slate-400">
        By creating an account, you agree to receive product updates and marketing emails. 
        You can unsubscribe at any time.
      </p>
    </form>
  );
}
