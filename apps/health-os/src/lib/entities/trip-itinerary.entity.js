const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "TripItinerary",
  tableName: "trip_itineraries",
  columns: {
    id: {
      type: "uuid",
      primary: true,
      generated: "uuid",
    },
    tripId: {
      type: "uuid",
    },
    dayNumber: {
      type: "int",
    },
    date: {
      type: "date",
      nullable: true,
    },
    morning: {
      type: "text",
      nullable: true,
    },
    afternoon: {
      type: "text",
      nullable: true,
    },
    evening: {
      type: "text",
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
