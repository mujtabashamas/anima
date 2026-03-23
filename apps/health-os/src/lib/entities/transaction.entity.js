const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "Transaction",
  tableName: "transactions",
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
    date: {
      type: "date",
    },
    amount: {
      type: "decimal",
      precision: 12,
      scale: 2,
    },
    type: {
      type: "varchar",
      length: 30,
      comment: "income, expense, saving, transfer",
    },
    categoryId: {
      type: "uuid",
      nullable: true,
    },
    fromAccountId: {
      type: "uuid",
      nullable: true,
    },
    toAccountId: {
      type: "uuid",
      nullable: true,
    },
    currency: {
      type: "varchar",
      length: 10,
      default: "USD",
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
      target: "BudgetCategory",
      joinColumn: { name: "categoryId" },
    },
    fromAccount: {
      type: "many-to-one",
      target: "Account",
      joinColumn: { name: "fromAccountId" },
    },
    toAccount: {
      type: "many-to-one",
      target: "Account",
      joinColumn: { name: "toAccountId" },
    },
  },
});
