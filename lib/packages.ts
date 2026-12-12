export const paymentCurrency = "USD";

export type MonthlyPackage = {
  id: string;
  category: "SEO" | "SMO" | "Email Marketing";
  name: string;
  price: number;
  cadence: "month";
  description: string;
  features: readonly string[];
  featured?: boolean;
};

export type PpcPackage = {
  id: string;
  category: "Google Ads / PPC";
  name: string;
  minimumFee: number;
  keywordLimit: number;
  bannerSets: number;
  description: string;
  features: readonly string[];
};

export const packages = [
  {
    id: "seo-starter",
    category: "SEO",
    name: "Basic",
    price: 249,
    cadence: "month",
    description: "A focused SEO foundation for businesses building sustainable search visibility.",
    features: [
      "10 target keywords",
      "Initial website and competitor review",
      "Core technical and on-page SEO",
      "Weekly status updates and monthly performance report",
      "Free campaign setup · 6-month minimum",
    ],
  },
  {
    id: "seo-bronze",
    category: "SEO",
    name: "Bronze",
    price: 399,
    cadence: "month",
    description: "More coverage and ongoing optimisation for a growing search footprint.",
    features: [
      "20 target keywords",
      "Website, backlink, and competitor analysis",
      "Expanded technical and on-page SEO",
      "Content marketing support and monthly reporting",
      "Free campaign setup · 6-month minimum",
    ],
  },
  {
    id: "seo-growth",
    category: "SEO",
    name: "Silver",
    price: 699,
    cadence: "month",
    description: "A balanced SEO programme for brands ready to compete across more topics.",
    features: [
      "40 target keywords",
      "Technical, on-page, and local SEO support",
      "Content marketing and link outreach",
      "Monthly performance reporting and account support",
      "Free campaign setup · 6-month minimum",
    ],
    featured: true,
  },
  {
    id: "seo-gold",
    category: "SEO",
    name: "Gold",
    price: 899,
    cadence: "month",
    description: "Broader optimisation and content support for competitive markets.",
    features: [
      "80 target keywords",
      "Advanced technical and on-page optimisation",
      "Expanded content marketing and digital PR support",
      "Monthly performance reporting and dedicated account support",
      "Free campaign setup · 6-month minimum",
    ],
  },
  {
    id: "seo-scale",
    category: "SEO",
    name: "Platinum",
    price: 1199,
    cadence: "month",
    description: "A comprehensive SEO programme for ambitious, multi-topic growth.",
    features: [
      "120 target keywords",
      "Intensive technical, on-page, and competitor analysis",
      "Priority content marketing and digital PR support",
      "Strategic reporting and dedicated account support",
      "Free campaign setup · 6-month minimum",
    ],
  },
] as const satisfies readonly MonthlyPackage[];

export const smoPackages = [
  {
    id: "smo-bronze",
    category: "SMO",
    name: "Bronze",
    price: 149,
    cadence: "month",
    description: "A consistent social presence across your priority channels.",
    features: [
      "Up to 15 social posts per month",
      "Social profile and page setup",
      "Content calendar and profile optimisation",
      "Monthly analytics and performance report",
      "Email, chat, and phone support",
    ],
  },
  {
    id: "smo-silver",
    category: "SMO",
    name: "Silver",
    price: 299,
    cadence: "month",
    description: "More content and channel support for a growing community.",
    features: [
      "Up to 35 social posts per month",
      "Multi-channel profile optimisation",
      "Content calendar and community support",
      "Monthly analytics and performance report",
      "Email, chat, and phone support",
    ],
  },
  {
    id: "smo-gold",
    category: "SMO",
    name: "Gold",
    price: 499,
    cadence: "month",
    description: "A stronger publishing rhythm with coordinated social campaigns.",
    features: [
      "Up to 60 social posts per month",
      "Multi-channel content and campaign planning",
      "Community engagement support",
      "Monthly analytics and performance report",
      "Email, chat, and phone support",
    ],
  },
  {
    id: "smo-titanium",
    category: "SMO",
    name: "Titanium",
    price: 999,
    cadence: "month",
    description: "High-volume social publishing and hands-on channel management.",
    features: [
      "Up to 120 social posts per month",
      "Multi-channel strategy and content planning",
      "Priority community management support",
      "Advanced analytics and monthly performance report",
      "Email, chat, and phone support",
    ],
  },
] as const satisfies readonly MonthlyPackage[];

export const emailMarketingPackages = [
  {
    id: "email-starter",
    category: "Email Marketing",
    name: "Starter",
    price: 99,
    cadence: "month",
    description: "A reliable start for brands building a useful email rhythm.",
    features: [
      "Up to 2 email campaigns per month",
      "Email template setup and list segmentation",
      "Basic subject-line testing",
      "Monthly delivery and engagement report",
    ],
  },
  {
    id: "email-growth",
    category: "Email Marketing",
    name: "Growth",
    price: 199,
    cadence: "month",
    description: "More frequent campaigns and automation for growing lists.",
    features: [
      "Up to 4 email campaigns per month",
      "Up to 2 automated email flows",
      "Audience segmentation and A/B testing",
      "Monthly performance report and recommendations",
    ],
    featured: true,
  },
  {
    id: "email-scale",
    category: "Email Marketing",
    name: "Scale",
    price: 538,
    cadence: "month",
    description: "A deeper lifecycle programme for brands ready to scale retention.",
    features: [
      "Up to 8 email campaigns per month",
      "Up to 5 automated email flows",
      "Advanced segmentation and campaign testing",
      "Monthly strategy review and performance report",
    ],
  },
] as const satisfies readonly MonthlyPackage[];

export const ppcPackages = [
  {
    id: "ppc-basic",
    category: "Google Ads / PPC",
    name: "Basic",
    minimumFee: 150,
    keywordLimit: 100,
    bannerSets: 0,
    description: "Campaign setup and management for a focused paid-search programme.",
    features: [
      "Up to 100 target keywords",
      "Text ads and geo-targeting setup",
      "Conversion tracking and competitor analysis",
      "Monthly reporting and email/chat support",
    ],
  },
  {
    id: "ppc-silver",
    category: "Google Ads / PPC",
    name: "Silver",
    minimumFee: 300,
    keywordLimit: 200,
    bannerSets: 1,
    description: "Expanded campaign coverage with remarketing and creative support.",
    features: [
      "Up to 200 target keywords",
      "Text ads and 1 banner set",
      "Remarketing, conversion tracking, and bid optimisation",
      "Monthly reporting and email/chat support",
    ],
  },
  {
    id: "ppc-gold",
    category: "Google Ads / PPC",
    name: "Gold",
    minimumFee: 400,
    keywordLimit: 300,
    bannerSets: 3,
    description: "Advanced campaign management and reporting for broader growth goals.",
    features: [
      "Up to 300 target keywords",
      "Text ads and 3 banner sets",
      "Landing page consultation and A/B testing",
      "Advanced analytics and email/chat/phone support",
    ],
  },
] as const satisfies readonly PpcPackage[];

export const checkoutPackages = [
  ...packages,
  ...smoPackages,
  ...emailMarketingPackages,
  ...ppcPackages,
] as const;

export type PackageId = (typeof checkoutPackages)[number]["id"];
export type CheckoutPackage = (typeof checkoutPackages)[number];

export function getCheckoutPackage(id: string) {
  return checkoutPackages.find((plan) => plan.id === id);
}

export function calculatePpcManagementFee(plan: PpcPackage, monthlyAdBudget: number) {
  if (!Number.isFinite(monthlyAdBudget) || monthlyAdBudget <= 0) return undefined;
  const fee = Math.round(Math.max(plan.minimumFee, monthlyAdBudget * 0.12) * 100) / 100;
  if (!Number.isSafeInteger(Math.round(fee * 100))) return undefined;
  return fee;
}

export function formatPrice(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: paymentCurrency,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function toMinorUnits(amount: number) {
  return Math.round(amount * 100);
}
