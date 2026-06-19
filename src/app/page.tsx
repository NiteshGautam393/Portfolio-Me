import OSEntry from "@/components/os/OSEntry";
import { getContent } from "@/lib/content-store";

// niteshOS is the site. The base URL is the landing chooser; OSEntry
// server-renders the reading fallback and progressively enhances into the
// requested surface on capable viewports. See components/os/routing.ts.
export default async function HomePage() {
  const content = await getContent();
  return <OSEntry content={content} initialSurface="landing" />;
}
