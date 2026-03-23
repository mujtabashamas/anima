const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "WorkoutCategory",
  tableName: "workout_categories",
  columns: {
    id: {
      type: "uuid",
      primary: true,
      generated: "uuid",
    },
    name: {
      type: "varchar",
      length: 100,
    },
    description: {
      type: "text",
      nullable: true,
    },
    sortOrder: {
      type: "int",
      default: 0,
    },
  },
});
