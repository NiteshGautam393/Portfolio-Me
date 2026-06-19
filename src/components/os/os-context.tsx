"use client";

import { createContext, useContext } from "react";

export interface OSDoc {
  title: string;
  md: string;
}

// Lets app bodies (e.g. Finder) open other apps, or open a markdown doc
// in its own window, without prop-drilling.
interface OSApi {
  openApp: (id: string) => void;
  openDoc: (title: string, md: string) => void;
  currentDoc: OSDoc | null;
}

const OSContext = createContext<OSApi | null>(null);

export function OSProvider({ value, children }: { value: OSApi; children: React.ReactNode }) {
  return <OSContext.Provider value={value}>{children}</OSContext.Provider>;
}

export function useOS(): OSApi {
  const ctx = useContext(OSContext);
  if (!ctx) throw new Error("useOS must be used within OSProvider");
  return ctx;
}
