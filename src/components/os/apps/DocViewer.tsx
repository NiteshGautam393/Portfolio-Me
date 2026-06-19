"use client";

import Markdown from "../Markdown";
import { useOS } from "../os-context";

// Window body that renders the markdown opened via openDoc() - e.g. a
// folder's combined doc from Finder's "View md" button.
export default function DocViewer() {
  const { currentDoc } = useOS();
  if (!currentDoc) {
    return <div className="p-4 font-mono text-[12px] text-ink/50">No document open.</div>;
  }
  return (
    <div className="p-5">
      <Markdown source={currentDoc.md} />
    </div>
  );
}
