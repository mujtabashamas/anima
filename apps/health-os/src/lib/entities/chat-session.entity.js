const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "ChatSession",
  tableName: "chat_sessions",
  columns: {
    id: {
      type: "uuid",
      primary: true,
      generated: "uuid",
    },
    userId: {
      type: "uuid",
    },
    knowledgeBaseId: {
      type: "uuid",
      nullable: true,
      comment: "Optional — chat can work without a KB attached",
    },
    title: {
      type: "varchar",
      length: 255,
      default: "New Chat",
    },
    context: {
      type: "varchar",
      length: 50,
      nullable: true,
      comment: "Which section spawned this chat: health, finance, productivity, lifestyle, global",
    },
    messageCount: {
      type: "int",
      default: 0,
    },
    createdAt: {
      type: "timestamp",
      createDate: true,
    },
    updatedAt: {
      type: "timestamp",
      updateDate: true,
    },
  },
  relations: {
    user: {
      type: "many-to-one",
      target: "UserProfile",
      joinColumn: { name: "userId" },
    },
    knowledgeBase: {
      type: "many-to-one",
      target: "KnowledgeBase",
      joinColumn: { name: "knowledgeBaseId" },
      nullable: true,
    },
  },
});
