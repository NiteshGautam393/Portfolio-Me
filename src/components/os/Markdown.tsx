import type { ReactNode } from "react";

// ─────────────────────────────────────────────────────────────
// Tiny zero-dependency Markdown renderer for Finder document previews.
// Supports: # ## ### headings, paragraphs, - / * and 1. lists, ``` code
// fences, --- rules, and inline **bold**, *italic*, `code`, [text](url).
// Styled ink-on-bone to match the System 7 windows.
// ─────────────────────────────────────────────────────────────

const INLINE = /(\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`|\[([^\]]+)\]\(([^)]+)\))/;

function renderInline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  let rest = text;
  let key = 0;
  while (rest.length) {
    const m = INLINE.exec(rest);
    if (!m) {
      out.push(rest);
      break;
    }
    if (m.index > 0) out.push(rest.slice(0, m.index));
    if (m[2] !== undefined) out.push(<strong key={key++}>{m[2]}</strong>);
    else if (m[3] !== undefined) out.push(<em key={key++}>{m[3]}</em>);
    else if (m[4] !== undefined)
      out.push(
        <code key={key++} className="rounded-sm bg-ink/10 px-1 font-mono text-[0.92em]">
          {m[4]}
        </code>
      );
    else if (m[5] !== undefined)
      out.push(
        <a
          key={key++}
          href={m[6]}
          target="_blank"
          rel="noreferrer"
          className="break-all underline hover:bg-voltage"
        >
          {m[5]}
        </a>
      );
    rest = rest.slice(m.index + m[0].length);
  }
  return out;
}

const isBlank = (l: string) => /^\s*$/.test(l);
const isSpecial = (l: string) =>
  /^(#{1,3})\s|^\s*[-*]\s|^\s*\d+\.\s|^```|^\s*---\s*$/.test(l);

export default function Markdown({ source }: { source: string }) {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Code fence
    if (/^```/.test(line)) {
      const buf: string[] = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]);
      i++; // closing fence
      blocks.push(
        <pre key={key++} className="my-2 overflow-auto bg-ink p-2 font-mono text-[12px] text-bone">
          <code>{buf.join("\n")}</code>
        </pre>
      );
      continue;
    }

    if (isBlank(line)) {
      i++;
      continue;
    }

    // Headings
    const h = /^(#{1,3})\s+(.*)$/.exec(line);
    if (h) {
      const txt = renderInline(h[2]);
      if (h[1].length === 1)
        blocks.push(<h1 key={key++} className="font-display uppercase text-xl leading-tight">{txt}</h1>);
      else if (h[1].length === 2)
        blocks.push(<h2 key={key++} className="mt-3 font-display uppercase text-base leading-tight">{txt}</h2>);
      else
        blocks.push(<h3 key={key++} className="mt-2 font-pixel text-[12px] uppercase tracking-wide text-ink/60">{txt}</h3>);
      i++;
      continue;
    }

    // Horizontal rule
    if (/^\s*---\s*$/.test(line)) {
      blocks.push(<hr key={key++} className="my-3 border-ink/20" />);
      i++;
      continue;
    }

    // A line that starts a new block (ends a list / item continuation).
    const startsBlock = (l: string) =>
      /^(#{1,3})\s|^```|^\s*---\s*$/.test(l);

    // Unordered list (absorbs indented continuation lines into each item).
    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && !isBlank(lines[i])) {
        const l = lines[i];
        if (/^\s*[-*]\s+/.test(l)) {
          items.push(l.replace(/^\s*[-*]\s+/, ""));
        } else if (startsBlock(l) || /^\s*\d+\.\s+/.test(l) || items.length === 0) {
          break;
        } else {
          items[items.length - 1] += " " + l.trim(); // hanging-indent continuation
        }
        i++;
      }
      blocks.push(
        <ul key={key++} className="my-2 list-disc space-y-1 pl-5 font-body text-[13px] leading-relaxed text-ink/85">
          {items.map((it, j) => (
            <li key={j}>{renderInline(it)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list (same continuation handling).
    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && !isBlank(lines[i])) {
        const l = lines[i];
        if (/^\s*\d+\.\s+/.test(l)) {
          items.push(l.replace(/^\s*\d+\.\s+/, ""));
        } else if (startsBlock(l) || /^\s*[-*]\s+/.test(l) || items.length === 0) {
          break;
        } else {
          items[items.length - 1] += " " + l.trim();
        }
        i++;
      }
      blocks.push(
        <ol key={key++} className="my-2 list-decimal space-y-1 pl-5 font-body text-[13px] leading-relaxed text-ink/85">
          {items.map((it, j) => (
            <li key={j}>{renderInline(it)}</li>
          ))}
        </ol>
      );
      continue;
    }

    // Paragraph (gather consecutive plain lines)
    const para: string[] = [line];
    i++;
    while (i < lines.length && !isBlank(lines[i]) && !isSpecial(lines[i])) para.push(lines[i++]);
    blocks.push(
      <p key={key++} className="my-2 font-body text-[13px] leading-relaxed text-ink/85">
        {renderInline(para.join(" "))}
      </p>
    );
  }

  return <div className="text-ink">{blocks}</div>;
}
