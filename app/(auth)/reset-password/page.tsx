import { Metadata } from "next";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { ResetPasswordForm } from "./reset-password-form";

export const metadata: Metadata = {
  title: "Reset Password - My Teachers Toolbox",
  description: "Set a new password for your account",
};

export default function ResetPasswordPage() {
  return (
    <div className="container flex h-screen w-screen flex-col items-center justify-center">
      <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
        <div className="flex flex-col space-y-2 text-center">
          <Link
            href="/"
            className="flex items-center justify-center gap-2 mb-6"
          >
            <BookOpen className="h-6 w-6" />
            <span className="font-bold text-xl">My Teachers Toolbox</span>
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight">
            Set new password
          </h1>
          <p className="text-sm text-muted-foreground">
            Choose a strong password for your account
          </p>
        </div>
        <ResetPasswordForm />
      </div>
    </div>
  );
}
