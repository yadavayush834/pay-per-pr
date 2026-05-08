"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import Link from "next/link";
import { Caveat, Walter_Turncoat } from "next/font/google";
import { PlusCircle, Bot, Sparkles, KeyRound, Calendar, Star, GitFork, AlertCircle, Wand2, Loader2, Layers, Plus, Trash2 } from "lucide-react";

const caveat = Caveat({ subsets: ["latin"], weight: ["400", "700"] });
const walter = Walter_Turncoat({ subsets: ["latin"], weight: ["400"] });

const WalletMultiButton = dynamic(
  () => import("@solana/wallet-adapter-react-ui").then((mod) => mod.WalletMultiButton),
  { ssr: false }
);

interface RepoInfo {
  name: string;
  description: string;
  stars: number;
  language: string;
  openIssues: number;
  forks: number;
  avatar: string;
}

interface Milestone {
  id: string;
  name: string;
  percentage: number;
}

export default function CreateBounty() {
  const { publicKey, connected } = useWallet();
  const [useAIOracle, setUseAIOracle] = useState(true);
  const [aiProvider, setAiProvider] = useState("groq");
  const [repoUrl, setRepoUrl] = useState("");
  const [repoInfo, setRepoInfo] = useState<RepoInfo | null>(null);
  const [loadingRepo, setLoadingRepo] = useState(false);
  const [generatingDesc, setGeneratingDesc] = useState(false);
  const [bountyTitle, setBountyTitle] = useState("");
  const [bountyDesc, setBountyDesc] = useState("");
  const [bountyAmount, setBountyAmount] = useState("");
  const [deadline, setDeadline] = useState("");
  const [useMilestones, setUseMilestones] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createStatus, setCreateStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [milestones, setMilestones] = useState<Milestone[]>([
    { id: "1", name: "Design & Planning", percentage: 30 },
    { id: "2", name: "Implementation & Testing", percentage: 70 },
  ]);

  const fetchRepo = async (url: string) => {
    if (!url.includes("github.com")) return;
    setLoadingRepo(true);
    try {
      const res = await fetch(`/api/github/repo?url=${encodeURIComponent(url)}`);
      const data = await res.json();
      if (data.success) setRepoInfo(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingRepo(false);
    }
  };

  const generateDescription = async () => {
    setGeneratingDesc(true);
    try {
      const res = await fetch("/api/ai/generate-bounty", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ issueUrl: repoUrl, repoName: repoInfo?.name || "repository" }),
      });
      const data = await res.json();
      if (data.success) {
        setBountyTitle(data.title);
        setBountyDesc(data.description);
        setBountyAmount(data.suggestedAmount.toString());
      }
    } catch (e) {
      console.error(e);
    } finally {
      setGeneratingDesc(false);
    }
  };

  const addMilestone = () => {
    setMilestones([...milestones, { id: Date.now().toString(), name: "", percentage: 0 }]);
  };

  const removeMilestone = (id: string) => {
    if (milestones.length <= 2) return;
    setMilestones(milestones.filter((m) => m.id !== id));
  };

  const updateMilestone = (id: string, field: "name" | "percentage", value: string | number) => {
    setMilestones(milestones.map((m) => (m.id === id ? { ...m, [field]: value } : m)));
  };

  const totalPercentage = milestones.reduce((sum, m) => sum + m.percentage, 0);
  const canSubmitMilestones = !useMilestones || totalPercentage === 100;

  const createBounty = async () => {
    setCreateStatus(null);

    if (!connected || !publicKey) {
      setCreateStatus({ type: "error", message: "Connect your wallet before creating a bounty." });
      return;
    }

    if (!bountyTitle.trim() || !bountyDesc.trim() || !repoUrl.trim() || !bountyAmount) {
      setCreateStatus({ type: "error", message: "Fill in the repo URL, title, description, and amount." });
      return;
    }

    if (!canSubmitMilestones) {
      setCreateStatus({ type: "error", message: "Milestone percentages must add up to 100%." });
      return;
    }

    setCreating(true);
    try {
      const res = await fetch("/api/bounties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: bountyTitle,
          description: bountyDesc,
          repoUrl,
          repoName: repoInfo?.name,
          amount: Number(bountyAmount),
          deadline,
          oracle: useAIOracle,
          maintainer: publicKey.toBase58(),
          milestones: useMilestones ? milestones : [],
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to create bounty");

      setCreateStatus({ type: "success", message: `Bounty #${data.bounty.id} created. You can now find it on Explore.` });
      setBountyTitle("");
      setBountyDesc("");
      setBountyAmount("");
      setRepoUrl("");
      setRepoInfo(null);
      setDeadline("");
    } catch (error) {
      setCreateStatus({ type: "error", message: error instanceof Error ? error.message : "Failed to create bounty" });
    } finally {
      setCreating(false);
    }
  };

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
              <span className="text-white/60 font-medium tracking-wide uppercase text-sm">Create</span>
            </div>
            <div>
              <WalletMultiButton className="!bg-white/10 !backdrop-blur-sm border border-white/20 !rounded-full !px-8 hover:!bg-white/20 transition-all !font-semibold" />
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className={`${walter.className} text-4xl tracking-widest mb-8`}>Create Bounty</h2>

        <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-md">
          <form
            className="space-y-6"
            onSubmit={(e) => {
              e.preventDefault();
              createBounty();
            }}
          >
            {/* Feature 7: GitHub Repository URL with live preview */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">GitHub Repository / Issue URL</label>
              <input
                type="text"
                value={repoUrl}
                onChange={(e) => {
                  setRepoUrl(e.target.value);
                  if (e.target.value.includes("github.com/") && e.target.value.split("/").length >= 5) {
                    fetchRepo(e.target.value);
                  }
                }}
                placeholder="https://github.com/solana-labs/solana/issues/42"
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-white/30 transition-colors"
              />
              {loadingRepo && (
                <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
                  <Loader2 className="w-3 h-3 animate-spin" /> Fetching repository info...
                </div>
              )}
              {repoInfo && !loadingRepo && (
                <div className="mt-3 bg-black/30 border border-white/10 rounded-xl p-4 flex items-center gap-4">
                  <img src={repoInfo.avatar} alt="" className="w-10 h-10 rounded-full border border-white/20" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-white truncate">{repoInfo.name}</div>
                    <div className="text-xs text-slate-400 truncate">{repoInfo.description}</div>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-400 shrink-0">
                    <span className="flex items-center gap-1"><Star className="w-3 h-3 text-amber-400" />{repoInfo.stars.toLocaleString()}</span>
                    <span className="flex items-center gap-1"><GitFork className="w-3 h-3" />{repoInfo.forks}</span>
                    <span className="flex items-center gap-1"><AlertCircle className="w-3 h-3 text-emerald-400" />{repoInfo.openIssues}</span>
                    {repoInfo.language && (
                      <span className="bg-white/10 px-2 py-0.5 rounded-full text-[10px]">{repoInfo.language}</span>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Feature 8: AI Description Generator */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-slate-300">Bounty Title</label>
                <button
                  type="button"
                  onClick={generateDescription}
                  disabled={generatingDesc}
                  className="text-xs bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 px-3 py-1 rounded-full flex items-center gap-1.5 transition-colors border border-purple-500/20"
                >
                  {generatingDesc ? <Loader2 className="w-3 h-3 animate-spin" /> : <Wand2 className="w-3 h-3" />}
                  {generatingDesc ? "Generating..." : "AI Generate"}
                </button>
              </div>
              <input
                type="text"
                value={bountyTitle}
                onChange={(e) => setBountyTitle(e.target.value)}
                placeholder="e.g. Fix memory leak in connection pool"
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-white/30 transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Description</label>
              <textarea
                value={bountyDesc}
                onChange={(e) => setBountyDesc(e.target.value)}
                rows={4}
                placeholder="Describe what needs to be done..."
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-white/30 transition-colors resize-none"
              />
            </div>

            {/* Bounty Amount */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Bounty Amount (USDC)</label>
                <div className="relative">
                  <span className="absolute left-4 top-3 text-white/50 font-bold">$</span>
                  <input
                    type="number"
                    value={bountyAmount}
                    onChange={(e) => setBountyAmount(e.target.value)}
                    placeholder="500"
                    className="w-full bg-black/40 border border-white/10 rounded-xl pl-8 pr-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-white/30 transition-colors"
                  />
                </div>
              </div>
              {/* Feature 5: Deadline */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5" /> Deadline
                </label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  min={new Date().toISOString().split("T")[0]}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white/30 transition-colors [color-scheme:dark]"
                />
              </div>
            </div>

            {/* Feature 10: Milestone Payouts */}
            <div className="bg-black/20 rounded-xl p-6 border border-white/5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-white/10 p-2 rounded-full border border-white/20">
                    <Layers className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <h4 className="text-white font-medium text-sm">Milestone Payouts</h4>
                    <p className="text-[11px] text-slate-400">Split the bounty into stages with partial releases</p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={useMilestones}
                  onChange={(e) => setUseMilestones(e.target.checked)}
                  className="w-5 h-5 accent-emerald-500 bg-black/40 rounded cursor-pointer"
                />
              </div>

              {useMilestones && (
                <div className="space-y-3 pt-2">
                  {milestones.map((m, i) => (
                    <div key={m.id} className="flex items-center gap-3">
                      <span className="text-xs text-slate-500 w-6 text-center font-mono">{i + 1}.</span>
                      <input
                        type="text"
                        value={m.name}
                        onChange={(e) => updateMilestone(m.id, "name", e.target.value)}
                        placeholder="Milestone name..."
                        className="flex-1 bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-white/30"
                      />
                      <div className="relative w-20">
                        <input
                          type="number"
                          value={m.percentage}
                          onChange={(e) => updateMilestone(m.id, "percentage", parseInt(e.target.value) || 0)}
                          className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm text-white text-center focus:outline-none focus:border-white/30"
                        />
                        <span className="absolute right-2 top-2 text-xs text-slate-500">%</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeMilestone(m.id)}
                        className="text-slate-500 hover:text-red-400 transition-colors p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={addMilestone}
                      className="text-xs text-slate-400 hover:text-white flex items-center gap-1 transition-colors"
                    >
                      <Plus className="w-3 h-3" /> Add Milestone
                    </button>
                    <span className={`text-xs font-mono ${totalPercentage === 100 ? "text-emerald-400" : "text-red-400"}`}>
                      Total: {totalPercentage}%{totalPercentage !== 100 && " (must be 100%)"}
                    </span>
                  </div>
                  {bountyAmount && (
                    <div className="bg-black/30 rounded-lg p-3 space-y-1">
                      <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-2">Payout Breakdown</div>
                      {milestones.map((m) => (
                        <div key={m.id} className="flex justify-between text-xs">
                          <span className="text-slate-300">{m.name || "Unnamed"}</span>
                          <span className="text-white font-mono">${((parseInt(bountyAmount) || 0) * m.percentage / 100).toFixed(0)} USDC</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* AI Oracle Section */}
            <div className="bg-black/20 rounded-xl p-6 border border-white/5 space-y-6">
              <div className="flex items-start gap-4">
                <div className="mt-1 bg-white/10 p-2 rounded-full border border-white/20">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h4 className="text-white font-medium text-sm flex items-center gap-2">
                    Enable AI Auto-Verification Oracle
                    <span className="text-[10px] uppercase tracking-wider bg-purple-500/20 text-purple-400 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> Smart Payouts
                    </span>
                  </h4>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    Automatically verify PR code quality and release funds without manual sign-off.
                  </p>
                </div>
                <div className="ml-auto flex items-center h-full pt-2">
                  <input
                    type="checkbox"
                    checked={useAIOracle}
                    onChange={(e) => setUseAIOracle(e.target.checked)}
                    className="w-5 h-5 accent-purple-500 bg-black/40 rounded border-white/10 cursor-pointer"
                  />
                </div>
              </div>

              {useAIOracle && (
                <div className="pl-14 space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-2">Select AI Model</label>
                    <select
                      value={aiProvider}
                      onChange={(e) => setAiProvider(e.target.value)}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-400/50 transition-colors appearance-none"
                    >
                      <option value="groq">Groq (Llama 3 - Ultra Fast)</option>
                      <option value="gemini">Google Gemini 1.5 Pro</option>
                      <option value="openai">OpenAI GPT-4o</option>
                      <option value="claude">Anthropic Claude 3.5 Sonnet</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-2 flex items-center gap-2">
                      <KeyRound className="w-3 h-3" />
                      API Key <span className="text-white/30 font-normal">(Encrypted & Stored Securely)</span>
                    </label>
                    <input
                      type="password"
                      placeholder={`Enter your ${aiProvider.charAt(0).toUpperCase() + aiProvider.slice(1)} API Key...`}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-purple-400/50 transition-colors"
                    />
                  </div>
                </div>
              )}
            </div>

            {createStatus && (
              <div className={`rounded-xl border px-4 py-3 text-sm ${
                createStatus.type === "success"
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                  : "border-red-500/30 bg-red-500/10 text-red-300"
              }`}>
                {createStatus.message}
              </div>
            )}

            <button
              disabled={creating}
              className="w-full bg-white text-black font-bold text-lg rounded-xl py-4 flex items-center justify-center gap-2 hover:bg-gray-200 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60 disabled:hover:scale-100"
            >
              {creating ? <Loader2 className="w-5 h-5 animate-spin" /> : <PlusCircle className="w-5 h-5" />}
              {creating ? "Creating Bounty..." : "Create Bounty"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
