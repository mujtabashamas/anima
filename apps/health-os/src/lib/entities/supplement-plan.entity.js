const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "SupplementPlan",
  tableName: "supplement_plans",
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
    },
    brand: {
      type: "varchar",
      length: 255,
      nullable: true,
    },
    intakeTime: {
      type: "varchar",
      length: 30,
      nullable: true,
      comment: "morning | evening | with_meal",
    },
    dosage: {
      type: "varchar",
      length: 100,
      nullable: true,
    },
    price: {
      type: "decimal",
      precision: 8,
      scale: 2,
      nullable: true,
    },
    purchasedOn: {
      type: "date",
      nullable: true,
    },
    expiryDate: {
      type: "date",
      nullable: true,
    },
    imageUrl: {
      type: "varchar",
      length: 500,
      nullable: true,
    },
    url: {
      type: "varchar",
      length: 500,
      nullable: true,
    },
    isActive: {
      type: "boolean",
      default: true,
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
