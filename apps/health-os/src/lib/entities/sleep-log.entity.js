const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "SleepLog",
  tableName: "sleep_logs",
  columns: {
    id: {
      type: "uuid",
      primary: true,
      generated: "uuid",
    },
    userId: {
      type: "uuid",
    },
    dateRecorded: {
      type: "date",
    },
    bedtime: {
      type: "timestamp",
    },
    wakeTime: {
      type: "timestamp",
    },
    bedtimeMinutes: {
      type: "int",
      nullable: true,
      comment: "Minutes past midnight for bedtime",
    },
    wakeupMinutes: {
      type: "int",
      nullable: true,
      comment: "Minutes past midnight for wake time",
    },
    sleepMinutes: {
      type: "int",
    },
    sleepQualityRating: {
      type: "int",
      nullable: true,
      comment: "1-5 rating",
    },
    warning: {
      type: "varchar",
      length: 30,
      default: "no_record",
      comment: "good_sleep | poor_sleep | no_record",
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
