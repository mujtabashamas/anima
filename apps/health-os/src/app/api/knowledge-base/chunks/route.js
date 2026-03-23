import { NextResponse } from "next/server";

const { getRepo } = require("@/lib/db/get-repo");

// GET /api/knowledge-base/chunks?knowledgeBaseId=xxx&q=search+term
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const knowledgeBaseId = searchParams.get("knowledgeBaseId");
    const query = searchParams.get("q");

    if (!knowledgeBaseId) {
      return NextResponse.json(
        { error: "knowledgeBaseId is required" },
        { status: 400 }
      );
    }

    const repo = await getRepo("KBChunk");

    if (query) {
      // Basic text search — will be replaced with vector similarity search
      const chunks = await repo
        .createQueryBuilder("chunk")
        .where("chunk.knowledgeBaseId = :knowledgeBaseId", { knowledgeBaseId })
        .andWhere("chunk.content ILIKE :query", { query: `%${query}%` })
        .orderBy("chunk.chunkIndex", "ASC")
        .limit(20)
        .getMany();

      return NextResponse.json({ data: chunks });
    }

    const chunks = await repo.find({
      where: { knowledgeBaseId },
      order: { chunkIndex: "ASC" },
      take: 100,
    });

    return NextResponse.json({ data: chunks });
  } catch (error) {
    console.error("[API] GET /api/knowledge-base/chunks error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
