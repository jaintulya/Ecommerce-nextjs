"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { contactSchema, ContactFormValues } from "@/lib/validations/contact";

export default function ContactForm() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", message: "" },
  });

  const onSubmit = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      setSubmitted(true);
      setTimeout(() => {
        router.push("/");
      }, 900);
    }, 500);
  };

  if (submitted) {
    return (
      <div role="status" className="text-center py-10 space-y-3">
        <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto text-xl font-bold">
          ✓
        </div>
        <h2 className="text-xl font-bold text-zinc-950">Message Sent!</h2>
        <p className="text-sm text-zinc-600">
          Redirecting you to the home page...
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <div>
        <label
          htmlFor="contact-name"
          className="block text-xs font-semibold uppercase text-zinc-700 mb-2"
        >
          Your Name <span className="text-rose-500">*</span>
        </label>
        <input
          id="contact-name"
          type="text"
          placeholder="e.g. Alex Morgan"
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? "contact-name-error" : undefined}
          {...register("name")}
          className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 focus:border-zinc-950 focus:outline-none text-sm bg-zinc-50/40 focus:bg-white transition"
        />
        {errors.name && (
          <p id="contact-name-error" role="alert" className="text-xs text-rose-600 font-medium mt-1">
            {errors.name.message}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="contact-email"
          className="block text-xs font-semibold uppercase text-zinc-700 mb-2"
        >
          Email Address <span className="text-rose-500">*</span>
        </label>
        <input
          id="contact-email"
          type="email"
          placeholder="alex@example.com"
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? "contact-email-error" : undefined}
          {...register("email")}
          className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 focus:border-zinc-950 focus:outline-none text-sm bg-zinc-50/40 focus:bg-white transition"
        />
        {errors.email && (
          <p id="contact-email-error" role="alert" className="text-xs text-rose-600 font-medium mt-1">
            {errors.email.message}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="block text-xs font-semibold uppercase text-zinc-700 mb-2"
        >
          Message <span className="text-rose-500">*</span>
        </label>
        <textarea
          id="contact-message"
          rows={4}
          placeholder="How can our customer concierge team assist you today?"
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "contact-message-error" : undefined}
          {...register("message")}
          className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 focus:border-zinc-950 focus:outline-none text-sm resize-none bg-zinc-50/40 focus:bg-white transition"
        />
        {errors.message && (
          <p id="contact-message-error" role="alert" className="text-xs text-rose-600 font-medium mt-1">
            {errors.message.message}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-3.5 px-4 rounded-xl font-semibold text-sm bg-zinc-950 hover:bg-zinc-800 text-white transition active:scale-95 disabled:opacity-50 cursor-pointer shadow-xs flex items-center justify-center gap-2"
      >
        {isSubmitting ? "Sending Message..." : "Send Message & Return Home"}
      </button>
    </form>
  );
}
