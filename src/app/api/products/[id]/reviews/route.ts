import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-helpers";
import {
  getProductReviews,
  getUserReviewEligibility,
} from "@/lib/services/review.service";
import { getProductById } from "@/lib/services/product.service";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const product = await getProductById(id, { includeInactive: true });
    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const reviews = await getProductReviews(id);
    const checkEligibility =
      request.nextUrl.searchParams.get("eligibility") === "1";

    if (checkEligibility) {
      const user = await getSessionUser();
      if (user) {
        const eligibility = await getUserReviewEligibility(user.id, id);
        return NextResponse.json(
          {
            reviews,
            rating: product.rating,
            numReviews: product.numReviews,
            eligibility,
          },
          { status: 200 }
        );
      }
      return NextResponse.json(
        {
          reviews,
          rating: product.rating,
          numReviews: product.numReviews,
          eligibility: { canReview: false, existingReview: null },
        },
        { status: 200 }
      );
    }

    return NextResponse.json(
      {
        reviews,
        rating: product.rating,
        numReviews: product.numReviews,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("GET /api/products/[id]/reviews error:", err);
    return NextResponse.json(
      { error: "Failed to load product reviews." },
      { status: 500 }
    );
  }
}
