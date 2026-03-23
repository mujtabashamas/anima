import { NextResponse } from "next/server";

const { getRepo } = require("@/lib/db/get-repo");

// GET /api/wishlist?userId=xxx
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

    const repo = await getRepo("WishlistItem");
    const items = await repo.find({
      where: { userId },
      order: { createdAt: "DESC" },
    });

    return NextResponse.json({ data: items });
  } catch (error) {
    console.error("[API] GET /api/wishlist error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/wishlist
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

    const repo = await getRepo("WishlistItem");
    const item = repo.create(body);
    const saved = await repo.save(item);

    return NextResponse.json({ data: saved }, { status: 201 });
  } catch (error) {
    console.error("[API] POST /api/wishlist error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
