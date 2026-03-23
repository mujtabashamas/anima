const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "WatchlistItem",
  tableName: "watchlist_items",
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
    type: {
      type: "varchar",
      length: 20,
      comment: "movie | tv_show",
    },
    platform: {
      type: "varchar",
      length: 100,
      nullable: true,
    },
    status: {
      type: "varchar",
      length: 30,
      default: "want_to_watch",
      comment: "want_to_watch | currently_watching | watched",
    },
    rating: {
      type: "int",
      nullable: true,
      comment: "1-5",
    },
    releaseDate: {
      type: "date",
      nullable: true,
    },
    watchedDate: {
      type: "date",
      nullable: true,
    },
    genres: {
      type: "varchar",
      length: 255,
      nullable: true,
      comment: "Comma-separated",
    },
    posterUrl: {
      type: "varchar",
      length: 500,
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
