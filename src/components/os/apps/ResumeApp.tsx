"use client";

import { useContent } from "@/components/ContentProvider";

// Read-only inline PDF viewer + open/download. Mirrors FinderHero's DocEmbed,
// restyled for System 7 chrome.
export default function ResumeApp() {
  const { profile } = useContent();
  const src = profile.resumeUrl;

  if (!src) {
    return <div className="p-5 text-[13px] text-ink">No résumé is configured.</div>;
  }

  return (
    <div className="flex h-full flex-col bg-bone">
      <div className="flex items-center gap-2 border-b border-ink px-3 py-1.5 font-pixel text-[11px]">
        <span className="text-ink/70">resume.pdf</span>
        <span className="ml-auto flex gap-2">
          <a
            href={src}
            target="_blank"
            rel="noreferrer"
            className="border border-ink px-2 py-0.5 text-ink hover:bg-voltage"
          >
            Open ↗
          </a>
          <a href={src} download className="border border-ink px-2 py-0.5 text-ink hover:bg-voltage">
            Download
          </a>
        </span>
      </div>

      <object
        data={`${src}#toolbar=1&navpanes=0&view=FitH`}
        type="application/pdf"
        className="flex-1 w-full bg-white"
        aria-label="Résumé PDF"
      >
        <div className="p-5 text-[13px] text-ink">
          Your browser can’t display this PDF inline.{" "}
          <a href={src} target="_blank" rel="noreferrer" className="underline">
            Open it in a new tab ↗
          </a>
        </div>
      </object>
    </div>
  );
}
