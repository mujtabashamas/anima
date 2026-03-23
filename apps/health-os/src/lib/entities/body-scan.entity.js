const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "BodyScan",
  tableName: "body_scans",
  columns: {
    id: {
      type: "uuid",
      primary: true,
      generated: "uuid",
    },
    userId: {
      type: "uuid",
    },
    scannedAt: {
      type: "timestamp",
    },
    // Core
    weightKg: { type: "decimal", precision: 6, scale: 2 },
    heightCm: { type: "decimal", precision: 5, scale: 1, nullable: true },
    bmi: { type: "decimal", precision: 4, scale: 1, nullable: true },
    // Fat
    fatPercent: { type: "decimal", precision: 4, scale: 1, nullable: true },
    bodyFatWeightKg: { type: "decimal", precision: 5, scale: 1, nullable: true },
    visceralFat: { type: "decimal", precision: 4, scale: 1, nullable: true },
    obesityDegreePercent: { type: "decimal", precision: 4, scale: 1, nullable: true },
    // Muscle
    skeletalMusclePercent: { type: "decimal", precision: 4, scale: 1, nullable: true },
    skeletalMuscleWeightKg: { type: "decimal", precision: 5, scale: 1, nullable: true },
    musclePercent: { type: "decimal", precision: 4, scale: 1, nullable: true },
    muscleWeightKg: { type: "decimal", precision: 5, scale: 1, nullable: true },
    // Water
    waterPercent: { type: "decimal", precision: 4, scale: 1, nullable: true },
    waterWeightKg: { type: "decimal", precision: 5, scale: 1, nullable: true },
    // Other
    boneMassKg: { type: "decimal", precision: 4, scale: 1, nullable: true },
    metabolismKcal: { type: "decimal", precision: 6, scale: 1, nullable: true },
    proteinPercent: { type: "decimal", precision: 4, scale: 1, nullable: true },
    bodyAge: { type: "int", nullable: true },
    weightWithoutFatKg: { type: "decimal", precision: 5, scale: 2, nullable: true },
    actualAge: { type: "int", nullable: true },
    // Status tags (optional — for storing the scale's own ratings)
    overallStatus: {
      type: "varchar",
      length: 30,
      nullable: true,
      comment: "low, healthy, high, obese, perfect, severe",
    },
    notes: { type: "text", nullable: true },
    source: {
      type: "varchar",
      length: 100,
      nullable: true,
      comment: "e.g. smart_scale, dexa, manual",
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
