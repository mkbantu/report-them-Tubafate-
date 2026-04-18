import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });

export const metadata: Metadata = {
  title: "Bamufate — Rwanda Scammer Report Platform",
  description: "Witonde. Tanga raporo y'umunyerere kugirango urinde abandi mu Rwanda. Report scammers to protect others in Rwanda.",
  keywords: ["scammer", "Rwanda", "fraud", "uburiganya", "bamufate", "witonde"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="rw" className={geist.variable}>
      <body className="min-h-screen bg-gray-50 text-gray-800 antialiased flex flex-col">
        {children}
      </body>
    </html>
  );
}
