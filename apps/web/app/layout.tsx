import type { Metadata } from "next";
import { THEME_BOOTSTRAP } from "@/lib/theme";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Portfolio Generator",
    template: "%s · Portfolio Generator",
  },
  description:
    "Build, animate and export a personal portfolio. Edit sections, themes and motion, then export a single HTML file or a React project.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // suppressHydrationWarning: the theme bootstrap sets data-theme before
    // React hydrates (that's its whole job — no flash of the wrong theme).
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP }} />
      </head>
      <body className="min-h-dvh bg-surface font-sans text-fg antialiased">
        {children}
      </body>
    </html>
  );
}
