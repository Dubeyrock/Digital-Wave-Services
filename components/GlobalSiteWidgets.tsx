"use client";

import { usePathname } from "next/navigation";
import { Chatbot } from "@/components/Chatbot";
import { QuickContactActions } from "@/components/QuickContactActions";

export function GlobalSiteWidgets() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  return (
    <>
      <QuickContactActions />
      <Chatbot />
    </>
  );
}
