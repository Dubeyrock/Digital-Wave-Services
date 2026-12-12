import type { Metadata } from "next";
import { GlobalSiteWidgets } from "@/components/GlobalSiteWidgets";
import "./globals.css";

export const metadata: Metadata = {
  title: "Digital Wave Services — Digital growth, made deliberate",
  description:
    "An independent digital growth studio helping ambitious brands get seen, chosen, and remembered.",
  metadataBase: new URL("https://example.com"),
  openGraph: {
    title: "Digital Wave Services — Digital growth, made deliberate",
    description:
      "Strategy, creative, and performance marketing for brands going somewhere.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        {children}
        <GlobalSiteWidgets />
      </body>
    </html>
  );
}
