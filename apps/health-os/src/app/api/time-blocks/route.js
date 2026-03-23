import { NextResponse } from "next/server";

const { getRepo } = require("@/lib/db/get-repo");

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ error: "userId is required" }, { status: 400 });
    }

    const repo = await getRepo("TimeBlock");
    const blocks = await repo.find({
      where: { userId },
      order: { time: "ASC" },
    });

    return NextResponse.json({ data: blocks });
  } catch (error) {
    console.error("[API] GET /api/time-blocks error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, time } = body;

    if (!userId || !time) {
      return NextResponse.json(
        { error: "Missing required fields: userId, time" },
        { status: 400 }
      );
    }

    const repo = await getRepo("TimeBlock");
    const block = repo.create(body);
    const saved = await repo.save(block);

    return NextResponse.json({ data: saved }, { status: 201 });
  } catch (error) {
    console.error("[API] POST /api/time-blocks error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
