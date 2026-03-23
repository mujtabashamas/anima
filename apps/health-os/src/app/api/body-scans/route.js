import { NextResponse } from "next/server";

const { getRepo } = require("@/lib/db/get-repo");

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    if (!userId) return NextResponse.json({ error: "userId is required" }, { status: 400 });

    const repo = await getRepo("BodyScan");
    const scans = await repo.find({
      where: { userId },
      order: { scannedAt: "DESC" },
      take: 100,
    });
    return NextResponse.json({ data: scans });
  } catch (error) {
    console.error("[API] GET /api/body-scans error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, weightKg, scannedAt } = body;
    if (!userId || !weightKg || !scannedAt) {
      return NextResponse.json({ error: "Missing required fields: userId, weightKg, scannedAt" }, { status: 400 });
    }
    const repo = await getRepo("BodyScan");
    const scan = repo.create(body);
    const saved = await repo.save(scan);
    return NextResponse.json({ data: saved }, { status: 201 });
  } catch (error) {
    console.error("[API] POST /api/body-scans error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
