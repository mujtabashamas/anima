const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "ClothingItem",
  tableName: "clothing_items",
  columns: {
    id: {
      type: "uuid",
      primary: true,
      generated: "uuid",
    },
    userId: {
      type: "uuid",
    },
    categoryId: {
      type: "uuid",
      nullable: true,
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
    color: {
      type: "varchar",
      length: 50,
      nullable: true,
    },
    size: {
      type: "varchar",
      length: 20,
      nullable: true,
    },
    price: {
      type: "decimal",
      precision: 8,
      scale: 2,
      nullable: true,
    },
    purchasedDate: {
      type: "date",
      nullable: true,
    },
    dayOfWeek: {
      type: "varchar",
      length: 20,
      nullable: true,
      comment: "For weekly outfit planning",
    },
    season: {
      type: "varchar",
      length: 100,
      nullable: true,
      comment: "Comma-separated: spring,summer,fall,winter",
    },
    occasion: {
      type: "varchar",
      length: 200,
      nullable: true,
      comment: "Comma-separated: casual,date_night,evening,smart_casual",
    },
    isFavorite: {
      type: "boolean",
      default: false,
    },
    imageUrl: {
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
    category: {
      type: "many-to-one",
      target: "ClothingCategory",
      joinColumn: { name: "categoryId" },
    },
  },
});
