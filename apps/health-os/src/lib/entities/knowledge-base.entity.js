const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "KnowledgeBase",
  tableName: "knowledge_bases",
  columns: {
    id: {
      type: "uuid",
      primary: true,
      generated: "uuid",
    },
    userId: {
      type: "uuid",
    },
    name: {
      type: "varchar",
      length: 255,
    },
    description: {
      type: "text",
      nullable: true,
    },
    scope: {
      type: "varchar",
      length: 50,
      default: "global",
      comment: "global | health | finance | productivity | lifestyle",
    },
    documentCount: {
      type: "int",
      default: 0,
    },
    totalChunks: {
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
  },
});
