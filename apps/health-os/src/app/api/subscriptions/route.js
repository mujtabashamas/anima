import { NextResponse } from "next/server";

const { getRepo } = require("@/lib/db/get-repo");

// GET /api/subscriptions?userId=xxx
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

    const repo = await getRepo("Subscription");
    const subscriptions = await repo.find({
      where: { userId },
      order: { createdAt: "DESC" },
    });

    return NextResponse.json({ data: subscriptions });
  } catch (error) {
    console.error("[API] GET /api/subscriptions error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/subscriptions
export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, name, amount, frequency } = body;

    if (!userId || !name || amount === undefined || !frequency) {
      return NextResponse.json(
        { error: "Missing required fields: userId, name, amount, frequency" },
        { status: 400 }
      );
    }

    const repo = await getRepo("Subscription");
    const subscription = repo.create(body);
    const saved = await repo.save(subscription);

    return NextResponse.json({ data: saved }, { status: 201 });
  } catch (error) {
    console.error("[API] POST /api/subscriptions error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
