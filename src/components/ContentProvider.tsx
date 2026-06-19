"use client";

import { createContext, useContext } from "react";
import { defaultContent, type SiteContent } from "@/data/content";

// Holds the live site content (loaded server-side from the store and passed in
// at the client root). Client components read it via useContent() instead of
// importing the hardcoded module, so admin edits flow everywhere.
const ContentContext = createContext<SiteContent>(defaultContent);

export function ContentProvider({
  value,
  children,
}: {
  value: SiteContent;
  children: React.ReactNode;
}) {
  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent(): SiteContent {
  return useContext(ContentContext);
}
