import type { ReactNode } from "react";
import { Footer } from "@/features/navigation/ui/Footer";
import { StorefrontHeaderShell } from "@/features/navigation/ui/StorefrontHeaderShell";

export default function StorefrontLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col">
      <StorefrontHeaderShell />
      {children}
      <Footer />
    </div>
  );
}
