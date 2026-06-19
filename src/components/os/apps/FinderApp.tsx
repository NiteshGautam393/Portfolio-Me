"use client";

import { useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Columns2,
  FileText,
  FileBadge,
  Folder,
  FolderOpen,
  LayoutGrid,
  List as ListIcon,
} from "lucide-react";
import { useContent } from "@/components/ContentProvider";
import Markdown from "../Markdown";
import { useOS } from "../os-context";
import publicationsDoc from "@/content/_folders/publications.md";

// Folder-level combined docs. Folders listed here get a "View md" button
// in their preview. Add a folder doc = drop the .md, import it, add a line.
const FOLDER_DOCS: Record<string, string> = {
  publications: publicationsDoc,
};

// ─────────────────────────────────────────────────────────────
// Finder - modern macOS browser (Icon / List / Column + preview) in the
// System 7 window. The tree is auto-discovered from src/content/: every
// sub-folder becomes a Finder folder and every *.md inside it becomes a
// document, rendered formatted in the preview. Just drop a new .md (e.g.
// projects/me.md) and it appears - no code changes. The résumé is an
// embedded PDF added at the root. Double-clicking a folder opens the
// matching app (if one exists with that name).
// ─────────────────────────────────────────────────────────────

interface FileNode {
  type: "file";
  name: string;
  kind: "md" | "pdf";
  md?: string;
  src?: string;
}
interface FolderNode {
  type: "folder";
  name: string;
  appId: string;
  note: string;
  children: FileNode[];
}
type Node = FileNode | FolderNode;

const doc = (name: string, md: string): FileNode => ({ type: "file", name, kind: "md", md });

// Preferred folder order + descriptions for the known sections.
const ORDER = ["about", "experience", "projects", "publications", "education", "contact"];
const NOTES: Record<string, string> = {
  about: "Who I am - bio and the tools I work with.",
  experience: "Roles across production ML and applied research.",
  projects: "Selected work in computer vision, NLP, and multi-agent AI.",
  publications: "Papers and manuscripts.",
  education: "Academic background.",
  contact: "Email and social links.",
};

function buildTree(): Node[] {
  const ctx = (
    require as unknown as {
      context(path: string, deep?: boolean, filter?: RegExp): WebpackRequireContext;
    }
  ).context("../../../content", true, /\.md$/);
  const folders: Record<string, FileNode[]> = {};
  const rootFiles: FileNode[] = [];

  for (const key of ctx.keys()) {
    const rel = key.replace(/^\.\//, ""); // e.g. "projects/me.md" or "notes.md"
    if (rel.startsWith("_")) continue; // _folders/ handled via direct import
    const text = ctx(key).default;
    const parts = rel.split("/");
    if (parts.length === 1) {
      rootFiles.push(doc(parts[0], text));
    } else {
      (folders[parts[0]] ??= []).push(doc(parts.slice(1).join("/"), text));
    }
  }

  const rank = (n: string) => {
    const i = ORDER.indexOf(n);
    return i < 0 ? ORDER.length + 1 : i;
  };
  const folderNodes: Node[] = Object.keys(folders)
    .sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))
    .map((name) => ({
      type: "folder",
      name,
      appId: name,
      note: NOTES[name] ?? `${name} documents.`,
      children: folders[name].sort((a, b) => a.name.localeCompare(b.name)),
    }));

  rootFiles.sort((a, b) => a.name.localeCompare(b.name));

  return [...folderNodes, ...rootFiles];
}

// Static tree discovered from src/content/*.md at build time. The résumé file
// is appended per-render from the live content (profile.resumeUrl), so an
// admin change to the résumé URL is reflected here too.
const STATIC_ROOT: Node[] = buildTree();

function childrenAt(root: Node[], path: string[]): Node[] {
  if (path.length === 0) return root;
  const f = root.find((n) => n.type === "folder" && n.name === path[0]) as FolderNode | undefined;
  return f ? f.children : [];
}

function FolderGlyph({ size = 18, open = false }: { size?: number; open?: boolean }) {
  const Icon = open ? FolderOpen : Folder;
  return <Icon size={size} strokeWidth={1.75} className="shrink-0 text-ink/70" />;
}

function FileGlyph({ kind, size = 14 }: { kind: FileNode["kind"]; size?: number }) {
  const cls = "shrink-0 text-ink/55";
  if (kind === "pdf") return <FileBadge size={size} className={cls} />;
  return <FileText size={size} className={cls} />;
}

type ViewMode = "icon" | "list" | "column";

export default function FinderApp() {
  const { profile } = useContent();
  const { openApp, openDoc } = useOS();
  // Static tree + the résumé file from live content.
  const ROOT = useMemo<Node[]>(
    () =>
      profile.resumeUrl
        ? [...STATIC_ROOT, { type: "file", name: "resume.pdf", kind: "pdf", src: profile.resumeUrl }]
        : STATIC_ROOT,
    [profile.resumeUrl]
  );
  const [view, setView] = useState<ViewMode>("icon");
  const [path, setPath] = useState<string[]>([]);
  const [selected, setSelected] = useState<FileNode | null>(null);
  const [folderNote, setFolderNote] = useState<{ name: string; note: string } | null>(null);

  // Draggable split between the browser pane and the preview pane.
  const splitRef = useRef<HTMLDivElement | null>(null);
  const dragging = useRef(false);
  const [browserFrac, setBrowserFrac] = useState(0.4);
  const startDrag = (e: React.PointerEvent) => {
    e.preventDefault();
    dragging.current = true;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onDragMove = (e: React.PointerEvent) => {
    if (!dragging.current || !splitRef.current) return;
    const r = splitRef.current.getBoundingClientRect();
    setBrowserFrac(Math.min(0.75, Math.max(0.2, (e.clientX - r.left) / r.width)));
  };
  const endDrag = (e: React.PointerEvent) => {
    dragging.current = false;
    const el = e.currentTarget as HTMLElement;
    if (el.hasPointerCapture?.(e.pointerId)) el.releasePointerCapture(e.pointerId);
  };

  const pickFile = (f: FileNode) => {
    setSelected(f);
    setFolderNote(null);
  };
  const pickFolder = (f: FolderNode) => {
    setFolderNote({ name: f.name, note: f.note });
    setSelected(null);
  };

  const toolBtn = (mode: ViewMode, label: string, Icon: typeof LayoutGrid) => (
    <button
      onClick={() => setView(mode)}
      aria-label={label}
      title={label}
      className={`flex h-6 w-6 items-center justify-center border border-ink ${
        view === mode ? "bg-ink text-bone" : "bg-bone text-ink hover:bg-ink/10"
      }`}
    >
      <Icon size={14} />
    </button>
  );

  return (
    <div className="flex h-full flex-col bg-bone text-ink">
      {/* Toolbar */}
      <div className="flex items-center gap-2 border-b border-ink px-2 py-1.5">
        <button
          onClick={() => setPath((p) => p.slice(0, -1))}
          disabled={view !== "column" || path.length === 0}
          aria-label="Back"
          className="flex h-6 w-6 items-center justify-center border border-ink bg-bone text-ink hover:bg-ink/10 disabled:opacity-30"
        >
          <ChevronLeft size={14} />
        </button>
        <div className="flex gap-1">
          {toolBtn("icon", "Icon view", LayoutGrid)}
          {toolBtn("list", "List view", ListIcon)}
          {toolBtn("column", "Column view", Columns2)}
        </div>
        <span className="ml-2 truncate font-pixel text-[11px] text-ink/60">
          {path.length ? `~ / ${path.join(" / ")}` : "~"}
        </span>
      </div>

      {/* Browser + preview */}
      <div ref={splitRef} className="flex min-h-0 flex-1">
        <div className="min-w-0 shrink-0 overflow-auto" style={{ width: `${browserFrac * 100}%` }}>
          {view === "icon" && (
            <IconView
              items={ROOT}
              selected={selected}
              folderName={folderNote?.name ?? null}
              onLaunch={(f) => openApp(f.appId)}
              onPickFolder={pickFolder}
              onPickFile={pickFile}
            />
          )}
          {view === "list" && (
            <ListView
              root={ROOT}
              selected={selected}
              folderName={folderNote?.name ?? null}
              onPickFolder={pickFolder}
              onPickFile={pickFile}
              onLaunch={(f) => openApp(f.appId)}
            />
          )}
          {view === "column" && (
            <ColumnView
              root={ROOT}
              path={path}
              selected={selected}
              onSetPath={(p) => {
                setPath(p);
                setSelected(null);
              }}
              onPickFolder={pickFolder}
              onPickFile={pickFile}
              onLaunch={(f) => openApp(f.appId)}
            />
          )}
        </div>

        {/* Draggable separator */}
        <div
          onPointerDown={startDrag}
          onPointerMove={onDragMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          role="separator"
          aria-label="Resize panes"
          className="w-1 shrink-0 cursor-col-resize bg-ink/25 hover:bg-voltage"
          style={{ touchAction: "none" }}
        />

        {/* Preview pane */}
        <div className="min-w-0 flex-1 overflow-auto p-4">
          {selected ? (
            selected.kind === "pdf" ? (
              <PdfPreview src={selected.src!} />
            ) : (
              <Markdown source={selected.md ?? ""} />
            )
          ) : folderNote ? (
            <div>
              <h2 className="font-display uppercase text-lg leading-none">{folderNote.name}</h2>
              <p className="mt-2 font-body text-[12px] text-ink/70">{folderNote.note}</p>
              {FOLDER_DOCS[folderNote.name] && (
                <button
                  onClick={() => {
                    const title = folderNote.name.charAt(0).toUpperCase() + folderNote.name.slice(1);
                    openDoc(title, FOLDER_DOCS[folderNote.name]);
                  }}
                  className="mt-3 inline-flex items-center gap-1.5 border border-ink px-2.5 py-1 font-pixel text-[11px] text-ink hover:bg-voltage"
                >
                  View md <ArrowUpRight size={12} className="text-ink/70" />
                </button>
              )}
              <p className="mt-2 font-mono text-[10px] text-ink/45">Double-click to open the app.</p>
            </div>
          ) : (
            <p className="font-mono text-[11px] text-ink/45">Select a file to preview.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function PdfPreview({ src }: { src: string }) {
  return (
    <div className="flex h-full flex-col">
      <div className="mb-2 flex gap-2 font-pixel text-[10px]">
        <a href={src} target="_blank" rel="noreferrer" className="border border-ink px-2 py-0.5 hover:bg-voltage">Open ↗</a>
        <a href={src} download className="border border-ink px-2 py-0.5 hover:bg-voltage">Download</a>
      </div>
      <object data={`${src}#toolbar=1&view=FitH`} type="application/pdf" className="min-h-[260px] flex-1 bg-white" aria-label="PDF preview">
        <div className="p-3 text-[12px]">
          Can&apos;t display inline.{" "}
          <a href={src} target="_blank" rel="noreferrer" className="underline">Open in a new tab ↗</a>
        </div>
      </object>
    </div>
  );
}

// ── Views ─────────────────────────────────────────────────────

function IconView({
  items,
  selected,
  folderName,
  onLaunch,
  onPickFolder,
  onPickFile,
}: {
  items: Node[];
  selected: FileNode | null;
  folderName: string | null;
  onLaunch: (f: FolderNode) => void;
  onPickFolder: (f: FolderNode) => void;
  onPickFile: (f: FileNode) => void;
}) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(84px,1fr))] gap-x-2 gap-y-4 p-4">
      {items.map((node) => {
        const isSel =
          node.type === "file" ? selected === node : folderName === node.name && !selected;
        return (
          <button
            key={node.name}
            onClick={() => (node.type === "folder" ? onPickFolder(node) : onPickFile(node))}
            onDoubleClick={() => (node.type === "folder" ? onLaunch(node) : undefined)}
            className="flex flex-col items-center gap-1 text-center"
            title={node.type === "folder" ? `Double-click to open ${node.name}` : node.name}
          >
            <span className={`flex h-12 w-14 items-center justify-center ${isSel ? "bg-voltage/40" : ""}`}>
              {node.type === "folder" ? <FolderGlyph size={40} /> : <FileGlyph kind={node.kind} size={30} />}
            </span>
            <span className={`px-1 font-pixel text-[11px] leading-tight ${isSel ? "bg-voltage text-ink" : "text-ink"}`}>
              {node.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function ListView({
  root,
  selected,
  folderName,
  onPickFolder,
  onPickFile,
  onLaunch,
}: {
  root: Node[];
  selected: FileNode | null;
  folderName: string | null;
  onPickFolder: (f: FolderNode) => void;
  onPickFile: (f: FileNode) => void;
  onLaunch: (f: FolderNode) => void;
}) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({ about: true });
  return (
    <div className="py-1 font-body text-[13px]">
      {root.map((node) =>
        node.type === "folder" ? (
          <div key={node.name}>
            <button
              onClick={() => {
                setExpanded((e) => ({ ...e, [node.name]: !e[node.name] }));
                onPickFolder(node);
              }}
              onDoubleClick={() => onLaunch(node)}
              className={`flex w-full items-center gap-1 px-2 py-1 text-left hover:bg-ink/5 ${
                folderName === node.name && !selected ? "bg-voltage/40" : ""
              }`}
              title={`Double-click to open ${node.name}`}
            >
              <ChevronRight size={12} className={`shrink-0 text-ink/50 transition-transform ${expanded[node.name] ? "rotate-90" : ""}`} />
              <FolderGlyph size={16} open={!!expanded[node.name]} />
              <span className="truncate">{node.name}</span>
            </button>
            {expanded[node.name] &&
              node.children.map((child) => (
                <button
                  key={child.name}
                  onClick={() => onPickFile(child)}
                  className={`flex w-full items-center gap-1.5 py-[3px] pl-8 pr-2 text-left hover:bg-ink/5 ${
                    selected === child ? "bg-voltage/50" : ""
                  }`}
                >
                  <FileGlyph kind={child.kind} />
                  <span className="truncate text-ink/85">{child.name}</span>
                </button>
              ))}
          </div>
        ) : (
          <button
            key={node.name}
            onClick={() => onPickFile(node)}
            className={`flex w-full items-center gap-1.5 py-1 pl-3 pr-2 text-left hover:bg-ink/5 ${
              selected === node ? "bg-voltage/50" : ""
            }`}
          >
            <FileGlyph kind={node.kind} />
            <span className="truncate text-ink/85">{node.name}</span>
          </button>
        )
      )}
    </div>
  );
}

function ColumnView({
  root,
  path,
  selected,
  onSetPath,
  onPickFolder,
  onPickFile,
  onLaunch,
}: {
  root: Node[];
  path: string[];
  selected: FileNode | null;
  onSetPath: (p: string[]) => void;
  onPickFolder: (f: FolderNode) => void;
  onPickFile: (f: FileNode) => void;
  onLaunch: (f: FolderNode) => void;
}) {
  const columns: Node[][] = [root];
  for (let i = 0; i < path.length; i++) columns.push(childrenAt(root, path.slice(0, i + 1)));

  return (
    <div className="flex h-full">
      {columns.map((items, col) => (
        <div key={col} className="min-w-[140px] flex-1 overflow-auto border-r border-ink/25 py-1 font-body text-[12px]">
          {items.map((node) => {
            const active = node.type === "folder" ? path[col] === node.name : selected === node;
            return (
              <button
                key={node.name}
                onClick={() =>
                  node.type === "folder"
                    ? (onSetPath([...path.slice(0, col), node.name]), onPickFolder(node))
                    : onPickFile(node)
                }
                onDoubleClick={() => node.type === "folder" && onLaunch(node)}
                className={`flex w-full items-center gap-1.5 px-2 py-1 text-left ${
                  active ? "bg-voltage/50" : "hover:bg-ink/5"
                }`}
              >
                {node.type === "folder" ? <FolderGlyph size={14} /> : <FileGlyph kind={node.kind} size={12} />}
                <span className="truncate text-ink/85">{node.name}</span>
                {node.type === "folder" && <ChevronRight size={11} className="ml-auto shrink-0 text-ink/40" />}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
