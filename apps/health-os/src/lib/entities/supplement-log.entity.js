const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "SupplementLog",
  tableName: "supplement_logs",
  columns: {
    id: {
      type: "uuid",
      primary: true,
      generated: "uuid",
    },
    userId: {
      type: "uuid",
    },
    supplementId: {
      type: "uuid",
    },
    date: {
      type: "date",
    },
    taken: {
      type: "boolean",
      default: false,
    },
    createdAt: {
      type: "timestamp",
      createDate: true,
    },
  },
  relations: {
    user: {
      type: "many-to-one",
      target: "UserProfile",
      joinColumn: { name: "userId" },
    },
    supplement: {
      type: "many-to-one",
      target: "SupplementPlan",
      joinColumn: { name: "supplementId" },
    },
  },
});
