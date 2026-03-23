const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "Bill",
  tableName: "bills",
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
    amount: {
      type: "decimal",
      precision: 12,
      scale: 2,
    },
    dueDate: {
      type: "date",
      nullable: true,
    },
    frequency: {
      type: "varchar",
      length: 30,
      nullable: true,
      comment: "monthly, quarterly, yearly",
    },
    isPaid: {
      type: "boolean",
      default: false,
    },
    notes: {
      type: "text",
      nullable: true,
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
