import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireApiAdmin } from "@/lib/auth-helpers";
import { parseJsonBody } from "@/lib/http";
import { productSchema, formatZodErrors } from "@/lib/validations/product";
import {
  deleteOrArchiveProduct,
  getProductById,
  updateProduct,
} from "@/lib/services/product.service";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const product = await getProductById(id);
    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }
    return NextResponse.json(product, { status: 200 });
  } catch (err) {
    console.error("GET /api/products/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to fetch product." },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  const auth = await requireApiAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const body = await parseJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = productSchema.safeParse(body.data);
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
    const { id } = await context.params;
    const updated = await updateProduct(id, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    revalidateTag("products", "max");
    revalidateTag(`product-${updated.id}`, "max");
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${updated.id}`);
    revalidatePath("/admin/products");

    return NextResponse.json({ product: updated }, { status: 200 });
  } catch (err) {
    console.error("PUT /api/products/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to update product." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const auth = await requireApiAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const body = await parseJsonBody(request);
  if (!body.ok) return body.response;

  const partialSchema = productSchema.partial();
  const parsed = partialSchema.safeParse(body.data);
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
    const { id } = await context.params;
    const isActive =
      typeof body.data === "object" &&
      body.data !== null &&
      "isActive" in body.data &&
      typeof (body.data as { isActive?: unknown }).isActive === "boolean"
        ? (body.data as { isActive: boolean }).isActive
        : undefined;

    const updated = await updateProduct(id, { ...parsed.data, isActive });
    if (!updated) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    revalidateTag("products", "max");
    revalidateTag(`product-${updated.id}`, "max");
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${updated.id}`);
    revalidatePath("/admin/products");

    return NextResponse.json({ product: updated }, { status: 200 });
  } catch (err) {
    console.error("PATCH /api/products/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to update product." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const auth = await requireApiAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  try {
    const { id } = await context.params;
    const result = await deleteOrArchiveProduct(id);
    if (!result.deleted) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    revalidateTag("products", "max");
    if (result.product) {
      revalidateTag(`product-${result.product.id}`, "max");
      revalidatePath(`/products/${result.product.id}`);
    }
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath("/admin/products");

    return new NextResponse(null, { status: 204 });
  } catch (err) {
    console.error("DELETE /api/products/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to delete product." },
      { status: 500 }
    );
  }
}
