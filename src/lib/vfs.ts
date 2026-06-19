// ─────────────────────────────────────────────────────────────
// Virtual filesystem for the Terminal - built from the same src/content
// *.md files as Finder, so `cd`/`ls`/`cat` navigate the real content.
// Writes (mkdir/touch/rm) are session-only (held in React state).
// ─────────────────────────────────────────────────────────────

export interface VFile {
  type: "file";
  name: string;
  content: string | null; // null = binary (e.g. resume.pdf)
}
export interface VDir {
  type: "dir";
  name: string;
  children: Record<string, VNode>;
}
export type VNode = VFile | VDir;

export function buildRoot(): VDir {
  const ctx = (
    require as unknown as {
      context(path: string, deep?: boolean, filter?: RegExp): WebpackRequireContext;
    }
  ).context("../content", true, /\.md$/);

  const root: VDir = { type: "dir", name: "", children: {} };

  for (const key of ctx.keys()) {
    const rel = key.replace(/^\.\//, ""); // e.g. "projects/prixa.md"
    const text = ctx(key).default;
    const parts = rel.split("/");
    let dir = root;
    for (let i = 0; i < parts.length - 1; i++) {
      const seg = parts[i];
      if (!dir.children[seg]) dir.children[seg] = { type: "dir", name: seg, children: {} };
      dir = dir.children[seg] as VDir;
    }
    const fname = parts[parts.length - 1];
    dir.children[fname] = { type: "file", name: fname, content: text };
  }

  // Résumé is binary; show it but cat reports it as binary.
  root.children["resume.pdf"] = { type: "file", name: "resume.pdf", content: null };
  return root;
}

export function getNode(root: VDir, path: string[]): VNode | null {
  let node: VNode = root;
  for (const seg of path) {
    if (node.type !== "dir") return null;
    const next: VNode | undefined = node.children[seg];
    if (!next) return null;
    node = next;
  }
  return node;
}

// Resolve an arg (absolute or relative, supports . and ..) against cwd.
export function resolvePath(cwd: string[], arg: string): string[] {
  const out = arg.startsWith("/") ? [] : [...cwd];
  for (const s of arg.split("/")) {
    if (s === "" || s === ".") continue;
    if (s === "..") out.pop();
    else out.push(s);
  }
  return out;
}

export function sortEntries(dir: VDir): VNode[] {
  return Object.values(dir.children).sort((a, b) => {
    if (a.type !== b.type) return a.type === "dir" ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
}
