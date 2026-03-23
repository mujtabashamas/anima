const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "Account",
  tableName: "accounts",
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
    type: {
      type: "varchar",
      length: 30,
      comment: "assets, liabilities",
    },
    startingBalance: {
      type: "decimal",
      precision: 12,
      scale: 2,
      default: 0,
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
