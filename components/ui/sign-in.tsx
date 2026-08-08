"use client";

import Link from "next/link";
import { Eye, EyeOff, KeyRound, Mail } from "lucide-react";
import { forwardRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { Card } from "./card";
import { Input } from "./input";

type AuthMode = "signin" | "signup";

interface SignInFormProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSubmit"> {
  mode: AuthMode;
  email: string;
  password: string;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: React.FormEventHandler<HTMLFormElement>;
  onGoogleSignIn: () => void;
  alternateHref: string;
  alternatePrompt: string;
  alternateLabel: string;
  isSubmitting?: boolean;
  disabled?: boolean;
  accountRequired?: boolean;
  error?: string | null;
  successMessage?: string | null;
  errorAction?: React.ReactNode;
  successAction?: React.ReactNode;
}

function GoogleIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
      />
      <path
        fill="currentColor"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="currentColor"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18A11 11 0 0 0 1 12c0 1.78.43 3.45 1.18 4.93l3.66-2.84z"
      />
      <path
        fill="currentColor"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export const SignInForm = forwardRef<HTMLDivElement, SignInFormProps>(
  function SignInForm(
    {
      mode,
      email,
      password,
      onEmailChange,
      onPasswordChange,
      onSubmit,
      onGoogleSignIn,
      alternateHref,
      alternatePrompt,
      alternateLabel,
      isSubmitting = false,
      disabled = false,
      accountRequired = false,
      error,
      successMessage,
      errorAction,
      successAction,
      className,
      ...props
    },
    ref,
  ) {
    const [showPassword, setShowPassword] = useState(false);
    const isSignUp = mode === "signup";

    return (
      <div ref={ref} className={cn("w-full", className)} {...props}>
        <Card className="border-0 bg-transparent p-0">
          <div>
            <h1 className="text-3xl font-semibold tracking-[-0.035em] text-text sm:text-4xl">
              {isSignUp ? "Create your account" : "Welcome Back"}
            </h1>
            <p className="mt-3 text-sm leading-6 text-text-secondary">
              {isSignUp
                ? "Create your free account to save grants and build applications."
                : "Access your grant recommendations, saved opportunities, and applications."}
            </p>
          </div>

          {accountRequired && (
            <p className="mt-4 rounded-xl border border-primary/15 bg-primary-light/20 px-4 py-3 text-sm text-text-secondary">
              Sign in or create a free account to access Grantclient.
            </p>
          )}

          <Button
            type="button"
            variant="secondary"
            className="mt-6 w-full"
            onClick={onGoogleSignIn}
            disabled={isSubmitting}
          >
            <GoogleIcon />
            Continue with Google
          </Button>

          <div className="my-6 flex items-center gap-3" aria-hidden="true">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs text-text-muted">or</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            <div className="relative">
              <Mail
                className="pointer-events-none absolute bottom-[13px] left-3.5 h-4 w-4 text-text-muted"
                aria-hidden="true"
              />
              <Input
                label="Email"
                type="email"
                autoComplete="email"
                placeholder="you@nonprofit.org"
                value={email}
                onChange={(event) => onEmailChange(event.target.value)}
                className="pl-10"
                required
                disabled={disabled}
              />
            </div>

            <div className="relative">
              <KeyRound
                className="pointer-events-none absolute bottom-[13px] left-3.5 h-4 w-4 text-text-muted"
                aria-hidden="true"
              />
              <Input
                label="Password"
                type={showPassword ? "text" : "password"}
                autoComplete={isSignUp ? "new-password" : "current-password"}
                placeholder="••••••••"
                value={password}
                onChange={(event) => onPasswordChange(event.target.value)}
                className="pl-10 pr-11"
                required
                minLength={8}
                disabled={disabled}
              />
              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                disabled={disabled}
                className="absolute bottom-2 right-2 inline-flex h-7 w-7 items-center justify-center rounded-full text-text-muted transition-colors hover:bg-bg hover:text-text focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary/15 disabled:pointer-events-none disabled:opacity-50"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>

            {successMessage && (
              <div
                className="space-y-3 rounded-xl border border-success/15 bg-success-light px-4 py-3 text-sm text-success-dark"
                role="status"
              >
                <p>{successMessage}</p>
                {successAction}
              </div>
            )}

            {error && (
              <div
                className="space-y-2 rounded-xl border border-danger/15 bg-danger-light px-4 py-3 text-sm text-danger-dark"
                role="alert"
              >
                <p>{error}</p>
                {errorAction}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={disabled}>
              {isSubmitting
                ? isSignUp
                  ? "Creating account..."
                  : "Signing in..."
                : isSignUp
                  ? "Sign Up"
                  : "Sign In"}
            </Button>
          </form>

          <p className="mt-4 text-center text-sm text-text-secondary">
            {alternatePrompt}{" "}
            <Link
              href={alternateHref}
              className="font-medium text-primary hover:underline"
            >
              {alternateLabel}
            </Link>
          </p>

          <p className="mt-6 text-center text-xs leading-relaxed text-text-muted">
            By {isSignUp ? "creating an account" : "signing in"}, you agree to our{" "}
            <Link href="/terms" className="text-primary hover:underline">
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="text-primary hover:underline">
              Privacy Policy
            </Link>
            .
          </p>
        </Card>
      </div>
    );
  },
);
