"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn, useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema, RegisterFormValues } from "@/lib/validations/auth";
import { registerUserAction } from "@/actions/auth.actions";
import { initialActionState } from "@/lib/validations/common";
import { syncSessionCart } from "@/lib/stores/cart-sync";

interface RegisterFormProps {
  callbackUrl: string;
}

export default function RegisterForm({ callbackUrl }: RegisterFormProps) {
  const router = useRouter();
  const { update } = useSession();
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string>("");
  const [serverFieldErrors, setServerFieldErrors] = useState<
    Record<string, string[]>
  >({});

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = (values: RegisterFormValues) => {
    setServerError("");
    setServerFieldErrors({});

    startTransition(async () => {
      const formData = new FormData();
      formData.append("name", values.name);
      formData.append("email", values.email);
      formData.append("password", values.password);
      formData.append("confirmPassword", values.confirmPassword);

      const res = await registerUserAction(initialActionState, formData);
      if (!res.success) {
        setServerError(res.message || "Unable to register.");
        setServerFieldErrors(res.fieldErrors || {});
        return;
      }

      const signInRes = await signIn("credentials", {
        email: values.email,
        password: values.password,
        redirect: false,
      });

      if (signInRes?.error) {
        router.push(
          `/login?callbackUrl=${encodeURIComponent(callbackUrl)}`
        );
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

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="reg-name"
            className="block text-xs font-bold uppercase tracking-wider text-zinc-700"
          >
            Full Name <span className="text-rose-500">*</span>
          </label>
          <input
            id="reg-name"
            type="text"
            autoComplete="name"
            placeholder="Alex Morgan"
            aria-invalid={!!errors.name || !!serverFieldErrors.name}
            aria-describedby={
              errors.name || serverFieldErrors.name
                ? "reg-name-error"
                : undefined
            }
            {...register("name")}
            className={`w-full px-4 py-2.5 rounded-xl border text-sm transition focus:outline-none ${
              errors.name || serverFieldErrors.name
                ? "border-rose-400 bg-rose-50/30 focus:border-rose-600"
                : "border-zinc-300 bg-zinc-50/50 focus:border-zinc-950 focus:bg-white"
            }`}
          />
          {(errors.name || serverFieldErrors.name) && (
            <p
              id="reg-name-error"
              role="alert"
              className="text-xs text-rose-600 font-medium"
            >
              {errors.name?.message || serverFieldErrors.name?.[0]}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="reg-email"
            className="block text-xs font-bold uppercase tracking-wider text-zinc-700"
          >
            Email Address <span className="text-rose-500">*</span>
          </label>
          <input
            id="reg-email"
            type="email"
            autoComplete="email"
            placeholder="alex@example.com"
            aria-invalid={!!errors.email || !!serverFieldErrors.email}
            aria-describedby={
              errors.email || serverFieldErrors.email
                ? "reg-email-error"
                : undefined
            }
            {...register("email")}
            className={`w-full px-4 py-2.5 rounded-xl border text-sm transition focus:outline-none ${
              errors.email || serverFieldErrors.email
                ? "border-rose-400 bg-rose-50/30 focus:border-rose-600"
                : "border-zinc-300 bg-zinc-50/50 focus:border-zinc-950 focus:bg-white"
            }`}
          />
          {(errors.email || serverFieldErrors.email) && (
            <p
              id="reg-email-error"
              role="alert"
              className="text-xs text-rose-600 font-medium"
            >
              {errors.email?.message || serverFieldErrors.email?.[0]}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="reg-password"
            className="block text-xs font-bold uppercase tracking-wider text-zinc-700"
          >
            Password <span className="text-rose-500">*</span>
          </label>
          <input
            id="reg-password"
            type="password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            aria-invalid={!!errors.password || !!serverFieldErrors.password}
            aria-describedby={
              errors.password || serverFieldErrors.password
                ? "reg-password-error"
                : undefined
            }
            {...register("password")}
            className={`w-full px-4 py-2.5 rounded-xl border text-sm transition focus:outline-none ${
              errors.password || serverFieldErrors.password
                ? "border-rose-400 bg-rose-50/30 focus:border-rose-600"
                : "border-zinc-300 bg-zinc-50/50 focus:border-zinc-950 focus:bg-white"
            }`}
          />
          {(errors.password || serverFieldErrors.password) && (
            <p
              id="reg-password-error"
              role="alert"
              className="text-xs text-rose-600 font-medium"
            >
              {errors.password?.message || serverFieldErrors.password?.[0]}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="reg-confirm"
            className="block text-xs font-bold uppercase tracking-wider text-zinc-700"
          >
            Confirm Password <span className="text-rose-500">*</span>
          </label>
          <input
            id="reg-confirm"
            type="password"
            autoComplete="new-password"
            placeholder="Repeat password"
            aria-invalid={
              !!errors.confirmPassword || !!serverFieldErrors.confirmPassword
            }
            aria-describedby={
              errors.confirmPassword || serverFieldErrors.confirmPassword
                ? "reg-confirm-error"
                : undefined
            }
            {...register("confirmPassword")}
            className={`w-full px-4 py-2.5 rounded-xl border text-sm transition focus:outline-none ${
              errors.confirmPassword || serverFieldErrors.confirmPassword
                ? "border-rose-400 bg-rose-50/30 focus:border-rose-600"
                : "border-zinc-300 bg-zinc-50/50 focus:border-zinc-950 focus:bg-white"
            }`}
          />
          {(errors.confirmPassword || serverFieldErrors.confirmPassword) && (
            <p
              id="reg-confirm-error"
              role="alert"
              className="text-xs text-rose-600 font-medium"
            >
              {errors.confirmPassword?.message ||
                serverFieldErrors.confirmPassword?.[0]}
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
              <span>Creating Account...</span>
            </>
          ) : (
            <span>Create Account</span>
          )}
        </button>
      </form>

      <div className="pt-4 border-t border-zinc-100 text-center text-xs text-zinc-600">
        Already have an account?{" "}
        <Link
          href={`/login${
            callbackUrl && callbackUrl !== "/"
              ? `?callbackUrl=${encodeURIComponent(callbackUrl)}`
              : ""
          }`}
          className="font-bold text-zinc-950 hover:underline"
        >
          Sign in instead
        </Link>
      </div>
    </div>
  );
}
