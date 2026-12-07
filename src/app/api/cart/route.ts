import { NextRequest, NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth-helpers";
import { parseJsonBody } from "@/lib/http";
import { cartSyncSchema } from "@/lib/validations/cart";
import { formatZodErrors } from "@/lib/validations/common";
import {
  getUserCart,
  mergeCartItems,
  replaceUserCart,
} from "@/lib/services/cart.service";

export async function GET() {
  const auth = await requireApiUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  try {
    const items = await getUserCart(auth.user.id);
    return NextResponse.json({ items }, { status: 200 });
  } catch (err) {
    console.error("GET /api/cart error:", err);
    return NextResponse.json(
      { error: "Failed to load cart." },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  const auth = await requireApiUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const body = await parseJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = cartSyncSchema.safeParse(body.data);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        fieldErrors: formatZodErrors(parsed.error),
      },
      { status: 400 }
    );
  }

  try {
    const mode =
      typeof body.data === "object" &&
      body.data !== null &&
      "mode" in body.data &&
      (body.data as { mode?: unknown }).mode === "merge"
        ? "merge"
        : "replace";

    const items =
      mode === "merge"
        ? await mergeCartItems(auth.user.id, parsed.data.items)
        : await replaceUserCart(auth.user.id, parsed.data.items);

    return NextResponse.json({ items }, { status: 200 });
  } catch (err) {
    console.error("PUT /api/cart error:", err);
    return NextResponse.json(
      { error: "Failed to update cart." },
      { status: 500 }
    );
  }
}
