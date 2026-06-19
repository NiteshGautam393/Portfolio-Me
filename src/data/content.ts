// ─────────────────────────────────────────────────────────────
// EDIT THIS FILE TO CUSTOMIZE YOUR PORTFOLIO
// All content lives here - change strings, swap data, done.
// ─────────────────────────────────────────────────────────────

export const profile = {
  name: "Nitesh Gautam",
  role: "AI/ML Engineer & Researcher",
  tagline: "building production ML systems and applied research in Nepal",
  bio: "I'm an AI/ML engineer and researcher based in Nepal, working at the intersection of production ML systems and applied research. My work spans computer vision, NLP, and multi-agent AI - from identity verification platforms serving banks and financial institutions to agentic workflows and spatiotemporal forecasting research.",
  email: "niteshgautam1@yahoo.com",
  photo: "/profile.jpeg",
  resumeUrl: "/resume.pdf",
};

export const socials = {
  github: "https://github.com/NiteshGautam393",
  linkedin: "https://www.linkedin.com/in/nitesh-gautam-50072a275/",
  medium: "https://medium.com/@niteshgautam393",
};

export const skills = [
  "Python",
  "PyTorch",
  "TensorFlow",
  "HuggingFace",
  "Transformers",
  "Computer Vision",
  "NLP",
  "LangGraph",
  "MCP",
  "RAG Systems",
  "Multi-Agent Orchestration",
  "FastAPI",
  "Docker",
  "GitHub Actions",
  "MLOps",
  "MongoDB",
  "PostgreSQL",
];

export const education = [
  {
    id: "be",
    short: "BE",
    degree: "BE in Computer Engineering",
    institution: "Kathmandu Engineering College, Tribhuvan University",
    location: "Kathmandu, Nepal",
    dates: "2019 - 2024",
    details: [
      "Relevant Coursework: Algorithms, Linear Algebra, Probability & Statistics, Machine Learning, Numerical Methods",
    ],
  },
];

export const experience = [
  {
    id: "thirdfactor",
    short: "Prixa",
    role: "AI/ML Engineer I",
    company: "ThirdFactor AI",
    location: "Nepal",
    dates: "Jan 2026 - Present",
    bullets: [
      "Contributing to Prixa's production KYC/identity verification platform serving banks, financial institutions, and ISPs - building OCR (English and Nepali, digital and handwritten), passive liveness detection, and document forgery detection using PyTorch, Ultralytics, HuggingFace, OpenCV, and FastAPI.",
      "Driving facial age estimation research: Bayesian ConvNeXt with MC Dropout for calibrated per-sample uncertainty quantification, targeting IEEE Transactions on Biometrics, Behavior, and Identity Science (T-BIOM).",
      "Built multi-agent AI workflows using LangGraph, MCP, and Python to automate insurance renewal and quoting for a client - currently in testing ahead of deployment.",
    ],
  },
  {
    id: "tu-lecturer",
    short: "TU",
    role: "Lecturer - Bachelor of Engineering",
    company: "Tribhuvan University",
    location: "Part-time · Nepal",
    dates: "Jun 2026 - Present",
    bullets: [
      "Lecturer for Analysis of Algorithms, a new addition to Tribhuvan University's engineering curriculum.",
    ],
  },
  {
    id: "diyalo",
    short: "Diyalo",
    role: "ML/Backend Engineer",
    company: "Diyalo Technologies",
    location: "Nepal",
    dates: "Jun 2025 - Nov 2025",
    bullets: [
      "Built an agentic ticket reservation system using LangGraph and MCP for BusSewa, a bus ticketing platform serving thousands of daily bookings - enabling natural-language itinerary input with end-to-end route lookup, seat selection, and payment.",
      "Designed and developed FastAPI backend services for BusSewa, contributing to core API architecture powering daily ticketing operations at scale.",
    ],
  },
  {
    id: "jumbo",
    short: "Jumbo",
    role: "Co-Founder",
    company: "Jumbo Eco Vehicles",
    location: "Nepal",
    dates: "2019 - 2025",
    bullets: [
      "Co-founded one of Nepal's early electric two-wheeler ventures during the first year of my bachelor's, scaling the business over six years before handing it over to new ownership in 2025.",
      "Contributed to Nepal's broader EV transition - Nepal has since become the world's second-largest EV market by new car sales share (73%).",
    ],
  },
];

// ─────────────────────────────────────────────────────────────
// VARIANT CONTENT
// academicContent  → academic.niteshgautam.com.np
// industryContent  → industry.niteshgautam.com.np
// ─────────────────────────────────────────────────────────────

export const academicContent = {
  bio: "I'm an AI/ML researcher based in Nepal, working on problems at the intersection of computer vision, probabilistic deep learning, and geospatial forecasting. My research focuses on uncertainty quantification in vision systems and multi-scale spatiotemporal modeling - domains where calibrated predictions matter more than raw accuracy. Current work includes ordinal uncertainty-aware facial age estimation (Bayesian ConvNeXt with progressive domain alignment, targeting IEEE T-BIOM) and multi-horizon soil moisture forecasting for drought detection across Nepal's five physiographic zones (Encoder-Decoder ConvLSTM). I'm particularly interested in how calibration enables deployment-time deferral in high-stakes settings, and how ML systems can be made to fail gracefully under distribution shift.",
};

export const industryContent = {
  bio: "I'm an AI/ML engineer based in Nepal, building production systems across computer vision, NLP, and multi-agent AI. Currently at ThirdFactor AI, where I contribute to Prixa - a KYC/identity verification platform serving banks and financial institutions - working on OCR, passive liveness detection, and document forgery detection. I've built agentic AI workflows using LangGraph and MCP, and FastAPI services powering thousands of daily operations. I care about systems that are reliable in production and research that's rigorous enough to publish.",
};

export const featuredProjects = [
  {
    title: "Prixa - KYC & Identity Verification Platform",
    description:
      "Production identity verification system serving banks, financial institutions, and ISPs across Nepal. Contributions include OCR for English and Nepali (digital and handwritten documents), passive liveness detection, document forgery detection, and 1:1/1:N face matching.",
    tags: ["PyTorch", "Ultralytics", "HuggingFace", "OpenCV", "FastAPI"],
    github: null,
    demo: null,
  },
  {
    title: "BusSewa - Agentic Ticket Reservation System",
    description:
      "End-to-end agentic ticketing system for BusSewa, a platform serving thousands of daily bookings. Accepts natural-language itinerary input and handles route lookup, seat selection, and payment through a LangGraph + MCP agent pipeline.",
    tags: ["LangGraph", "MCP", "Python", "FastAPI"],
    github: null,
    demo: null,
  },
  {
    title: "Multi-Horizon Soil Moisture Forecasting - ConvLSTM",
    description:
      "Encoder-Decoder ConvLSTM trained on seven ERA5-Land variables to simultaneously forecast soil moisture at 1, 3, 7, and 14-day horizons across Nepal's five physiographic zones. Achieves NSE above 0.97 at 1-day lead and drought detection F1 above 0.88 across all zones.",
    tags: ["PyTorch", "ConvLSTM", "ERA5-Land", "Geospatial ML"],
    github: null,
    demo: null,
  },
  {
    title: "Bayesian Age Estimation - ConvNeXt with Uncertainty",
    description:
      "Facial age estimation framework producing calibrated per-sample uncertainty alongside every prediction, enabling deployment-time deferral on low-confidence inputs. ConvNeXt-Tiny with MC Dropout under a four-phase progressive curriculum across five benchmarks. MAE 2.76 on Morph-II.",
    tags: ["PyTorch", "ConvNeXt", "Bayesian DL", "Uncertainty Quantification"],
    github: null,
    demo: null,
  },
];

export const otherProjects: {
  title: string;
  description: string;
  tags: string[];
  github: string | null;
  demo: string | null;
}[] = [];

export const publications = [
  {
    year: "2025",
    title: "Beyond Point Estimates: Ordinal Uncertainty-Aware Age Estimation via Bayesian ConvNeXt and Progressive Domain Alignment",
    authors: "Nitesh Gautam",
    venue: "Preprint · Targeting IEEE Transactions on Biometrics, Behavior, and Identity Science (T-BIOM)",
    link: null,
  },
  {
    year: "2025",
    title: "Multi-Horizon Spatiotemporal Soil Moisture Forecasting for Drought Detection Across Nepal's Physiographic Zones Using an Encoder-Decoder ConvLSTM Architecture",
    authors: "Nitesh Gautam",
    venue: "Manuscript Finalized · Targeting Journal Submission",
    link: null,
  },
];

// ─────────────────────────────────────────────────────────────
// SHAPE OF ALL SITE CONTENT
// The values above are the typed defaults / seed. At runtime the site reads
// from an editable store (data/content.json, managed by /nitesh/admin) that is
// merged over these defaults — so the original content is never lost and the
// site renders identically until something is edited. See src/lib/content-store.
// Going forward, edit content through the admin, not this file.
// ─────────────────────────────────────────────────────────────

export interface Profile {
  name: string;
  role: string;
  tagline: string;
  bio: string;
  email: string;
  photo: string;
  resumeUrl: string;
}

export interface Socials {
  github: string;
  linkedin: string;
  medium: string;
}

export interface Education {
  id: string;
  short: string;
  degree: string;
  institution: string;
  location: string;
  dates: string;
  details: string[];
}

export interface Experience {
  id: string;
  short: string;
  role: string;
  company: string;
  location: string;
  dates: string;
  bullets: string[];
}

export interface Project {
  title: string;
  description: string;
  tags: string[];
  github: string | null;
  demo: string | null;
}

export interface Publication {
  year: string;
  title: string;
  authors: string;
  venue: string;
  link: string | null;
}

export interface BioVariant {
  bio: string;
}

export interface SiteContent {
  profile: Profile;
  socials: Socials;
  skills: string[];
  education: Education[];
  experience: Experience[];
  featuredProjects: Project[];
  otherProjects: Project[];
  publications: Publication[];
  academicContent: BioVariant;
  industryContent: BioVariant;
}

// Aggregate of the current hardcoded values — the seed the store is built from
// and the always-present fallback. (Values are unchanged from above.)
export const defaultContent: SiteContent = {
  profile,
  socials,
  skills,
  education,
  experience,
  featuredProjects,
  otherProjects,
  publications,
  academicContent,
  industryContent,
};
