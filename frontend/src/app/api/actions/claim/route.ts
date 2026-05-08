import {
  ActionPostResponse,
  createPostResponse,
  ActionGetResponse,
  ActionPostRequest,
  createActionHeaders,
} from "@solana/actions";
import {
  clusterApiUrl,
  Connection,
  PublicKey,
  SystemProgram,
  Transaction,
} from "@solana/web3.js";
import { updateBounty } from "@/lib/bounty-store";

export const runtime = "nodejs";

// Standard CORS headers for Actions
const headers = createActionHeaders();

export const GET = async (req: Request) => {
  try {
    const requestUrl = new URL(req.url);
    const bountyId = requestUrl.searchParams.get("id");

    if (!bountyId) {
      return new Response("Missing bounty ID", { status: 400, headers });
    }

    const payload: ActionGetResponse = {
      title: `Claim Bounty #${bountyId}`,
      icon: "https://ucarecdn.com/74392f32-09fb-4158-b8db-6086788db3d8/solanalogo.png", // Replace with an actual logo URL if needed
      description: "Submit your GitHub Pull Request to claim this USDC bounty directly from Twitter/X.",
      label: "Claim Bounty", // Button text
      links: {
        actions: [
          {
            type: "transaction",
            label: "Submit PR", // Button text for the input
            href: `/api/actions/claim?id=${bountyId}&pr={prUrl}`, // The parameter name in {} matches the input name
            parameters: [
              {
                name: "prUrl", // Input field name
                label: "Enter GitHub PR URL", // Input placeholder
                required: true as const,
              },
            ],
          },
        ],
      },
    };

    return Response.json(payload, { headers });
  } catch (err) {
    console.error(err);
    return new Response("An unknown error occurred", { status: 500, headers });
  }
};

// DO NOT FORGET TO INCLUDE OPTIONS REQUEST
export const OPTIONS = async () => Response.json(null, { headers });

export const POST = async (req: Request) => {
  try {
    const requestUrl = new URL(req.url);
    const bountyId = requestUrl.searchParams.get("id");
    const prUrl = requestUrl.searchParams.get("pr");

    if (!bountyId || !prUrl) {
      return new Response("Missing bounty ID or PR URL", { status: 400, headers });
    }

    const body: ActionPostRequest = await req.json();
    const developerPubkey = new PublicKey(body.account);

    const connection = new Connection(clusterApiUrl("devnet"));

    const transaction = new Transaction();
    transaction.add(
      SystemProgram.transfer({
        fromPubkey: developerPubkey,
        toPubkey: developerPubkey,
        lamports: 0,
      })
    );

    await updateBounty(bountyId, {
      state: "Claimed",
      developer: developerPubkey.toBase58(),
      pr_url: prUrl,
    });
    
    // Set the fee payer and recent blockhash
    transaction.feePayer = developerPubkey;
    transaction.recentBlockhash = (await connection.getLatestBlockhash()).blockhash;

    const payload: ActionPostResponse = await createPostResponse({
      fields: {
        type: "transaction",
        transaction,
        message: `Successfully claimed bounty #${bountyId}! Waiting for merge.`,
      },
    });

    return Response.json(payload, { headers });
  } catch (err) {
    console.error(err);
    return new Response("An unknown error occurred", { status: 500, headers });
  }
};
