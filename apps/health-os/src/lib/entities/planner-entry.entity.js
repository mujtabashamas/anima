const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "PlannerEntry",
  tableName: "planner_entries",
  columns: {
    id: {
      type: "uuid",
      primary: true,
      generated: "uuid",
    },
    userId: {
      type: "uuid",
    },
    type: {
      type: "varchar",
      length: 20,
      comment: "weekly | monthly",
    },
    date: {
      type: "date",
    },
    title: {
      type: "varchar",
      length: 255,
      nullable: true,
      comment: "e.g. day name or event name",
    },
    priority: {
      type: "text",
      nullable: true,
    },
    todos: {
      type: "text",
      nullable: true,
    },
    event: {
      type: "varchar",
      length: 500,
      nullable: true,
    },
    eventType: {
      type: "varchar",
      length: 50,
      nullable: true,
      comment: "meeting | reminder | deadline",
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
