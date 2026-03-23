import { NextResponse } from "next/server";

const { getRepo } = require("@/lib/db/get-repo");

// GET /api/accounts?userId=xxx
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

    const repo = await getRepo("Account");
    const accounts = await repo.find({
      where: { userId },
      order: { createdAt: "DESC" },
    });

    return NextResponse.json({ data: accounts });
  } catch (error) {
    console.error("[API] GET /api/accounts error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/accounts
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

    const repo = await getRepo("Account");
    const account = repo.create(body);
    const saved = await repo.save(account);

    return NextResponse.json({ data: saved }, { status: 201 });
  } catch (error) {
    console.error("[API] POST /api/accounts error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
