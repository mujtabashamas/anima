import { NextResponse } from "next/server";

const { getRepo } = require("@/lib/db/get-repo");

// GET /api/training/categories
export async function GET() {
  try {
    const repo = await getRepo("WorkoutCategory");
    const categories = await repo.find({
      order: { sortOrder: "ASC" },
    });

    return NextResponse.json({ data: categories });
  } catch (error) {
    console.error("[API] GET /api/training/categories error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/training/categories
export async function POST(request) {
  try {
    const body = await request.json();
    const { name } = body;

    if (!name) {
      return NextResponse.json(
        { error: "Missing required field: name" },
        { status: 400 }
      );
    }

    const repo = await getRepo("WorkoutCategory");
    const category = repo.create(body);
    const saved = await repo.save(category);

    return NextResponse.json({ data: saved }, { status: 201 });
  } catch (error) {
    console.error("[API] POST /api/training/categories error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
