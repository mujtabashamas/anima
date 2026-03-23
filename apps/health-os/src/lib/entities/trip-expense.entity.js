const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "TripExpense",
  tableName: "trip_expenses",
  columns: {
    id: {
      type: "uuid",
      primary: true,
      generated: "uuid",
    },
    tripId: {
      type: "uuid",
    },
    name: {
      type: "varchar",
      length: 255,
    },
    amount: {
      type: "decimal",
      precision: 12,
      scale: 2,
    },
    category: {
      type: "varchar",
      length: 50,
      comment: "transportation | accommodation | food_dining | activities | shopping | miscellaneous",
    },
    date: {
      type: "date",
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
    trip: {
      type: "many-to-one",
      target: "Trip",
      joinColumn: { name: "tripId" },
    },
  },
});
