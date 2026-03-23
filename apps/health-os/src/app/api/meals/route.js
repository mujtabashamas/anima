import { NextResponse } from "next/server";

const { getRepo } = require("@/lib/db/get-repo");

// GET /api/meals?userId=xxx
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

    const repo = await getRepo("Recipe");
    const recipes = await repo.find({
      where: { userId },
      order: { createdAt: "DESC" },
      take: 100,
    });

    return NextResponse.json({ data: recipes });
  } catch (error) {
    console.error("[API] GET /api/meals error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/meals
export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, name, mealType } = body;

    if (!userId || !name || !mealType) {
      return NextResponse.json(
        { error: "Missing required fields: userId, name, mealType" },
        { status: 400 }
      );
    }

    const repo = await getRepo("Recipe");
    const recipe = repo.create(body);
    const saved = await repo.save(recipe);

    return NextResponse.json({ data: saved }, { status: 201 });
  } catch (error) {
    console.error("[API] POST /api/meals error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
