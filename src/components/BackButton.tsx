"use client";

import { useRouter } from "next/navigation";

export default function BackButton() {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={() => router.back()}
      className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-white border border-zinc-200 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 transition active:scale-95 shadow-xs cursor-pointer"
    >
      <span>←</span>
      <span>Back to Products</span>
    </button>
  );
}
