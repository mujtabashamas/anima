import { NextResponse } from "next/server";

const { getRepo } = require("@/lib/db/get-repo");

// GET /api/goals?userId=xxx
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json(
        { error: "userId is required" },
        { status: 400 }
      );
    }

    const repo = await getRepo("Goal");
    const goals = await repo.find({
      where: { userId },
      order: { createdAt: "DESC" },
    });

    return NextResponse.json({ data: goals });
  } catch (error) {
    console.error("[API] GET /api/goals error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/goals
export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, title } = body;

    if (!userId || !title) {
      return NextResponse.json(
        { error: "Missing required fields: userId, title" },
        { status: 400 }
      );
    }

    const repo = await getRepo("Goal");
    const goal = repo.create(body);
    const saved = await repo.save(goal);

    return NextResponse.json({ data: saved }, { status: 201 });
  } catch (error) {
    console.error("[API] POST /api/goals error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
