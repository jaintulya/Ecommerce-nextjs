import Link from "next/link";
import Image from "next/image";
import {
  NavLinks,
  CartBadgeLink,
  WishlistBadgeLink,
  UserNavMenu,
  MobileNavMenu,
} from "@/components/nav/NavbarClientControls";

export default function Navbar() {
  const storeName =
    process.env.NEXT_PUBLIC_STORE_NAME ||
    process.env.STORE_NAME ||
    "NovaMarket";

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-zinc-200/90 shadow-xs relative">
      <div className="bg-zinc-950 text-zinc-300 text-[11px] py-1.5 px-4 text-center font-medium">
        <span>
          {storeName} Atelier • Complimentary Express Delivery on Orders Over $250 • Cash on Delivery Available
        </span>
      </div>

      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 group shrink-0">
          <Image
            src="/images/logo.svg"
            alt={`${storeName} Logo`}
            width={165}
            height={36}
            priority
            className="h-8 w-auto object-contain transition-transform group-hover:scale-105"
          />
        </Link>

        <NavLinks />

        <div className="flex items-center gap-2.5">
          <WishlistBadgeLink />
          <CartBadgeLink />
          <UserNavMenu />
          <MobileNavMenu />
        </div>
      </div>
    </header>
  );
}
