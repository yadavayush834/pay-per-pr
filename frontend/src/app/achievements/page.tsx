"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import Link from "next/link";
import { Caveat, Walter_Turncoat } from "next/font/google";
import { Trophy, ExternalLink, Sparkles, Shield } from "lucide-react";

const caveat = Caveat({ subsets: ["latin"], weight: ["400", "700"] });
const walter = Walter_Turncoat({ subsets: ["latin"], weight: ["400"] });

const WalletMultiButton = dynamic(
  () => import("@solana/wallet-adapter-react-ui").then((mod) => mod.WalletMultiButton),
  { ssr: false }
);

const MOCK_NFTS = [
  {
    id: "nft-1",
    bountyId: "3",
    repo: "coral-xyz/anchor",
    prNumber: 45,
    prTitle: "Fix account validation in token transfer",
    amount: 250,
    mintedAt: "2024-12-15",
    txHash: "4xK9...mP2q",
    rarity: "gold",
  },
  {
    id: "nft-2",
    bountyId: "7",
    repo: "solana-labs/solana-pay",
    prNumber: 89,
    prTitle: "Add QR code deep linking for mobile wallets",
    amount: 800,
    mintedAt: "2025-01-08",
    txHash: "7bR3...nL5w",
    rarity: "diamond",
  },
  {
    id: "nft-3",
    bountyId: "12",
    repo: "metaplex-foundation/mpl-core",
    prNumber: 201,
    prTitle: "Optimize metadata compression for cNFTs",
    amount: 150,
    mintedAt: "2025-02-20",
    txHash: "2pF6...kQ8r",
    rarity: "silver",
  },
];

const LEADERBOARD = [
  { rank: 1, wallet: "8XhE...3k9P", prs: 24, earned: 12400, nfts: 24 },
  { rank: 2, wallet: "2bNv...Lm42", prs: 18, earned: 8900, nfts: 18 },
  { rank: 3, wallet: "5kRj...Wd9s", prs: 15, earned: 7200, nfts: 15 },
  { rank: 4, wallet: "9mTp...Hx3b", prs: 11, earned: 5100, nfts: 11 },
  { rank: 5, wallet: "3eYw...Kn7f", prs: 8, earned: 3600, nfts: 8 },
];

const rarityColors: Record<string, { bg: string; border: string; text: string; glow: string; label: string }> = {
  silver: { bg: "from-slate-400/20 to-slate-600/20", border: "border-slate-400/40", text: "text-slate-300", glow: "shadow-slate-400/20", label: "Silver" },
  gold: { bg: "from-amber-400/20 to-amber-600/20", border: "border-amber-400/40", text: "text-amber-300", glow: "shadow-amber-400/20", label: "Gold" },
  diamond: { bg: "from-cyan-400/20 to-purple-500/20", border: "border-cyan-400/40", text: "text-cyan-300", glow: "shadow-cyan-400/30", label: "Diamond" },
};

export default function Achievements() {
  const [activeView, setActiveView] = useState<"my-nfts" | "leaderboard">("my-nfts");

  return (
    <div className="min-h-screen bg-[#111827] text-[#e2e8f0] selection:bg-white/20">
      {/* Navigation */}
      <nav className="border-b border-white/10 backdrop-blur-md sticky top-0 z-50 bg-[#111827]/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center space-x-6">
              <Link href="/">
                <span className={`${caveat.className} font-bold text-3xl tracking-tight text-white hover:text-white/80 transition-colors`}>
                  pay-per PR
                </span>
              </Link>
              <div className="h-6 w-px bg-white/20"></div>
              <span className="text-white/60 font-medium tracking-wide uppercase text-sm">Achievements</span>
            </div>
            <div>
              <WalletMultiButton className="!bg-white/10 !backdrop-blur-sm border border-white/20 !rounded-full !px-8 hover:!bg-white/20 transition-all !font-semibold" />
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="flex items-center justify-between mb-12">
          <div>
            <h2 className={`${walter.className} text-4xl tracking-widest`}>Proof of PR</h2>
            <p className="text-slate-400 mt-2 text-sm">Soulbound NFTs minted on Solana for every completed bounty</p>
          </div>
          <div className="flex bg-white/5 rounded-full p-1 border border-white/10 backdrop-blur-md">
            <button
              onClick={() => setActiveView("my-nfts")}
              className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${activeView === "my-nfts" ? "bg-white/20 text-white shadow-md" : "text-slate-300 hover:text-white"}`}
            >
              My NFTs
            </button>
            <button
              onClick={() => setActiveView("leaderboard")}
              className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${activeView === "leaderboard" ? "bg-white/20 text-white shadow-md" : "text-slate-300 hover:text-white"}`}
            >
              Leaderboard
            </button>
          </div>
        </div>

        {activeView === "my-nfts" && (
          <>
            {/* Stats Row */}
            <div className="grid grid-cols-3 gap-4 mb-10">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-5 text-center">
                <div className="text-3xl font-bold text-white">{MOCK_NFTS.length}</div>
                <div className="text-xs text-slate-400 uppercase tracking-wider mt-1">NFTs Minted</div>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-2xl p-5 text-center">
                <div className="text-3xl font-bold text-white">${MOCK_NFTS.reduce((s, n) => s + n.amount, 0).toLocaleString()}</div>
                <div className="text-xs text-slate-400 uppercase tracking-wider mt-1">Total Earned</div>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-2xl p-5 text-center">
                <div className="text-3xl font-bold text-white">{new Set(MOCK_NFTS.map(n => n.repo)).size}</div>
                <div className="text-xs text-slate-400 uppercase tracking-wider mt-1">Repos Contributed</div>
              </div>
            </div>

            {/* NFT Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {MOCK_NFTS.map((nft) => {
                const r = rarityColors[nft.rarity];
                return (
                  <div
                    key={nft.id}
                    className={`group relative bg-gradient-to-br ${r.bg} border ${r.border} rounded-3xl p-6 hover:-translate-y-2 transition-all duration-300 overflow-hidden shadow-lg ${r.glow}`}
                  >
                    {/* Glow */}
                    <div className="absolute -top-20 -right-20 w-40 h-40 bg-white/5 rounded-full blur-3xl group-hover:bg-white/10 transition-all" />

                    {/* Header */}
                    <div className="flex items-center justify-between mb-4 relative">
                      <div className="flex items-center gap-2">
                        <Shield className={`w-5 h-5 ${r.text}`} />
                        <span className={`text-[10px] uppercase tracking-widest font-bold ${r.text}`}>{r.label}</span>
                      </div>
                      <span className={`text-[10px] uppercase tracking-wider ${r.text} bg-white/10 px-2 py-0.5 rounded-full flex items-center gap-1`}>
                        <Sparkles className="w-3 h-3" /> Soulbound
                      </span>
                    </div>

                    {/* Visual NFT representation */}
                    <div className="bg-black/40 rounded-2xl p-4 mb-4 border border-white/5 relative">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                          <Trophy className={`w-4 h-4 ${r.text}`} />
                        </div>
                        <div>
                          <div className="font-mono text-xs text-slate-400">{nft.repo}</div>
                          <div className="text-white font-semibold text-sm">PR #{nft.prNumber}</div>
                        </div>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed mb-3 line-clamp-2">{nft.prTitle}</p>
                      <div className="flex items-center justify-between">
                        <div className="text-lg font-bold text-white">
                          <span className="text-white/50">$</span>{nft.amount} <span className="text-xs text-slate-400 font-normal">USDC</span>
                        </div>
                        <div className="text-[10px] text-slate-500">{nft.mintedAt}</div>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between relative">
                      <div className="font-mono text-[10px] text-slate-500 flex items-center gap-1">
                        TX: {nft.txHash}
                      </div>
                      <button className="text-xs text-slate-400 hover:text-white transition-colors flex items-center gap-1">
                        <ExternalLink className="w-3 h-3" /> Solscan
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {activeView === "leaderboard" && (
          <div className="bg-white/5 border border-white/10 rounded-3xl overflow-hidden">
            <div className="grid grid-cols-5 gap-4 px-6 py-4 border-b border-white/10 text-xs text-slate-400 uppercase tracking-wider font-semibold">
              <div>Rank</div>
              <div>Developer</div>
              <div className="text-center">PRs Shipped</div>
              <div className="text-center">NFTs</div>
              <div className="text-right">Total Earned</div>
            </div>
            {LEADERBOARD.map((dev) => (
              <div
                key={dev.rank}
                className={`grid grid-cols-5 gap-4 px-6 py-5 border-b border-white/5 hover:bg-white/5 transition-colors items-center ${dev.rank <= 3 ? "bg-white/[0.02]" : ""}`}
              >
                <div className="flex items-center gap-2">
                  {dev.rank === 1 && <span className="text-2xl">🥇</span>}
                  {dev.rank === 2 && <span className="text-2xl">🥈</span>}
                  {dev.rank === 3 && <span className="text-2xl">🥉</span>}
                  {dev.rank > 3 && <span className="text-slate-400 font-mono text-lg ml-1">#{dev.rank}</span>}
                </div>
                <div className="font-mono text-sm text-white">{dev.wallet}</div>
                <div className="text-center text-white font-semibold">{dev.prs}</div>
                <div className="text-center">
                  <span className="bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded-full text-xs font-medium">{dev.nfts} NFTs</span>
                </div>
                <div className="text-right text-white font-bold">
                  <span className="text-white/50">$</span>{dev.earned.toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
