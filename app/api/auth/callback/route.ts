import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const requestUrl = new URL(request.url);
    const code = requestUrl.searchParams.get("code");
    const origin = requestUrl.origin;
    const error = requestUrl.searchParams.get("error");
    const errorDescription = requestUrl.searchParams.get("error_description");
    
    // Handle token_hash for email verification (fallback for PKCE issues)
    const tokenHash = requestUrl.searchParams.get("token_hash");
    const type = requestUrl.searchParams.get("type");

    // Handle OAuth errors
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
          `${origin}/login?message=${encodeURIComponent("Your email has been verified! Please sign in with your credentials.")}`,
        );
      }
      return NextResponse.redirect(
        `${origin}/login?error=${encodeURIComponent(errorDescription || error)}`,
      );
    }

    const supabase = await createClient();

    // Handle token_hash verification (email magic link verification)
    if (tokenHash && type) {
      const { error: verifyError } = await supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type: type as 'signup' | 'email' | 'recovery' | 'invite',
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
            `${origin}/login?message=${encodeURIComponent("Email verified! Please sign in with your credentials.")}`,
          );
        }
        return NextResponse.redirect(
          `${origin}/login?error=${encodeURIComponent(verifyError.message)}`,
        );
      }
      
      return NextResponse.redirect(`${origin}/dashboard`);
    }

    if (code) {
      const { error: exchangeError } =
        await supabase.auth.exchangeCodeForSession(code);

      if (exchangeError) {
        console.error("Code exchange error:", exchangeError);
        
        // PKCE errors often mean the link was prefetched or user is on different browser
        if (
          exchangeError.message.includes("code challenge") ||
          exchangeError.message.includes("PKCE") ||
          exchangeError.message.includes("expired") ||
          exchangeError.message.includes("invalid") ||
          exchangeError.message.includes("already been used")
        ) {
          return NextResponse.redirect(
            `${origin}/login?message=${encodeURIComponent("Email verified! Please sign in with your credentials.")}`,
          );
        }
        
        return NextResponse.redirect(
          `${origin}/login?error=${encodeURIComponent("Failed to sign in. Please try again.")}`,
        );
      }
    }

    return NextResponse.redirect(`${origin}/dashboard`);
  } catch (error) {
    console.error("Auth callback unexpected error:", error);
    const requestUrl = new URL(request.url);
    return NextResponse.redirect(
      `${requestUrl.origin}/login?error=${encodeURIComponent("An unexpected error occurred. Please try again.")}`,
    );
  }
}
