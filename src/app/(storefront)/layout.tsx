import type { ReactNode } from "react";
import { Footer } from "@/features/navigation/ui/Footer";
import { Header } from "@/features/navigation/ui/Header";

export default function StorefrontLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      {children}
      <Footer />
    </div>
  );
}
