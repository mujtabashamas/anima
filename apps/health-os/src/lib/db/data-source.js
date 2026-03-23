require("reflect-metadata");
const { DataSource } = require("typeorm");

// Import entities
const UserProfile = require("../entities/user-profile.entity");
const Account = require("../entities/account.entity");
const ActionPlan = require("../entities/action-plan.entity");
const BeautyCategory = require("../entities/beauty-category.entity");
const BeautyProduct = require("../entities/beauty-product.entity");
const Bill = require("../entities/bill.entity");
const BodyScan = require("../entities/body-scan.entity");
const BrainDump = require("../entities/brain-dump.entity");
const BucketListItem = require("../entities/bucket-list-item.entity");
const BudgetCategory = require("../entities/budget-category.entity");
const CleaningTask = require("../entities/cleaning-task.entity");
const ClothingCategory = require("../entities/clothing-category.entity");
const ClothingItem = require("../entities/clothing-item.entity");
const Course = require("../entities/course.entity");
const Goal = require("../entities/goal.entity");
const GoalArea = require("../entities/goal-area.entity");
const HabitDefinition = require("../entities/habit-definition.entity");
const HabitEntry = require("../entities/habit-entry.entity");
const MoodEntry = require("../entities/mood-entry.entity");
const PlannerEntry = require("../entities/planner-entry.entity");
const Project = require("../entities/project.entity");
const Recipe = require("../entities/recipe.entity");
const ShoppingItem = require("../entities/shopping-item.entity");
const SleepLog = require("../entities/sleep-log.entity");
const Subscription = require("../entities/subscription.entity");
const SupplementLog = require("../entities/supplement-log.entity");
const SupplementPlan = require("../entities/supplement-plan.entity");
const TimeBlock = require("../entities/time-block.entity");
const TodoItem = require("../entities/todo-item.entity");
const Transaction = require("../entities/transaction.entity");
const Trip = require("../entities/trip.entity");
const TripExpense = require("../entities/trip-expense.entity");
const TripItinerary = require("../entities/trip-itinerary.entity");
const TripPackingItem = require("../entities/trip-packing-item.entity");
const WatchlistItem = require("../entities/watchlist-item.entity");
const WishlistItem = require("../entities/wishlist-item.entity");
const WorkoutCategory = require("../entities/workout-category.entity");
const WorkoutLog = require("../entities/workout-log.entity");
const WorkoutPlan = require("../entities/workout-plan.entity");
const WorkoutProgress = require("../entities/workout-progress.entity");
const KnowledgeBase = require("../entities/knowledge-base.entity");
const KBDocument = require("../entities/kb-document.entity");
const KBChunk = require("../entities/kb-chunk.entity");
const ChatSession = require("../entities/chat-session.entity");
const ChatMessage = require("../entities/chat-message.entity");

const AppDataSource = new DataSource({
  type: "postgres",
  url: process.env.DATABASE_URL,
  synchronize: process.env.NODE_ENV === "development",
  logging: false,
  entities: [
    UserProfile,
    Account,
    ActionPlan,
    BeautyCategory,
    BeautyProduct,
    Bill,
    BodyScan,
    BrainDump,
    BucketListItem,
    BudgetCategory,
    CleaningTask,
    ClothingCategory,
    ClothingItem,
    Course,
    Goal,
    GoalArea,
    HabitDefinition,
    HabitEntry,
    MoodEntry,
    PlannerEntry,
    Project,
    Recipe,
    ShoppingItem,
    SleepLog,
    Subscription,
    SupplementLog,
    SupplementPlan,
    TimeBlock,
    TodoItem,
    Transaction,
    Trip,
    TripExpense,
    TripItinerary,
    TripPackingItem,
    WatchlistItem,
    WishlistItem,
    WorkoutCategory,
    WorkoutLog,
    WorkoutPlan,
    WorkoutProgress,
    KnowledgeBase,
    KBDocument,
    KBChunk,
    ChatSession,
    ChatMessage,
  ],
  migrations: [],
  subscribers: [],
  ssl: process.env.DATABASE_URL?.includes("rds.amazonaws.com")
    ? { rejectUnauthorized: false }
    : false,
});

let initialized = false;

async function getDataSource() {
  if (!initialized) {
    await AppDataSource.initialize();
    initialized = true;
    console.log("[Health OS] PostgreSQL connected");
  }
  return AppDataSource;
}

module.exports = { AppDataSource, getDataSource };
