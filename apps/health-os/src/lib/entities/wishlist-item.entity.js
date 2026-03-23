const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "WishlistItem",
  tableName: "wishlist_items",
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
    brand: {
      type: "varchar",
      length: 255,
      nullable: true,
    },
    category: {
      type: "varchar",
      length: 100,
      nullable: true,
    },
    price: {
      type: "decimal",
      precision: 12,
      scale: 2,
      nullable: true,
    },
    priority: {
      type: "varchar",
      length: 30,
      nullable: true,
      comment: "need, want, nice_to_have",
    },
    purchased: {
      type: "boolean",
      default: false,
    },
    productUrl: {
      type: "varchar",
      length: 500,
      nullable: true,
    },
    imageUrl: {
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
