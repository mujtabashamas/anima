const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "Project",
  tableName: "projects",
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
    status: {
      type: "varchar",
      length: 30,
      default: "planning",
      comment: "planning | in_progress | completed | on_hold",
    },
    priority: {
      type: "varchar",
      length: 20,
      nullable: true,
      comment: "high | mid | low",
    },
    type: {
      type: "varchar",
      length: 100,
      nullable: true,
    },
    startDate: {
      type: "date",
      nullable: true,
    },
    dueDate: {
      type: "date",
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
  },
});
