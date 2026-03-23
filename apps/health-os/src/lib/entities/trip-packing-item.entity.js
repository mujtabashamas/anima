const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "TripPackingItem",
  tableName: "trip_packing_items",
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
    category: {
      type: "varchar",
      length: 50,
      comment: "documents | clothing | toiletries | technology | miscellaneous",
    },
    packed: {
      type: "boolean",
      default: false,
    },
    status: {
      type: "varchar",
      length: 30,
      default: "owned",
      comment: "owned | need_to_buy",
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
