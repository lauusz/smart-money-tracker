import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { LayoutDashboard, List, Radar } from "lucide-react";
import { Toaster } from "@/components/ui/toast";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Smart Money Tracker",
  description: "Track Solana wallets like a pro",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-black text-white min-h-screen flex`}>
        {/* Sidebar */}
        <aside className="w-64 border-r border-zinc-800 flex flex-col fixed inset-y-0 bg-black">
          <div className="p-6 text-xl font-bold border-b border-zinc-800 flex items-center gap-2">
            <div className="w-8 h-8 bg-yellow-500 rounded-lg flex items-center justify-center text-black">
              $
            </div>
            Smart Money
          </div>
          <nav className="flex-1 p-4 space-y-2">
            <Link href="/" className="flex items-center gap-3 p-3 rounded-lg hover:bg-zinc-900 transition-colors">
              <LayoutDashboard size={20} className="text-zinc-400" />
              <span>Dashboard</span>
            </Link>
            <Link href="/watchlist" className="flex items-center gap-3 p-3 rounded-lg hover:bg-zinc-900 transition-colors">
              <List size={20} className="text-zinc-400" />
              <span>Watchlist</span>
            </Link>
            <Link href="/fresh-radar" className="flex items-center gap-3 p-3 rounded-lg hover:bg-zinc-900 transition-colors">
              <Radar size={20} className="text-zinc-400" />
              <span>Fresh Radar</span>
            </Link>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="ml-64 flex-1 p-8 min-h-screen">
          {children}
        </main>
        <Toaster />
      </body>
    </html>
  );
}
