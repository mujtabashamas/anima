const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "CleaningTask",
  tableName: "cleaning_tasks",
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
      comment: "Task description",
    },
    room: {
      type: "varchar",
      length: 50,
      comment: "daily | bedroom | living_room | kitchen | bathroom | office | general",
    },
    date: {
      type: "date",
    },
    completed: {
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
  },
});
