import OSEntry from "@/components/os/OSEntry";
import { getContent } from "@/lib/content-store";

// /os is a stable alias for the desktop OS (now canonically at /portfolio-os).
export default async function OSPage() {
  const content = await getContent();
  return <OSEntry content={content} initialSurface="os" />;
}
