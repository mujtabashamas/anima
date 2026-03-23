const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "KBDocument",
  tableName: "kb_documents",
  columns: {
    id: {
      type: "uuid",
      primary: true,
      generated: "uuid",
    },
    knowledgeBaseId: {
      type: "uuid",
    },
    fileName: {
      type: "varchar",
      length: 500,
    },
    fileType: {
      type: "varchar",
      length: 50,
      comment: "pdf, txt, md, csv, docx, json",
    },
    fileSize: {
      type: "int",
      comment: "Size in bytes",
    },
    filePath: {
      type: "varchar",
      length: 1000,
      nullable: true,
      comment: "Local path or S3/storage URL",
    },
    status: {
      type: "varchar",
      length: 30,
      default: "pending",
      comment: "pending | processing | ready | failed",
    },
    textContent: {
      type: "text",
      nullable: true,
      comment: "Full extracted text from the file",
    },
    chunkCount: {
      type: "int",
      default: 0,
    },
    error: {
      type: "text",
      nullable: true,
      comment: "Error message if processing failed",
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
  },
});
