const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "BucketListItem",
  tableName: "bucket_list_items",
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
    category: {
      type: "varchar",
      length: 100,
      nullable: true,
      comment: "travel_destinations | cultural_experiences | etc",
    },
    priority: {
      type: "varchar",
      length: 20,
      nullable: true,
      comment: "high | medium | low",
    },
    targetDate: {
      type: "date",
      nullable: true,
    },
    completed: {
      type: "boolean",
      default: false,
    },
    notes: {
      type: "text",
      nullable: true,
    },
    coverImageUrl: {
      type: "varchar",
      length: 500,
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
