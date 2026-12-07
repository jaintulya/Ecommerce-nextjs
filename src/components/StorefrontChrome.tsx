"use client";

import { usePathname } from "next/navigation";

interface StorefrontChromeProps {
  navbar: React.ReactNode;
  footer: React.ReactNode;
  children: React.ReactNode;
}

export default function StorefrontChrome({
  navbar,
  footer,
  children,
}: StorefrontChromeProps) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) {
    return <div className="flex-1 flex flex-col">{children}</div>;
  }

  return (
    <>
      {navbar}
      <div className="flex-1 flex flex-col">{children}</div>
      {footer}
    </>
  );
}
