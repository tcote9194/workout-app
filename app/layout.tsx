import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { ProfileProvider, ProfileSwitch } from "@/components/ProfileProvider";
import { BottomNav } from "@/components/BottomNav";
import Link from "next/link";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Workout Coach",
  description: "Personal full-body workout programming in Mike's style.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Workout",
  },
  icons: {
    apple: "/icons/icon-192.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0f14",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full`}>
      <body className="min-h-full">
        <ProfileProvider>
          <header className="sticky top-0 z-10 border-b border-border bg-bg/90 backdrop-blur">
            <div className="mx-auto flex max-w-md items-center justify-between px-4 py-3">
              <Link href="/" className="text-base font-bold tracking-tight">
                Workout<span className="text-accent">Coach</span>
              </Link>
              <ProfileSwitch />
            </div>
          </header>
          <main className="mx-auto max-w-md px-4 pt-4 safe-bottom">
            {children}
          </main>
          <BottomNav />
        </ProfileProvider>
        <script
          dangerouslySetInnerHTML={{
            __html: `if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){})})}`,
          }}
        />
      </body>
    </html>
  );
}
