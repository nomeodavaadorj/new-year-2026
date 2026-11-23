import type { Metadata, Viewport } from "next";
import { Cinzel, Pinyon_Script } from "next/font/google";
import "./globals.css";

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400", "600", "700", "900"],
  variable: "--font-cinzel",
});

const pinyonScript = Pinyon_Script({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-script",
});

export const metadata: Metadata = {
  title: "NUIT ROUGE • The Grand Gala 2026",
  description: "An exclusive evening of glamour, theater, and celebration. Counting down to Nuit Rouge.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`h-full bg-[#0c0106] text-[#f5ead6] ${cinzel.variable} ${pinyonScript.variable}`}
      suppressHydrationWarning
    >
      <body
        className="min-h-full flex flex-col antialiased selection:bg-[#7c0d1e] selection:text-[#fde68a]"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}