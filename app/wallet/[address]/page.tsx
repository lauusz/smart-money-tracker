'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Copy, ExternalLink, RefreshCcw, Wallet, ArrowUpRight } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";

interface PortfolioItem {
  name: string;
  symbol: string;
  balance: number;
  mintAddress: string;
  imageUrl: string;
  priceUsd: number;
  valueUsd: number;
}

interface Transaction {
  signature: string;
  timestamp: number;
  type: string;
  fee: number;
  tokenIn: { symbol: string; amount: number; mint?: string; from?: string; to?: string } | null;
  tokenOut: { symbol: string; amount: number; mint?: string; from?: string; to?: string } | null;
  source?: string;
  description?: string;
  tradeType?: 'BUY' | 'SELL' | 'SWAP' | null;
}

export default function WalletDetailPage() {
  const params = useParams();
  const address = params.address as string;
  const { addToast } = useToast();
  
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [transfers, setTransfers] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("portfolio");

  const fetchData = async () => {
    setLoading(true);
    try {
      const [portRes, txRes] = await Promise.all([
        fetch(`/api/wallet/${address}/portfolio`),
        fetch(`/api/wallet/${address}/transactions`)
      ]);

      if (portRes.ok) {
        const portData = await portRes.json();
        setPortfolio(Array.isArray(portData) ? portData : []);
      }

      if (txRes.ok) {
        const txData = await txRes.json();
        if (Array.isArray(txData)) {
            // Log for debugging
            console.log("Raw Transactions:", txData);

            // Filter for Transactions (Swaps, AMM interactions)
            const swapTypes = ['SWAP', 'COMPRESSED_NFT_MINT', 'NFT_SALE', 'NFT_BID', 'NFT_CANCEL_BID', 'NFT_LISTING', 'NFT_CANCEL_LISTING', 'NFT_MINT'];
            const swaps = txData.filter((tx: Transaction) => swapTypes.includes(tx.type));
            setTransactions(swaps); 

            // Filter for Transfers (Native SOL or Token transfers)
            // Note: Helius sometimes labels simple transfers as TRANSFER, SOL_TRANSFER, or TOKEN_TRANSFER
            const transferTypes = ['TRANSFER', 'SOL_TRANSFER', 'TOKEN_TRANSFER'];
            const transfersList = txData.filter((tx: Transaction) => transferTypes.includes(tx.type));
            setTransfers(transfersList);
            
            console.log("Filtered Swaps:", swaps.length);
            console.log("Filtered Transfers:", transfersList.length);
        }
      }
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [address]);

  const copyToClipboard = (text: string, label: string = "Address") => {
    navigator.clipboard.writeText(text);
    addToast(`Copied ${label} to clipboard!`, 'success');
  };

  const copyMint = (e: React.MouseEvent, symbol: string, mint?: string) => {
    e.stopPropagation();
    if (mint) {
      copyToClipboard(mint, `${symbol} Mint Address`);
    } else {
        addToast(`Mint address not available for ${symbol}`, 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <div className="w-12 h-12 border-4 border-yellow-500/20 border-t-yellow-500 rounded-full animate-spin" />
        <p className="text-zinc-500 font-mono animate-pulse">Scanning blockchain data...</p>
      </div>
    );
  }

  const solBalance = portfolio.find(p => p.symbol === 'SOL');

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-zinc-500">
            <Wallet size={16} />
            <span className="text-xs font-bold uppercase tracking-widest">Solana Wallet</span>
          </div>
          <div className="flex items-center gap-4">
            <h2 className="text-2xl md:text-3xl font-mono font-bold tracking-tight bg-gradient-to-r from-white to-zinc-500 bg-clip-text text-transparent">
              {address}
            </h2>
            <button 
              onClick={() => copyToClipboard(address)} 
              className="p-2 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all active:scale-90"
              title="Copy Address"
            >
              <Copy size={18} />
            </button>
          </div>
          {solBalance && (
             <div className="flex items-baseline gap-4 mt-2">
                <span className="text-2xl font-bold text-white">${solBalance.valueUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                <span className="text-zinc-500 font-mono">{solBalance.balance.toFixed(4)} SOL</span>
             </div>
          )}
        </div>
        <button 
          onClick={fetchData} 
          className="flex items-center gap-2 px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-sm font-bold hover:bg-zinc-800 transition-all"
        >
          <RefreshCcw size={16} />
          Refresh Data
        </button>
      </header>

      {/* Main Tabs */}
      <Tabs value={activeTab} setActiveTab={setActiveTab} className="w-full space-y-6">
        <TabsList className="bg-zinc-900/50 border border-zinc-800 p-1 rounded-xl h-auto">
          <TabsTrigger value="portfolio" activeTab={activeTab} setActiveTab={setActiveTab} className="px-6 py-2 rounded-lg data-[state=active]:bg-zinc-800">Portfolio</TabsTrigger>
          <TabsTrigger value="transactions" activeTab={activeTab} setActiveTab={setActiveTab} className="px-6 py-2 rounded-lg data-[state=active]:bg-zinc-800">Transactions</TabsTrigger>
          <TabsTrigger value="transfers" activeTab={activeTab} setActiveTab={setActiveTab} className="px-6 py-2 rounded-lg data-[state=active]:bg-zinc-800">Transfers</TabsTrigger>
        </TabsList>

        {/* Tab 1: Portfolio */}
        <TabsContent value="portfolio" activeTab={activeTab}>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/30 backdrop-blur-sm overflow-hidden">
            <Table>
              <TableHeader className="bg-zinc-900/80">
                <TableRow className="border-zinc-800 hover:bg-transparent">
                  <TableHead className="w-[300px]">Asset</TableHead>
                  <TableHead className="text-right">Balance</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="text-right">Value (USD)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {portfolio.map((token) => (
                  <TableRow key={token.mintAddress} className="border-zinc-800 hover:bg-zinc-800/30">
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-3">
                        {token.imageUrl ? (
                           <img src={token.imageUrl} alt={token.symbol} className="w-8 h-8 rounded-full bg-zinc-800 object-cover" />
                        ) : (
                           <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-[10px] font-bold text-zinc-500">
                             {token.symbol.slice(0, 2)}
                           </div>
                        )}
                        <div className="flex flex-col">
                          <div className="flex items-center gap-1.5 group cursor-pointer" onClick={(e) => copyMint(e, token.symbol, token.mintAddress)}>
                             <span className="font-bold text-zinc-200 group-hover:text-yellow-500 transition-colors">{token.name}</span>
                             <Copy size={10} className="text-zinc-600 group-hover:text-yellow-500 opacity-0 group-hover:opacity-100 transition-all" />
                          </div>
                          <span className="text-xs text-zinc-500 font-mono flex items-center gap-1 cursor-pointer hover:text-yellow-500" onClick={(e) => copyMint(e, token.symbol, token.mintAddress)}>
                             {token.symbol}
                          </span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-mono text-zinc-300">
                      {token.balance.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right font-mono text-zinc-400">
                      ${token.priceUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
                    </TableCell>
                    <TableCell className="text-right font-mono font-bold text-zinc-200">
                      ${token.valueUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        {/* Tab 2: Transactions (Swaps) */}
        <TabsContent value="transactions" activeTab={activeTab}>
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/30 backdrop-blur-sm overflow-hidden">
            <Table>
              <TableHeader className="bg-zinc-900/80">
                <TableRow className="border-zinc-800 hover:bg-transparent">
                  <TableHead className="w-[180px]">Time</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead className="text-center w-[120px]">Type</TableHead>
                  <TableHead className="text-right">Tx Hash</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.length === 0 ? (
                    <TableRow>
                        <TableCell colSpan={3} className="h-24 text-center text-zinc-500">No swap transactions found in recent history.</TableCell>
                    </TableRow>
                ) : (
                    transactions.map((tx) => (
                    <TableRow key={tx.signature} className="border-zinc-800 hover:bg-zinc-800/30">
                        <TableCell className="text-zinc-500 font-mono text-xs whitespace-nowrap">
                        {formatDistanceToNow(new Date(tx.timestamp * 1000), { addSuffix: true })}
                        </TableCell>
                        <TableCell>
                        <div className="flex items-center gap-2">
                          <Badge variant="default" className="bg-blue-500/10 text-blue-400 border-blue-500/20">
                            {tx.type}
                          </Badge>
                          <span className="text-xs text-zinc-500">{tx.source}</span>
                        </div>
                        <div className="mt-1 flex items-center gap-3 font-mono text-sm">
                          {tx.tokenOut && (
                            <div className="flex items-center gap-2">
                              <span className="text-red-400">-{tx.tokenOut.amount.toLocaleString()}</span>
                              <button
                                onClick={(e) => copyMint(e, tx.tokenOut!.symbol, tx.tokenOut!.mint)}
                                className="inline-flex items-center gap-1 text-zinc-400 hover:text-yellow-500 transition-colors"
                                title={`Copy ${tx.tokenOut.symbol} Mint`}
                              >
                                {tx.tokenOut.symbol}
                                <Copy size={10} className="opacity-60" />
                              </button>
                            </div>
                          )}
                          <ArrowUpRight size={12} className="text-zinc-600" />
                          {tx.tokenIn && (
                            <div className="flex items-center gap-2">
                              <span className="text-green-400">+{tx.tokenIn.amount.toLocaleString()}</span>
                              <button
                                onClick={(e) => copyMint(e, tx.tokenIn!.symbol, tx.tokenIn!.mint)}
                                className="inline-flex items-center gap-1 text-zinc-400 hover:text-yellow-500 transition-colors"
                                title={`Copy ${tx.tokenIn.symbol} Mint`}
                              >
                                {tx.tokenIn.symbol}
                                <Copy size={10} className="opacity-60" />
                              </button>
                            </div>
                          )}
                        </div>
                        </TableCell>
                        <TableCell className="text-center">
                          {tx.tradeType ? (
                            <Badge
                              className={
                                tx.tradeType === 'BUY'
                                  ? 'bg-green-500/20 text-green-400 font-bold border-green-500/30'
                                  : tx.tradeType === 'SELL'
                                  ? 'bg-red-500/20 text-red-400 font-bold border-red-500/30'
                                  : 'bg-zinc-700/30 text-zinc-300 font-bold border-zinc-600/40'
                              }
                            >
                              {tx.tradeType}
                            </Badge>
                          ) : (
                            <span className="text-zinc-500 text-xs">-</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                        <a
                            href={`https://solscan.io/tx/${tx.signature}`}
                            target="_blank"
                            className="inline-flex items-center gap-1 text-xs font-mono text-zinc-500 hover:text-zinc-300 bg-zinc-900 border border-zinc-800 px-2 py-1 rounded"
                        >
                            {tx.signature.slice(0, 4)}...{tx.signature.slice(-4)}
                            <ExternalLink size={10} />
                        </a>
                        </TableCell>
                    </TableRow>
                    ))
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        {/* Tab 3: Transfers */}
        <TabsContent value="transfers" activeTab={activeTab}>
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/30 backdrop-blur-sm overflow-hidden">
            <Table>
              <TableHeader className="bg-zinc-900/80">
                <TableRow className="border-zinc-800 hover:bg-transparent">
                  <TableHead className="w-[180px]">Time</TableHead>
                  <TableHead>Direction</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead className="text-right">Tx Hash</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transfers.length === 0 ? (
                    <TableRow>
                        <TableCell colSpan={4} className="h-24 text-center text-zinc-500">No transfer history found.</TableCell>
                    </TableRow>
                ) : (
                    transfers.map((tx) => {
                        const isIncoming = tx.tokenIn !== null;
                        const token = isIncoming ? tx.tokenIn : tx.tokenOut;
                        
                        return (
                        <TableRow key={tx.signature} className="border-zinc-800 hover:bg-zinc-800/30">
                            <TableCell className="text-zinc-500 font-mono text-xs whitespace-nowrap">
                                {formatDistanceToNow(new Date(tx.timestamp * 1000), { addSuffix: true })}
                            </TableCell>
                            <TableCell>
                                <div className="flex items-center gap-2">
                                    {isIncoming ? (
                                        <Badge variant="success" className="bg-green-500/10 text-green-400 border-green-500/20">
                                            <ArrowDownLeft size={12} className="mr-1" /> Receive
                                        </Badge>
                                    ) : (
                                        <Badge variant="destructive" className="bg-red-500/10 text-red-400 border-red-500/20">
                                            <ArrowUpRight size={12} className="mr-1" /> Send
                                        </Badge>
                                    )}
                                    <span className="text-xs text-zinc-500 font-mono">
                                        {isIncoming ? `From: ${(token?.from || 'Unknown').slice(0,4)}...` : `To: ${(token?.to || 'Unknown').slice(0,4)}...`}
                                    </span>
                                </div>
                            </TableCell>
                            <TableCell>
                                {token && (
                                    <div className="font-mono text-sm flex items-center gap-2">
                                        <span className={isIncoming ? "text-green-400" : "text-red-400"}>
                                            {token.amount.toLocaleString()}
                                        </span>
                                        <span 
                                            className="text-zinc-400 cursor-pointer hover:text-yellow-500 transition-colors flex items-center gap-1"
                                            onClick={(e) => copyMint(e, token.symbol, token.mint)}
                                        >
                                            {token.symbol}
                                            <Copy size={8} className="opacity-50" />
                                        </span>
                                    </div>
                                )}
                            </TableCell>
                            <TableCell className="text-right">
                                <a
                                    href={`https://solscan.io/tx/${tx.signature}`}
                                    target="_blank"
                                    className="inline-flex items-center gap-1 text-xs font-mono text-zinc-500 hover:text-zinc-300 bg-zinc-900 border border-zinc-800 px-2 py-1 rounded"
                                >
                                    {tx.signature.slice(0, 4)}...{tx.signature.slice(-4)}
                                    <ExternalLink size={10} />
                                </a>
                            </TableCell>
                        </TableRow>
                        );
                    })
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
