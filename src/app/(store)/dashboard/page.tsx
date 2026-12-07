import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth-helpers";

export const dynamic = "force-dynamic";

export default async function DashboardRedirectPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login?callbackUrl=/orders");
  }
  if (user.role === "ADMIN") {
    redirect("/admin");
  }
  redirect("/orders");
}
