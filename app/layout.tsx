import type { Metadata, Viewport } from "next";
import { Fraunces, Inter, Noto_Sans_Malayalam } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap", axes: ["SOFT", "WONK"] });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const malayalam = Noto_Sans_Malayalam({ subsets: ["malayalam"], variable: "--font-malayalam", display: "swap", weight: ["400", "600", "700"] });

export const metadata: Metadata = {
  title: "Restaurant websites, built to be used",
  description: "A restaurant website with an owner console: menu, hours, photos and bookings the owner controls himself.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0e5c4a",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${fraunces.variable} ${inter.variable} ${malayalam.variable}`} style={{ ["--font-ml" as string]: "var(--font-malayalam), var(--font-inter), sans-serif" }}>
        {children}
      </body>
    </html>
  );
}
