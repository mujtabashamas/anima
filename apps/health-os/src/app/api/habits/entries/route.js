import { NextResponse } from "next/server";

const { getRepo } = require("@/lib/db/get-repo");

// GET /api/habits/entries?userId=xxx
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

    const repo = await getRepo("HabitEntry");
    const entries = await repo.find({
      where: { userId },
      order: { date: "DESC" },
      take: 200,
    });

    return NextResponse.json({ data: entries });
  } catch (error) {
    console.error("[API] GET /api/habits/entries error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/habits/entries
export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, habitId, date } = body;

    if (!userId || !habitId || !date) {
      return NextResponse.json(
        { error: "Missing required fields: userId, habitId, date" },
        { status: 400 }
      );
    }

    const repo = await getRepo("HabitEntry");
    const entry = repo.create(body);
    const saved = await repo.save(entry);

    return NextResponse.json({ data: saved }, { status: 201 });
  } catch (error) {
    console.error("[API] POST /api/habits/entries error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
