import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

const HELIUS_API_KEY = process.env.HELIUS_API_KEY;

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ address: string }> }
) {
  const { address } = await params;

  if (!HELIUS_API_KEY) {
    return NextResponse.json({ error: 'Helius API key not configured' }, { status: 500 });
  }

  try {
    const url = `https://api.helius.xyz/v0/addresses/${address}/transactions?api-key=${HELIUS_API_KEY}&limit=50`;
    const response = await axios.get(url);
    
    if (response.status !== 200) {
      console.error(`Helius API returned status ${response.status}:`, response.data);
      throw new Error(`Helius API error: ${response.status}`);
    }

    const txs = response.data;
    if (!Array.isArray(txs)) {
      console.error('Helius API response is not an array:', txs);
      return NextResponse.json([]);
    }

    // Return raw mapped data with essential fields for frontend processing
    const parsedTxs = txs.map((tx: any) => {
      const isSwap = tx.type === 'SWAP';
      const isTransfer = tx.type === 'TRANSFER';
      
      let tokenIn = null;
      let tokenOut = null;
      const SOL_MINT = 'So11111111111111111111111111111111111111112';

      if (isSwap && tx.tokenTransfers) {
        const incoming = tx.tokenTransfers.find((t: any) => t.toUserAccount === address);
        const outgoing = tx.tokenTransfers.find((t: any) => t.fromUserAccount === address);
        if (incoming) tokenIn = { symbol: incoming.mint ? incoming.mint.slice(0, 8) : 'Unknown', amount: incoming.tokenAmount, mint: incoming.mint };
        if (outgoing) tokenOut = { symbol: outgoing.mint ? outgoing.mint.slice(0, 8) : 'Unknown', amount: outgoing.tokenAmount, mint: outgoing.mint };
      } else if (isTransfer) {
         // Check Token Transfers
         if (tx.tokenTransfers && tx.tokenTransfers.length > 0) {
            const incoming = tx.tokenTransfers.find((t: any) => t.toUserAccount === address);
            const outgoing = tx.tokenTransfers.find((t: any) => t.fromUserAccount === address);
            if (incoming) tokenIn = { symbol: incoming.mint ? incoming.mint.slice(0, 8) : 'Unknown', amount: incoming.tokenAmount, mint: incoming.mint, from: incoming.fromUserAccount, to: incoming.toUserAccount };
            if (outgoing) tokenOut = { symbol: outgoing.mint ? outgoing.mint.slice(0, 8) : 'Unknown', amount: outgoing.tokenAmount, mint: outgoing.mint, from: outgoing.fromUserAccount, to: outgoing.toUserAccount };
         }
         // Check Native SOL Transfers
         if (tx.nativeTransfers && tx.nativeTransfers.length > 0) {
            const incoming = tx.nativeTransfers.find((t: any) => t.toUserAccount === address);
            const outgoing = tx.nativeTransfers.find((t: any) => t.fromUserAccount === address);
            if (incoming) tokenIn = { symbol: 'SOL', amount: incoming.amount / 1e9, mint: 'So11111111111111111111111111111111111111112', from: incoming.fromUserAccount, to: incoming.toUserAccount };
            if (outgoing) tokenOut = { symbol: 'SOL', amount: outgoing.amount / 1e9, mint: 'So11111111111111111111111111111111111111112', from: outgoing.fromUserAccount, to: outgoing.toUserAccount };
         }
      } else {
          // Fallback logic for other transaction types (like COMPRESSED_NFT_MINT etc) to try and find token movements
         if (tx.tokenTransfers && tx.tokenTransfers.length > 0) {
            const incoming = tx.tokenTransfers.find((t: any) => t.toUserAccount === address);
            const outgoing = tx.tokenTransfers.find((t: any) => t.fromUserAccount === address);
            if (incoming) tokenIn = { symbol: incoming.mint ? incoming.mint.slice(0, 8) : 'Unknown', amount: incoming.tokenAmount, mint: incoming.mint, from: incoming.fromUserAccount, to: incoming.toUserAccount };
            if (outgoing) tokenOut = { symbol: outgoing.mint ? outgoing.mint.slice(0, 8) : 'Unknown', amount: outgoing.tokenAmount, mint: outgoing.mint, from: outgoing.fromUserAccount, to: outgoing.toUserAccount };
         }
      }

      let tradeType: 'BUY' | 'SELL' | 'SWAP' | null = null;
      if (isSwap && tokenIn && tokenOut) {
        const outIsSOL = (tokenOut.mint === SOL_MINT) || (tokenOut.symbol === 'SOL');
        const inIsSOL = (tokenIn.mint === SOL_MINT) || (tokenIn.symbol === 'SOL');
        if (outIsSOL && !inIsSOL) {
          tradeType = 'BUY';
        } else if (!outIsSOL && inIsSOL) {
          tradeType = 'SELL';
        } else {
          tradeType = 'SWAP';
        }
      }

      return {
        signature: tx.signature,
        timestamp: tx.timestamp,
        type: tx.type,
        fee: tx.fee,
        tokenIn,
        tokenOut,
        source: tx.source,
        description: tx.description,
        tradeType
      };
    });

    return NextResponse.json(parsedTxs);
  } catch (error) {
    console.error('Transactions fetch error:', error);
    return NextResponse.json({ error: 'Failed to fetch transactions' }, { status: 500 });
  }
}
