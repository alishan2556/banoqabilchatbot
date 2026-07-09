import type { Metadata } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Bano Qabil AI - Your Tech Learning Assistant",
  description:
    "Bano Qabil AI Assistant helps Pakistani youth explore free IT & AI courses, registration, campuses, careers and tech learning - powered by Alkhidmat Bano Qabil.",
  keywords: [
    "Bano Qabil",
    "AI Assistant",
    "Alkhidmat",
    "Free IT Courses",
    "Pakistan IT Training",
    "AI Learning",
    "Tech Education Pakistan",
  ],
  authors: [{ name: "Alkhidmat Bano Qabil" }],
  icons: {
    icon: "/banoqabil-logo.png",
    apple: "/banoqabil-logo.png",
  },
  openGraph: {
    title: "Bano Qabil AI - Your Tech Learning Assistant",
    description:
      "Explore free IT & AI courses, registration and campuses with the Bano Qabil AI Assistant.",
    siteName: "Bano Qabil AI",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Bano Qabil AI - Your Tech Learning Assistant",
    description:
      "Explore free IT & AI courses, registration and campuses with the Bano Qabil AI Assistant.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
