import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Signout error:", error);
    }

    revalidatePath("/", "layout");

    const requestUrl = new URL(request.url);
    return NextResponse.redirect(new URL("/login", requestUrl.origin));
  } catch (error) {
    console.error("Signout unexpected error:", error);
    const requestUrl = new URL(request.url);
    return NextResponse.redirect(new URL("/login", requestUrl.origin));
  }
}
