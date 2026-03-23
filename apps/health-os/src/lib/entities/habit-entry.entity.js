const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "HabitEntry",
  tableName: "habit_entries",
  columns: {
    id: {
      type: "uuid",
      primary: true,
      generated: "uuid",
    },
    userId: {
      type: "uuid",
    },
    habitId: {
      type: "uuid",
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
    habit: {
      type: "many-to-one",
      target: "HabitDefinition",
      joinColumn: { name: "habitId" },
    },
  },
});
