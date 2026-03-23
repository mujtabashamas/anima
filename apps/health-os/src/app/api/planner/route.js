import { NextResponse } from "next/server";

const { getRepo } = require("@/lib/db/get-repo");

// GET /api/planner?userId=xxx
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

    const repo = await getRepo("PlannerEntry");
    const entries = await repo.find({
      where: { userId },
      order: { date: "ASC" },
    });

    return NextResponse.json({ data: entries });
  } catch (error) {
    console.error("[API] GET /api/planner error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/planner
export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, type, date } = body;

    if (!userId || !type || !date) {
      return NextResponse.json(
        { error: "Missing required fields: userId, type, date" },
        { status: 400 }
      );
    }

    const repo = await getRepo("PlannerEntry");
    const entry = repo.create(body);
    const saved = await repo.save(entry);

    return NextResponse.json({ data: saved }, { status: 201 });
  } catch (error) {
    console.error("[API] POST /api/planner error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
