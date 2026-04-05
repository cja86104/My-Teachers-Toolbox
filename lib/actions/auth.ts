"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function signUp(formData: FormData) {
  const supabase = await createClient();

  const data = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
    options: {
      data: {
        full_name: formData.get("full_name") as string,
      },
    },
  };

  const { data: authData, error } = await supabase.auth.signUp(data);

  if (error) {
    return { error: error.message };
  }

  // Auto-activate a 14-day free trial immediately on signup.
  //
  // The Supabase handle_new_user trigger creates the profiles row
  // synchronously on auth.users INSERT — it exists by the time we
  // reach this point. We patch it via the admin client (bypasses RLS)
  // so the user can access all features the moment they land on
  // the dashboard without needing to click through Stripe checkout first.
  if (authData.user) {
    const adminClient = createAdminClient();
    const trialEndsAt = new Date(
      Date.now() + 14 * 24 * 60 * 60 * 1000
    ).toISOString();

    const { error: trialError } = await adminClient
      .from("profiles")
      .update({
        subscription_status: "trialing",
        trial_ends_at: trialEndsAt,
        updated_at: new Date().toISOString(),
      })
      .eq("id", authData.user.id);

    if (trialError) {
      // Non-fatal: auth user was created successfully. Log for visibility
      // but do not block the signup — the SQL trigger (handle_new_user)
      // acts as the belt-and-suspenders fallback.
      console.error(
        "[signUp] Failed to activate free trial for user",
        authData.user.id,
        trialError
      );
    }
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function signIn(formData: FormData) {
  const supabase = await createClient();

  const data = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  };

  const { error } = await supabase.auth.signInWithPassword(data);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}

export async function getUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}
