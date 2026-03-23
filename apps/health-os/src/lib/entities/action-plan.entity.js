const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "ActionPlan",
  tableName: "action_plans",
  columns: {
    id: {
      type: "uuid",
      primary: true,
      generated: "uuid",
    },
    userId: {
      type: "uuid",
    },
    goalId: {
      type: "uuid",
    },
    name: {
      type: "varchar",
      length: 255,
    },
    done: {
      type: "boolean",
      default: false,
    },
    result: {
      type: "varchar",
      length: 30,
      nullable: true,
      comment: "on_track | need_attention | completed",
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
    goal: {
      type: "many-to-one",
      target: "Goal",
      joinColumn: { name: "goalId" },
    },
  },
});
