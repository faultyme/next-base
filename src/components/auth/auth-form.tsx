"use client";

import { z } from "zod";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { LoaderCircle, Mail } from "lucide-react";
import { FaGithub } from "react-icons/fa6";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";

const emailSchema = z
  .string()
  .trim()
  .email("Enter a valid email address.")
  .max(254);

const nameSchema = z
  .string()
  .trim()
  .max(80, "Name must be 80 characters or fewer.")
  .refine((name) => name.length === 0 || name.length >= 2, {
    message: "Name must be at least 2 characters.",
  });

const emailFormSchema = z.object({ email: emailSchema, name: nameSchema });

const otpSchema = z
  .string()
  .trim()
  .regex(/^\d{6}$/, "Enter the 6-digit code from your email.");

type AuthFormProps = {
  providers: {
    google: boolean;
    github: boolean;
  };
};

function getErrorMessage(error: unknown, fallback: string) {
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }

  return fallback;
}

export function AuthForm({ providers }: AuthFormProps) {
  const router = useRouter();
  const emailRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const otpRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<"email" | "otp">("email");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [otp, setOtp] = useState("");
  const [pending, setPending] = useState(false);
  const [formError, setFormError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    name?: string;
    otp?: string;
  }>({});

  function validateEmail() {
    const parsed = emailSchema.safeParse(email);
    setFieldErrors((current) => ({
      ...current,
      email: parsed.success ? undefined : parsed.error.issues[0]?.message,
    }));
    return parsed.success;
  }

  function validateName() {
    const parsed = nameSchema.safeParse(name);
    setFieldErrors((current) => ({
      ...current,
      name: parsed.success ? undefined : parsed.error.issues[0]?.message,
    }));
    return parsed.success;
  }

  function validateOtp() {
    const parsed = otpSchema.safeParse(otp);
    setFieldErrors((current) => ({
      ...current,
      otp: parsed.success ? undefined : parsed.error.issues[0]?.message,
    }));
    return parsed.success;
  }

  async function sendCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    setFieldErrors({});

    const parsed = emailFormSchema.safeParse({ email, name });
    if (!parsed.success) {
      const errors = parsed.error.flatten().fieldErrors;
      setFieldErrors({
        email: errors.email?.[0],
        name: errors.name?.[0],
      });
      if (errors.email?.length) {
        emailRef.current?.focus();
      } else if (errors.name?.length) {
        nameRef.current?.focus();
      }
      return;
    }

    setPending(true);
    try {
      const result = await authClient.emailOtp.sendVerificationOtp({
        email: parsed.data.email,
        type: "sign-in",
      });

      if (result.error) {
        setFormError(
          getErrorMessage(result.error, "We couldn't send your code. Try again."),
        );
        return;
      }

      setEmail(parsed.data.email);
      setName(parsed.data.name);
      setStep("otp");
    } catch (error) {
      setFormError(
        getErrorMessage(error, "A network error occurred. Please try again."),
      );
    } finally {
      setPending(false);
    }
  }

  async function verifyCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    setFieldErrors({});

    const parsedOtp = otpSchema.safeParse(otp);
    if (!parsedOtp.success) {
      setFieldErrors({ otp: parsedOtp.error.issues[0]?.message });
      otpRef.current?.focus();
      return;
    }

    setPending(true);
    try {
      const result = await authClient.signIn.emailOtp({
        email,
        otp: parsedOtp.data,
        ...(name ? { name } : {}),
      });

      if (result.error) {
        setFormError(
          getErrorMessage(
            result.error,
            "That code could not be verified. Request a new one and try again.",
          ),
        );
        return;
      }

      router.replace("/dashboard");
      router.refresh();
    } catch (error) {
      setFormError(
        getErrorMessage(error, "A network error occurred. Please try again."),
      );
    } finally {
      setPending(false);
    }
  }

  async function signInWithSocial(provider: "google" | "github") {
    setFormError("");
    setPending(true);

    try {
      const result = await authClient.signIn.social({
        provider,
        callbackURL: "/dashboard",
      });

      if (result.error) {
        setFormError(
          getErrorMessage(
            result.error,
            `We couldn't start ${provider} sign-in. Please try again.`,
          ),
        );
      }
    } catch (error) {
      setFormError(
        getErrorMessage(error, `We couldn't start ${provider} sign-in.`),
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-primary text-lg font-bold text-primary-foreground shadow-sm">
            N
          </div>
          <p className="text-sm font-semibold tracking-[0.18em] text-muted-foreground uppercase">
            Next Base
          </p>
        </div>

        <Card>
          <CardHeader className="gap-2 pb-4 text-center">
            <CardTitle className="text-2xl">
              {step === "email" ? "Welcome back" : "Check your email"}
            </CardTitle>
            <CardDescription>
              {step === "email"
                ? "Sign in or create an account with a one-time email code."
                : `We sent a 6-digit sign-in code to ${email}.`}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            {formError && (
              <p
                className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
                role="alert"
              >
                {formError}
              </p>
            )}

            {step === "email" ? (
              <>
                {(providers.google || providers.github) && (
                  <>
                    <div className="space-y-3">
                      {providers.google && (
                        <Button
                          className="w-full"
                          disabled={pending}
                          onClick={() => signInWithSocial("google")}
                          type="button"
                          variant="outline"
                        >
                          <span
                            aria-hidden="true"
                            className="font-bold text-base"
                          >
                            G
                          </span>
                          Continue with Google
                        </Button>
                      )}
                      {providers.github && (
                        <Button
                          className="w-full"
                          disabled={pending}
                          onClick={() => signInWithSocial("github")}
                          type="button"
                          variant="outline"
                        >
                          <FaGithub aria-hidden="true" />
                          Continue with GitHub
                        </Button>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="h-px flex-1 bg-border" />
                      OR CONTINUE WITH EMAIL
                      <span className="h-px flex-1 bg-border" />
                    </div>
                  </>
                )}

                <form className="space-y-4" onSubmit={sendCode} noValidate>
                  <div className="space-y-2">
                    <label className="text-sm font-medium" htmlFor="email">
                      Email address
                    </label>
                    <Input
                      autoComplete="email"
                      autoFocus
                      id="email"
                      name="email"
                      onBlur={validateEmail}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="you@example.com"
                      required
                      ref={emailRef}
                      type="email"
                      value={email}
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={
                        fieldErrors.email ? "email-error" : undefined
                      }
                    />
                    {fieldErrors.email && (
                      <p className="text-sm text-destructive" id="email-error">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium" htmlFor="name">
                      Name <span className="text-muted-foreground">(optional)</span>
                    </label>
                    <Input
                      autoComplete="name"
                      id="name"
                      maxLength={80}
                      name="name"
                      onBlur={validateName}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Your name"
                      ref={nameRef}
                      value={name}
                      aria-invalid={Boolean(fieldErrors.name)}
                      aria-describedby={
                        fieldErrors.name ? "name-error" : undefined
                      }
                    />
                    {fieldErrors.name && (
                      <p className="text-sm text-destructive" id="name-error">
                        {fieldErrors.name}
                      </p>
                    )}
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      First-time sign-ins create an account after code
                      verification. Add your name to personalize your profile.
                    </p>
                  </div>

                  <Button className="w-full" disabled={pending} type="submit">
                    {pending ? (
                      <LoaderCircle aria-hidden="true" className="animate-spin" />
                    ) : (
                      <Mail aria-hidden="true" />
                    )}
                    Email me a sign-in code
                  </Button>
                </form>
              </>
            ) : (
              <form className="space-y-4" onSubmit={verifyCode} noValidate>
                <div className="space-y-2">
                  <label className="text-sm font-medium" htmlFor="otp">
                    6-digit code
                  </label>
                  <Input
                    autoComplete="one-time-code"
                    autoFocus
                    id="otp"
                    inputMode="numeric"
                    maxLength={6}
                    name="otp"
                    onBlur={validateOtp}
                    onChange={(event) =>
                      setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    placeholder="000000"
                    required
                    ref={otpRef}
                    type="text"
                    value={otp}
                    aria-invalid={Boolean(fieldErrors.otp)}
                    aria-describedby={
                      fieldErrors.otp ? "otp-error" : "otp-help"
                    }
                  />
                  {fieldErrors.otp ? (
                    <p className="text-sm text-destructive" id="otp-error">
                      {fieldErrors.otp}
                    </p>
                  ) : (
                    <p
                      className="text-xs text-muted-foreground"
                      id="otp-help"
                    >
                      The code expires in 10 minutes.
                    </p>
                  )}
                </div>
                <Button className="w-full" disabled={pending} type="submit">
                  {pending && (
                    <LoaderCircle
                      aria-hidden="true"
                      className="animate-spin"
                    />
                  )}
                  Verify and continue
                </Button>
                <div className="flex items-center justify-between text-sm">
                  <Button
                    className="px-0"
                    disabled={pending}
                    onClick={() => {
                      setStep("email");
                      setOtp("");
                      setFormError("");
                      setFieldErrors({});
                    }}
                    type="button"
                    variant="ghost"
                  >
                    Change email
                  </Button>
                  <Button
                    className="px-0"
                    disabled={pending}
                    onClick={sendCodeAgain}
                    type="button"
                    variant="ghost"
                  >
                    Resend code
                  </Button>
                </div>
              </form>
            )}

            <p className="text-center text-xs leading-relaxed text-muted-foreground">
              Your email address is used only to create your account and sign you in.
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  );

  async function sendCodeAgain() {
    setFormError("");
    setPending(true);
    try {
      const result = await authClient.emailOtp.sendVerificationOtp({
        email,
        type: "sign-in",
      });

      if (result.error) {
        setFormError(
          getErrorMessage(result.error, "We couldn't resend your code."),
        );
      }
    } catch (error) {
      setFormError(
        getErrorMessage(error, "A network error occurred. Please try again."),
      );
    } finally {
      setPending(false);
    }
  }
}
