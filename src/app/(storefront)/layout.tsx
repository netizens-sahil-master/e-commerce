import type { ReactNode } from "react";
import { StorefrontShell } from "@/features/navigation/ui/StorefrontShell";

export default function StorefrontLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return <StorefrontShell>{children}</StorefrontShell>;
}
