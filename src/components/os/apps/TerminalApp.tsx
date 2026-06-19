"use client";

import { useEffect, useRef, useState } from "react";
import { useContent } from "@/components/ContentProvider";
import { buildRoot, getNode, resolvePath, sortEntries, type VDir } from "@/lib/vfs";
import { useOS } from "../os-context";

// ─────────────────────────────────────────────────────────────
// A real (small) shell over a virtual filesystem that mirrors the
// Finder content tree. cd / ls / pwd / cat / tree navigate the real
// docs; mkdir / touch / rm are session-only (reset on reload).
// ─────────────────────────────────────────────────────────────

type Tone = "out" | "cmd" | "err" | "accent" | "dim";
interface Line {
  text: string;
  tone?: Tone;
}

const toneClass: Record<Tone, string> = {
  out: "text-bone/85",
  cmd: "text-bone",
  err: "text-[#ff8a7a]",
  accent: "text-voltage",
  dim: "text-bone/45",
};

const promptStr = (cwd: string[]) =>
  `nitesh@niteshOS ${cwd.length ? "~/" + cwd.join("/") : "~"} %`;

const BANNER: Line[] = [{ text: "niteshOS shell - type `help`.", tone: "dim" }];

const COMMANDS = [
  "help", "ls", "cd", "pwd", "cat", "tree", "mkdir", "touch", "rm",
  "open", "whoami", "skills", "contact", "date", "echo", "clear",
];

function commonPrefix(arr: string[]): string {
  if (!arr.length) return "";
  let p = arr[0];
  for (const s of arr) while (!s.startsWith(p)) p = p.slice(0, -1);
  return p;
}

export default function TerminalApp() {
  const { profile, socials, skills } = useContent();
  const { openApp } = useOS();
  const [root, setRoot] = useState<VDir>(() => buildRoot());
  const [cwd, setCwd] = useState<string[]>([]);
  const [lines, setLines] = useState<Line[]>(BANNER);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState<number | null>(null);

  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [lines]);

  function run(raw: string): Line[] | "clear" {
    const parts = raw.trim().split(/\s+/);
    const name = parts[0] ?? "";
    const arg = parts[1] ?? "";

    switch (name) {
      case "":
        return [];
      case "help":
        return [
          { text: "filesystem:" },
          { text: "  ls [path]      list directory" },
          { text: "  cd <path>      change directory (.. and / work)" },
          { text: "  pwd            print working directory" },
          { text: "  cat <file>     print a document" },
          { text: "  tree           show the tree from here" },
          { text: "  mkdir <name>   make a folder (session only)" },
          { text: "  touch <name>   make a file (session only)" },
          { text: "  rm <name>      remove (session only)" },
          { text: "info:" },
          { text: "  whoami · skills · contact · date · echo · open <app> · clear" },
        ];
      case "pwd":
        return [{ text: "/" + cwd.join("/") }];
      case "ls": {
        const node = getNode(root, arg ? resolvePath(cwd, arg) : cwd);
        if (!node) return [{ text: `ls: ${arg}: No such file or directory`, tone: "err" }];
        if (node.type === "file") return [{ text: node.name }];
        const entries = sortEntries(node);
        if (!entries.length) return [{ text: "(empty)", tone: "dim" }];
        return [
          {
            text: entries.map((e) => (e.type === "dir" ? e.name + "/" : e.name)).join("   "),
            tone: "accent",
          },
        ];
      }
      case "cd": {
        if (!arg || arg === "~" || arg === "/") {
          setCwd([]);
          return [];
        }
        const target = resolvePath(cwd, arg);
        const node = getNode(root, target);
        if (!node) return [{ text: `cd: ${arg}: No such file or directory`, tone: "err" }];
        if (node.type !== "dir") return [{ text: `cd: ${arg}: Not a directory`, tone: "err" }];
        setCwd(target);
        return [];
      }
      case "cat": {
        if (!arg) return [{ text: "cat: missing operand", tone: "err" }];
        const node = getNode(root, resolvePath(cwd, arg));
        if (!node) return [{ text: `cat: ${arg}: No such file or directory`, tone: "err" }];
        if (node.type === "dir") return [{ text: `cat: ${arg}: Is a directory`, tone: "err" }];
        if (node.content === null)
          return [{ text: "(binary file - open the Résumé app to read it)", tone: "dim" }];
        return node.content.split("\n").map((t) => ({ text: t }));
      }
      case "tree": {
        const here = getNode(root, cwd);
        if (here?.type !== "dir") return [];
        const out: Line[] = [];
        const walk = (d: VDir, prefix: string) => {
          const entries = sortEntries(d);
          entries.forEach((e, i) => {
            const last = i === entries.length - 1;
            out.push({
              text: prefix + (last ? "└─ " : "├─ ") + (e.type === "dir" ? e.name + "/" : e.name),
              tone: e.type === "dir" ? "accent" : "out",
            });
            if (e.type === "dir") walk(e, prefix + (last ? "   " : "│  "));
          });
        };
        walk(here, "");
        return out.length ? out : [{ text: "(empty)", tone: "dim" }];
      }
      case "mkdir":
      case "touch": {
        if (!arg) return [{ text: `${name}: missing operand`, tone: "err" }];
        const next = structuredClone(root);
        const dir = getNode(next, cwd) as VDir;
        if (dir.children[arg]) return [{ text: `${name}: ${arg}: File exists`, tone: "err" }];
        dir.children[arg] =
          name === "mkdir"
            ? { type: "dir", name: arg, children: {} }
            : { type: "file", name: arg, content: "" };
        setRoot(next);
        return [];
      }
      case "rm": {
        if (!arg) return [{ text: "rm: missing operand", tone: "err" }];
        const target = resolvePath(cwd, arg);
        const leaf = target[target.length - 1];
        const next = structuredClone(root);
        const parent = getNode(next, target.slice(0, -1));
        if (parent?.type !== "dir" || !leaf || !parent.children[leaf])
          return [{ text: `rm: ${arg}: No such file or directory`, tone: "err" }];
        delete parent.children[leaf];
        setRoot(next);
        return [];
      }
      case "open":
        if (!arg) return [{ text: "open: which app? e.g. `open finder`", tone: "err" }];
        openApp(arg.toLowerCase());
        return [{ text: `opening ${arg}…`, tone: "dim" }];
      case "whoami":
        return [{ text: profile.name, tone: "accent" }];
      case "skills":
        return [{ text: skills.join(", ") }];
      case "contact":
        return [
          { text: profile.email, tone: "accent" },
          { text: socials.github },
          { text: socials.linkedin },
        ];
      case "date":
        return [{ text: new Date().toString() }];
      case "echo":
        return [{ text: parts.slice(1).join(" ") }];
      case "clear":
        return "clear";
      // hidden - not listed in help
      case "whoisthebest":
        return [
          { text: "shruti ♥", tone: "accent" },
          { text: "the best part of every build.", tone: "dim" },
        ];
      // easter eggs
      case "sudo":
        return [{ text: "user is not in the sudoers file. This incident will be reported.", tone: "err" }];
      case "coffee":
        return [{ text: "☕ brewing… done.", tone: "accent" }];
      default:
        return [{ text: `zsh: command not found: ${name}`, tone: "err" }];
    }
  }

  const submit = () => {
    const raw = input;
    const echo: Line = { text: `${promptStr(cwd)} ${raw}`, tone: "cmd" };
    const result = run(raw);
    if (result === "clear") setLines([]);
    else setLines((l) => [...l, echo, ...result]);
    if (raw.trim()) setHistory((h) => [...h, raw]);
    setHistIdx(null);
    setInput("");
  };

  const complete = () => {
    const parts = input.split(/\s+/);
    const token = parts[parts.length - 1];
    const setLast = (val: string) => {
      parts[parts.length - 1] = val;
      setInput(parts.join(" "));
    };
    const showOptions = (names: string[]) =>
      setLines((l) => [
        ...l,
        { text: `${promptStr(cwd)} ${input}`, tone: "cmd" },
        { text: names.join("   "), tone: "accent" },
      ]);

    // First token → complete a command name.
    if (parts.length === 1) {
      const matches = COMMANDS.filter((c) => c.startsWith(token));
      if (matches.length === 1) setLast(matches[0]);
      else if (matches.length > 1) {
        const cp = commonPrefix(matches);
        if (cp.length > token.length) setLast(cp);
        showOptions(matches);
      }
      return;
    }

    // Argument → complete a path against the filesystem.
    const slash = token.lastIndexOf("/");
    const dirPart = slash >= 0 ? token.slice(0, slash + 1) : "";
    const base = slash >= 0 ? token.slice(slash + 1) : token;
    const dir = getNode(root, resolvePath(cwd, dirPart || "."));
    if (dir?.type !== "dir") return;
    const entries = sortEntries(dir).filter((en) => en.name.startsWith(base));
    if (entries.length === 1) {
      const e0 = entries[0];
      setLast(dirPart + e0.name + (e0.type === "dir" ? "/" : ""));
    } else if (entries.length > 1) {
      const cp = commonPrefix(entries.map((en) => en.name));
      if (cp.length > base.length) setLast(dirPart + cp);
      showOptions(entries.map((en) => (en.type === "dir" ? en.name + "/" : en.name)));
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Tab") {
      e.preventDefault();
      complete();
    } else if (e.key === "Enter") {
      submit();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!history.length) return;
      const idx = histIdx === null ? history.length - 1 : Math.max(0, histIdx - 1);
      setHistIdx(idx);
      setInput(history[idx]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (histIdx === null) return;
      const idx = histIdx + 1;
      if (idx >= history.length) {
        setHistIdx(null);
        setInput("");
      } else {
        setHistIdx(idx);
        setInput(history[idx]);
      }
    }
  };

  return (
    <div
      className="h-full overflow-auto bg-ink p-3 font-mono text-[12.5px] leading-relaxed"
      onClick={() => inputRef.current?.focus()}
    >
      {lines.map((l, i) => (
        <div key={i} className={`whitespace-pre-wrap break-words ${toneClass[l.tone ?? "out"]}`}>
          {l.text}
        </div>
      ))}

      {/* Live input line */}
      <div className="flex items-center gap-2">
        <span className="shrink-0 text-voltage select-none">{promptStr(cwd)}</span>
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          autoFocus
          spellCheck={false}
          autoComplete="off"
          aria-label="Terminal input"
          className="min-w-0 flex-1 border-0 bg-transparent text-bone caret-voltage outline-none focus:outline-none focus-visible:outline-none"
        />
      </div>
      <div ref={endRef} />
    </div>
  );
}
