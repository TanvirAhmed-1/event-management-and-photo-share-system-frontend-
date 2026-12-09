"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowRight, ArrowUp, Mail, MapPin, Phone, ScanFace } from "lucide-react";
import toast from "react-hot-toast";
import Container from "./Container";
import EventoraLogo from "./EventoraLogo";
import { useGetCompanyInfoQuery } from "@/redux/features/settings/settingsApi";
import { DEFAULT_COMPANY_INFO } from "@/lib/companySeo";

export default function Footer() {
  const pathname = usePathname();
  const [email, setEmail] = useState("");
  const { data: companyRes } = useGetCompanyInfoQuery();
  const company = companyRes?.data || DEFAULT_COMPANY_INFO;

  if (
    pathname?.startsWith("/dashboard") ||
    pathname?.startsWith("/admin") ||
    pathname?.startsWith("/profile")
  ) {
    return null;
  }

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      toast.error("Please enter a valid email address.");
      return;
    }
    toast.success("Thank you for subscribing to Eventora updates!");
    setEmail("");
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative bg-[#0B1228] text-slate-300 border-t border-white/10 pt-14 pb-24 lg:pb-10 overflow-hidden">
      <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-[#172554] via-[#7C3AED] to-[#F5B942]" />

      <Container>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Col 1: Brand Info, Location & Social Links (4 cols) */}
          <div className="lg:col-span-4 space-y-5">
            <EventoraLogo size="md" inverted />
            <p className="text-sm text-slate-300 leading-relaxed max-w-sm">
              {company.description}
            </p>

            <div className="space-y-2 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#F5B942] shrink-0" />
                <span>
                  {company.address} &middot; {company.city}, {company.country}
                </span>
              </div>
              {company.phone && (
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                  <a href={`tel:${company.phone}`} className="hover:text-white transition-colors">
                    {company.phone}
                  </a>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#A78BFA] shrink-0" />
                <a
                  href={`mailto:${company.supportEmail || company.email}`}
                  className="hover:text-white transition-colors"
                >
                  {company.supportEmail || company.email}
                </a>
              </div>
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <a
                href={company.facebookUrl || "https://facebook.com"}
                target="_blank"
                rel="noreferrer"
                aria-label={`${company.companyName} on Facebook`}
                className="w-10 h-10 rounded-xl bg-white/8 hover:bg-[#7C3AED] border border-white/10 flex items-center justify-center text-slate-200 hover:text-white transition-colors"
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
                className="w-10 h-10 rounded-xl bg-white/8 hover:bg-[#7C3AED] border border-white/10 flex items-center justify-center text-slate-200 hover:text-white transition-colors"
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
                className="w-10 h-10 rounded-xl bg-white/8 hover:bg-[#7C3AED] border border-white/10 flex items-center justify-center text-slate-200 hover:text-white transition-colors"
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
                className="w-10 h-10 rounded-xl bg-white/8 hover:bg-[#7C3AED] border border-white/10 flex items-center justify-center text-slate-200 hover:text-white transition-colors"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Col 2: Marketplace (2 cols) */}
          <div className="lg:col-span-2">
            <h4 className="text-xs font-extrabold text-white uppercase tracking-wider mb-4">
              Marketplace
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <Link href="/events/wedding" className="hover:text-white transition-colors">
                  Wedding Packages
                </Link>
              </li>
              <li>
                <Link href="/packages" className="hover:text-white transition-colors">
                  All Packages
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-white transition-colors">
                  Services Catalog
                </Link>
              </li>
              <li>
                <Link href="/food" className="hover:text-white transition-colors">
                  Food &amp; Catering
                </Link>
              </li>
              <li>
                <Link href="/events/new" className="hover:text-white transition-colors">
                  Build Custom Event
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Platform & Support (2 cols) */}
          <div className="lg:col-span-2">
            <h4 className="text-xs font-extrabold text-white uppercase tracking-wider mb-4">
              Platform
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <Link href="/guest" className="hover:text-white transition-colors">
                  AI Photo Finder
                </Link>
              </li>
              <li>
                <Link href="/guide" className="hover:text-white transition-colors">
                  Platform Guide
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-white transition-colors">
                  Event Journal
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About &amp; Contact
                </Link>
              </li>
              <li>
                <Link href="/guide#faq" className="hover:text-white transition-colors">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Newsletter & Guest Portal Card (4 cols) */}
          <div className="lg:col-span-4">
            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-5 sm:p-6 space-y-4">
              <div>
                <h4 className="text-base font-extrabold text-white">
                  Event Updates &amp; Package Offers
                </h4>
                <p className="text-xs sm:text-sm text-slate-300 mt-1">
                  Get seasonal wedding deals, venue openings, and Eventora updates.
                </p>
              </div>

              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2">
                <label htmlFor="footer-newsletter" className="sr-only">
                  Email address
                </label>
                <input
                  id="footer-newsletter"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="flex-1 h-11 rounded-xl bg-white/8 border border-white/15 px-3.5 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#7C3AED]"
                  required
                />
                <button
                  type="submit"
                  className="h-11 px-5 bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-sm font-bold rounded-xl shrink-0 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Subscribe
                </button>
              </form>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <ScanFace className="w-4 h-4 text-[#F5B942] shrink-0" />
                  <span>Attended an event?</span>
                </div>
                <Link
                  href="/guest"
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#F5B942] hover:text-amber-300 transition-colors whitespace-nowrap"
                >
                  <span>Find Your Event Photos</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="pt-8 mt-12 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div>
            &copy; {new Date().getFullYear()} {company.legalName || company.companyName}. All rights reserved.
          </div>

          <div className="flex items-center gap-5">
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms of Service
            </Link>
            <span className="text-slate-600">|</span>
            <Link href="/privacy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <span className="text-slate-600">|</span>
            <Link href="/cookies" className="hover:text-white transition-colors">
              Cookie Policy
            </Link>
          </div>
        </div>
      </Container>

      {/* Floating Back to Top Button (bottom-left so AI Chat occupies bottom-right) */}
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Back to top"
        className="fixed bottom-20 left-4 lg:bottom-6 lg:left-6 z-30 w-10 h-10 lg:w-11 lg:h-11 rounded-full bg-[#172554] hover:bg-[#7C3AED] border border-white/15 text-white flex items-center justify-center shadow-lg shadow-black/25 transition-all hover:scale-105 active:scale-95 cursor-pointer"
        title="Back to top"
      >
        <ArrowUp className="w-5 h-5" />
      </button>
    </footer>
  );
}
