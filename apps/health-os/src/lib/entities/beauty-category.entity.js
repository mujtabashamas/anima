const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "BeautyCategory",
  tableName: "beauty_categories",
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
      length: 100,
      comment: "Haircare | Skincare | Nail Care | Makeup | Fragrance | Bath & Body",
    },
    goal: {
      type: "text",
      nullable: true,
    },
    profileDetails: {
      type: "text",
      nullable: true,
    },
    sortOrder: {
      type: "int",
      default: 0,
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
  },
});
