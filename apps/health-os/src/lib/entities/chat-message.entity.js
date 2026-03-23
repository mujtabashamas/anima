const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "ChatMessage",
  tableName: "chat_messages",
  columns: {
    id: {
      type: "uuid",
      primary: true,
      generated: "uuid",
    },
    sessionId: {
      type: "uuid",
    },
    role: {
      type: "varchar",
      length: 20,
      comment: "user | assistant | system",
    },
    content: {
      type: "text",
    },
    sources: {
      type: "jsonb",
      nullable: true,
      comment: "Array of {chunkId, documentName, relevanceScore} used for this response",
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
    session: {
      type: "many-to-one",
      target: "ChatSession",
      joinColumn: { name: "sessionId" },
      onDelete: "CASCADE",
    },
  },
});
