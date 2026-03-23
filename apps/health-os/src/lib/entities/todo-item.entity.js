const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "TodoItem",
  tableName: "todo_items",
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
    completed: {
      type: "boolean",
      default: false,
    },
    dueBy: {
      type: "date",
      nullable: true,
    },
    priority: {
      type: "varchar",
      length: 20,
      nullable: true,
      comment: "high | mid | low",
    },
    projectId: {
      type: "uuid",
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
    project: {
      type: "many-to-one",
      target: "Project",
      joinColumn: { name: "projectId" },
      nullable: true,
    },
  },
});
