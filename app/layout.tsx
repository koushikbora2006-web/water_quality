import { Suspense } from "react";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { FloatingMenu } from "@/components/dashboard/FloatingMenu";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Water Tank Monitoring",
  description:
    "Smart water tank monitoring dashboard for real-time water levels, motor relay control, water quality, flow analytics, and system alerts.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans">
        <div className="flex-1 pb-24 sm:pb-0">{children}</div>
        <Suspense fallback={null}>
          <FloatingMenu />
        </Suspense>
      </body>
    </html>
  );
}
