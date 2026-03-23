import { NextResponse } from "next/server";

const { getRepo } = require("@/lib/db/get-repo");

// GET /api/cleaning?userId=xxx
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

    const repo = await getRepo("CleaningTask");
    const tasks = await repo.find({
      where: { userId },
      order: { date: "DESC" },
    });

    return NextResponse.json({ data: tasks });
  } catch (error) {
    console.error("[API] GET /api/cleaning error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/cleaning
export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, name, room, date } = body;

    if (!userId || !name || !room || !date) {
      return NextResponse.json(
        { error: "Missing required fields: userId, name, room, date" },
        { status: 400 }
      );
    }

    const repo = await getRepo("CleaningTask");
    const task = repo.create(body);
    const saved = await repo.save(task);

    return NextResponse.json({ data: saved }, { status: 201 });
  } catch (error) {
    console.error("[API] POST /api/cleaning error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
