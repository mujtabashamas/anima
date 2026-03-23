const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "ClothingCategory",
  tableName: "clothing_categories",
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
      length: 50,
      comment: "top | bottom | outwear | one_piece | shoes | bag | accessory | jewelry | sport | swim | other",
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
