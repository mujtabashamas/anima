const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "KBChunk",
  tableName: "kb_chunks",
  columns: {
    id: {
      type: "uuid",
      primary: true,
      generated: "uuid",
    },
    knowledgeBaseId: {
      type: "uuid",
    },
    documentId: {
      type: "uuid",
    },
    content: {
      type: "text",
      comment: "The actual text chunk",
    },
    embedding: {
      type: "jsonb",
      nullable: true,
      comment: "Vector embedding as float array — migrate to pgvector column later for perf",
    },
    chunkIndex: {
      type: "int",
      comment: "Order of this chunk within the document",
    },
    metadata: {
      type: "jsonb",
      nullable: true,
      comment: "Source page, section, headers, etc.",
    },
    tokenCount: {
      type: "int",
      nullable: true,
    },
    createdAt: {
      type: "timestamp",
      createDate: true,
    },
  },
  relations: {
    knowledgeBase: {
      type: "many-to-one",
      target: "KnowledgeBase",
      joinColumn: { name: "knowledgeBaseId" },
      onDelete: "CASCADE",
    },
    document: {
      type: "many-to-one",
      target: "KBDocument",
      joinColumn: { name: "documentId" },
      onDelete: "CASCADE",
    },
  },
});
