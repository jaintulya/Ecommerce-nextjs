import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireApiUser } from "@/lib/auth-helpers";
import { parseJsonBody } from "@/lib/http";
import { orderTransitionSchema } from "@/lib/validations/order";
import { formatZodErrors } from "@/lib/validations/common";
import {
  getOrderByIdForViewer,
  transitionOrderStatus,
} from "@/lib/services/order.service";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const auth = await requireApiUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  try {
    const { id } = await context.params;
    const result = await getOrderByIdForViewer(
      id,
      auth.user.id,
      auth.user.role
    );

    if (!result.ok) {
      return NextResponse.json(
        { error: result.message },
        { status: result.status }
      );
    }

    return NextResponse.json({ order: result.order }, { status: 200 });
  } catch (err) {
    console.error("GET /api/orders/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to load order." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const auth = await requireApiUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const body = await parseJsonBody(request);
  if (!body.ok) return body.response;

  const { id } = await context.params;
  const payload =
    typeof body.data === "object" && body.data !== null
      ? { ...(body.data as Record<string, unknown>), orderId: id }
      : { orderId: id };

  const parsed = orderTransitionSchema.safeParse(payload);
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
    const result = await transitionOrderStatus({
      orderId: id,
      targetStatus: parsed.data.targetStatus,
      actorId: auth.user.id,
      actorRole: auth.user.role,
      reason: parsed.data.reason,
    });

    if (!result.ok) {
      return NextResponse.json(
        { error: result.message },
        { status: result.status }
      );
    }

    revalidatePath("/orders");
    revalidatePath(`/orders/${result.order.id}`);
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${result.order.id}`);
    revalidatePath("/products");

    return NextResponse.json({ order: result.order }, { status: 200 });
  } catch (err) {
    console.error("PATCH /api/orders/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to update order status." },
      { status: 500 }
    );
  }
}
