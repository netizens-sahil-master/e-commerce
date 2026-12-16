import type { ReactNode } from "react";

export default function StorefrontLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return <div className="flex min-h-screen flex-col">{children}</div>;
}

