import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Barak Group LLC — New Hire Forms",
  description: "New hire onboarding forms."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="light" />
        <meta name="supported-color-schemes" content="light" />
        <meta name="darkreader-lock" content="" />
      </head>
      <body suppressHydrationWarning className="onboardingBody">{children}</body>
    </html>
  );
}
