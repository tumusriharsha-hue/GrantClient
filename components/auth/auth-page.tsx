"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { AUTH_ROUTES } from "@/lib/auth/constants";
import { sanitizeRedirectPath } from "@/lib/auth/redirect";
import { formatAuthError } from "@/lib/auth/errors";
import { getSiteOrigin } from "@/lib/auth/site-url";
import { signUpWithEmail } from "@/app/actions/auth";
import { GrantclientLogo } from "@/components/brand/grantclient-logo";
import { SignInForm } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";

interface AuthPageProps {
  mode: "signup" | "signin";
}

export function AuthPage({ mode }: AuthPageProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const nextPath = sanitizeRedirectPath(
    searchParams.get("next"),
    AUTH_ROUTES.dashboard,
  );
  const accountRequired = searchParams.get("reason") === "account";
  const formDisabled = isSubmitting || Boolean(successMessage);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (submittingRef.current) return;

    setError(null);
    setSuccessMessage(null);
    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      const supabase = createClient();

      if (mode === "signup") {
        const result = await signUpWithEmail(email, password);

        if (!result.success) {
          setError(result.error);
          return;
        }

        if (result.requiresEmailConfirmation) {
          setSuccessMessage("Check your email to confirm your account, then sign in.");
          return;
        }

        router.push(nextPath);
        router.refresh();
        return;
      }

      const { data, error: signInError } =
        await supabase.auth.signInWithPassword({ email, password });

      if (signInError) {
        setError(formatAuthError(signInError.message, "signin"));
        return;
      }

      if (!data.session) {
        setError(
          "Sign-in did not complete. If you just signed up, confirm your email first.",
        );
        return;
      }

      router.push(nextPath);
      router.refresh();
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  async function handleGoogleAuth() {
    if (submittingRef.current) return;
    setError(null);
    setSuccessMessage(null);
    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      const redirectTo = `${getSiteOrigin(window.location.origin)}${AUTH_ROUTES.callback}?next=${encodeURIComponent(nextPath)}`;
      const { error: authError } = await createClient().auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo },
      });

      if (authError) {
        setError(formatAuthError(authError.message, mode));
        return;
      }
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-bg p-4 sm:p-6 lg:grid lg:grid-cols-[1.05fr_0.95fr] lg:gap-6">
      <div className="hidden items-center justify-center overflow-hidden rounded-[2rem] border border-border bg-gradient-to-br from-primary-light/70 via-surface to-bg p-12 lg:flex">
        <div className="max-w-md text-center md:text-left">
          <Link
            href="/"
            aria-label="Go to the Grantclient home page"
            className="mx-auto mb-8 block w-fit rounded-sm md:mx-0"
          >
            <GrantclientLogo className="w-[245px]" priority />
          </Link>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Funding tools built for nonprofits
          </p>
          <h2 className="mt-3 text-4xl font-semibold tracking-[-0.035em] text-text">
            Grants made simple for nonprofits
          </h2>
          <p className="mt-5 text-base leading-7 text-text-secondary">
            Discover funding opportunities, draft applications with AI, and track
            every submission in one place.
          </p>
        </div>
      </div>

      <div className="flex min-h-[calc(100vh-2rem)] items-center justify-center rounded-[2rem] border border-border bg-surface p-6 sm:min-h-[calc(100vh-3rem)] sm:p-10 lg:min-h-0">
        <div className="w-full max-w-md">
          <Link
            href="/"
            aria-label="Go to the Grantclient home page"
            className="mb-8 block w-fit rounded-sm"
          >
            <GrantclientLogo className="w-[190px]" priority />
          </Link>
          <SignInForm
            mode={mode}
            email={email}
            password={password}
            onEmailChange={setEmail}
            onPasswordChange={setPassword}
            onSubmit={handleSubmit}
            onGoogleSignIn={handleGoogleAuth}
            alternateHref={
              mode === "signup" ? AUTH_ROUTES.login : AUTH_ROUTES.signup
            }
            alternatePrompt={
              mode === "signup"
                ? "Already have an account?"
                : "Don't have an account?"
            }
            alternateLabel={mode === "signup" ? "Sign In →" : "Sign Up →"}
            isSubmitting={isSubmitting}
            disabled={formDisabled}
            accountRequired={accountRequired}
            error={error}
            successMessage={successMessage}
            successAction={
              <Link
                href={`${AUTH_ROUTES.login}?next=${encodeURIComponent(nextPath)}`}
                className="font-medium underline"
              >
                Go to sign in →
              </Link>
            }
            errorAction={
              mode === "signup" &&
              error?.toLowerCase().includes("already registered") ? (
                <Link
                  href={`${AUTH_ROUTES.login}?next=${encodeURIComponent(nextPath)}`}
                  className="font-medium underline"
                >
                  Go to sign in →
                </Link>
              ) : null
            }
          />
        </div>
      </div>
    </div>
  );
}
