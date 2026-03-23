import { NextResponse } from "next/server";

const { getRepo } = require("@/lib/db/get-repo");

// GET /api/knowledge-base/chat?sessionId=xxx
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get("sessionId");
    const userId = searchParams.get("userId");

    if (sessionId) {
      // Get messages for a session
      const msgRepo = await getRepo("ChatMessage");
      const messages = await msgRepo.find({
        where: { sessionId },
        order: { createdAt: "ASC" },
      });
      return NextResponse.json({ data: messages });
    }

    if (userId) {
      // Get all chat sessions for user
      const sessionRepo = await getRepo("ChatSession");
      const sessions = await sessionRepo.find({
        where: { userId },
        order: { updatedAt: "DESC" },
      });
      return NextResponse.json({ data: sessions });
    }

    return NextResponse.json(
      { error: "sessionId or userId is required" },
      { status: 400 }
    );
  } catch (error) {
    console.error("[API] GET /api/knowledge-base/chat error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// POST /api/knowledge-base/chat — send a message
export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, sessionId, knowledgeBaseId, message, context } = body;

    if (!userId || !message) {
      return NextResponse.json(
        { error: "Missing required fields: userId, message" },
        { status: 400 }
      );
    }

    const sessionRepo = await getRepo("ChatSession");
    const msgRepo = await getRepo("ChatMessage");

    // Get or create session
    let session;
    if (sessionId) {
      session = await sessionRepo.findOne({ where: { id: sessionId } });
    }
    if (!session) {
      session = sessionRepo.create({
        userId,
        knowledgeBaseId: knowledgeBaseId || null,
        title: message.slice(0, 100),
        context: context || "global",
      });
      session = await sessionRepo.save(session);
    }

    // Save user message
    const userMsg = msgRepo.create({
      sessionId: session.id,
      role: "user",
      content: message,
    });
    await msgRepo.save(userMsg);

    // Retrieve relevant chunks if KB is attached
    let relevantChunks = [];
    const activeKbId = knowledgeBaseId || session.knowledgeBaseId;
    if (activeKbId) {
      const chunkRepo = await getRepo("KBChunk");
      // Basic text search for now — replace with vector similarity later
      relevantChunks = await chunkRepo
        .createQueryBuilder("chunk")
        .where("chunk.knowledgeBaseId = :kbId", { kbId: activeKbId })
        .andWhere("chunk.content ILIKE :q", { q: `%${message.split(" ").slice(0, 3).join("%")}%` })
        .orderBy("chunk.chunkIndex", "ASC")
        .limit(5)
        .getMany();
    }

    // Build context from chunks
    const chunkContext = relevantChunks.length > 0
      ? `\n\nRelevant knowledge:\n${relevantChunks.map((c) => c.content).join("\n---\n")}`
      : "";

    // TODO: Call AI API (Anthropic/OpenAI) with the message + context + chunks
    // For now, return a placeholder response
    const assistantContent = relevantChunks.length > 0
      ? `[KB Search found ${relevantChunks.length} relevant chunks. AI response will be generated here once API keys are configured.]`
      : "[AI response will be generated here once API keys are configured. Attach a Knowledge Base for RAG-powered answers.]";

    const assistantMsg = msgRepo.create({
      sessionId: session.id,
      role: "assistant",
      content: assistantContent,
      sources: relevantChunks.map((c) => ({
        chunkId: c.id,
        documentId: c.documentId,
        preview: c.content.slice(0, 100),
      })),
    });
    await msgRepo.save(assistantMsg);

    // Update session
    await sessionRepo.update(session.id, {
      messageCount: () => "messageCount + 2",
    });

    return NextResponse.json({
      data: {
        session,
        userMessage: userMsg,
        assistantMessage: assistantMsg,
        sources: relevantChunks.length,
      },
    });
  } catch (error) {
    console.error("[API] POST /api/knowledge-base/chat error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
