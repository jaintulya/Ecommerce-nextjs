import { requireUser } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { getProductsByIds } from "@/lib/services/product.service";
import WishlistClient from "@/components/orders/WishlistClient";

export const dynamic = "force-dynamic";

export default async function WishlistPage() {
  const user = await requireUser("/wishlist");
  await connectToDatabase();

  const dbUser = await User.findById(user.id)
    .select("wishlist")
    .lean<{ wishlist?: { toString(): string }[] } | null>();

  const ids = (dbUser?.wishlist ?? []).map((id) => id.toString());
  const initialProducts = await getProductsByIds(ids);

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-zinc-200">
        <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 font-bold">
          Saved Items
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-950 mt-1">
          My Wishlist
        </h1>
        <p className="text-xs sm:text-sm text-zinc-600 mt-1">
          Products you saved for later. Move items directly to your cart when ready.
        </p>
      </div>

      <WishlistClient initialProducts={initialProducts} />
    </div>
  );
}
