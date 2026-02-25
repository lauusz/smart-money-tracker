'use client';

import { useWalletStore } from '@/store/useWalletStore';
import { useEffect } from 'react';
import { Wallet, TrendingUp, ShieldAlert } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const { watchlist, fetchWatchlist } = useWalletStore();

  useEffect(() => {
    fetchWatchlist();
  }, [fetchWatchlist]);

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard Overview</h1>
        <p className="text-zinc-500 mt-1">Real-time insights from your tracked wallets</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-blue-500/10 rounded-xl text-blue-500">
              <Wallet size={24} />
            </div>
            <h3 className="font-bold text-zinc-400 text-sm uppercase tracking-wider">Tracked Wallets</h3>
          </div>
          <p className="text-5xl font-mono font-bold">{watchlist.length}</p>
          <Link href="/watchlist" className="text-sm text-blue-500 hover:text-blue-400 transition-colors mt-6 flex items-center gap-1 font-bold">
            Manage watchlist →
          </Link>
        </div>

        <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-green-500/10 rounded-xl text-green-500">
              <TrendingUp size={24} />
            </div>
            <h3 className="font-bold text-zinc-400 text-sm uppercase tracking-wider">Total Movements</h3>
          </div>
          <p className="text-5xl font-mono font-bold">--</p>
          <p className="text-sm text-zinc-600 mt-6 italic">Aggregated data coming soon</p>
        </div>

        <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-yellow-500/10 rounded-xl text-yellow-500">
              <ShieldAlert size={24} />
            </div>
            <h3 className="font-bold text-zinc-400 text-sm uppercase tracking-wider">Fresh Alerts</h3>
          </div>
          <p className="text-5xl font-mono font-bold">--</p>
          <p className="text-sm text-zinc-600 mt-6 italic">Scanning for fresh transfers...</p>
        </div>
      </div>

      <section className="bg-zinc-900/20 border border-zinc-800 rounded-2xl p-12 text-center">
        <h3 className="text-xl font-bold mb-2">Welcome to Smart Money Tracker</h3>
        <p className="text-zinc-500 max-w-md mx-auto">
          Add Solana wallet addresses to your watchlist to start tracking their movements, DEX swaps, and fresh wallet transfers in real-time.
        </p>
        <Link href="/watchlist">
          <button className="mt-8 px-8 py-3 bg-yellow-500 hover:bg-yellow-400 text-black rounded-xl font-bold transition-all active:scale-95">
            Get Started
          </button>
        </Link>
      </section>
    </div>
  );
}
