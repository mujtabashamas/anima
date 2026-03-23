const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "UserProfile",
  tableName: "user_profiles",
  columns: {
    id: {
      type: "uuid",
      primary: true,
      generated: "uuid",
    },
    name: {
      type: "varchar",
      length: 255,
    },
    email: {
      type: "varchar",
      length: 255,
      unique: true,
      nullable: true,
    },
    password: {
      type: "varchar",
      length: 255,
      nullable: true,
    },
    dateOfBirth: {
      type: "date",
      nullable: true,
    },
    sex: {
      type: "enum",
      enum: ["male", "female"],
      nullable: true,
    },
    heightCm: {
      type: "decimal",
      precision: 5,
      scale: 1,
      nullable: true,
    },
    targetWeightKg: {
      type: "decimal",
      precision: 5,
      scale: 1,
      nullable: true,
    },
    bloodType: {
      type: "varchar",
      length: 10,
      nullable: true,
    },
    timezone: {
      type: "varchar",
      length: 50,
      default: "UTC",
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
});
