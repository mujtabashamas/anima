const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "TimeBlock",
  tableName: "time_blocks",
  columns: {
    id: {
      type: "uuid",
      primary: true,
      generated: "uuid",
    },
    userId: {
      type: "uuid",
    },
    time: {
      type: "varchar",
      length: 20,
      comment: "e.g. 07:00 AM, 02:00 PM",
    },
    title: {
      type: "varchar",
      length: 255,
      nullable: true,
    },
    dayOfWeek: {
      type: "varchar",
      length: 20,
      nullable: true,
      comment: "monday-sunday, or null for daily default",
    },
    color: {
      type: "varchar",
      length: 30,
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
