import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import type { UserRole } from "@/types/order";

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
}

export async function getSessionUser(): Promise<AuthenticatedUser | null> {
  const session = await auth();
  if (!session?.user?.id || !session.user.email) {
    return null;
  }
  return {
    id: session.user.id,
    name: session.user.name || "Customer",
    email: session.user.email,
    image: session.user.image,
    role: session.user.role || "USER",
  };
}

async function resolveCurrentPath(fallbackPath: string): Promise<string> {
  try {
    const reqHeaders = await headers();
    const xPath = reqHeaders.get("x-pathname");
    if (xPath && xPath.startsWith("/")) {
      return xPath;
    }
  } catch {
    // Ignore when headers() is unavailable
  }
  return fallbackPath;
}

/**
 * Page/Layout guard for logged-in users. Redirects guests to /login?callbackUrl=...
 */
export async function requireUser(
  fallbackPath: string = "/orders"
): Promise<AuthenticatedUser> {
  const user = await getSessionUser();
  if (!user) {
    const currentPath = await resolveCurrentPath(fallbackPath);
    redirect(`/login?callbackUrl=${encodeURIComponent(currentPath)}`);
  }
  return user;
}

/**
 * Page/Layout guard for ADMIN users. Redirects guests to /login,
 * and returns `{ authorized: false, user }` for non-admin authenticated users
 * so the layout/page can render an Access Denied UI.
 */
export async function requireAdmin(
  fallbackPath: string = "/admin"
): Promise<
  | { authorized: true; user: AuthenticatedUser }
  | { authorized: false; user: AuthenticatedUser }
> {
  const user = await requireUser(fallbackPath);
  if (user.role !== "ADMIN") {
    return { authorized: false, user };
  }
  return { authorized: true, user };
}

/**
 * Server Action guard for authenticated users.
 */
export async function requireActionUser(): Promise<
  | { ok: true; user: AuthenticatedUser }
  | { ok: false; message: string }
> {
  const user = await getSessionUser();
  if (!user) {
    return { ok: false, message: "Authentication required. Please sign in to continue." };
  }
  return { ok: true, user };
}

/**
 * Server Action guard for ADMIN users.
 */
export async function requireActionAdmin(): Promise<
  | { ok: true; user: AuthenticatedUser }
  | { ok: false; message: string }
> {
  const user = await getSessionUser();
  if (!user) {
    return { ok: false, message: "Authentication required. Please sign in as an administrator." };
  }
  if (user.role !== "ADMIN") {
    return { ok: false, message: "Access Denied: Administrator privileges are required." };
  }
  return { ok: true, user };
}

/**
 * Route Handler guard for authenticated users (returns HTTP 401 on failure).
 */
export async function requireApiUser(): Promise<
  | { ok: true; user: AuthenticatedUser }
  | { ok: false; status: 401; message: string }
> {
  const user = await getSessionUser();
  if (!user) {
    return { ok: false, status: 401, message: "Unauthorized: Sign in required." };
  }
  return { ok: true, user };
}

/**
 * Route Handler guard for ADMIN users (returns HTTP 401 or 403 on failure).
 */
export async function requireApiAdmin(): Promise<
  | { ok: true; user: AuthenticatedUser }
  | { ok: false; status: 401 | 403; message: string }
> {
  const user = await getSessionUser();
  if (!user) {
    return { ok: false, status: 401, message: "Unauthorized: Sign in required." };
  }
  if (user.role !== "ADMIN") {
    return { ok: false, status: 403, message: "Forbidden: Administrator role required." };
  }
  return { ok: true, user };
}
