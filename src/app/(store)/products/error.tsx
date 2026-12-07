"use client";

import { useEffect } from "react";
import Link from "next/link";

interface ProductsErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ProductsError({ error, reset }: ProductsErrorProps) {
  useEffect(() => {
    // Log error to client console or monitoring service
    console.error("[Products Route Error]:", error);
  }, [error]);

  return (
    <div className="py-12 sm:py-16">
      <div className="max-w-xl mx-auto p-8 rounded-3xl bg-white border border-rose-200 shadow-xl shadow-rose-950/5 text-center space-y-6">
        {/* Error Badge & Icon */}
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 text-2xl mx-auto shadow-xs">
          ⚠️
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 text-rose-700 text-xs font-mono font-semibold border border-rose-200">
            <span>Route Error Boundary: error.tsx</span>
          </div>

          <h1 className="text-2xl font-extrabold text-zinc-950 tracking-tight">
            Unable to Load Product Data
          </h1>

          <p className="text-sm text-zinc-600 leading-relaxed max-w-md mx-auto">
            We encountered an unexpected issue while communicating with the catalog service.
            This could be due to a transient network issue or backend server downtime.
          </p>
        </div>

        {/* Technical Error Snippet */}
        {error.message && (
          <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200 text-left text-xs font-mono text-zinc-700 break-words">
            <span className="text-[10px] text-zinc-400 uppercase font-bold block mb-1">
              Error Details:
            </span>
            {error.message}
            {error.digest && (
              <span className="block text-[10px] text-zinc-400 mt-1">
                Digest: {error.digest}
              </span>
            )}
          </div>
        )}

        {/* Action Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          {/* Retry Action using reset() (Requirement 5) */}
          <button
            onClick={() => reset()}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-semibold shadow-xs transition active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>↻</span>
            <span>Retry Request</span>
          </button>

          <Link
            href="/products"
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-white border border-zinc-300 hover:bg-zinc-50 text-zinc-700 text-xs font-semibold transition flex items-center justify-center"
          >
            Reset Catalog Filters
          </Link>

          <Link
            href="/"
            className="w-full sm:w-auto px-5 py-2.5 text-xs text-zinc-500 hover:text-zinc-900 transition text-center"
          >
            Return to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
