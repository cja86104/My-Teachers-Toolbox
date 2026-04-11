import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const error = requestUrl.searchParams.get("error");
  const errorDescription = requestUrl.searchParams.get("error_description");

  // Handle token_hash for email verification (fallback for PKCE issues)
  const tokenHash = requestUrl.searchParams.get("token_hash");
  const type = requestUrl.searchParams.get("type");

  // Optional redirect destination set by the caller (e.g. forgot-password sets next=/reset-password)
  const next = requestUrl.searchParams.get("next") || "/dashboard";

  const origin = requestUrl.origin;

  // Handle error cases (like expired/used OTP links)
  if (error) {
    console.error("Auth callback error:", error, errorDescription);

    // Common PKCE/prefetch errors - user likely already verified
    if (
      error === "access_denied" ||
      errorDescription?.includes("expired") ||
      errorDescription?.includes("already been used") ||
      errorDescription?.includes("code challenge") ||
      errorDescription?.includes("PKCE")
    ) {
      return NextResponse.redirect(
        `${origin}/login?message=${encodeURIComponent("Your email has been verified! Please sign in with your credentials.")}`
      );
    }

    // Other errors - redirect to login with error
    return NextResponse.redirect(
      `${origin}/login?error=${encodeURIComponent(errorDescription || error)}`
    );
  }

  const supabase = await createClient();

  // Handle token_hash verification (email magic link verification)
  if (tokenHash && type) {
    const { error: verifyError } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: type as "signup" | "email" | "recovery" | "invite",
    });

    if (verifyError) {
      console.error("Token verification error:", verifyError);
      // If token is already used or expired, user likely already verified
      if (
        verifyError.message.includes("expired") ||
        verifyError.message.includes("already been used") ||
        verifyError.message.includes("invalid")
      ) {
        return NextResponse.redirect(
          `${origin}/login?message=${encodeURIComponent("Email verified! Please sign in with your credentials.")}`
        );
      }
      return NextResponse.redirect(
        `${origin}/login?error=${encodeURIComponent(verifyError.message)}`
      );
    }

    // Password recovery — always send to reset-password regardless of next
    if (type === "recovery") {
      return NextResponse.redirect(`${origin}/reset-password`);
    }

    return NextResponse.redirect(`${origin}${next}`);
  }

  // Handle successful code exchange (PKCE flow)
  if (code) {
    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);

    if (exchangeError) {
      console.error("Code exchange error:", exchangeError);

      // PKCE errors often mean the link was prefetched or user is on different browser
      // In these cases, the email IS verified, they just need to log in manually
      if (
        exchangeError.message.includes("code challenge") ||
        exchangeError.message.includes("PKCE") ||
        exchangeError.message.includes("expired") ||
        exchangeError.message.includes("invalid") ||
        exchangeError.message.includes("already been used")
      ) {
        return NextResponse.redirect(
          `${origin}/login?message=${encodeURIComponent("Email verified! Please sign in with your credentials.")}`
        );
      }

      return NextResponse.redirect(
        `${origin}/login?error=${encodeURIComponent(exchangeError.message)}`
      );
    }

    return NextResponse.redirect(`${origin}${next}`);
  }

  // No code or error - just go to dashboard
  return NextResponse.redirect(`${origin}/dashboard`);
}
