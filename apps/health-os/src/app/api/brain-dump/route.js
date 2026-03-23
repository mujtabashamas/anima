import { NextResponse } from "next/server";

const { getRepo } = require("@/lib/db/get-repo");

// GET /api/brain-dump?userId=xxx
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

    const repo = await getRepo("BrainDump");
    const entries = await repo.find({
      where: { userId },
      order: { createdAt: "DESC" },
    });

    return NextResponse.json({ data: entries });
  } catch (error) {
    console.error("[API] GET /api/brain-dump error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/brain-dump
export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, content, category } = body;

    if (!userId || !content || !category) {
      return NextResponse.json(
        { error: "Missing required fields: userId, content, category" },
        { status: 400 }
      );
    }

    const repo = await getRepo("BrainDump");
    const entry = repo.create(body);
    const saved = await repo.save(entry);

    return NextResponse.json({ data: saved }, { status: 201 });
  } catch (error) {
    console.error("[API] POST /api/brain-dump error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
