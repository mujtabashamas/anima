import {
  RiBodyScanLine, RiMoonLine, RiCheckboxCircleLine, RiRestaurantLine,
  RiEmotionLine, RiCapsuleLine, RiRunLine,
  RiBankLine, RiExchangeDollarLine, RiWalletLine, RiCalendarCheckLine,
  RiFileListLine, RiShoppingCartLine,
  RiListCheck2, RiProjectorLine, RiFlagLine, RiCalendarLine,
  RiBookOpenLine, RiLightbulbLine,
  RiScissorsLine, RiHomeSmileLine, RiShoppingBagLine, RiTShirtLine,
  RiMapPinLine, RiFilmLine,
} from "react-icons/ri";

export const healthSubpages = [
  { label: "Body Scan", href: "/dashboard/body", icon: RiBodyScanLine },
  { label: "Sleep Tracker", href: "/dashboard/sleep", icon: RiMoonLine },
  { label: "Habit Tracker", href: "/dashboard/habits", icon: RiCheckboxCircleLine },
  { label: "Meal Planner", href: "/dashboard/meals", icon: RiRestaurantLine },
  { label: "Mood Tracker", href: "/dashboard/mood", icon: RiEmotionLine },
  { label: "Supplements", href: "/dashboard/supplements", icon: RiCapsuleLine },
  { label: "Workouts", href: "/dashboard/training", icon: RiRunLine },
];

export const financeSubpages = [
  { label: "Overview", href: "/dashboard/finance", icon: RiBankLine },
  { label: "Accounts", href: "/dashboard/finance/accounts", icon: RiBankLine },
  { label: "Transactions", href: "/dashboard/finance/transactions", icon: RiExchangeDollarLine },
  { label: "Budgeting", href: "/dashboard/finance/budgeting", icon: RiWalletLine },
  { label: "Bills", href: "/dashboard/finance/bills", icon: RiCalendarCheckLine },
  { label: "Subscriptions", href: "/dashboard/finance/subscriptions", icon: RiFileListLine },
  { label: "Wishlist", href: "/dashboard/finance/wishlist", icon: RiShoppingCartLine },
];

export const productivitySubpages = [
  { label: "To-Do List", href: "/dashboard/productivity/todos", icon: RiListCheck2 },
  { label: "Projects", href: "/dashboard/productivity/projects", icon: RiProjectorLine },
  { label: "Planner", href: "/dashboard/productivity/planner", icon: RiCalendarLine },
  { label: "Goals", href: "/dashboard/productivity/goals", icon: RiFlagLine },
  { label: "Learning", href: "/dashboard/productivity/learning", icon: RiBookOpenLine },
  { label: "Brain Dump", href: "/dashboard/productivity/brain-dump", icon: RiLightbulbLine },
];

export const lifestyleSubpages = [
  { label: "Beauty", href: "/dashboard/lifestyle/beauty", icon: RiScissorsLine },
  { label: "Cleaning", href: "/dashboard/lifestyle/cleaning", icon: RiHomeSmileLine },
  { label: "Shopping", href: "/dashboard/lifestyle/shopping", icon: RiShoppingBagLine },
  { label: "Style & Outfits", href: "/dashboard/lifestyle/style", icon: RiTShirtLine },
  { label: "Travel", href: "/dashboard/lifestyle/travel", icon: RiMapPinLine },
  { label: "Watchlist", href: "/dashboard/lifestyle/watchlist", icon: RiFilmLine },
];
