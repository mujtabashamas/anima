const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "MoodEntry",
  tableName: "mood_entries",
  columns: {
    id: {
      type: "uuid",
      primary: true,
      generated: "uuid",
    },
    userId: {
      type: "uuid",
    },
    date: {
      type: "date",
    },
    mood: {
      type: "varchar",
      length: 20,
      comment: "great | good | neutral | bad | awful",
    },
    affirmation: {
      type: "text",
      nullable: true,
    },
    gratitude: {
      type: "text",
      nullable: true,
    },
    highlights: {
      type: "text",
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
  },
  relations: {
    user: {
      type: "many-to-one",
      target: "UserProfile",
      joinColumn: { name: "userId" },
    },
  },
});
