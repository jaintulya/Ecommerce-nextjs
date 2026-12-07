"use client";

import Link from "next/link";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="p-8 rounded-3xl bg-white border border-rose-200 text-center space-y-4">
      <h2 className="text-xl font-extrabold text-slate-950">
        Admin Console Error
      </h2>
      <p className="text-xs text-slate-600 max-w-md mx-auto">
        {error.message || "Unable to load admin resource."}
      </p>
      <div className="flex justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={() => reset()}
          className="px-5 py-2.5 rounded-xl bg-slate-950 text-white text-xs font-semibold cursor-pointer"
        >
          Retry
        </button>
        <Link
          href="/admin"
          className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold"
        >
          Dashboard
        </Link>
      </div>
    </div>
  );
}
