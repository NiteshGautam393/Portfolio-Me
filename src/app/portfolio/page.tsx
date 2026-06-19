import OSEntry from "@/components/os/OSEntry";
import { getContent } from "@/lib/content-store";

// /portfolio → the reading ("magazine") surface.
export default async function PortfolioPage() {
  const content = await getContent();
  return <OSEntry content={content} initialSurface="reading" />;
}
