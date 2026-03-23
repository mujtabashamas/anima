import { NextResponse } from "next/server";

const { getRepo } = require("@/lib/db/get-repo");

// GET /api/bills?userId=xxx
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

    const repo = await getRepo("Bill");
    const bills = await repo.find({
      where: { userId },
      order: { dueDate: "ASC" },
    });

    return NextResponse.json({ data: bills });
  } catch (error) {
    console.error("[API] GET /api/bills error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/bills
export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, name, amount } = body;

    if (!userId || !name || amount === undefined) {
      return NextResponse.json(
        { error: "Missing required fields: userId, name, amount" },
        { status: 400 }
      );
    }

    const repo = await getRepo("Bill");
    const bill = repo.create(body);
    const saved = await repo.save(bill);

    return NextResponse.json({ data: saved }, { status: 201 });
  } catch (error) {
    console.error("[API] POST /api/bills error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
