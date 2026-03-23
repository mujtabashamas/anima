import { NextResponse } from "next/server";

const { getRepo } = require("@/lib/db/get-repo");

// GET /api/transactions?userId=xxx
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

    const repo = await getRepo("Transaction");
    const transactions = await repo.find({
      where: { userId },
      order: { date: "DESC" },
      take: 200,
    });

    return NextResponse.json({ data: transactions });
  } catch (error) {
    console.error("[API] GET /api/transactions error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/transactions
export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, name, date, amount, type } = body;

    if (!userId || !name || !date || amount === undefined || !type) {
      return NextResponse.json(
        { error: "Missing required fields: userId, name, date, amount, type" },
        { status: 400 }
      );
    }

    const repo = await getRepo("Transaction");
    const transaction = repo.create(body);
    const saved = await repo.save(transaction);

    return NextResponse.json({ data: saved }, { status: 201 });
  } catch (error) {
    console.error("[API] POST /api/transactions error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
