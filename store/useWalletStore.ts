import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import { WatchlistWallet } from '@/types/supabase';

interface WalletState {
  watchlist: WatchlistWallet[];
  fetchWatchlist: () => Promise<void>;
  addWallet: (address: string, label: string) => Promise<void>;
  removeWallet: (address: string) => Promise<void>;
}

export const useWalletStore = create<WalletState>((set) => ({
  watchlist: [],
  fetchWatchlist: async () => {
    try {
      const { data, error } = await supabase
        .from('watchlist')
        .select('*')
        .order('added_at', { ascending: false });

      if (error) {
        console.error('Error fetching watchlist:', JSON.stringify(error, null, 2));
        return;
      }

      if (data) {
        set({ watchlist: data as WatchlistWallet[] });
      }
    } catch (err) {
      console.error('Unexpected error in fetchWatchlist:', err);
    }
  },
  addWallet: async (address: string, label: string) => {
    try {
      const { data, error } = await supabase
        .from('watchlist')
        .insert([{ address, label }])
        .select()
        .single();

      if (error) {
        console.error('Error adding wallet:', error);
        throw error;
      }

      if (data) {
        set((state) => ({ watchlist: [data as WatchlistWallet, ...state.watchlist] }));
      }
    } catch (err) {
      console.error('Unexpected error in addWallet:', err);
      throw err;
    }
  },
  removeWallet: async (address: string) => {
    try {
      const { error } = await supabase
        .from('watchlist')
        .delete()
        .eq('address', address);

      if (error) {
        console.error('Error deleting wallet:', error);
        return;
      }

      set((state) => ({
        watchlist: state.watchlist.filter((w) => w.address !== address),
      }));
    } catch (err) {
      console.error('Unexpected error in removeWallet:', err);
    }
  },
}));
