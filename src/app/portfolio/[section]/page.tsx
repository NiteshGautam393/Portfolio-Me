import { notFound } from "next/navigation";
import OSEntry from "@/components/os/OSEntry";
import { READING_SECTIONS, type SectionId } from "@/components/os/routing";
import { getContent } from "@/lib/content-store";

// /portfolio/<section> → the reading surface, deep-linked to one section.
// Pre-render the known sections; anything else is a 404 (no runtime fallback,
// required for static export).
export const dynamicParams = false;
export function generateStaticParams() {
  return READING_SECTIONS.map((section) => ({ section }));
}

export default async function PortfolioSectionPage({ params }: { params: { section: string } }) {
  if (!(READING_SECTIONS as readonly string[]).includes(params.section)) notFound();
  const content = await getContent();
  return (
    <OSEntry content={content} initialSurface="reading" initialSection={params.section as SectionId} />
  );
}
