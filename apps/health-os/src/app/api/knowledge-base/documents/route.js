import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";

const { getRepo } = require("@/lib/db/get-repo");

// GET /api/knowledge-base/documents?knowledgeBaseId=xxx
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const knowledgeBaseId = searchParams.get("knowledgeBaseId");

    if (!knowledgeBaseId) {
      return NextResponse.json(
        { error: "knowledgeBaseId is required" },
        { status: 400 }
      );
    }

    const repo = await getRepo("KBDocument");
    const docs = await repo.find({
      where: { knowledgeBaseId },
      order: { createdAt: "DESC" },
    });

    return NextResponse.json({ data: docs });
  } catch (error) {
    console.error("[API] GET /api/knowledge-base/documents error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// POST /api/knowledge-base/documents — multipart file upload
export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const knowledgeBaseId = formData.get("knowledgeBaseId");

    if (!file || !knowledgeBaseId) {
      return NextResponse.json(
        { error: "Missing required fields: file, knowledgeBaseId" },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Save to local uploads directory
    const uploadsDir = join(process.cwd(), "uploads", knowledgeBaseId);
    await mkdir(uploadsDir, { recursive: true });
    const filePath = join(uploadsDir, file.name);
    await writeFile(filePath, buffer);

    // Determine file type
    const ext = file.name.split(".").pop().toLowerCase();
    const allowedTypes = ["pdf", "txt", "md", "csv", "json", "docx"];
    if (!allowedTypes.includes(ext)) {
      return NextResponse.json(
        { error: `Unsupported file type: .${ext}. Allowed: ${allowedTypes.join(", ")}` },
        { status: 400 }
      );
    }

    // Create document record
    const docRepo = await getRepo("KBDocument");
    const doc = docRepo.create({
      knowledgeBaseId,
      fileName: file.name,
      fileType: ext,
      fileSize: buffer.length,
      filePath,
      status: "pending",
    });
    const saved = await docRepo.save(doc);

    // Update KB document count
    const kbRepo = await getRepo("KnowledgeBase");
    await kbRepo.increment({ id: knowledgeBaseId }, "documentCount", 1);

    return NextResponse.json({ data: saved }, { status: 201 });
  } catch (error) {
    console.error("[API] POST /api/knowledge-base/documents error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
