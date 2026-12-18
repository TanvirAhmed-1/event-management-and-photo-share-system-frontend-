export interface CompanySeoData {
  id: string;
  companyName: string;
  legalName: string;
  tagline: string;
  description: string;
  logoUrl?: string | null;
  ogLogoUrl?: string | null;
  faviconUrl?: string | null;
  ogImageUrl?: string | null;
  siteUrl: string;
  email: string;
  supportEmail: string;
  phone: string;
  whatsapp?: string | null;
  address: string;
  city: string;
  country: string;
  officeHours: string;
  tradeLicenseNo?: string | null;
  tinNumber?: string | null;
  facebookUrl?: string | null;
  instagramUrl?: string | null;
  youtubeUrl?: string | null;
  linkedinUrl?: string | null;
  seoTitle: string;
  seoTitleTemplate: string;
  seoDescription: string;
  ogTitle?: string | null;
  ogDescription?: string | null;
  globalSeoContent?: string | null;
  seoKeywords: string[];
  canonicalUrl?: string | null;
  googleVerification?: string | null;
  googleAnalyticsId?: string | null;
  robotsIndex: boolean;
}

export const DEFAULT_COMPANY_INFO: CompanySeoData = {
  id: "default",
  companyName: "Eventora",
  legalName: "Eventora Events & AI Photo Tech Ltd.",
  tagline: "Plan. Book. Celebrate.",
  description:
    "Bangladesh's #1 all-in-one event management marketplace and AI-powered guest photo delivery platform.",
  logoUrl: null,
  ogLogoUrl: null,
  faviconUrl: null,
  ogImageUrl: null,
  siteUrl: "https://eventora.com.bd",
  email: "info@eventora.com.bd",
  supportEmail: "support@eventora.com.bd",
  phone: "+880 1700-000000",
  whatsapp: "+880 1700-000000",
  address: "House 14, Road 11, Banani, Dhaka 1213",
  city: "Dhaka",
  country: "Bangladesh",
  officeHours: "Sat - Thu, 10:00 AM - 8:00 PM",
  tradeLicenseNo: null,
  tinNumber: null,
  facebookUrl: "https://facebook.com",
  instagramUrl: "https://instagram.com",
  youtubeUrl: "https://youtube.com",
  linkedinUrl: "https://linkedin.com",
  seoTitle: "Eventora — #1 Event Management Platform & AI Photo Share in Bangladesh",
  seoTitleTemplate: "%s | Eventora Bangladesh",
  seoDescription:
    "Plan your perfect event with Eventora. Discover curated packages, catering, lighting, and instant AI selfie photo delivery for weddings and corporate events.",
  ogTitle: null,
  ogDescription: null,
  globalSeoContent:
    "Eventora is Bangladesh's premier full-service event management marketplace and AI-powered guest photo delivery platform serving weddings, receptions, corporate summits, and birthdays across 64 districts.",
  seoKeywords: [
    "Eventora",
    "event management Bangladesh",
    "wedding planner Dhaka",
    "AI photo finder",
    "wedding catering Bangladesh",
    "stage decoration Dhaka",
    "event photography Bangladesh",
  ],
  canonicalUrl: "https://eventora.com.bd",
  googleVerification: null,
  googleAnalyticsId: null,
  robotsIndex: true,
};

export async function getCompanyInfoServer(): Promise<CompanySeoData> {
  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
  try {
    const res = await fetch(`${apiUrl}/settings/company-info`, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return DEFAULT_COMPANY_INFO;
    const json = await res.json();
    if (json?.success && json?.data) {
      return {
        ...DEFAULT_COMPANY_INFO,
        ...json.data,
      };
    }
    return DEFAULT_COMPANY_INFO;
  } catch {
    return DEFAULT_COMPANY_INFO;
  }
}

export function safeUrl(url?: string | null, fallback = "https://eventora.com.bd"): URL {
  try {
    if (url && (url.startsWith("http://") || url.startsWith("https://"))) {
      return new URL(url);
    }
  } catch {
    // ignore invalid URL
  }
  return new URL(fallback);
}
