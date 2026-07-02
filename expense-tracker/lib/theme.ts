export const colors = {
  primary: "#6C5CE7",
  primaryDark: "#4E3FCB",
  primaryLight: "#8477EC",
  bg: "#F5F5FB",
  card: "#FFFFFF",
  ink: "#1D1B31",
  subink: "#6E6C8A",
  muted: "#9C9AB5",
  border: "#EEEEF6",
  expense: "#FF6B6B",
  income: "#22C066",
  categories: {
    food: "#FF6B6B",
    transport: "#5B8DEF",
    shopping: "#FFB648",
    bills: "#8A7FFF",
    entertainment: "#FF6FA5",
    health: "#FF6FA5",
    education: "#5B8DEF",
    salary: "#22C066",
    other: "#B7B5CC",
  },
};

export type CategoryKey = keyof typeof colors.categories;

export const categoryOrder: CategoryKey[] = [
  "food",
  "transport",
  "shopping",
  "bills",
  "entertainment",
  "health",
  "education",
  "other",
];

export const categoryMeta: Record<
  CategoryKey,
  { label: string; icon: string; color: string; bg: string }
> = {
  food: { label: "Food", icon: "restaurant", color: colors.categories.food, bg: "#FFE9E9" },
  transport: { label: "Transport", icon: "bus", color: colors.categories.transport, bg: "#E8EFFD" },
  shopping: { label: "Shopping", icon: "bag-handle", color: colors.categories.shopping, bg: "#FFF3E1" },
  bills: { label: "Bills", icon: "document-text", color: colors.categories.bills, bg: "#EDEBFF" },
  entertainment: { label: "Entertainment", icon: "film", color: colors.categories.entertainment, bg: "#FFE9F2" },
  health: { label: "Health", icon: "heart", color: colors.categories.health, bg: "#FFE9F2" },
  education: { label: "Education", icon: "school", color: colors.categories.education, bg: "#E8EFFD" },
  salary: { label: "Salary", icon: "cash", color: colors.categories.salary, bg: "#E4F9EC" },
  other: { label: "Other", icon: "ellipsis-horizontal", color: colors.categories.other, bg: "#F0F0F6" },
};
