import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireApiAdmin } from "@/lib/auth-helpers";
import { parseJsonBody } from "@/lib/http";
import { productSchema, formatZodErrors } from "@/lib/validations/product";
import { createProduct, listProducts } from "@/lib/services/product.service";

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const minPriceRaw = sp.get("minPrice");
    const maxPriceRaw = sp.get("maxPrice");

    const data = await listProducts({
      category: sp.get("category") || undefined,
      subCategory: sp.get("subCategory") || undefined,
      brand: sp.get("brand") || undefined,
      search: sp.get("search") || undefined,
      sort: sp.get("sort") || undefined,
      minPrice: minPriceRaw ? Number(minPriceRaw) : undefined,
      maxPrice: maxPriceRaw ? Number(maxPriceRaw) : undefined,
      page: Number(sp.get("page")) || 1,
      limit: Number(sp.get("limit")) || 12,
      includeFacets: sp.get("facets") === "1",
    });

    return NextResponse.json(data, { status: 200 });
  } catch (err) {
    console.error("GET /api/products error:", err);
    return NextResponse.json(
      { error: "Failed to load products." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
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
    const product = await createProduct(parsed.data);
    revalidateTag("products", "max");
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath("/categories");
    revalidatePath("/admin/products");

    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    console.error("POST /api/products error:", err);
    return NextResponse.json(
      { error: "Failed to create product." },
      { status: 500 }
    );
  }
}
