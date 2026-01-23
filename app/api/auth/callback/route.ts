import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const requestUrl = new URL(request.url);
    const code = requestUrl.searchParams.get("code");
    const origin = requestUrl.origin;
    const error = requestUrl.searchParams.get("error");
    const errorDescription = requestUrl.searchParams.get("error_description");

    // Handle OAuth errors
    if (error) {
      console.error("Auth callback error:", error, errorDescription);
      // If the link was already used or expired, redirect with success message
      // The user likely already verified successfully via email prefetch
      if (error === "access_denied" && errorDescription?.includes("expired")) {
        return NextResponse.redirect(
          `${origin}/login?message=${encodeURIComponent("Email verified! Please sign in.")}`,
        );
      }
      return NextResponse.redirect(
        `${origin}/login?error=${encodeURIComponent(errorDescription || error)}`,
      );
    }

    if (code) {
      const supabase = await createClient();
      const { error: exchangeError } =
        await supabase.auth.exchangeCodeForSession(code);

      if (exchangeError) {
        console.error("Code exchange error:", exchangeError);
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
