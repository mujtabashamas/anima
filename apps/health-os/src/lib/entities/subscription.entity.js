const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "Subscription",
  tableName: "subscriptions",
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
    category: {
      type: "varchar",
      length: 100,
      nullable: true,
      comment: "e.g. Software and Apps, Financial and Business",
    },
    amount: {
      type: "decimal",
      precision: 12,
      scale: 2,
    },
    frequency: {
      type: "varchar",
      length: 30,
      comment: "month, year, week",
    },
    startDate: {
      type: "date",
      nullable: true,
    },
    endDate: {
      type: "date",
      nullable: true,
    },
    status: {
      type: "varchar",
      length: 30,
      default: "active",
      comment: "active, cancelled, paused",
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
