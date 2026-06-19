import type { Metadata } from "next";
import { Anton, Archivo, JetBrains_Mono, Pixelify_Sans } from "next/font/google";
import "./globals.css";
import { getContent } from "@/lib/content-store";

// Override with NEXT_PUBLIC_SITE_URL in deployment; used to resolve OG URLs.
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://niteshgautam.com.np";

const anton = Anton({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-display",
  display: "swap",
});

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

// niteshOS chrome face - bitmap/pixel font for menu bar, title bars, buttons.
const pixelify = Pixelify_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-pixel",
  display: "swap",
});

const TITLE = "niteshOS";

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getContent();
  return {
    metadataBase: new URL(SITE_URL),
    title: TITLE,
    description: profile.bio,
    keywords: ["Machine Learning", "NLP", "Computer Vision", "AI Research", "MLOps"],
    authors: [{ name: profile.name }],
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      url: "/",
      siteName: TITLE,
      title: `${profile.name} - ${profile.role}`,
      description: profile.bio,
      locale: "en_US",
    },
    twitter: {
      card: "summary",
      title: `${profile.name} - ${profile.role}`,
      description: profile.bio,
    },
  };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${anton.variable} ${archivo.variable} ${jetbrainsMono.variable} ${pixelify.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
