"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUp, Mail, MapPin, Phone } from "lucide-react";
import Container from "./Container";
import EventoraLogo from "./EventoraLogo";
import { useGetCompanyInfoQuery } from "@/redux/features/settings/settingsApi";
import { useGetPublicFooterQuery } from "@/redux/features/cms/cmsApi";
import { DEFAULT_COMPANY_INFO } from "@/lib/companySeo";

export default function Footer() {
  const pathname = usePathname();
  const { data: companyRes } = useGetCompanyInfoQuery();
  const { data: footerRes } = useGetPublicFooterQuery();
  const company = companyRes?.data || DEFAULT_COMPANY_INFO;

  if (
    pathname?.startsWith("/dashboard") ||
    pathname?.startsWith("/admin") ||
    pathname?.startsWith("/profile")
  ) {
    return null;
  }

  const fallbackSections = [
    {
      id: "fallback-marketplace",
      title: "Marketplace",
      links: [
        { id: "m1", label: "Wedding Packages", href: "/events/wedding" },
        { id: "m2", label: "All Packages", href: "/packages" },
        { id: "m3", label: "Services Catalog", href: "/services" },
        { id: "m4", label: "Food & Catering", href: "/food" },
        { id: "m5", label: "Build Custom Event", href: "/events/new" },
      ],
    },
    {
      id: "fallback-platform",
      title: "Platform & AI",
      links: [
        { id: "p1", label: "AI Photo Finder", href: "/guest" },
        { id: "p2", label: "How AI Photo Works", href: "/pages/how-ai-photo-finder-works" },
        { id: "p3", label: "3-Stage Payment Guide", href: "/pages/bkash-milestone-payment-guide" },
        { id: "p4", label: "Platform Guide", href: "/guide" },
        { id: "p5", label: "Event Journal", href: "/blog" },
      ],
    },
    {
      id: "fallback-company",
      title: "Company & Legal",
      links: [
        { id: "c1", label: "About Eventora", href: "/pages/about-eventora" },
        { id: "c2", label: "Become a Partner", href: "/pages/become-a-verified-partner" },
        { id: "c3", label: "Cancellation & Refund", href: "/pages/cancellation-and-refund-policy" },
        { id: "c4", label: "Terms & Conditions", href: "/pages/terms-and-conditions" },
        { id: "c5", label: "Privacy & Security", href: "/pages/privacy-and-biometric-policy" },
      ],
    },
  ];

  const dynamicSections =
    footerRes?.data && footerRes.data.length > 0
      ? footerRes.data.slice(0, 3).map((sec) => ({
          id: sec.id,
          title: sec.title,
          links: sec.links
            .filter((lnk) => !lnk.pageId || lnk.page?.isPublished !== false)
            .map((lnk) => ({
              id: lnk.id,
              label: lnk.label,
              href: lnk.page?.slug ? `/pages/${lnk.page.slug}` : lnk.customUrl || "/",
            })),
        }))
      : fallbackSections;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative bg-[#070C1D] text-slate-300 border-t border-white/10 pt-14 pb-32 lg:pb-10">
      <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-[#7C3AED]/70 to-transparent" />

      <Container>
        {/* Clean Editorial Grid: Brand (4 cols) + 3 Dynamic Link Columns (8 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-12">
          {/* Brand, Contact & Social */}
          <div className="lg:col-span-4 space-y-5">
            <EventoraLogo size="md" inverted />
            <p className="text-[13px] text-slate-400 leading-relaxed max-w-xs">
              {company.description}
            </p>

            <div className="space-y-2 text-xs text-slate-400">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-3.5 h-3.5 text-[#F5B942] shrink-0 mt-0.5" />
                <span>
                  {company.address}, {company.city}, {company.country}
                </span>
              </div>
              {company.phone && (
                <div className="flex items-center gap-2.5">
                  <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <a href={`tel:${company.phone}`} className="hover:text-white transition-colors">
                    {company.phone}
                  </a>
                </div>
              )}
              <div className="flex items-center gap-2.5">
                <Mail className="w-3.5 h-3.5 text-[#A78BFA] shrink-0" />
                <a
                  href={`mailto:${company.supportEmail || company.email}`}
                  className="hover:text-white transition-colors"
                >
                  {company.supportEmail || company.email}
                </a>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <a
                href={company.facebookUrl || "https://facebook.com"}
                target="_blank"
                rel="noreferrer"
                aria-label={`${company.companyName} on Facebook`}
                className="w-9 h-9 rounded-lg bg-white/[0.05] hover:bg-[#7C3AED] border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-colors"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </a>
              <a
                href={company.youtubeUrl || "https://youtube.com"}
                target="_blank"
                rel="noreferrer"
                aria-label={`${company.companyName} on YouTube`}
                className="w-9 h-9 rounded-lg bg-white/[0.05] hover:bg-[#7C3AED] border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-colors"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </a>
              <a
                href={company.instagramUrl || "https://instagram.com"}
                target="_blank"
                rel="noreferrer"
                aria-label={`${company.companyName} on Instagram`}
                className="w-9 h-9 rounded-lg bg-white/[0.05] hover:bg-[#7C3AED] border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-colors"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </a>
              <a
                href={company.linkedinUrl || "https://linkedin.com"}
                target="_blank"
                rel="noreferrer"
                aria-label={`${company.companyName} on LinkedIn`}
                className="w-9 h-9 rounded-lg bg-white/[0.05] hover:bg-[#7C3AED] border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-colors"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                </svg>
              </a>
            </div>
          </div>

          {/* 3 Clean Dynamic Link Columns */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-8 lg:gap-12 lg:pl-8">
            {dynamicSections.map((sec) => (
              <div key={sec.id} className="space-y-4">
                <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.14em]">
                  {sec.title}
                </h4>
                <ul className="space-y-2.5 text-[13.5px] text-slate-300">
                  {sec.links.map((lnk) => (
                    <li key={lnk.id}>
                      <Link
                        href={lnk.href}
                        className="hover:text-white transition-colors"
                      >
                        {lnk.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Minimal Legal Bottom Bar */}
        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div>
            &copy; {new Date().getFullYear()} {(company.legalName || company.companyName).replace(/\.+$/, "")}. All rights reserved.
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5">
            <Link href="/pages/terms-and-conditions" className="hover:text-white transition-colors">
              Terms of Service
            </Link>
            <Link href="/pages/privacy-and-biometric-policy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="/pages/cancellation-and-refund-policy" className="hover:text-white transition-colors">
              Refund Policy
            </Link>
          </div>
        </div>
      </Container>

      {/* Floating Back to Top Button (hidden on mobile to keep footer/nav uncluttered) */}
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Back to top"
        className="hidden md:flex fixed bottom-20 left-4 lg:bottom-6 lg:left-6 z-30 w-10 h-10 lg:w-11 lg:h-11 rounded-full bg-[#172554] hover:bg-[#7C3AED] border border-white/15 text-white items-center justify-center shadow-lg shadow-black/25 transition-all hover:scale-105 active:scale-95 cursor-pointer"
        title="Back to top"
      >
        <ArrowUp className="w-5 h-5" />
      </button>
    </footer>
  );
}
