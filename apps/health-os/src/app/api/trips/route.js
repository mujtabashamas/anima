import { NextResponse } from "next/server";

const { getRepo } = require("@/lib/db/get-repo");

// GET /api/trips?userId=xxx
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

    const repo = await getRepo("Trip");
    const trips = await repo.find({
      where: { userId },
      order: { startDate: "DESC" },
    });

    return NextResponse.json({ data: trips });
  } catch (error) {
    console.error("[API] GET /api/trips error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/trips
export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, destination } = body;

    if (!userId || !destination) {
      return NextResponse.json(
        { error: "Missing required fields: userId, destination" },
        { status: 400 }
      );
    }

    const repo = await getRepo("Trip");
    const trip = repo.create(body);
    const saved = await repo.save(trip);

    return NextResponse.json({ data: saved }, { status: 201 });
  } catch (error) {
    console.error("[API] POST /api/trips error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
