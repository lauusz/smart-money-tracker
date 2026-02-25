'use client';

import { useEffect, useState } from 'react';
import { useWalletStore } from '@/store/useWalletStore';
import { useRouter } from 'next/navigation';
import { Plus, Trash2 } from 'lucide-react';

export default function WatchlistPage() {
  const { watchlist, fetchWatchlist, addWallet, removeWallet } = useWalletStore();
  const [address, setAddress] = useState('');
  const [label, setLabel] = useState('');
  const router = useRouter();

  useEffect(() => {
    fetchWatchlist();
  }, [fetchWatchlist]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (address && label) {
      try {
        await addWallet(address, label);
        setAddress('');
        setLabel('');
      } catch (error) {
        console.error('Failed to add wallet:', error);
        alert('Failed to add wallet. Check console for details.');
      }
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <header>
        <h1 className="text-3xl font-bold">Watchlist</h1>
        <p className="text-zinc-500 mt-1">Manage and monitor your smart money wallets</p>
      </header>

      <form onSubmit={handleAdd} className="flex gap-4 p-6 bg-zinc-900/50 rounded-xl border border-zinc-800 backdrop-blur-sm">
        <div className="flex-1 space-y-1">
          <label className="text-xs font-semibold text-zinc-500 uppercase ml-1">Wallet Address</label>
          <input
            type="text"
            placeholder="e.g. 7Y3z...8x9p"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full bg-black border border-zinc-800 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500/50 font-mono transition-all"
          />
        </div>
        <div className="w-64 space-y-1">
          <label className="text-xs font-semibold text-zinc-500 uppercase ml-1">Label</label>
          <input
            type="text"
            placeholder="e.g. Smart Money #1"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="w-full bg-black border border-zinc-800 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500/50 transition-all"
          />
        </div>
        <div className="flex items-end pb-0.5">
          <button
            type="submit"
            className="bg-yellow-500 hover:bg-yellow-400 text-black h-[50px] px-6 rounded-lg font-bold flex items-center gap-2 transition-all active:scale-95"
          >
            <Plus size={20} />
            Add
          </button>
        </div>
      </form>

      <div className="bg-zinc-900/30 rounded-xl border border-zinc-800 overflow-hidden backdrop-blur-sm">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/80">
              <th className="p-4 font-semibold text-zinc-400 text-sm uppercase tracking-wider">Label</th>
              <th className="p-4 font-semibold text-zinc-400 text-sm uppercase tracking-wider">Address</th>
              <th className="p-4 font-semibold text-zinc-400 text-sm uppercase tracking-wider text-right">Added At</th>
              <th className="p-4 font-semibold text-zinc-400 text-sm uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {watchlist.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-12 text-center text-zinc-600">
                  No wallets in your watchlist yet. Add one above to start tracking.
                </td>
              </tr>
            ) : (
              watchlist.map((wallet) => (
                <tr
                  key={wallet.id}
                  className="border-b border-zinc-800 hover:bg-zinc-800/30 cursor-pointer transition-colors group"
                  onClick={() => router.push(`/wallet/${wallet.address}`)}
                >
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
                      <span className="font-bold text-zinc-200">{wallet.label}</span>
                    </div>
                  </td>
                  <td className="p-4 font-mono text-zinc-400 text-sm">{wallet.address}</td>
                  <td className="p-4 text-right text-zinc-500 font-mono text-sm">
                    {new Date(wallet.added_at).toLocaleDateString()}
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeWallet(wallet.address);
                      }}
                      className="p-2 text-zinc-600 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
