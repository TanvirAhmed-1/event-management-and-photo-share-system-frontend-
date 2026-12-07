import Link from "next/link";
import { Compass, Home, CalendarHeart, Package, Wrench } from "lucide-react";

/**
 * Branded 404 Not Found page matching Eventora's Royal Navy & Electric Violet palette.
 */
export default function NotFound() {
  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-16 bg-[#F8FAFC]">
      <div className="max-w-lg w-full bg-white rounded-3xl border border-purple-100 shadow-xl shadow-purple-900/5 p-8 sm:p-10 text-center space-y-6">
        <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-[#172554] to-[#7C3AED] text-white flex items-center justify-center shadow-lg shadow-[#7C3AED]/25">
          <Compass className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="inline-block px-3 py-1 rounded-full bg-purple-50 border border-purple-200 text-[#7C3AED] text-xs font-extrabold tracking-wide uppercase">
            404 — Page Not Found
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172554] tracking-tight">
            We couldn&apos;t find that celebration page
          </h1>
          <p className="text-sm text-slate-500 leading-relaxed">
            The link may have moved or expired. Explore our event categories, ready-made packages, or custom services below.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-2">
          <Link
            href="/"
            className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] hover:from-[#6D28D9] hover:to-[#5B21B6] text-white text-xs font-bold shadow-md shadow-[#7C3AED]/20 transition"
          >
            <Home className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
          <Link
            href="/events"
            className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-purple-50 hover:bg-purple-100 text-[#172554] hover:text-[#6D28D9] border border-purple-200 text-xs font-bold transition"
          >
            <CalendarHeart className="w-4 h-4" />
            <span>Events</span>
          </Link>
          <Link
            href="/packages"
            className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-slate-50 hover:bg-purple-50 text-slate-700 hover:text-[#6D28D9] border border-slate-200 text-xs font-bold transition"
          >
            <Package className="w-4 h-4" />
            <span>Packages</span>
          </Link>
          <Link
            href="/services"
            className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-slate-50 hover:bg-purple-50 text-slate-700 hover:text-[#6D28D9] border border-slate-200 text-xs font-bold transition"
          >
            <Wrench className="w-4 h-4" />
            <span>Services</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
