import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], display: "swap" });

const appUrl = process.env.APP_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "VerySimpleProfit.com: Solusi Trading Otomatis Tanpa Ribet",
    template: "%s | VerySimpleProfit.com",
  },
  description:
    "Sewa Expert Advisor MT4/MT5 per bulan atau ikuti copytrade Very Simple Profit di broker resmi. Sistem trading otomatis 24 jam, tanpa perlu analisa sendiri.",
  openGraph: { type: "website", locale: "id_ID", siteName: "VerySimpleProfit.com" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1e3a8a",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={inter.className}>
      <body>{children}</body>
    </html>
  );
}
