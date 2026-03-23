const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "ShoppingItem",
  tableName: "shopping_items",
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
      comment:
        "Pantry: fruit_veg, grains_legumes, fish_meat, eggs_dairy, nuts_seeds_oil, seasonings_condiments, herbs_spices, snacks, beverages, baking, non_dairy, other | Supplies: bathroom, kitchen, cleaning, first_aid, home_maintenance, office, laundry",
    },
    listType: {
      type: "varchar",
      length: 30,
      comment: "pantry | supplies",
    },
    inStock: {
      type: "boolean",
      default: true,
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
