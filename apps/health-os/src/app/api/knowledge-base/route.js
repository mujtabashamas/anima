import { NextResponse } from "next/server";

const { getRepo } = require("@/lib/db/get-repo");

// GET /api/knowledge-base?userId=xxx&scope=global
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const scope = searchParams.get("scope");

    if (!userId) {
      return NextResponse.json({ error: "userId is required" }, { status: 400 });
    }

    const repo = await getRepo("KnowledgeBase");
    const where = { userId };
    if (scope) where.scope = scope;

    const kbs = await repo.find({
      where,
      order: { updatedAt: "DESC" },
    });

    return NextResponse.json({ data: kbs });
  } catch (error) {
    console.error("[API] GET /api/knowledge-base error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// POST /api/knowledge-base
export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, name } = body;

    if (!userId || !name) {
      return NextResponse.json(
        { error: "Missing required fields: userId, name" },
        { status: 400 }
      );
    }

    const repo = await getRepo("KnowledgeBase");
    const kb = repo.create(body);
    const saved = await repo.save(kb);

    return NextResponse.json({ data: saved }, { status: 201 });
  } catch (error) {
    console.error("[API] POST /api/knowledge-base error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
