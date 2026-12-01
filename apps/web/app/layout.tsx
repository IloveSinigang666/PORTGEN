import type { Metadata } from "next";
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
    <html lang="en">
      <body className="min-h-dvh bg-ink-950 font-sans text-neutral-100 antialiased">
        {children}
      </body>
    </html>
  );
}
