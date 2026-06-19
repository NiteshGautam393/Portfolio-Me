"use client";

import { useContent } from "@/components/ContentProvider";

// The 🍎-menu "About This Computer" box. Pure presentational, ink-on-bone.
export default function AboutThisComputer() {
  const { profile } = useContent();
  return (
    <div className="flex h-full flex-col gap-4 p-5 text-ink">
      <div className="flex items-center gap-3 border-b border-ink/20 pb-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/ng-logo.png" alt="niteshOS" className="h-12 w-12 shrink-0 object-contain" />
        <div>
          <p className="font-pixel text-[15px] leading-tight">niteshOS</p>
          <p className="font-mono text-[11px] text-ink/60">System 22 · v2.02</p>
        </div>
      </div>

      <dl className="space-y-1.5 font-mono text-[12px]">
        <div className="flex justify-between gap-4">
          <dt className="text-ink/55">Operator</dt>
          <dd className="text-ink">{profile.name}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-ink/55">Role</dt>
          <dd className="text-ink text-right">{profile.role}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-ink/55">Location</dt>
          <dd className="text-ink text-right">Kathmandu, Nepal</dd>
        </div>
      </dl>

      <p className="mt-auto font-body text-[12px] leading-relaxed text-ink/70">
        A personal portfolio dressed as a classic desktop. Double-click an icon, or use the
        File menu, to open an app.
      </p>
    </div>
  );
}
