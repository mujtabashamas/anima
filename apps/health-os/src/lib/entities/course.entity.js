const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "Course",
  tableName: "courses",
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
      comment: 'e.g. "Online Course"',
    },
    platform: {
      type: "varchar",
      length: 255,
      nullable: true,
    },
    status: {
      type: "varchar",
      length: 30,
      default: "not_started",
      comment: "not_started | ongoing | completed",
    },
    price: {
      type: "decimal",
      precision: 8,
      scale: 2,
      nullable: true,
    },
    courseDate: {
      type: "date",
      nullable: true,
    },
    totalModules: {
      type: "int",
      default: 0,
    },
    completedModules: {
      type: "int",
      default: 0,
    },
    link: {
      type: "varchar",
      length: 500,
      nullable: true,
    },
    description: {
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
