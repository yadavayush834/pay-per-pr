"use client";

import { useEffect, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Caveat, Walter_Turncoat } from "next/font/google";
import {
  Award,
  Bot,
  CheckCircle2,
  Clock,
  GitPullRequest,
  Link2,
  Moon,
  Rocket,
  Sun,
  Timer,
  TrendingUp,
  Users,
  XCircle,
} from "lucide-react";
import { useTheme } from "../theme-provider";

const caveat = Caveat({ subsets: ["latin"], weight: ["400", "700"] });
const walter = Walter_Turncoat({ subsets: ["latin"], weight: ["400"] });

const WalletMultiButton = dynamic(
  () => import("@solana/wallet-adapter-react-ui").then((mod) => mod.WalletMultiButton),
  { ssr: false }
);

interface Bounty {
  id: string;
  title: string;
  description: string;
  repoUrl: string;
  repoName: string;
  amount: number;
  baseAmount: number;
  boosters: number;
  state: "Open" | "Claimed" | "Completed" | "Cancelled";
  maintainer: string;
  pr_url: string;
  oracle?: boolean;
  deadline: string;
}

const REPUTATION: Record<string, { label: string; color: string }> = {
  "8XhE...3k9P": { label: "Elite", color: "text-amber-400" },
  "2bNv...Lm42": { label: "Pro", color: "text-slate-300" },
  "5kRj...Wd9s": { label: "Legend", color: "text-cyan-400" },
};

function useCountdown(deadline: string) {
  const [timeLeft, setTimeLeft] = useState("");
  const [urgent, setUrgent] = useState(false);

  useEffect(() => {
    if (!deadline) return;
    const tick = () => {
      const diff = new Date(deadline).getTime() - Date.now();
      if (diff <= 0) {
        setTimeLeft("Expired");
        setUrgent(true);
        return;
      }
      setUrgent(diff < 24 * 60 * 60 * 1000);
      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      setTimeLeft(d > 0 ? `${d}d ${h}h ${m}m` : `${h}h ${m}m`);
    };
    tick();
    const interval = setInterval(tick, 60000);
    return () => clearInterval(interval);
  }, [deadline]);

  return { timeLeft, urgent };
}

function DeadlineBadge({ deadline }: { deadline: string }) {
  const { timeLeft, urgent } = useCountdown(deadline);
  if (!deadline || !timeLeft) return null;
  return (
    <div className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${
      urgent ? "border border-red-500/20 bg-red-500/15 text-red-400" : "border border-white/10 bg-white/5 text-slate-400"
    }`}>
      <Timer className={`h-3 w-3 ${urgent ? "animate-pulse" : ""}`} />
      {timeLeft}
    </div>
  );
}

export default function Explore() {
  const { theme, toggleTheme } = useTheme();
  const { publicKey } = useWallet();
  const [activeTab, setActiveTab] = useState<"all" | "my-bounties">("all");
  const [boostingId, setBoostingId] = useState<string | null>(null);
  const [boostAmounts, setBoostAmounts] = useState<Record<string, number>>({});
  const [bounties, setBounties] = useState<Bounty[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadBounties = async () => {
      try {
        const res = await fetch("/api/bounties");
        const data = await res.json();
        if (data.success) setBounties(data.bounties);
      } finally {
        setLoading(false);
      }
    };
    loadBounties();
  }, []);

  const handleBoost = async (bountyId: string) => {
    const amount = boostAmounts[bountyId] || 5;
    setBoostingId(bountyId);
    try {
      const res = await fetch("/api/bounty/boost", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bountyId,
          boostAmount: amount,
          boosterWallet: publicKey?.toBase58() || "demo-wallet",
        }),
      });
      const data = await res.json();
      if (data.success) {
        setBounties((prev) => prev.map((bounty) => (bounty.id === bountyId ? data.bounty : bounty)));
      }
    } finally {
      setBoostingId(null);
    }
  };

  const visibleBounties =
    activeTab === "my-bounties" && publicKey
      ? bounties.filter((bounty) => bounty.maintainer === publicKey.toBase58())
      : bounties;

  return (
    <div className="theme-page min-h-screen bg-[#111827] text-[#e2e8f0] selection:bg-white/20">
      <nav className="theme-nav sticky top-0 z-50 border-b border-white/10 bg-[#111827]/80 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-20 items-center justify-between">
            <div className="flex items-center space-x-6">
              <Link href="/">
                <span className={`${caveat.className} theme-text-primary text-3xl font-bold tracking-tight text-white transition-colors hover:text-white/80`}>
                  pay-per PR
                </span>
              </Link>
              <div className="h-6 w-px bg-white/20" />
              <span className="theme-text-muted text-sm font-medium uppercase tracking-wide text-white/60">Explore</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={toggleTheme}
                className="rounded-full border border-white/20 bg-white/10 p-2 transition-all hover:bg-white/20"
                title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              >
                {theme === "dark" ? <Sun className="h-4 w-4 text-amber-300" /> : <Moon className="h-4 w-4 text-slate-700" />}
              </button>
              <WalletMultiButton className="!rounded-full !bg-white/10 !px-8 !font-semibold !backdrop-blur-sm transition-all hover:!bg-white/20 border border-white/20" />
            </div>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-12 flex items-center justify-between gap-4">
          <h2 className={`${walter.className} text-4xl tracking-widest`}>Bounty Board</h2>
          <div className="flex rounded-full border border-white/10 bg-white/5 p-1 backdrop-blur-md">
            <button
              onClick={() => setActiveTab("all")}
              className={`rounded-full px-6 py-2 text-sm font-medium transition-all ${activeTab === "all" ? "bg-white/20 text-white shadow-md" : "text-slate-300 hover:text-white"}`}
            >
              All Bounties
            </button>
            <button
              onClick={() => setActiveTab("my-bounties")}
              className={`rounded-full px-6 py-2 text-sm font-medium transition-all ${activeTab === "my-bounties" ? "bg-white/20 text-white shadow-md" : "text-slate-300 hover:text-white"}`}
            >
              My Bounties
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {loading && (
            <div className="col-span-full rounded-2xl border border-white/10 bg-white/5 p-8 text-center text-slate-300">
              Loading bounties...
            </div>
          )}
          {!loading && visibleBounties.length === 0 && (
            <div className="col-span-full rounded-2xl border border-white/10 bg-white/5 p-8 text-center text-slate-300">
              No bounties found. Create one to see it here.
            </div>
          )}
          {visibleBounties.map((bounty) => (
            <div
              key={bounty.id}
              className="group relative overflow-hidden rounded-3xl border border-white/10 bg-[#09090b] p-6 transition-all hover:-translate-y-1 hover:bg-[#18181b]"
            >
              <div className="relative mb-4 flex items-start justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="rounded-md bg-white/5 px-2 py-1 font-mono text-xs text-slate-400">#{bounty.id}</div>
                  {bounty.state === "Open" && <span className="rounded-full bg-emerald-400/10 px-2 py-1 text-xs font-medium text-emerald-400">Open</span>}
                  {bounty.state === "Claimed" && <span className="flex items-center gap-1 rounded-full bg-amber-400/10 px-2 py-1 text-xs font-medium text-amber-400"><Clock className="h-3 w-3" /> Claimed</span>}
                  {bounty.state === "Completed" && <span className="flex items-center gap-1 rounded-full bg-blue-400/10 px-2 py-1 text-xs font-medium text-blue-400"><CheckCircle2 className="h-3 w-3" /> Paid</span>}
                  {bounty.state === "Cancelled" && <span className="flex items-center gap-1 rounded-full bg-red-400/10 px-2 py-1 text-xs font-medium text-red-400"><XCircle className="h-3 w-3" /> Cancelled</span>}
                  {bounty.oracle && <span title="Automated payout via GitHub oracle" className="flex h-6 w-6 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white"><Bot className="h-3.5 w-3.5" /></span>}
                  <DeadlineBadge deadline={bounty.deadline} />
                </div>
                <div className="text-right">
                  <div className="flex items-center justify-end gap-1 text-2xl font-bold text-white">
                    <span className="text-white/50">$</span>{bounty.amount}
                  </div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">USDC</div>
                </div>
              </div>

              {bounty.boosters > 0 && (
                <div className="mb-4 flex items-center gap-2 rounded-xl border border-orange-500/20 bg-orange-500/10 px-3 py-2">
                  <TrendingUp className="h-3.5 w-3.5 text-orange-400" />
                  <span className="text-[11px] font-medium text-orange-300">Community Boosted</span>
                  <span className="ml-auto flex items-center gap-1 text-[10px] text-orange-400/60">
                    <Users className="h-3 w-3" /> {bounty.boosters} boosters - +${bounty.amount - bounty.baseAmount} added
                  </span>
                </div>
              )}

              <div className="relative mb-6 space-y-3">
                <div>
                  <div className="text-lg font-semibold leading-tight text-white">{bounty.title}</div>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-400">{bounty.description}</p>
                </div>
                <div>
                  <div className="mb-1 text-xs text-slate-400">Repository</div>
                  <a href={bounty.repoUrl} target="_blank" rel="noreferrer" className="block truncate text-sm text-blue-300 hover:text-blue-200 hover:underline">
                    {bounty.repoName}
                  </a>
                </div>
                <div>
                  <div className="mb-1 text-xs text-slate-400">Maintainer</div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm text-white/90">{bounty.maintainer}</span>
                    {REPUTATION[bounty.maintainer] && (
                      <span className={`flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-bold ${REPUTATION[bounty.maintainer].color}`}>
                        <Award className="h-3 w-3" /> {REPUTATION[bounty.maintainer].label}
                      </span>
                    )}
                  </div>
                </div>
                {bounty.pr_url && (
                  <div>
                    <div className="mb-1 text-xs text-slate-400">Pull Request</div>
                    <a href={bounty.pr_url} target="_blank" rel="noreferrer" className="block truncate text-sm text-blue-300 hover:text-blue-200 hover:underline">
                      {bounty.pr_url.split("github.com/")[1] || bounty.pr_url}
                    </a>
                  </div>
                )}
              </div>

              <div className="relative border-t border-white/10 pt-4">
                {bounty.state === "Open" && (
                  <div className="flex flex-col gap-2">
                    <div className="flex gap-2">
                      <a
                        href={`${bounty.repoUrl.includes("/issues/") ? bounty.repoUrl : `${bounty.repoUrl}/pulls`}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-white/10 py-3 text-sm font-medium text-white transition-colors hover:bg-white/20"
                      >
                        <GitPullRequest className="h-4 w-4" /> Submit PR
                      </a>
                      <button
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 py-3 text-sm font-medium text-white transition-colors hover:bg-white/10"
                        onClick={() => alert(`Share this Blink on X:\n\n${window.location.origin}/api/actions/claim?id=${bounty.id}`)}
                      >
                        <Link2 className="h-4 w-4" /> Copy Blink
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex flex-1 items-center overflow-hidden rounded-xl border border-orange-500/20 bg-black/40">
                        <span className="pl-3 text-sm text-orange-400/60">$</span>
                        <input
                          type="number"
                          min={1}
                          placeholder="5"
                          value={boostAmounts[bounty.id] || ""}
                          onChange={(e) => setBoostAmounts((prev) => ({ ...prev, [bounty.id]: Number.parseInt(e.target.value, 10) || 0 }))}
                          className="w-16 flex-1 bg-transparent px-1 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none"
                        />
                        <span className="pr-3 text-[10px] uppercase text-slate-500">USDC</span>
                      </div>
                      <button
                        onClick={() => handleBoost(bounty.id)}
                        disabled={boostingId === bounty.id}
                        className="flex items-center gap-1.5 rounded-xl border border-orange-500/30 bg-gradient-to-r from-orange-500/20 to-amber-500/20 px-4 py-2.5 text-sm font-medium text-orange-300 transition-all hover:scale-105 hover:from-orange-500/30 hover:to-amber-500/30 active:scale-95"
                      >
                        {boostingId === bounty.id ? <div className="h-4 w-4 animate-spin rounded-full border-2 border-orange-300 border-t-transparent" /> : <Rocket className="h-4 w-4" />}
                        Boost
                      </button>
                    </div>
                  </div>
                )}
                {bounty.state === "Claimed" && (
                  <div className="flex gap-2">
                    <Link href="/dashboard" className="flex-1 rounded-xl bg-white/20 py-3 text-center text-sm font-medium text-white transition-colors hover:bg-white/30">
                      Review Claim
                    </Link>
                  </div>
                )}
                {(bounty.state === "Completed" || bounty.state === "Cancelled") && (
                  <button disabled className="w-full cursor-not-allowed rounded-xl bg-white/5 py-3 font-medium text-slate-500">
                    {bounty.state === "Completed" ? "Bounty Resolved" : "Bounty Closed"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
