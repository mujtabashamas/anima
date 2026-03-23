import { NextResponse } from "next/server";

const { getRepo } = require("@/lib/db/get-repo");

// GET /api/training/plan?userId=xxx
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

    const repo = await getRepo("WorkoutPlan");
    const plans = await repo.find({
      where: { userId },
      order: { dayOfWeek: "ASC" },
    });

    return NextResponse.json({ data: plans });
  } catch (error) {
    console.error("[API] GET /api/training/plan error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/training/plan
export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, dayOfWeek } = body;

    if (!userId || !dayOfWeek) {
      return NextResponse.json(
        { error: "Missing required fields: userId, dayOfWeek" },
        { status: 400 }
      );
    }

    const repo = await getRepo("WorkoutPlan");
    const plan = repo.create(body);
    const saved = await repo.save(plan);

    return NextResponse.json({ data: saved }, { status: 201 });
  } catch (error) {
    console.error("[API] POST /api/training/plan error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
