const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "WorkoutPlan",
  tableName: "workout_plans",
  columns: {
    id: {
      type: "uuid",
      primary: true,
      generated: "uuid",
    },
    userId: {
      type: "uuid",
    },
    dayOfWeek: {
      type: "varchar",
      length: 20,
      comment: "monday | tuesday | wednesday | thursday | friday | saturday | sunday",
    },
    categoryId: {
      type: "uuid",
      nullable: true,
    },
    intensity: {
      type: "varchar",
      length: 20,
      nullable: true,
      comment: "high | medium | low",
    },
    activities: {
      type: "text",
      nullable: true,
      comment: "Exercise list",
    },
    tags: {
      type: "varchar",
      length: 255,
      nullable: true,
      comment: "Comma-separated tags",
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
    category: {
      type: "many-to-one",
      target: "WorkoutCategory",
      joinColumn: { name: "categoryId" },
    },
  },
});
