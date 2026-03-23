import { NextResponse } from "next/server";

const { getRepo } = require("@/lib/db/get-repo");

// GET /api/budgeting?userId=xxx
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

    const repo = await getRepo("BudgetCategory");
    const categories = await repo.find({
      where: { userId },
      order: { sortOrder: "ASC" },
    });

    return NextResponse.json({ data: categories });
  } catch (error) {
    console.error("[API] GET /api/budgeting error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/budgeting
export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, name, type } = body;

    if (!userId || !name || !type) {
      return NextResponse.json(
        { error: "Missing required fields: userId, name, type" },
        { status: 400 }
      );
    }

    const repo = await getRepo("BudgetCategory");
    const category = repo.create(body);
    const saved = await repo.save(category);

    return NextResponse.json({ data: saved }, { status: 201 });
  } catch (error) {
    console.error("[API] POST /api/budgeting error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
