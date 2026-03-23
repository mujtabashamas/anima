const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "WorkoutProgress",
  tableName: "workout_progress",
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
      default: "My Progress",
    },
    startDate: {
      type: "date",
      nullable: true,
    },
    endDate: {
      type: "date",
      nullable: true,
    },
    initialWeightKg: {
      type: "decimal",
      precision: 5,
      scale: 1,
      nullable: true,
    },
    currentWeightKg: {
      type: "decimal",
      precision: 5,
      scale: 1,
      nullable: true,
    },
    goalWeightKg: {
      type: "decimal",
      precision: 5,
      scale: 1,
      nullable: true,
    },
    waistCm: {
      type: "decimal",
      precision: 5,
      scale: 1,
      nullable: true,
    },
    chestCm: {
      type: "decimal",
      precision: 5,
      scale: 1,
      nullable: true,
    },
    armsCm: {
      type: "decimal",
      precision: 5,
      scale: 1,
      nullable: true,
    },
    legsCm: {
      type: "decimal",
      precision: 5,
      scale: 1,
      nullable: true,
    },
    notes: {
      type: "text",
      nullable: true,
    },
    imageUrl: {
      type: "varchar",
      length: 500,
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
