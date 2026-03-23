const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "GoalArea",
  tableName: "goal_areas",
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
      comment: "e.g. Finance, Health & Fitness, Career & Professional",
    },
    sortOrder: {
      type: "int",
      default: 0,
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
