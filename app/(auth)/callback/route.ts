import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const error = requestUrl.searchParams.get("error");
  const errorDescription = requestUrl.searchParams.get("error_description");
  const origin = requestUrl.origin;

  // Handle error cases (like expired/used OTP links)
  if (error) {
    // If the link was already used or expired, redirect to login
    // The user probably already verified successfully
    if (error === "access_denied" && errorDescription?.includes("expired")) {
      return NextResponse.redirect(`${origin}/login?message=Email verified! Please sign in.`);
    }
    // Other errors - redirect to login with error
    return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(errorDescription || error)}`);
  }

  // Handle successful code exchange
  if (code) {
    const supabase = await createClient();
    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
    
    if (exchangeError) {
      return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(exchangeError.message)}`);
    }
    
    return NextResponse.redirect(`${origin}/dashboard`);
  }

  // No code or error - just go to dashboard
  return NextResponse.redirect(`${origin}/dashboard`);
}
