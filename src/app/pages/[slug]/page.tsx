import type { Metadata } from "next";
import { notFound } from "next/navigation";
import DynamicPageView from "@/components/ui/pages/DynamicPageView";
import type { IDynamicPage } from "@/redux/features/cms/cmsApi";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

interface PagePayload {
  page: IDynamicPage;
  relatedPages: Array<{
    id: string;
    title: string;
    slug: string;
    eyebrow?: string | null;
  }>;
}

async function fetchDynamicPage(slug: string): Promise<PagePayload | null> {
  try {
    const res = await fetch(`${API_URL}/cms/pages/${encodeURIComponent(slug)}`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.data || null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await fetchDynamicPage(slug);
  if (!data?.page) {
    return { title: "Page Not Found | Eventora" };
  }

  return {
    title: data.page.metaTitle || `${data.page.title} | Eventora`,
    description:
      data.page.metaDescription ||
      data.page.subtitle ||
      `Read ${data.page.title} on Eventora Bangladesh.`,
  };
}

export default async function DynamicCmsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await fetchDynamicPage(slug);

  if (!data?.page) {
    notFound();
  }

  return <DynamicPageView page={data.page} relatedPages={data.relatedPages || []} />;
}
