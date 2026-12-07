"use client";

import Link from "next/link";

export default function AccountError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="p-8 rounded-3xl bg-white border border-rose-200 text-center space-y-4">
      <h2 className="text-xl font-extrabold text-zinc-950">
        Something went wrong in your account view
      </h2>
      <p className="text-xs text-zinc-600 max-w-md mx-auto">
        {error.message || "Unable to load your account data right now."}
      </p>
      <div className="flex items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={() => reset()}
          className="px-5 py-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-semibold cursor-pointer"
        >
          Retry
        </button>
        <Link
          href="/"
          className="px-5 py-2.5 rounded-xl border border-zinc-300 text-zinc-700 text-xs font-semibold hover:bg-zinc-50"
        >
          Back to Storefront
        </Link>
      </div>
    </div>
  );
}
