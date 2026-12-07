"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn, useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, LoginFormValues } from "@/lib/validations/auth";
import { syncSessionCart } from "@/lib/stores/cart-sync";

interface LoginFormProps {
  callbackUrl: string;
  googleConfigured: boolean;
}

export default function LoginForm({
  callbackUrl,
  googleConfigured,
}: LoginFormProps) {
  const router = useRouter();
  const { update } = useSession();
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string>("");
  const [googleHint, setGoogleHint] = useState<string>("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = (values: LoginFormValues) => {
    setServerError("");
    startTransition(async () => {
      const res = await signIn("credentials", {
        email: values.email,
        password: values.password,
        redirect: false,
      });

      if (!res || res.error) {
        setServerError("Invalid email or password. Please try again.");
        return;
      }

      await update();
      const sessionRes = await fetch("/api/auth/session");
      if (sessionRes.ok) {
        const sessionData = (await sessionRes.json()) as {
          user?: { id?: string };
        };
        if (sessionData?.user?.id) {
          await syncSessionCart(sessionData.user.id);
        }
      }

      router.push(callbackUrl);
      router.refresh();
    });
  };

  const handleGoogleSignIn = () => {
    setGoogleHint("");
    if (!googleConfigured) {
      setGoogleHint(
        "Google OAuth credentials (AUTH_GOOGLE_ID / AUTH_GOOGLE_SECRET) are not configured in this local environment."
      );
      return;
    }
    void signIn("google", { callbackUrl });
  };

  return (
    <div className="space-y-6">
      {serverError && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium"
        >
          {serverError}
        </div>
      )}

      {googleHint && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium"
        >
          {googleHint}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="login-email"
            className="block text-xs font-bold uppercase tracking-wider text-zinc-700"
          >
            Email Address <span className="text-rose-500">*</span>
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "login-email-error" : undefined}
            {...register("email")}
            className={`w-full px-4 py-2.5 rounded-xl border text-sm transition focus:outline-none ${
              errors.email
                ? "border-rose-400 bg-rose-50/30 focus:border-rose-600"
                : "border-zinc-300 bg-zinc-50/50 focus:border-zinc-950 focus:bg-white"
            }`}
          />
          {errors.email && (
            <p
              id="login-email-error"
              role="alert"
              className="text-xs text-rose-600 font-medium"
            >
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="login-password"
            className="block text-xs font-bold uppercase tracking-wider text-zinc-700"
          >
            Password <span className="text-rose-500">*</span>
          </label>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            aria-invalid={!!errors.password}
            aria-describedby={
              errors.password ? "login-password-error" : undefined
            }
            {...register("password")}
            className={`w-full px-4 py-2.5 rounded-xl border text-sm transition focus:outline-none ${
              errors.password
                ? "border-rose-400 bg-rose-50/30 focus:border-rose-600"
                : "border-zinc-300 bg-zinc-50/50 focus:border-zinc-950 focus:bg-white"
            }`}
          />
          {errors.password && (
            <p
              id="login-password-error"
              role="alert"
              className="text-xs text-rose-600 font-medium"
            >
              {errors.password.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full py-3 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white font-semibold text-sm transition active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-2"
        >
          {isPending ? (
            <>
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Signing In...</span>
            </>
          ) : (
            <span>Sign In</span>
          )}
        </button>
      </form>

      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-zinc-200" />
        <span className="shrink mx-3 text-[11px] uppercase tracking-wider font-semibold text-zinc-400">
          Or continue with
        </span>
        <div className="flex-grow border-t border-zinc-200" />
      </div>

      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={isPending}
        className="w-full py-2.5 px-4 rounded-xl border border-zinc-300 hover:bg-zinc-50 text-zinc-800 text-xs font-semibold transition flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
          />
        </svg>
        <span>Continue with Google</span>
      </button>

      <div className="pt-4 border-t border-zinc-100 text-center text-xs text-zinc-600">
        Don&apos;t have an account?{" "}
        <Link
          href={`/register${
            callbackUrl && callbackUrl !== "/"
              ? `?callbackUrl=${encodeURIComponent(callbackUrl)}`
              : ""
          }`}
          className="font-bold text-zinc-950 hover:underline"
        >
          Create one now
        </Link>
      </div>
    </div>
  );
}
