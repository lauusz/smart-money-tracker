export default function FreshRadarPage() {
  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-yellow-500">Fresh Radar</h1>
        <p className="text-zinc-500 mt-1">Detecting movements from smart money to newly created wallets</p>
      </header>
      <div className="bg-zinc-900/20 border border-zinc-800 rounded-2xl p-24 text-center border-dashed">
        <div className="w-16 h-16 bg-yellow-500/10 border border-yellow-500/20 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
          <div className="w-4 h-4 bg-yellow-500 rounded-full" />
        </div>
        <h3 className="text-xl font-bold text-zinc-300 mb-2">System Scanning...</h3>
        <p className="text-zinc-600 font-mono italic max-w-md mx-auto">
          The Fresh Radar is monitoring blockchain activity for transfers to wallets with less than 24h history.
        </p>
      </div>
    </div>
  );
}
