import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "WaveGuide Admin | Digital Wave Services",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
