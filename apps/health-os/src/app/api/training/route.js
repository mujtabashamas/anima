import { NextResponse } from "next/server";

const { getRepo } = require("@/lib/db/get-repo");

// GET /api/training?userId=xxx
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

    const repo = await getRepo("WorkoutLog");
    const logs = await repo.find({
      where: { userId },
      order: { date: "DESC" },
      take: 100,
    });

    return NextResponse.json({ data: logs });
  } catch (error) {
    console.error("[API] GET /api/training error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/training
export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, date } = body;

    if (!userId || !date) {
      return NextResponse.json(
        { error: "Missing required fields: userId, date" },
        { status: 400 }
      );
    }

    const repo = await getRepo("WorkoutLog");
    const log = repo.create(body);
    const saved = await repo.save(log);

    return NextResponse.json({ data: saved }, { status: 201 });
  } catch (error) {
    console.error("[API] POST /api/training error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
