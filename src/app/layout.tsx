import type { Metadata } from "next";
import type { ReactNode } from "react";
import { MotionProvider } from "@/shared/animations/MotionProvider";
import { fontMono, fontSans, fontSerif } from "@/shared/config/fonts";
import { siteConfig } from "@/shared/config/site.config";
import { ImageGuard } from "@/shared/ui";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fontSans.variable} ${fontSerif.variable} ${fontMono.variable}`}
    >
      <body className="min-h-screen bg-bg font-sans text-fg antialiased">
        <ImageGuard />
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
