const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "Trip",
  tableName: "trips",
  columns: {
    id: {
      type: "uuid",
      primary: true,
      generated: "uuid",
    },
    userId: {
      type: "uuid",
    },
    destination: {
      type: "varchar",
      length: 255,
    },
    status: {
      type: "varchar",
      length: 30,
      default: "upcoming",
      comment: "upcoming | in_progress | completed",
    },
    startDate: {
      type: "date",
      nullable: true,
    },
    endDate: {
      type: "date",
      nullable: true,
    },
    coverImageUrl: {
      type: "varchar",
      length: 500,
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
