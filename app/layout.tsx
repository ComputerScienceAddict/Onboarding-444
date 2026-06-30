import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Barak Group Corporation — New Hire Onboarding",
  description:
    "Complete employment application, W-4, I-9, WH-151PS, and direct deposit authorization in one guided flow.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={inter.variable}>
      <head>
        <meta name="color-scheme" content="light" />
        <meta name="supported-color-schemes" content="light" />
        <meta name="darkreader-lock" content="" />
      </head>
      <body suppressHydrationWarning className="onboardingBody">
        {children}
      </body>
    </html>
  );
}
