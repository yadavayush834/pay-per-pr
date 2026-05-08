import { getBounty, updateBounty, type BountyState } from "@/lib/bounty-store";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const states: BountyState[] = ["Open", "Claimed", "Completed", "Cancelled"];

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const bounty = await getBounty(id);
  if (!bounty) return NextResponse.json({ error: "Bounty not found" }, { status: 404 });
  return NextResponse.json({ success: true, bounty });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const patch: { state?: BountyState; pr_url?: string; developer?: string } = {};

    if (body.state) {
      if (!states.includes(body.state)) {
        return NextResponse.json({ error: "Invalid bounty state" }, { status: 400 });
      }
      patch.state = body.state;
    }

    if (typeof body.pr_url === "string") patch.pr_url = body.pr_url;
    if (typeof body.developer === "string") patch.developer = body.developer;

    const bounty = await updateBounty(id, patch);
    if (!bounty) return NextResponse.json({ error: "Bounty not found" }, { status: 404 });

    return NextResponse.json({ success: true, bounty });
  } catch (error) {
    console.error("Update bounty error:", error);
    return NextResponse.json({ error: "Failed to update bounty" }, { status: 500 });
  }
}
