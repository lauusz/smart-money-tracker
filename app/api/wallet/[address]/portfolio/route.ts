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
    const url = `https://mainnet.helius-rpc.com/?api-key=${HELIUS_API_KEY}`;
    
    const response = await axios.post(url, {
      jsonrpc: '2.0',
      id: 'portfolio-fetch',
      method: 'getAssetsByOwner',
      params: {
        ownerAddress: address,
        page: 1,
        limit: 100, // Kita naikkan limit agar setelah di-filter $0, datanya tetap banyak
        displayOptions: {
          showNativeBalance: true,
          showFungible: true,
        },
      },
    });

    if (response.data.error) {
      throw new Error(response.data.error.message || 'Helius RPC error');
    }

    const result = response.data.result;
    if (!result) return NextResponse.json([]);

    const assets = result.items || [];
    const nativeData = result.nativeBalance;
    const portfolio = [];

    // 1. Tambahkan Native SOL (Hampir pasti punya harga)
    if (nativeData) {
        const solBalance = nativeData.lamports / 1e9;
        const solPrice = nativeData.price_per_sol || 0;
        const solValue = solPrice * solBalance;

        if (solValue > 0) { // Hanya munculkan jika ada isinya
            portfolio.push({
              name: 'Solana',
              symbol: 'SOL',
              balance: solBalance,
              mintAddress: 'So11111111111111111111111111111111111111112',
              imageUrl: 'https://raw.githubusercontent.com/solana-labs/token-list/main/assets/mainnet/So11111111111111111111111111111111111111112/logo.png',
              priceUsd: solPrice,
              valueUsd: solValue,
            });
        }
    }

    // 2. Mapping SPL Tokens dengan Filter Nilai > $0
    assets.forEach((asset: any) => {
      const tokenInfo = asset.token_info;
      if (!tokenInfo) return;

      const balance = tokenInfo.balance / Math.pow(10, tokenInfo.decimals || 0);
      const valueUsd = tokenInfo.price_info?.total_price || 0; // Total nilai koin dalam USD
      
      // FILTER UTAMA: Balance harus ada DAN Nilai USD harus lebih dari 0
      // Ini akan otomatis membuang koin spam/scam yang tidak punya harga di DEX
      if (balance > 0 && valueUsd > 0) {
        portfolio.push({
          name: asset.content?.metadata?.name || 'Unknown Token',
          symbol: asset.content?.metadata?.symbol || '?',
          balance: balance,
          mintAddress: asset.id,
          imageUrl: asset.content?.links?.image || '',
          priceUsd: tokenInfo.price_info?.price_per_token || 0,
          valueUsd: valueUsd,
        });
      }
    });

    // Urutkan berdasarkan valueUsd tertinggi agar paus/whale terlihat jelas
    const sortedPortfolio = portfolio.sort((a, b) => b.valueUsd - a.valueUsd);

    return NextResponse.json(sortedPortfolio);
    
  } catch (error: any) {
    console.error('Portfolio fetch error:', error.message);
    return NextResponse.json({ error: 'Failed to fetch portfolio' }, { status: 500 });
  }
}