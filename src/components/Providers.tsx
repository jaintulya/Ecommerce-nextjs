"use client";

import { SessionProvider } from "next-auth/react";
import CartSyncManager from "@/components/CartSyncManager";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <CartSyncManager />
      {children}
    </SessionProvider>
  );
}
