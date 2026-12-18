import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  ChevronRight,
  Clock,
  FileText,
  Home,
  ScanFace,
  Sparkles,
} from "lucide-react";
import Container from "@/components/shared/Container";
import type { IDynamicPage } from "@/redux/features/cms/cmsApi";

interface DynamicPageViewProps {
  page: IDynamicPage;
  relatedPages: Array<{
    id: string;
    title: string;
    slug: string;
    eyebrow?: string | null;
  }>;
}

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

/**
 * Safely renders inline bold (**text**), inline code (`code`), and markdown links ([label](url))
 * without raw HTML injection.
 */
function renderInlineFormatting(text: string): React.ReactNode[] {
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-bold text-[#172554]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded-md bg-purple-50 text-[#7C3AED] text-[0.9em] font-mono"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const [, label, href] = linkMatch;
      const isSafe = href.startsWith("/") || href.startsWith("https://") || href.startsWith("http://");
      if (isSafe) {
        return (
          <Link
            key={idx}
            href={href}
            className="font-semibold text-[#7C3AED] hover:underline"
          >
            {label}
          </Link>
        );
      }
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

import React from "react";

export default function DynamicPageView({ page, relatedPages }: DynamicPageViewProps) {
  const lines = (page.content || "").split(/\r?\n/);

  const tocHeadings = lines
    .filter((line) => line.trim().startsWith("## "))
    .map((line) => {
      const label = line.trim().slice(3).trim();
      return { id: slugifyHeading(label), label };
    });

  const wordCount = page.content.trim().split(/\s+/).filter(Boolean).length;
  const readMinutes = Math.max(1, Math.ceil(wordCount / 180));

  const renderBlocks = () => {
    const elements: React.ReactNode[] = [];
    let listItems: string[] = [];
    let listType: "ul" | "ol" | null = null;

    const flushList = (keyPrefix: string) => {
      if (listItems.length === 0) return;
      if (listType === "ol") {
        elements.push(
          <ol key={`${keyPrefix}-ol`} className="list-decimal pl-6 space-y-2 text-slate-700 leading-relaxed my-4">
            {listItems.map((item, i) => (
              <li key={i}>{renderInlineFormatting(item)}</li>
            ))}
          </ol>
        );
      } else {
        elements.push(
          <ul key={`${keyPrefix}-ul`} className="space-y-2.5 my-4">
            {listItems.map((item, i) => (
              <li key={i} className="flex items-start gap-2.5 text-slate-700 leading-relaxed">
                <span className="w-1.5 h-1.5 rounded-full bg-[#7C3AED] mt-2 shrink-0" />
                <span>{renderInlineFormatting(item)}</span>
              </li>
            ))}
          </ul>
        );
      }
      listItems = [];
      listType = null;
    };

    lines.forEach((rawLine, idx) => {
      const line = rawLine.trim();
      if (!line) {
        flushList(`line-${idx}`);
        return;
      }

      if (line.startsWith("### ")) {
        flushList(`line-${idx}`);
        elements.push(
          <h3 key={idx} className="text-lg sm:text-xl font-extrabold text-[#172554] mt-6 mb-2">
            {line.slice(4).trim()}
          </h3>
        );
        return;
      }

      if (line.startsWith("## ")) {
        flushList(`line-${idx}`);
        const headingText = line.slice(3).trim();
        elements.push(
          <h2
            key={idx}
            id={slugifyHeading(headingText)}
            className="scroll-mt-24 text-xl sm:text-2xl font-extrabold text-[#172554] mt-8 mb-3 pb-2 border-b border-slate-100"
          >
            {headingText}
          </h2>
        );
        return;
      }

      if (line.startsWith("# ")) {
        flushList(`line-${idx}`);
        elements.push(
          <h2 key={idx} className="text-2xl font-extrabold text-[#172554] mt-8 mb-3">
            {line.slice(2).trim()}
          </h2>
        );
        return;
      }

      if (line.startsWith("> ")) {
        flushList(`line-${idx}`);
        elements.push(
          <blockquote
            key={idx}
            className="my-5 rounded-2xl bg-purple-50/70 border-l-4 border-[#7C3AED] p-4 text-sm text-[#172554] font-medium leading-relaxed"
          >
            {renderInlineFormatting(line.slice(2).trim())}
          </blockquote>
        );
        return;
      }

      if (line.startsWith("- ") || line.startsWith("* ")) {
        if (listType === "ol") flushList(`line-${idx}`);
        listType = "ul";
        listItems.push(line.slice(2).trim());
        return;
      }

      const orderedMatch = line.match(/^\d+\.\s+(.*)$/);
      if (orderedMatch) {
        if (listType === "ul") flushList(`line-${idx}`);
        listType = "ol";
        listItems.push(orderedMatch[1].trim());
        return;
      }

      flushList(`line-${idx}`);
      elements.push(
        <p key={idx} className="text-sm sm:text-base text-slate-600 leading-relaxed my-3.5">
          {renderInlineFormatting(line)}
        </p>
      );
    });

    flushList("end");
    return elements;
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Editorial Hero Header */}
      <section className="bg-[#0B1228] text-white py-12 lg:py-16 relative overflow-hidden">
        <div
          className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#7C3AED]/20 blur-3xl"
          aria-hidden="true"
        />
        <Container className="relative z-10 space-y-4">
          {/* Breadcrumbs */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-400">
            <Link href="/" className="inline-flex items-center gap-1 hover:text-white transition">
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-slate-300">Pages</span>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-white font-semibold truncate">{page.title}</span>
          </nav>

          {page.eyebrow && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[#F5B942] text-[11px] font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{page.eyebrow}</span>
            </div>
          )}

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight max-w-3xl">
            {page.title}
          </h1>

          {page.subtitle && (
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
              {page.subtitle}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#A78BFA]" />
              <span>{readMinutes} min read</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#F5B942]" />
              <span>
                Updated{" "}
                {new Date(page.updatedAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            </span>
          </div>
        </Container>
      </section>

      {/* Main Content + Sidebar */}
      <Container className="py-10 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Article Body (8 cols) */}
          <article className="lg:col-span-8 bg-white rounded-3xl border border-slate-200/85 p-6 sm:p-10 shadow-xs">
            {page.coverImageUrl && (
              <div className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden mb-8 bg-slate-100">
                <Image
                  src={page.coverImageUrl}
                  alt={page.title}
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
            )}

            <div className="prose-eventora">{renderBlocks()}</div>
          </article>

          {/* Sticky Editorial Sidebar (4 cols) */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
            {tocHeadings.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200/85 p-5 shadow-xs space-y-3">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#172554]">
                  <BookOpen className="w-4 h-4 text-[#7C3AED]" />
                  <span>On This Page</span>
                </div>
                <ul className="space-y-2">
                  {tocHeadings.map((h) => (
                    <li key={h.id}>
                      <a
                        href={`#${h.id}`}
                        className="text-xs font-semibold text-slate-600 hover:text-[#7C3AED] transition flex items-center gap-1.5"
                      >
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{h.label}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {relatedPages.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200/85 p-5 shadow-xs space-y-3">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#172554]">
                  <FileText className="w-4 h-4 text-[#7C3AED]" />
                  <span>More Eventora Pages</span>
                </div>
                <div className="space-y-2">
                  {relatedPages.map((rel) => (
                    <Link
                      key={rel.id}
                      href={`/pages/${rel.slug}`}
                      className="block p-3 rounded-xl bg-slate-50 hover:bg-purple-50 border border-slate-200/60 hover:border-purple-200 transition"
                    >
                      {rel.eyebrow && (
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#7C3AED] block">
                          {rel.eyebrow}
                        </span>
                      )}
                      <span className="text-xs font-bold text-[#172554]">{rel.title}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Quick Event CTA Card */}
            <div className="rounded-2xl bg-[#0B1228] text-white p-5 space-y-3 shadow-lg">
              <h3 className="text-base font-extrabold">Ready to Plan Your Event?</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Lock your venue date with 30% bKash advance or find your event photos with AI.
              </p>
              <div className="flex flex-col gap-2 pt-1">
                <Link
                  href="/events/new"
                  className="inline-flex items-center justify-center gap-1.5 h-10 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold transition"
                >
                  <span>Build Custom Event</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/guest"
                  className="inline-flex items-center justify-center gap-1.5 h-10 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold transition"
                >
                  <ScanFace className="w-3.5 h-3.5 text-[#F5B942]" />
                  <span>AI Photo Finder</span>
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </Container>
    </div>
  );
}
