import { NextResponse } from "next/server";
import { boostBounty } from "@/lib/bounty-store";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { bountyId, boostAmount, boosterWallet } = body;
    const amount = Number(boostAmount);

    if (!bountyId || !Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json({ error: "Missing required fields or invalid amount" }, { status: 400 });
    }

    console.log(`[Boost] Wallet ${boosterWallet || "anonymous"} boosting bounty #${bountyId} with $${amount} USDC`);
    const bounty = await boostBounty(String(bountyId), amount);
    if (!bounty) {
      return NextResponse.json({ error: "Bounty not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      bountyId,
      boostAmount: amount,
      booster: boosterWallet || "anonymous",
      bounty,
      message: `Successfully boosted bounty #${bountyId} by $${amount} USDC`,
      txHash: `${Math.random().toString(36).substring(2, 6)}...${Math.random().toString(36).substring(2, 6)}`,
    });

  } catch (error) {
    console.error("Boost error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
