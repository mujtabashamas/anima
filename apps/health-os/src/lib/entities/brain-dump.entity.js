const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "BrainDump",
  tableName: "brain_dumps",
  columns: {
    id: {
      type: "uuid",
      primary: true,
      generated: "uuid",
    },
    userId: {
      type: "uuid",
    },
    content: {
      type: "text",
    },
    category: {
      type: "varchar",
      length: 50,
      comment:
        "todo | random_thoughts | to_call | new_ideas | to_text | research | to_email | to_buy | decisions",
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
