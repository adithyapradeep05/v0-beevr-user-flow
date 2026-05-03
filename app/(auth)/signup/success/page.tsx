"use client";

import Link from "next/link";
import { Brain, Mail, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SignupSuccessPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-background">
      <div className="w-full max-w-md text-center">
        {/* Logo */}
        <Link href="/" className="flex items-center justify-center gap-2 mb-8">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
            <Brain className="h-6 w-6 text-primary-foreground" />
          </div>
          <span className="text-2xl font-semibold text-foreground">Beevr</span>
        </Link>

        {/* Card */}
        <div className="bg-card rounded-2xl border border-border p-8 shadow-lg">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <Mail className="h-8 w-8 text-primary" />
          </div>

          <h1 className="text-2xl font-bold text-foreground mb-2">
            Check your email
          </h1>
          <p className="text-muted-foreground mb-6">
            We&apos;ve sent you a confirmation link. Please check your inbox and
            click the link to verify your account.
          </p>

          <div className="bg-muted/50 rounded-lg p-4 mb-6">
            <p className="text-sm text-muted-foreground">
              Didn&apos;t receive the email? Check your spam folder or try signing
              up again.
            </p>
          </div>

          <Button variant="outline" asChild className="w-full">
            <Link href="/signup">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to sign up
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
