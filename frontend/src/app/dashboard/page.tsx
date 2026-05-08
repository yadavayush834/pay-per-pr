"use client";

import { useEffect, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Caveat, Walter_Turncoat } from "next/font/google";
import { Bot, CheckCircle2, Clock, GitPullRequest, Link2, XCircle } from "lucide-react";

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
  amount: number;
  state: "Open" | "Claimed" | "Completed" | "Cancelled";
  maintainer: string;
  pr_url: string;
  oracle?: boolean;
}

interface VerificationResult {
  id: string;
  approved?: boolean;
  confidence_score?: number;
  reasoning?: string;
}

export default function Dashboard() {
  const { publicKey } = useWallet();
  const [bounties, setBounties] = useState<Bounty[]>([]);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState<string | null>(null);
  const [verificationResult, setVerificationResult] = useState<VerificationResult | null>(null);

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

  const updateState = async (bountyId: string, state: Bounty["state"]) => {
    const res = await fetch(`/api/bounties/${bountyId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ state }),
    });
    const data = await res.json();
    if (data.success) {
      setBounties((prev) => prev.map((bounty) => (bounty.id === bountyId ? data.bounty : bounty)));
    }
  };

  const verifyPR = async (bountyId: string, prUrl: string) => {
    setVerifying(bountyId);
    try {
      const res = await fetch("/api/oracle/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bountyId,
          prUrl,
          aiProvider: "groq",
          apiKey: "",
        }),
      });
      const data = await res.json();
      setVerificationResult({ id: bountyId, ...data });
      if (data.approved) await updateState(bountyId, "Completed");
    } catch {
      alert("Verification failed");
    } finally {
      setVerifying(null);
    }
  };

  const myBounties = publicKey
    ? bounties.filter((bounty) => bounty.maintainer === publicKey.toBase58())
    : bounties;

  return (
    <div className="min-h-screen bg-[#111827] text-[#e2e8f0] selection:bg-white/20">
      <nav className="sticky top-0 z-50 border-b border-white/10 bg-[#111827]/80 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-20 items-center justify-between">
            <div className="flex items-center space-x-6">
              <Link href="/">
                <span className={`${caveat.className} text-3xl font-bold tracking-tight text-white transition-colors hover:text-white/80`}>
                  pay-per PR
                </span>
              </Link>
              <div className="h-6 w-px bg-white/20" />
              <span className="text-sm font-medium uppercase tracking-wide text-white/60">Dashboard</span>
            </div>
            <WalletMultiButton className="!rounded-full !bg-white/10 !px-8 !font-semibold !backdrop-blur-sm transition-all hover:!bg-white/20 border border-white/20" />
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-12 flex items-center justify-between">
          <h2 className={`${walter.className} text-4xl tracking-widest`}>My Bounties</h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {loading && (
            <div className="col-span-full rounded-2xl border border-white/10 bg-white/5 p-8 text-center text-slate-300">
              Loading your bounties...
            </div>
          )}
          {!loading && myBounties.length === 0 && (
            <div className="col-span-full rounded-2xl border border-white/10 bg-white/5 p-8 text-center text-slate-300">
              No bounties yet. Create one with a connected wallet to manage it here.
            </div>
          )}
          {myBounties.map((bounty) => (
            <div key={bounty.id} className="group relative overflow-hidden rounded-3xl border border-white/10 bg-[#1f2937]/50 p-6 backdrop-blur-md transition-all hover:-translate-y-1 hover:bg-[#1f2937]/80">
              <div className="relative mb-6 flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <div className="rounded-md bg-white/5 px-2 py-1 font-mono text-xs text-slate-400">#{bounty.id}</div>
                  {bounty.state === "Open" && <span className="rounded-full bg-emerald-400/10 px-2 py-1 text-xs font-medium text-emerald-400">Open</span>}
                  {bounty.state === "Claimed" && <span className="flex items-center gap-1 rounded-full bg-amber-400/10 px-2 py-1 text-xs font-medium text-amber-400"><Clock className="h-3 w-3" /> Claimed</span>}
                  {bounty.state === "Completed" && <span className="flex items-center gap-1 rounded-full bg-blue-400/10 px-2 py-1 text-xs font-medium text-blue-400"><CheckCircle2 className="h-3 w-3" /> Paid</span>}
                  {bounty.state === "Cancelled" && <span className="flex items-center gap-1 rounded-full bg-red-400/10 px-2 py-1 text-xs font-medium text-red-400"><XCircle className="h-3 w-3" /> Cancelled</span>}
                  {bounty.oracle && <span title="Automated payout via GitHub oracle" className="flex h-6 w-6 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white"><Bot className="h-3.5 w-3.5" /></span>}
                </div>
                <div className="text-right">
                  <div className="flex items-center justify-end gap-1 text-2xl font-bold text-white"><span className="text-white/50">$</span>{bounty.amount}</div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">USDC</div>
                </div>
              </div>

              <div className="relative mb-8 space-y-4">
                <div>
                  <div className="text-lg font-semibold leading-tight text-white">{bounty.title}</div>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-400">{bounty.description}</p>
                </div>
                <div>
                  <div className="mb-1 text-xs text-slate-400">Maintainer</div>
                  <div className="font-mono text-sm text-white/90">{bounty.maintainer}</div>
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
                  <div className="flex gap-2">
                    <Link href="/explore" className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-white/10 py-3 text-sm font-medium text-white transition-colors hover:bg-white/20">
                      <GitPullRequest className="h-4 w-4" /> Find Developers
                    </Link>
                    <button
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 py-3 text-sm font-medium text-white transition-colors hover:bg-white/10"
                      onClick={() => alert(`Share this Blink on X:\n\n${window.location.origin}/api/actions/claim?id=${bounty.id}`)}
                    >
                      <Link2 className="h-4 w-4" /> Copy Blink
                    </button>
                  </div>
                )}
                {bounty.state === "Claimed" && (
                  <div className="flex flex-col gap-2">
                    {bounty.oracle && (
                      <button
                        onClick={() => verifyPR(bounty.id, bounty.pr_url)}
                        disabled={verifying === bounty.id}
                        className="flex w-full items-center justify-center gap-2 rounded-xl border border-purple-500/30 bg-purple-600/20 py-3 text-sm font-medium text-purple-300 transition-colors hover:bg-purple-600/40"
                      >
                        {verifying === bounty.id ? <div className="h-4 w-4 animate-spin rounded-full border-2 border-purple-300 border-t-transparent" /> : <Bot className="h-4 w-4" />}
                        {verifying === bounty.id ? "Analyzing Code..." : "Verify with AI Oracle"}
                      </button>
                    )}
                    {verificationResult?.id === bounty.id && (
                      <div className={`rounded-xl p-3 text-sm ${verificationResult.approved ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-400" : "border border-amber-500/30 bg-amber-500/10 text-amber-400"}`}>
                        <div className="mb-1 flex justify-between font-bold">
                          <span>{verificationResult.approved ? "AI Approved" : "AI Needs Review"}</span>
                          <span>{verificationResult.confidence_score}% Match</span>
                        </div>
                        <p className="text-xs opacity-80">{verificationResult.reasoning}</p>
                      </div>
                    )}
                    <div className="flex gap-2">
                      <button onClick={() => updateState(bounty.id, "Completed")} className="flex-1 rounded-xl bg-white/20 py-3 text-sm font-medium text-white transition-colors hover:bg-white/30">
                        Release Funds
                      </button>
                      <button onClick={() => updateState(bounty.id, "Cancelled")} className="flex-1 rounded-xl bg-red-500/20 py-3 text-sm font-medium text-red-300 transition-colors hover:bg-red-500/30">
                        Reject
                      </button>
                    </div>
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
