const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "Goal",
  tableName: "goals",
  columns: {
    id: {
      type: "uuid",
      primary: true,
      generated: "uuid",
    },
    userId: {
      type: "uuid",
    },
    areaId: {
      type: "uuid",
      nullable: true,
    },
    title: {
      type: "varchar",
      length: 255,
    },
    status: {
      type: "varchar",
      length: 30,
      default: "in_progress",
      comment: "in_progress | achieved | overdue | abandoned",
    },
    deadline: {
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
    area: {
      type: "many-to-one",
      target: "GoalArea",
      joinColumn: { name: "areaId" },
      nullable: true,
    },
  },
});
