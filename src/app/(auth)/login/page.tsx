import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth-helpers";
import LoginForm from "@/components/auth/LoginForm";

export const dynamic = "force-dynamic";

function sanitizeCallbackUrl(raw?: string): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return "/";
  }
  return raw;
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const { callbackUrl } = await searchParams;
  const safeCallbackUrl = sanitizeCallbackUrl(callbackUrl);

  const user = await getSessionUser();
  if (user) {
    redirect(safeCallbackUrl);
  }

  const googleConfigured = Boolean(
    process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET
  );

  return (
    <div className="max-w-md mx-auto px-6 py-14">
      <div className="bg-white rounded-3xl border border-zinc-200 p-8 shadow-xs space-y-6">
        <div className="text-center space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-100 text-zinc-700 text-[11px] font-semibold border border-zinc-200">
            Account Authentication
          </span>
          <h1 className="text-2xl font-extrabold text-zinc-950 tracking-tight">
            Sign in to NovaMarket
          </h1>
          <p className="text-xs text-zinc-500">
            {safeCallbackUrl !== "/"
              ? `Sign in to continue to ${safeCallbackUrl}. Your guest cart will sync automatically.`
              : "Access your saved cart, track orders, and manage reviews."}
          </p>
        </div>

        <LoginForm
          callbackUrl={safeCallbackUrl}
          googleConfigured={googleConfigured}
        />

        <div className="text-center">
          <Link
            href="/"
            className="text-xs font-medium text-zinc-500 hover:text-zinc-950 transition"
          >
            ← Back to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
