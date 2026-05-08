import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

export type BountyState = "Open" | "Claimed" | "Completed" | "Cancelled";

export interface Milestone {
  id: string;
  name: string;
  percentage: number;
}

export interface Bounty {
  id: string;
  title: string;
  description: string;
  repoUrl: string;
  repoName: string;
  amount: number;
  baseAmount: number;
  boosters: number;
  state: BountyState;
  maintainer: string;
  developer?: string;
  pr_url: string;
  oracle: boolean;
  deadline: string;
  milestones: Milestone[];
  createdAt: string;
}

export interface CreateBountyInput {
  title: string;
  description: string;
  repoUrl: string;
  repoName?: string;
  amount: number;
  maintainer: string;
  oracle: boolean;
  deadline?: string;
  milestones?: Milestone[];
}

const dataDir = path.join(process.cwd(), "data");
const dataFile = path.join(dataDir, "bounties.json");

const seedBounties: Bounty[] = [
  {
    id: "1",
    title: "Improve wallet onboarding errors",
    description: "Make wallet connection failures clear and actionable for first-time users.",
    repoUrl: "https://github.com/solana-labs/wallet-adapter/issues/1",
    repoName: "solana-labs/wallet-adapter",
    amount: 500,
    baseAmount: 300,
    boosters: 4,
    state: "Open",
    maintainer: "8XhE...3k9P",
    pr_url: "",
    oracle: true,
    deadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    milestones: [],
    createdAt: new Date().toISOString(),
  },
  {
    id: "2",
    title: "Add Anchor examples for escrow release",
    description: "Add a minimal example and tests for releasing escrowed token funds.",
    repoUrl: "https://github.com/coral-xyz/anchor/issues/2",
    repoName: "coral-xyz/anchor",
    amount: 1200,
    baseAmount: 1200,
    boosters: 0,
    state: "Claimed",
    maintainer: "8XhE...3k9P",
    developer: "DevDemo...111",
    pr_url: "https://github.com/coral-xyz/anchor/pull/45",
    oracle: false,
    deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    milestones: [],
    createdAt: new Date().toISOString(),
  },
];

async function ensureStore() {
  await mkdir(dataDir, { recursive: true });
  try {
    await readFile(dataFile, "utf8");
  } catch {
    await writeBounties(seedBounties);
  }
}

async function writeBounties(bounties: Bounty[]) {
  await mkdir(dataDir, { recursive: true });
  await writeFile(dataFile, `${JSON.stringify(bounties, null, 2)}\n`, "utf8");
}

export async function listBounties() {
  await ensureStore();
  const raw = await readFile(dataFile, "utf8");
  return JSON.parse(raw) as Bounty[];
}

export async function getBounty(id: string) {
  const bounties = await listBounties();
  return bounties.find((bounty) => bounty.id === id) ?? null;
}

export async function createBounty(input: CreateBountyInput) {
  const bounties = await listBounties();
  const nextNumericId = bounties.reduce((max, bounty) => {
    const parsed = Number.parseInt(bounty.id, 10);
    return Number.isFinite(parsed) ? Math.max(max, parsed) : max;
  }, 0) + 1;

  const bounty: Bounty = {
    id: String(nextNumericId),
    title: input.title.trim(),
    description: input.description.trim(),
    repoUrl: input.repoUrl.trim(),
    repoName: input.repoName?.trim() || "unknown/repository",
    amount: input.amount,
    baseAmount: input.amount,
    boosters: 0,
    state: "Open",
    maintainer: input.maintainer,
    pr_url: "",
    oracle: input.oracle,
    deadline: input.deadline || "",
    milestones: input.milestones || [],
    createdAt: new Date().toISOString(),
  };

  await writeBounties([bounty, ...bounties]);
  return bounty;
}

export async function updateBounty(id: string, patch: Partial<Bounty>) {
  const bounties = await listBounties();
  let updated: Bounty | null = null;
  const next = bounties.map((bounty) => {
    if (bounty.id !== id) return bounty;
    updated = { ...bounty, ...patch, id: bounty.id };
    return updated;
  });

  if (!updated) return null;
  await writeBounties(next);
  return updated;
}

export async function boostBounty(id: string, amount: number) {
  const bounty = await getBounty(id);
  if (!bounty) return null;
  return updateBounty(id, {
    amount: bounty.amount + amount,
    boosters: bounty.boosters + 1,
  });
}
