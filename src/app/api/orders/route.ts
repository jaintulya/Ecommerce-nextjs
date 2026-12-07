import { NextRequest, NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth-helpers";
import { getUserOrders, listAdminOrders } from "@/lib/services/order.service";

export async function GET(request: NextRequest) {
  const auth = await requireApiUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  try {
    const sp = request.nextUrl.searchParams;

    if (auth.user.role === "ADMIN" && sp.get("scope") !== "mine") {
      const result = await listAdminOrders({
        status: sp.get("status") || undefined,
        search: sp.get("search") || undefined,
        page: Number(sp.get("page")) || 1,
        limit: Number(sp.get("limit")) || 20,
      });
      return NextResponse.json(result, { status: 200 });
    }

    const orders = await getUserOrders(
      auth.user.id,
      sp.get("filter") || undefined
    );
    return NextResponse.json({ orders }, { status: 200 });
  } catch (err) {
    console.error("GET /api/orders error:", err);
    return NextResponse.json(
      { error: "Failed to fetch orders." },
      { status: 500 }
    );
  }
}
