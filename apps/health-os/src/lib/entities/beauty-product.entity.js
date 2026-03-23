const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "BeautyProduct",
  tableName: "beauty_products",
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
    frequency: {
      type: "varchar",
      length: 30,
      nullable: true,
      comment: "daily | weekly | as_needed",
    },
    routineTime: {
      type: "varchar",
      length: 30,
      nullable: true,
      comment: "am | pm | both",
    },
    price: {
      type: "decimal",
      precision: 8,
      scale: 2,
      nullable: true,
    },
    rating: {
      type: "int",
      nullable: true,
      comment: "1-5",
    },
    dateOpened: {
      type: "date",
      nullable: true,
    },
    dateExpired: {
      type: "date",
      nullable: true,
    },
    size: {
      type: "varchar",
      length: 50,
      nullable: true,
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
      target: "BeautyCategory",
      joinColumn: { name: "categoryId" },
    },
  },
});
