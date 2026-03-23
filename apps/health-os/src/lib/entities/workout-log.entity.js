const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "WorkoutLog",
  tableName: "workout_logs",
  columns: {
    id: {
      type: "uuid",
      primary: true,
      generated: "uuid",
    },
    userId: {
      type: "uuid",
    },
    categoryId: {
      type: "uuid",
      nullable: true,
    },
    date: {
      type: "date",
    },
    exercises: {
      type: "text",
      nullable: true,
    },
    durationMinutes: {
      type: "int",
      nullable: true,
    },
    caloriesBurned: {
      type: "int",
      nullable: true,
    },
    notes: {
      type: "text",
      nullable: true,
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
    category: {
      type: "many-to-one",
      target: "WorkoutCategory",
      joinColumn: { name: "categoryId" },
    },
  },
});
