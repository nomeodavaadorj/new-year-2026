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
  title: "NUIT ROUGE • UA New Year Party 2026",
  description: "Glamour, music, and good company—see you on the red carpet!",
  icons: {
    icon: "/content/logo.png",
  },
  openGraph: {
    title: "NUIT ROUGE • UA New Year Party 2026",
    description: "Glamour, music, and good company—see you on the red carpet!",
    type: "website",
    images: [
      {
        url: "/content/logo.jpeg",
        width: 1200,
        height: 630,
        alt: "",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "NUIT ROUGE • UA New Year Party 2026",
    description: "Glamour, music, and good company—see you on the red carpet!",
    images: ["/content/logo.png"],
  },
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