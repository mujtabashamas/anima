const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "Recipe",
  tableName: "recipes",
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
    calories: {
      type: "int",
      nullable: true,
    },
    protein: {
      type: "int",
      nullable: true,
      comment: "Grams of protein",
    },
    carbs: {
      type: "int",
      nullable: true,
      comment: "Grams of carbs",
    },
    fat: {
      type: "int",
      nullable: true,
      comment: "Grams of fat",
    },
    prepTimeMinutes: {
      type: "int",
      nullable: true,
    },
    cookTimeMinutes: {
      type: "int",
      nullable: true,
    },
    mealType: {
      type: "varchar",
      length: 30,
      comment: "breakfast | lunch | dinner | post_workout | snack",
    },
    days: {
      type: "varchar",
      length: 255,
      nullable: true,
      comment: "Comma-separated: monday,tuesday,etc",
    },
    dietaryTags: {
      type: "varchar",
      length: 255,
      nullable: true,
      comment: "Comma-separated: high-protein,low-fat,etc",
    },
    servings: {
      type: "int",
      nullable: true,
    },
    ingredients: {
      type: "text",
      nullable: true,
    },
    instructions: {
      type: "text",
      nullable: true,
    },
    recipeUrl: {
      type: "varchar",
      length: 500,
      nullable: true,
    },
    isFavorite: {
      type: "boolean",
      default: false,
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
