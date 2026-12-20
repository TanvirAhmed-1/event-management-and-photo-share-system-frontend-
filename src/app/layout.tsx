import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import Providers from "@/components/Providers";
import { LanguageProvider } from "@/context/LanguageContext";
import Navbar from "@/components/shared/Navbar";
import MobileBottomNav from "@/components/shared/MobileBottomNav";
import Footer from "@/components/shared/Footer";
import AppMain from "@/components/shared/AppMain";
import AIChatWidget from "@/components/AIChatWidget";
import ThreeDBackground from "@/components/shared/ThreeDBackground";
import { getCompanyInfoServer, safeUrl } from "@/lib/companySeo";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const company = await getCompanyInfoServer();
  const baseUrl = safeUrl(company.siteUrl);
  const canonical = company.canonicalUrl || company.siteUrl || "https://eventora.com.bd";

  return {
    metadataBase: baseUrl,
    title: {
      default: company.seoTitle,
      template: company.seoTitleTemplate || `%s | ${company.companyName}`,
    },
    description: company.seoDescription,
    keywords: company.seoKeywords?.length ? company.seoKeywords : undefined,
    authors: [{ name: company.companyName, url: canonical }],
    creator: company.companyName,
    alternates: {
      canonical,
    },
    robots: {
      index: company.robotsIndex !== false,
      follow: company.robotsIndex !== false,
    },
    ...(company.googleVerification
      ? { verification: { google: company.googleVerification } }
      : {}),
    icons: {
      icon: [
        {
          url: company.faviconUrl || "/icon.svg",
          type: company.faviconUrl ? undefined : "image/svg+xml",
        },
      ],
    },
    openGraph: {
      title: company.ogTitle || company.seoTitle,
      description: company.ogDescription || company.seoDescription,
      url: canonical,
      siteName: company.companyName,
      locale: "en_BD",
      type: "website",
      ...(company.ogLogoUrl || company.ogImageUrl
        ? { images: [{ url: (company.ogLogoUrl || company.ogImageUrl)! }] }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: company.ogTitle || company.seoTitle,
      description: company.ogDescription || company.seoDescription,
      ...(company.ogLogoUrl || company.ogImageUrl
        ? { images: [(company.ogLogoUrl || company.ogImageUrl)!] }
        : {}),
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const company = await getCompanyInfoServer();
  const sameAs = [
    company.facebookUrl,
    company.instagramUrl,
    company.youtubeUrl,
    company.linkedinUrl,
  ].filter(Boolean);

  const schemaJson = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: company.companyName,
        legalName: company.legalName,
        url: company.siteUrl,
        ...(company.logoUrl ? { logo: company.logoUrl } : {}),
        email: company.supportEmail || company.email,
        telephone: company.phone,
        address: {
          "@type": "PostalAddress",
          streetAddress: company.address,
          addressLocality: company.city,
          addressCountry: company.country,
        },
        sameAs,
      },
      {
        "@type": "WebApplication",
        name: company.companyName,
        url: company.siteUrl,
        description: company.seoDescription || company.description,
        applicationCategory: "EventManagementApplication",
        operatingSystem: "All",
        areaServed: company.country,
      },
    ],
  };

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${outfit.variable} h-full scroll-smooth antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaJson) }}
        />
      </head>
      <body
        className="min-h-full flex flex-col bg-[#F8FAFC] text-[#0F172A] selection:bg-[#7C3AED]/20 selection:text-[#7C3AED] font-sans antialiased"
        suppressHydrationWarning
      >
        <Providers>
          <LanguageProvider>
            <ThreeDBackground />
            <Navbar />
            <AppMain>{children}</AppMain>
            <Footer />
            <MobileBottomNav />
            <AIChatWidget />
          </LanguageProvider>
        </Providers>
      </body>
    </html>
  );
}
