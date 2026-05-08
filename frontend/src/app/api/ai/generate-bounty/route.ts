import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { issueUrl, repoName } = body;

    // Simulate AI analyzing the issue and generating a bounty description
    await new Promise(resolve => setTimeout(resolve, 1200));

    const descriptions = [
      {
        title: `Fix critical bug in ${repoName || "repository"}`,
        description: `Investigate and resolve the reported issue. The fix should include proper error handling, edge case coverage, and unit tests. Ensure backward compatibility with existing API consumers.`,
        suggestedAmount: 500,
        difficulty: "Medium",
        estimatedTime: "2-4 hours",
      },
      {
        title: `Implement new feature for ${repoName || "repository"}`,
        description: `Build the requested feature following the existing codebase patterns. Include comprehensive documentation, integration tests, and update the README with usage examples. Follow the project's contribution guidelines.`,
        suggestedAmount: 1200,
        difficulty: "Hard",
        estimatedTime: "6-10 hours",
      },
      {
        title: `Optimize performance in ${repoName || "repository"}`,
        description: `Profile and optimize the identified bottleneck. Provide before/after benchmarks showing measurable improvement. The solution should not introduce any breaking changes or increase memory footprint significantly.`,
        suggestedAmount: 800,
        difficulty: "Medium-Hard",
        estimatedTime: "4-6 hours",
      },
    ];

    const selected = descriptions[Math.floor(Math.random() * descriptions.length)];

    return NextResponse.json({
      success: true,
      ...selected,
    });
  } catch (error) {
    console.error("AI description error:", error);
    return NextResponse.json({ error: "Failed to generate description" }, { status: 500 });
  }
}
