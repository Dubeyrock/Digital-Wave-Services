import { NextResponse } from "next/server";
import { getSupabaseAdminClient } from "@/lib/supabase-admin";
import { getConfiguredPaymentProviders } from "@/lib/payment-providers";

export const runtime = "nodejs";

export async function GET() {
  const storageReady = Boolean(getSupabaseAdminClient());
  const configured = storageReady ? getConfiguredPaymentProviders() : [];
  return NextResponse.json({
    methods: [
      { id: "razorpay", enabled: configured.includes("razorpay"), detail: "UPI / Cards" },
      { id: "paypal", enabled: false, detail: "When activated" },
      { id: "stripe", enabled: configured.includes("stripe"), detail: "International" },
    ],
  }, { headers: { "Cache-Control": "no-store" } });
}
