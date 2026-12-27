import type { Metadata } from "next";
import { createSupabaseAnonClient } from "@/lib/supabase/server";
import SiteView from "@/components/SiteView";

// Static export: every published restaurant is prerendered at build time. A new
// restaurant needs a rebuild, which is one command on the deploy host.
export async function generateStaticParams() {
  const supabase = createSupabaseAnonClient();
  const { data } = await supabase.from("restaurants").select("slug").eq("published", true);
  return (data ?? []).map((r) => ({ slug: r.slug as string }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const supabase = createSupabaseAnonClient();
  const { data } = await supabase
    .from("restaurants")
    .select("name, area, tagline, hero_url, is_demo")
    .eq("slug", slug)
    .maybeSingle();
  if (!data) return { title: "Not found" };
  return {
    title: `${data.is_demo ? "Sample · " : ""}${data.name}${data.area ? " · " + data.area : ""}`,
    description: data.tagline ?? `${data.name}, ${data.area ?? ""}`,
    openGraph: {
      title: data.name,
      description: data.tagline ?? undefined,
      images: data.hero_url ? [data.hero_url] : undefined,
    },
  };
}

export default async function RestaurantPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <SiteView slug={slug} />;
}
