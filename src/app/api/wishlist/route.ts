import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { requireApiUser } from "@/lib/auth-helpers";
import { parseJsonBody } from "@/lib/http";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Product as ProductModel } from "@/models/Product";
import { z } from "zod";

const wishlistSyncSchema = z.object({
  productIds: z.array(z.string().trim().min(1)).max(200),
});

export async function GET() {
  const auth = await requireApiUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  try {
    await connectToDatabase();
    const user = await User.findById(auth.user.id)
      .populate("wishlist", "id isActive")
      .lean<{ wishlist?: { id: string; isActive?: boolean }[] } | null>();

    const productIds = (user?.wishlist ?? [])
      .filter((p) => p && p.isActive !== false)
      .map((p) => p.id);

    return NextResponse.json({ productIds }, { status: 200 });
  } catch (err) {
    console.error("GET /api/wishlist error:", err);
    return NextResponse.json(
      { error: "Failed to load wishlist." },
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

  const parsed = wishlistSyncSchema.safeParse(body.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid wishlist payload." },
      { status: 400 }
    );
  }

  try {
    await connectToDatabase();
    const ids = [...new Set(parsed.data.productIds)];
    const objectIds = ids
      .filter((id) => mongoose.isValidObjectId(id))
      .map((id) => new mongoose.Types.ObjectId(id));

    const docs = await ProductModel.find({
      isActive: true,
      $or: [
        { id: { $in: ids } },
        ...(objectIds.length ? [{ _id: { $in: objectIds } }] : []),
      ],
    })
      .select("_id id")
      .lean<{ _id: mongoose.Types.ObjectId; id: string }[]>();

    await User.updateOne(
      { _id: auth.user.id },
      { $set: { wishlist: docs.map((d) => d._id) } }
    );

    return NextResponse.json(
      { productIds: docs.map((d) => d.id) },
      { status: 200 }
    );
  } catch (err) {
    console.error("PUT /api/wishlist error:", err);
    return NextResponse.json(
      { error: "Failed to update wishlist." },
      { status: 500 }
    );
  }
}
