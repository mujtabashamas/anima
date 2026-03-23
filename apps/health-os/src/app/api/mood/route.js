import { NextResponse } from "next/server";

const { getRepo } = require("@/lib/db/get-repo");

// GET /api/mood?userId=xxx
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

    const repo = await getRepo("MoodEntry");
    const entries = await repo.find({
      where: { userId },
      order: { date: "DESC" },
      take: 90,
    });

    return NextResponse.json({ data: entries });
  } catch (error) {
    console.error("[API] GET /api/mood error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/mood
export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, date, mood } = body;

    if (!userId || !date || !mood) {
      return NextResponse.json(
        { error: "Missing required fields: userId, date, mood" },
        { status: 400 }
      );
    }

    const repo = await getRepo("MoodEntry");
    const entry = repo.create(body);
    const saved = await repo.save(entry);

    return NextResponse.json({ data: saved }, { status: 201 });
  } catch (error) {
    console.error("[API] POST /api/mood error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
