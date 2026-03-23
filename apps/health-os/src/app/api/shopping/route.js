import { NextResponse } from "next/server";

const { getRepo } = require("@/lib/db/get-repo");

// GET /api/shopping?userId=xxx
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

    const repo = await getRepo("ShoppingItem");
    const items = await repo.find({
      where: { userId },
      order: { name: "ASC" },
    });

    return NextResponse.json({ data: items });
  } catch (error) {
    console.error("[API] GET /api/shopping error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/shopping
export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, name, category, listType } = body;

    if (!userId || !name || !category || !listType) {
      return NextResponse.json(
        { error: "Missing required fields: userId, name, category, listType" },
        { status: 400 }
      );
    }

    const repo = await getRepo("ShoppingItem");
    const item = repo.create(body);
    const saved = await repo.save(item);

    return NextResponse.json({ data: saved }, { status: 201 });
  } catch (error) {
    console.error("[API] POST /api/shopping error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
