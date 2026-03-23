import { NextResponse } from "next/server";

const { getRepo } = require("@/lib/db/get-repo");

// GET /api/sleep?userId=xxx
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

    const repo = await getRepo("SleepLog");
    const logs = await repo.find({
      where: { userId },
      order: { dateRecorded: "DESC" },
      take: 90,
    });

    return NextResponse.json({ data: logs });
  } catch (error) {
    console.error("[API] GET /api/sleep error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/sleep
export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, dateRecorded, bedtime, wakeTime, sleepMinutes } = body;

    if (!userId || !dateRecorded || !bedtime || !wakeTime || !sleepMinutes) {
      return NextResponse.json(
        { error: "Missing required fields: userId, dateRecorded, bedtime, wakeTime, sleepMinutes" },
        { status: 400 }
      );
    }

    const repo = await getRepo("SleepLog");
    const log = repo.create(body);
    const saved = await repo.save(log);

    return NextResponse.json({ data: saved }, { status: 201 });
  } catch (error) {
    console.error("[API] POST /api/sleep error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
