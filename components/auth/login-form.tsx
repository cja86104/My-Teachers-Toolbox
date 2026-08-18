"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";

// Separate component for handling URL params (requires Suspense)
function LoginFormMessages() {
  const searchParams = useSearchParams();
  const { toast } = useToast();

  useEffect(() => {
    const message = searchParams.get("message");
    const error = searchParams.get("error");

    if (message) {
      toast({
        title: "Success",
        description: message,
      });
    }

    if (error) {
      toast({
        title: "Error",
        description: error,
        variant: "destructive",
      });
    }
  }, [searchParams, toast]);

  return null;
}

function LoginFormInner() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const supabase = createClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        toast({
          title: "Error",
          description: error.message,
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Success",
        description: "Logged in successfully",
      });

      // Hard navigation, not router.push + router.refresh.
      //
      // The identity just changed. A soft transition keeps the client Router
      // Cache, which may hold RSC payloads fetched as whoever was signed in a
      // moment ago — in practice the public demo account, since the demo's
      // trial CTA sends visitors straight here. The symptom is landing on a
      // demo page after signing in and having to press Back to reach your own
      // account. A full document load discards that cache and fetches
      // /dashboard against the new session.
      window.location.assign("/dashboard");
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
        <Label className="text-slate-900" htmlFor="email">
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
        <div className="flex items-center justify-between">
          <Label className="text-slate-900" htmlFor="password">
            Password
          </Label>
          <Link
            href="/forgot-password"
            className="text-xs text-blue-600 hover:text-blue-700 underline underline-offset-2"
          >
            Forgot password?
          </Link>
        </div>
        <Input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          disabled={loading}
        />
      </div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Signing in..." : "Sign In"}
      </Button>
    </form>
  );
}

// Main export with Suspense boundary for useSearchParams
export function LoginForm() {
  return (
    <>
      <Suspense fallback={null}>
        <LoginFormMessages />
      </Suspense>
      <LoginFormInner />
    </>
  );
}
