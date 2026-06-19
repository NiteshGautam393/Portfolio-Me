import OSEntry from "@/components/os/OSEntry";
import { getContent } from "@/lib/content-store";

// /portfolio-os → the booted niteshOS desktop experience.
export default async function PortfolioOSPage() {
  const content = await getContent();
  return <OSEntry content={content} initialSurface="os" />;
}
