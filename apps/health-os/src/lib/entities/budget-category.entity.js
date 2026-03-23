const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "BudgetCategory",
  tableName: "budget_categories",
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
      comment: "e.g. Salary & Wages, Rent, Grocery",
    },
    type: {
      type: "varchar",
      length: 30,
      comment: "income, expense, saving",
    },
    monthlyTarget: {
      type: "decimal",
      precision: 12,
      scale: 2,
      default: 0,
    },
    sortOrder: {
      type: "int",
      default: 0,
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
