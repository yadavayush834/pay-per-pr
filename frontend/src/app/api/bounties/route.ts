import { createBounty, listBounties } from "@/lib/bounty-store";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET() {
  const bounties = await listBounties();
  return NextResponse.json({ success: true, bounties });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const amount = Number(body.amount);

    if (!body.title || !body.description || !body.repoUrl || !body.maintainer || !Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const bounty = await createBounty({
      title: body.title,
      description: body.description,
      repoUrl: body.repoUrl,
      repoName: body.repoName,
      amount,
      maintainer: body.maintainer,
      oracle: Boolean(body.oracle),
      deadline: body.deadline,
      milestones: Array.isArray(body.milestones) ? body.milestones : [],
    });

    return NextResponse.json({ success: true, bounty }, { status: 201 });
  } catch (error) {
    console.error("Create bounty error:", error);
    return NextResponse.json({ error: "Failed to create bounty" }, { status: 500 });
  }
}
