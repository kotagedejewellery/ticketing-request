import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import "./globals.css";

// Kept in the repository so a production build does not depend on reaching Google Fonts.
const hanken = localFont({
  src: "./fonts/hanken-grotesk-latin.woff2",
  weight: "400 700",
  variable: "--font-hanken",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Internal Request Hub",
  description: "Pusat request dan monitoring internal.",
  icons: {
    icon: "/logo.png",
  },
};

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#000000",
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={`h-full antialiased ${hanken.variable}`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
