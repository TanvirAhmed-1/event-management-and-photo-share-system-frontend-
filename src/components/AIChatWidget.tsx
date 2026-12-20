"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import Link from "next/link";
import { useChat } from "@ai-sdk/react";
import {
  DefaultChatTransport,
  isTextUIPart,
  isToolUIPart,
  getToolName,
} from "ai";
import {
  X,
  Send,
  Square,
  Trash2,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Minimize2,
  ArrowRight,
  LayoutDashboard,
  Package,
  Wrench,
  ScanFace,
  CalendarHeart,
  ExternalLink,
  Compass,
} from "lucide-react";

/**
 * Custom 3D-styled SVG AI Robot Mascot Avatar matching Eventora's
 * Royal Navy (#172554), Electric Violet (#7C3AED), and Royal Gold (#F5B942) palette.
 */
function RobotMascotSVG({ size = 40 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0 drop-shadow-md"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="evBotBody" x1="8" y1="12" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8B5CF6" />
          <stop offset="55%" stopColor="#6D28D9" />
          <stop offset="100%" stopColor="#172554" />
        </linearGradient>
        <linearGradient id="evBotVisor" x1="16" y1="24" x2="48" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#1E1B4B" />
        </linearGradient>
        <linearGradient id="evBotGold" x1="28" y1="4" x2="36" y2="14" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="100%" stopColor="#F5B942" />
        </linearGradient>
      </defs>

      {/* Antenna */}
      <line x1="32" y1="14" x2="32" y2="7" stroke="#F5B942" strokeWidth="3" strokeLinecap="round" />
      <circle cx="32" cy="6" r="4" fill="url(#evBotGold)" />
      <circle cx="32" cy="6" r="6" fill="#F5B942" fillOpacity="0.28" />

      {/* Ears / Side Pods */}
      <rect x="6" y="27" width="6" height="14" rx="3" fill="#4C1D95" />
      <rect x="52" y="27" width="6" height="14" rx="3" fill="#4C1D95" />

      {/* Main 3D Head Shell */}
      <rect
        x="11"
        y="14"
        width="42"
        height="38"
        rx="14"
        fill="url(#evBotBody)"
        stroke="#C4B5FD"
        strokeOpacity="0.5"
        strokeWidth="1.5"
      />

      {/* Top Glass Specular Highlight */}
      <path
        d="M20 18.5H44"
        stroke="#FFFFFF"
        strokeOpacity="0.35"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* Dark Glass Visor */}
      <rect
        x="16"
        y="23"
        width="32"
        height="19"
        rx="8"
        fill="url(#evBotVisor)"
        stroke="#7C3AED"
        strokeOpacity="0.6"
        strokeWidth="1.2"
      />

      {/* Glowing LED Eyes */}
      <circle cx="25.5" cy="32.5" r="3.4" fill="#38BDF8" />
      <circle cx="25.5" cy="32.5" r="5.5" fill="#38BDF8" fillOpacity="0.25" />
      <circle cx="26.5" cy="31.5" r="1.1" fill="#FFFFFF" />

      <circle cx="38.5" cy="32.5" r="3.4" fill="#38BDF8" />
      <circle cx="38.5" cy="32.5" r="5.5" fill="#38BDF8" fillOpacity="0.25" />
      <circle cx="39.5" cy="31.5" r="1.1" fill="#FFFFFF" />

      {/* Friendly AI Smile */}
      <path
        d="M27.5 46.5C29.3 48.2 34.7 48.2 36.5 46.5"
        stroke="#F5B942"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

const TOOL_STATUS_LABELS: Record<string, { loading: string; done: string }> = {
  getEventCategoriesAndPlatformInfo: {
    loading: "Checking Eventora categories...",
    done: "Loaded event categories",
  },
  searchServicesAndPriceTiers: {
    loading: "Searching live services & 3-tier prices...",
    done: "Found live services & tiers",
  },
  searchEventPackages: {
    loading: "Checking celebration packages...",
    done: "Found celebration packages",
  },
  searchFoodAndCateringMenu: {
    loading: "Checking royal catering menu...",
    done: "Loaded catering menu & rates",
  },
  buildCustomEventBudgetPlan: {
    loading: "Building your custom budget plan...",
    done: "Custom event budget plan ready",
  },
  checkEventDateAvailability: {
    loading: "Checking live event date availability...",
    done: "Checked date availability",
  },
};

const QUICK_PROMPTS = [
  {
    label: "৳30,000 বাজেটে কাস্টম ইভেন্ট প্ল্যান",
    prompt:
      "Amar 30,000 taka bajet ache 50 guest er birthday / get-together event korbo. Ami ki ki custom service ar food nite parbo? Tumi amar jonno best plan baniye dao.",
  },
  {
    label: "200 জন গেস্টের ওয়েডিং প্যাকেজ ও খরচ",
    prompt:
      "200 guest er wedding er jonno Eventora te ki ki ready-made package ache ebong koto taka khoroch hobe?",
  },
  {
    label: "ফুড, লাইটিং ও AI ফটো স্টোরেজ রেট",
    prompt:
      "Food catering, fairy/DMX lighting, ar AI photo cloud storage er price tier gulo dekhao.",
  },
];

/**
 * Returns a contextual Lucide icon for an Eventora route or external URL.
 */
function getActionIcon(href: string) {
  if (href.startsWith("/dashboard")) {
    return <LayoutDashboard className="w-4 h-4 shrink-0" />;
  }
  if (href.startsWith("/events")) {
    return <CalendarHeart className="w-4 h-4 shrink-0" />;
  }
  if (href.startsWith("/packages")) {
    return <Package className="w-4 h-4 shrink-0" />;
  }
  if (href.startsWith("/services")) {
    return <Wrench className="w-4 h-4 shrink-0" />;
  }
  if (href.startsWith("/guest")) {
    return <ScanFace className="w-4 h-4 shrink-0" />;
  }
  if (href.startsWith("http")) {
    return <ExternalLink className="w-4 h-4 shrink-0" />;
  }
  return <Compass className="w-4 h-4 shrink-0" />;
}

/**
 * Maps raw internal route paths to human-friendly button labels as a safety net
 * in case a raw path appears inside inline code backticks.
 */
function getFriendlyRouteLabel(route: string): string | null {
  const clean = route.trim().split("?")[0].replace(/\/+$/, "") || "/";
  const routeLabels: Record<string, string> = {
    "/": "Go to Home",
    "/dashboard": "Open Organizer Dashboard",
    "/events": "Explore Event Categories",
    "/events/wedding": "Explore Wedding Packages",
    "/packages": "View Event Packages",
    "/services": "Browse All Services",
    "/guest": "Open AI Photo Finder",
  };
  if (routeLabels[clean]) {
    return routeLabels[clean];
  }
  if (clean.startsWith("/events/")) {
    const slug = clean.replace("/events/", "");
    const title = slug.charAt(0).toUpperCase() + slug.slice(1).replace(/-/g, " ");
    return `Explore ${title} Events`;
  }
  if (clean.startsWith("/dashboard/")) {
    return "Open Organizer Dashboard";
  }
  return null;
}

/**
 * Extracts a standalone CTA action link line (e.g. `👉 [Label](/route)` or
 * `- **[Label](/route)**`) so it can be rendered as a clickable action button.
 */
function extractStandaloneAction(
  line: string
): { label: string; href: string } | null {
  const stripped = line
    .replace(/^(?:[-*•]\s+|\d+[.)]\s+)/, "")
    .trim();

  const bracketIdx = stripped.indexOf("[");
  if (bracketIdx > 0) {
    const prefix = stripped.slice(0, bracketIdx).replace(/\*/g, "").trim();
    // Only allow emojis/symbols/arrows before the bracket, never prose words
    if (/[A-Za-z0-9\u0980-\u09FF]/.test(prefix)) {
      return null;
    }
  }

  const candidate = bracketIdx >= 0 ? stripped.slice(bracketIdx) : stripped;
  const match = candidate.match(
    /^\[([^\]]+)\]\(((?:https?:\/\/|\/|mailto:|tel:)[^)]+)\)(?:\*\*)?[.!]*$/
  );
  if (!match) return null;

  const label = match[1].replace(/\*\*/g, "").trim();
  const href = match[2].trim();
  if (!label || !href) return null;
  return { label, href };
}

/**
 * Tactile full-width CTA action button rendered for standalone navigation links.
 */
function ChatActionButton({
  label,
  href,
  variant,
  onNavigate,
}: {
  label: string;
  href: string;
  variant: "primary" | "secondary";
  onNavigate?: () => void;
}) {
  const isInternal = href.startsWith("/");
  const className =
    variant === "primary"
      ? "group w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] hover:from-[#6D28D9] hover:to-[#5B21B6] text-white font-bold text-[12px] shadow-md shadow-[#7C3AED]/20 hover:shadow-lg hover:shadow-[#7C3AED]/30 active:scale-[0.98] transition-all cursor-pointer no-underline"
      : "group w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl bg-purple-50/90 hover:bg-purple-100 text-[#172554] hover:text-[#6D28D9] border border-purple-200/90 font-bold text-[12px] active:scale-[0.98] transition-all cursor-pointer no-underline";

  const content = (
    <>
      <span className="flex items-center gap-2 min-w-0">
        {getActionIcon(href)}
        <span className="leading-snug text-left">{label}</span>
      </span>
      <ArrowRight className="w-3.5 h-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" />
    </>
  );

  if (isInternal) {
    return (
      <Link href={href} onClick={onNavigate} className={className}>
        {content}
      </Link>
    );
  }

  return (
    <a
      href={href}
      target={href.startsWith("http") ? "_blank" : undefined}
      rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
      className={className}
    >
      {content}
    </a>
  );
}

/**
 * Safely renders inline markdown: **bold**, `code`, **[Label](url)**, and
 * [Label](url) links supporting https://, /internal-routes, mailto:, and tel:.
 */
function renderInlineMarkdown(text: string, onNavigate?: () => void): React.ReactNode[] {
  const tokenRegex =
    /(\*\*\[[^\]]+\]\((?:https?:\/\/|\/|mailto:|tel:)[^)]+\)\*\*|\[[^\]]+\]\((?:https?:\/\/|\/|mailto:|tel:)[^)]+\)|\*\*[^*]+\*\*|`[^`]+`)/g;
  const parts = text.split(tokenRegex);

  const inlinePillClass =
    "inline-flex items-center gap-1 align-middle mx-0.5 px-2.5 py-0.5 rounded-full bg-purple-50 hover:bg-[#7C3AED] text-[#6D28D9] hover:text-white border border-purple-200/90 font-bold text-[11px] leading-tight transition-all no-underline cursor-pointer";

  return parts.map((segment, idx) => {
    if (!segment) return null;

    const boldLinkMatch = segment.match(/^\*\*\[([^\]]+)\]\(([^)]+)\)\*\*$/);
    const plainLinkMatch = segment.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    const linkMatch = boldLinkMatch || plainLinkMatch;

    if (linkMatch) {
      const label = linkMatch[1].replace(/\*\*/g, "").trim();
      const href = linkMatch[2].trim();
      const isInternal = href.startsWith("/");
      if (isInternal) {
        return (
          <Link
            key={idx}
            href={href}
            onClick={onNavigate}
            className={inlinePillClass}
          >
            <span>{label}</span>
            <ArrowRight className="w-2.5 h-2.5 shrink-0" />
          </Link>
        );
      }
      return (
        <a
          key={idx}
          href={href}
          target={href.startsWith("http") ? "_blank" : undefined}
          rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
          className={inlinePillClass}
        >
          <span>{label}</span>
          <ArrowRight className="w-2.5 h-2.5 shrink-0" />
        </a>
      );
    }

    if (segment.startsWith("**") && segment.endsWith("**")) {
      return (
        <strong key={idx} className="font-bold text-[#172554]">
          {segment.slice(2, -2)}
        </strong>
      );
    }

    if (segment.startsWith("`") && segment.endsWith("`")) {
      const inner = segment.slice(1, -1);
      const routeLabel = inner.startsWith("/") ? getFriendlyRouteLabel(inner) : null;
      if (routeLabel) {
        return (
          <Link
            key={idx}
            href={inner.trim()}
            onClick={onNavigate}
            className={inlinePillClass}
          >
            <span>{routeLabel}</span>
            <ArrowRight className="w-2.5 h-2.5 shrink-0" />
          </Link>
        );
      }
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-purple-100/80 text-[#6D28D9] font-mono text-[11px] font-semibold"
        >
          {inner}
        </code>
      );
    }

    return <React.Fragment key={idx}>{segment}</React.Fragment>;
  });
}

/**
 * Renders structured assistant markdown text with bullet lists, numbered lists,
 * headings, clickable action button groups, and clean paragraph spacing.
 */
function FormattedMessageText({
  text,
  isUser,
  onNavigate,
}: {
  text: string;
  isUser: boolean;
  onNavigate?: () => void;
}) {
  if (isUser) {
    return <p className="whitespace-pre-wrap leading-relaxed">{text}</p>;
  }

  const lines = text.split("\n");
  const blocks: React.ReactNode[] = [];
  let listItems: { ordered: boolean; items: React.ReactNode[] } | null = null;
  let pendingActions: Array<{ label: string; href: string }> = [];

  const flushList = (key: string) => {
    if (!listItems) return;
    if (listItems.ordered) {
      blocks.push(
        <ol key={key} className="list-decimal pl-4 space-y-1 my-1.5">
          {listItems.items.map((item, i) => (
            <li key={i} className="leading-relaxed">
              {item}
            </li>
          ))}
        </ol>
      );
    } else {
      blocks.push(
        <ul key={key} className="list-disc pl-4 space-y-1 my-1.5">
          {listItems.items.map((item, i) => (
            <li key={i} className="leading-relaxed">
              {item}
            </li>
          ))}
        </ul>
      );
    }
    listItems = null;
  };

  const flushActions = (key: string) => {
    if (pendingActions.length === 0) return;
    const actionsToRender = [...pendingActions];
    pendingActions = [];
    blocks.push(
      <div key={key} className="flex flex-col gap-2 my-2.5">
        {actionsToRender.map((action, idx) => (
          <ChatActionButton
            key={`${action.href}-${idx}`}
            label={action.label}
            href={action.href}
            variant={idx === 0 ? "primary" : "secondary"}
            onNavigate={onNavigate}
          />
        ))}
      </div>
    );
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(`list-${index}`);
      return;
    }

    const standaloneAction = extractStandaloneAction(line);
    if (standaloneAction) {
      flushList(`list-before-action-${index}`);
      pendingActions.push(standaloneAction);
      return;
    }

    flushActions(`actions-before-${index}`);

    const bulletMatch = line.match(/^[-*•]\s+(.+)$/);
    if (bulletMatch) {
      if (!listItems || listItems.ordered) {
        flushList(`list-switch-${index}`);
        listItems = { ordered: false, items: [] };
      }
      listItems.items.push(renderInlineMarkdown(bulletMatch[1], onNavigate));
      return;
    }

    const orderedMatch = line.match(/^\d+[.)]\s+(.+)$/);
    if (orderedMatch) {
      if (!listItems || !listItems.ordered) {
        flushList(`list-switch-${index}`);
        listItems = { ordered: true, items: [] };
      }
      listItems.items.push(renderInlineMarkdown(orderedMatch[1], onNavigate));
      return;
    }

    flushList(`list-end-${index}`);

    const headingMatch = line.match(/^#{1,4}\s+(.+)$/);
    if (headingMatch) {
      blocks.push(
        <h4 key={`h-${index}`} className="font-extrabold text-[#172554] text-[13px] mt-2 mb-1">
          {renderInlineMarkdown(headingMatch[1], onNavigate)}
        </h4>
      );
      return;
    }

    blocks.push(
      <p key={`p-${index}`} className="leading-relaxed my-1">
        {renderInlineMarkdown(line, onNavigate)}
      </p>
    );
  });

  flushList("list-final");
  flushActions("actions-final");

  return <div className="space-y-0.5">{blocks}</div>;
}

export default function AIChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",
      }),
    []
  );

  const {
    messages,
    status,
    error,
    sendMessage,
    stop,
    setMessages,
    regenerate,
    clearError,
  } = useChat({
    transport,
  });

  const isBusy = status === "submitted" || status === "streaming";

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen, status]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [isOpen]);

  // Allow any button across Eventora (Packages, Dashboard, Services) to launch AI with a contextual prompt
  useEffect(() => {
    const handleOpenAi = (event: Event) => {
      const customEvent = event as CustomEvent<{ prompt?: string }>;
      setIsOpen(true);
      const nextPrompt = customEvent.detail?.prompt?.trim();
      if (nextPrompt && !isBusy) {
        void sendMessage({ text: nextPrompt });
      }
    };

    window.addEventListener("eventora:open-ai", handleOpenAi);
    return () => window.removeEventListener("eventora:open-ai", handleOpenAi);
  }, [isBusy, sendMessage]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed || isBusy) return;
    setInputValue("");
    await sendMessage({ text: trimmed });
  };

  const handleQuickPrompt = async (prompt: string) => {
    if (isBusy) return;
    await sendMessage({ text: prompt });
  };

  return (
    <>
      {/* Floating AI Robot Trigger Button (Bottom-Right, above MobileBottomNav on mobile) */}
      {!isOpen && (
        <div className="fixed bottom-20 right-4 lg:bottom-6 lg:right-6 z-40 flex flex-col items-end gap-1.5">
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label="Open Eventora AI Event Planner"
            className="group relative flex items-center gap-2.5 p-2 md:pl-2.5 md:pr-4 md:py-2 rounded-full bg-gradient-to-r from-[#172554] via-[#4C1D95] to-[#7C3AED] text-white shadow-2xl shadow-[#7C3AED]/40 border border-purple-300/35 hover:scale-105 active:scale-95 transition-all animate-ai-float cursor-pointer"
          >
            {/* Pulsing Online Dot */}
            <span className="absolute -top-1 -right-0.5 flex h-3.5 w-3.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500 border-2 border-white" />
            </span>

            <RobotMascotSVG size={38} />

            <div className="hidden md:block text-left leading-tight">
              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-[#F5B942] uppercase tracking-wider">
                <Sparkles className="w-2.5 h-2.5" />
                <span>Ask AI</span>
              </span>
              <span className="block text-xs font-extrabold text-white">
                Event Planner
              </span>
            </div>
          </button>
        </div>
      )}

      {/* Interactive AI Chat Window */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Eventora AI Event Planner Chat"
          className="fixed bottom-20 right-3 left-3 sm:left-auto sm:right-5 lg:bottom-6 lg:right-6 z-50 sm:w-[410px] h-[72vh] sm:h-[580px] max-h-[82vh] flex flex-col rounded-3xl bg-white shadow-2xl shadow-slate-900/25 border border-purple-200/80 overflow-hidden motion-preset-slide-up-sm motion-preset-fade motion-duration-250"
        >
          {/* Chat Header */}
          <div className="px-4 py-3.5 bg-gradient-to-r from-[#172554] via-[#1E1B4B] to-[#6D28D9] text-white flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative">
                <RobotMascotSVG size={36} />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#172554]" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="text-sm font-extrabold tracking-tight truncate">
                    Eventora AI Concierge
                  </h3>
                  <span className="px-1.5 py-0.5 rounded-md bg-white/15 text-[#F5B942] text-[9px] font-extrabold uppercase">
                    Live DB
                  </span>
                </div>
                <p className="text-[11px] text-purple-200/90 truncate">
                  Custom budget plans, packages &amp; live prices
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    stop();
                    clearError();
                    setMessages([]);
                  }}
                  title="Clear conversation"
                  className="p-2 rounded-xl text-purple-200 hover:text-white hover:bg-white/10 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Minimize chat"
                className="p-2 rounded-xl text-purple-200 hover:text-white hover:bg-white/10 transition"
              >
                <Minimize2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Scroll Viewport */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-[#F8FAFC]">
            {messages.length === 0 ? (
              /* Welcome Card + 3 Domain-Specific Quick Prompts */
              <div className="space-y-4 pt-2">
                <div className="p-4 rounded-2xl bg-white border border-purple-100 shadow-xs text-center space-y-2.5">
                  <div className="flex justify-center">
                    <RobotMascotSVG size={56} />
                  </div>
                  <h4 className="text-sm font-extrabold text-[#172554]">
                    আসসালামু আলাইকুম! আমি Eventora AI
                  </h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    আপনার বাজেট (যেমন <strong>৳30,000</strong> বা <strong>৳2,00,000</strong>) এবং গেস্ট সংখ্যা বলুন — আমি লাইভ ডাটাবেজ থেকে আপনার জন্য সেরা কাস্টম সার্ভিস, ফুড মেনু ও প্যাকেজ প্ল্যান তৈরি করে দেবো!
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 px-1">
                    Try Asking Instantly
                  </p>
                  {QUICK_PROMPTS.map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleQuickPrompt(item.prompt)}
                      className="w-full text-left p-3 rounded-2xl bg-white hover:bg-purple-50/80 border border-slate-200/80 hover:border-[#7C3AED]/50 transition group shadow-2xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-[#172554] group-hover:text-[#7C3AED] transition-colors">
                          {item.label}
                        </span>
                        <Sparkles className="w-3.5 h-3.5 text-[#7C3AED] shrink-0" />
                      </div>
                      <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                        {item.prompt}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((message) => {
                const isUser = message.role === "user";
                return (
                  <div
                    key={message.id}
                    className={`flex items-end gap-2 ${
                      isUser ? "justify-end" : "justify-start"
                    }`}
                  >
                    {!isUser && (
                      <div className="mb-1">
                        <RobotMascotSVG size={26} />
                      </div>
                    )}

                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs shadow-2xs ${
                        isUser
                          ? "bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] text-white rounded-br-md"
                          : "bg-white border border-slate-200/85 text-slate-700 rounded-bl-md space-y-2"
                      }`}
                    >
                      {message.parts.map((part, partIdx) => {
                        if (isToolUIPart(part)) {
                          const toolName = getToolName(part);
                          const labels = TOOL_STATUS_LABELS[toolName] || {
                            loading: "Checking Eventora database...",
                            done: "Found live results",
                          };
                          const isDone = part.state === "output-available";
                          const isError = part.state === "output-error";

                          return (
                            <div
                              key={partIdx}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                                isError
                                  ? "bg-rose-50 text-rose-700 border-rose-200"
                                  : isDone
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : "bg-purple-50 text-[#7C3AED] border-purple-200"
                              }`}
                            >
                              {isDone ? (
                                <CheckCircle2 className="w-3 h-3 shrink-0" />
                              ) : isError ? (
                                <AlertCircle className="w-3 h-3 shrink-0" />
                              ) : (
                                <Loader2 className="w-3 h-3 animate-spin shrink-0" />
                              )}
                              <span>{isDone ? labels.done : labels.loading}</span>
                            </div>
                          );
                        }

                        if (isTextUIPart(part) && part.text) {
                          return (
                            <FormattedMessageText
                              key={partIdx}
                              text={part.text}
                              isUser={isUser}
                              onNavigate={() => setIsOpen(false)}
                            />
                          );
                        }

                        return null;
                      })}
                    </div>
                  </div>
                );
              })
            )}

            {/* Streaming Indicator when submitted and awaiting first token */}
            {status === "submitted" && (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <RobotMascotSVG size={24} />
                <div className="px-3 py-2 rounded-2xl bg-white border border-slate-200/80 inline-flex items-center gap-2 shadow-2xs">
                  <Loader2 className="w-3.5 h-3.5 text-[#7C3AED] animate-spin" />
                  <span className="text-[11px] font-semibold">Eventora AI is thinking...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Clean Error Banner with Retry & Dismiss */}
          {error && (
            <div className="px-4 py-2.5 bg-rose-50 border-t border-rose-200 flex items-center justify-between gap-2 text-xs text-rose-800 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span className="truncate font-medium">
                  {error.message || "Something went wrong. Please retry."}
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => regenerate()}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold transition"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Retry</span>
                </button>
                <button
                  type="button"
                  onClick={() => clearError()}
                  aria-label="Dismiss error"
                  className="p-1 rounded-lg hover:bg-rose-100 text-rose-700"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="p-3 bg-white border-t border-slate-200/80 flex items-center gap-2 shrink-0"
          >
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              disabled={isBusy}
              placeholder="Ask about budget (e.g. 30000 tk), packages, food..."
              className="flex-1 h-10 px-3.5 rounded-2xl bg-slate-100/90 border border-slate-200/80 focus:bg-white focus:border-[#7C3AED] focus:outline-none text-xs text-slate-800 placeholder:text-slate-400 disabled:opacity-60 transition"
            />

            {isBusy ? (
              <button
                type="button"
                onClick={() => stop()}
                title="Stop generating"
                className="h-10 px-3.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm transition shrink-0"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Stop</span>
              </button>
            ) : (
              <button
                type="submit"
                disabled={!inputValue.trim()}
                title="Send message"
                className="h-10 w-10 rounded-2xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-45 text-white flex items-center justify-center shadow-sm shadow-[#7C3AED]/25 transition shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            )}
          </form>
        </div>
      )}
    </>
  );
}
