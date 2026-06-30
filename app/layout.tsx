import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "New Hire Onboarding Portal",
  description: "A DocuSign-style onboarding flow for new hire paperwork."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
