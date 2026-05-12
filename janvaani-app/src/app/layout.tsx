import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/store/authContext";

export const metadata: Metadata = {
  title: "JANVAANI 2.0 — Smart Governance Ecosystem",
  description: "India's most advanced AI-powered civic governance platform. Submit, track and resolve civic issues with AI assistance.",
  keywords: "civic governance, grievance portal, smart city, AI governance, municipal corporation, India",
  authors: [{ name: "JANVAANI Team" }],
  openGraph: {
    title: "JANVAANI 2.0 — Smart Governance Ecosystem",
    description: "AI-powered civic governance for India's smart cities",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Outfit:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
      </head>
      <body>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
