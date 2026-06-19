import type { ComponentType } from "react";
import type { LucideIcon } from "lucide-react";
import {
  Folder,
  User,
  Briefcase,
  FolderGit2,
  BookOpen,
  GraduationCap,
  Mail,
  FileText,
  SquareTerminal,
  Info,
  HelpCircle,
} from "lucide-react";
import AboutThisComputer from "@/components/os/apps/AboutThisComputer";
import HelpApp from "@/components/os/apps/HelpApp";
import DocViewer from "@/components/os/apps/DocViewer";
import FinderApp from "@/components/os/apps/FinderApp";
import AboutApp from "@/components/os/apps/AboutApp";
import ExperienceApp from "@/components/os/apps/ExperienceApp";
import EducationApp from "@/components/os/apps/EducationApp";
import ContactApp from "@/components/os/apps/ContactApp";
import ResumeApp from "@/components/os/apps/ResumeApp";
import ProjectsApp from "@/components/os/apps/ProjectsApp";
import PublicationsApp from "@/components/os/apps/PublicationsApp";
import TerminalApp from "@/components/os/apps/TerminalApp";

// ─────────────────────────────────────────────────────────────
// niteshOS app registry - the single source of truth for what apps
// exist. Desktop icons, the File menu, and the apple menu all generate
// from this list. Adding an app later is one entry here.
//
// `Body` is the window content. It's filled in Phase 3 for the apps
// that wrap existing sections; for now most are undefined and the
// desktop renders a "wired in Phase 3" placeholder.
// ─────────────────────────────────────────────────────────────

export interface AppDef {
  id: string;
  title: string;
  icon: LucideIcon;
  defaultSize: { w: number; h: number };
  /** Show as a double-clickable icon on the desktop. */
  showOnDesktop: boolean;
  /** Appears in the File ▸ Open list. */
  inFileMenu: boolean;
  Body?: ComponentType;
}

export const APPS: AppDef[] = [
  { id: "finder", title: "Finder", icon: Folder, defaultSize: { w: 880, h: 560 }, showOnDesktop: true, inFileMenu: true, Body: FinderApp },
  { id: "about", title: "About Me", icon: User, defaultSize: { w: 560, h: 440 }, showOnDesktop: true, inFileMenu: true, Body: AboutApp },
  { id: "experience", title: "Experience", icon: Briefcase, defaultSize: { w: 640, h: 460 }, showOnDesktop: true, inFileMenu: true, Body: ExperienceApp },
  { id: "projects", title: "Projects", icon: FolderGit2, defaultSize: { w: 680, h: 500 }, showOnDesktop: true, inFileMenu: true, Body: ProjectsApp },
  { id: "publications", title: "Publications", icon: BookOpen, defaultSize: { w: 640, h: 480 }, showOnDesktop: true, inFileMenu: true, Body: PublicationsApp },
  { id: "education", title: "Education", icon: GraduationCap, defaultSize: { w: 600, h: 420 }, showOnDesktop: true, inFileMenu: true, Body: EducationApp },
  { id: "contact", title: "Contact", icon: Mail, defaultSize: { w: 540, h: 440 }, showOnDesktop: true, inFileMenu: true, Body: ContactApp },
  { id: "resume", title: "Résumé", icon: FileText, defaultSize: { w: 620, h: 640 }, showOnDesktop: true, inFileMenu: true, Body: ResumeApp },
  { id: "terminal", title: "Terminal", icon: SquareTerminal, defaultSize: { w: 560, h: 380 }, showOnDesktop: true, inFileMenu: true, Body: TerminalApp },
  {
    id: "about-this-computer",
    title: "About This Computer",
    icon: Info,
    defaultSize: { w: 460, h: 320 },
    showOnDesktop: false,
    inFileMenu: false,
    Body: AboutThisComputer,
  },
  {
    id: "help",
    title: "Help",
    icon: HelpCircle,
    defaultSize: { w: 480, h: 420 },
    showOnDesktop: false,
    inFileMenu: false,
    Body: HelpApp,
  },
  {
    id: "document",
    title: "Document",
    icon: FileText,
    defaultSize: { w: 640, h: 540 },
    showOnDesktop: false,
    inFileMenu: false,
    Body: DocViewer,
  },
];

export const getApp = (id: string): AppDef | undefined => APPS.find((a) => a.id === id);

export const desktopApps = (): AppDef[] => APPS.filter((a) => a.showOnDesktop);
export const fileMenuApps = (): AppDef[] => APPS.filter((a) => a.inFileMenu);
