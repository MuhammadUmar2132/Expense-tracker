import { API_URL } from "./config";

let authToken: string | null = null;

export function setAuthToken(token: string | null) {
  authToken = token;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (authToken) headers.Authorization = `Bearer ${authToken}`;

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  const isJson = res.headers.get("content-type")?.includes("application/json");
  const body = isJson ? await res.json() : null;

  if (!res.ok) {
    throw new ApiError(body?.message || `Request failed with ${res.status}`, res.status);
  }
  return body as T;
}

const get = <T>(path: string) => request<T>(path, { method: "GET" });
const post = <T>(path: string, data?: unknown) =>
  request<T>(path, { method: "POST", body: data ? JSON.stringify(data) : undefined });
const put = <T>(path: string, data?: unknown) =>
  request<T>(path, { method: "PUT", body: data ? JSON.stringify(data) : undefined });
const del = <T>(path: string) => request<T>(path, { method: "DELETE" });

export type User = {
  _id: string;
  name: string;
  email: string;
  currency: string;
};

export type Transaction = {
  _id: string;
  type: "expense" | "income";
  category: string;
  amount: number;
  note: string;
  method: string;
  date: string;
};

export type Goal = {
  _id: string;
  title: string;
  icon: string;
  color: string;
  bg: string;
  target: number;
  saved: number;
};

export type Reminder = {
  _id: string;
  title: string;
  subtitle: string;
  icon: string;
  enabled: boolean;
};

export type BudgetCategory = { category: string; total: number; spent: number };
export type BudgetSummary = {
  month: string;
  overallTotal: number;
  spent: number;
  remaining: number;
  categories: BudgetCategory[];
};

export type StatsSummary = {
  totalBalance: number;
  income: number;
  expense: number;
  incomeChangePct: number;
  expenseChangePct: number;
};

export type BreakdownItem = { category: string; amount: number; percent: number };
export type Breakdown = { total: number; categories: BreakdownItem[] };

export type DailyTrend = { days: { date: string; amount: number }[] };
export type WeeklySeries = { labels: string[]; income: number[]; expense: number[] };
export type TopExpenses = { expenses: BreakdownItem[] };

export const authApi = {
  register: (data: { name: string; email: string; password: string }) =>
    post<{ token: string; user: User }>("/auth/register", data),
  login: (data: { email: string; password: string }) =>
    post<{ token: string; user: User }>("/auth/login", data),
  me: () => get<{ user: User }>("/auth/me"),
};

export const userApi = {
  updateMe: (data: Partial<Pick<User, "name" | "currency">>) => put<{ user: User }>("/users/me", data),
};

export const transactionsApi = {
  list: (params?: { type?: string; limit?: number; q?: string }) => {
    const search = new URLSearchParams();
    if (params?.type) search.set("type", params.type);
    if (params?.limit) search.set("limit", String(params.limit));
    if (params?.q) search.set("q", params.q);
    const qs = search.toString();
    return get<{ transactions: Transaction[] }>(`/transactions${qs ? `?${qs}` : ""}`);
  },
  create: (data: { type: string; category: string; amount: number; note?: string; method?: string; date?: string }) =>
    post<{ transaction: Transaction }>("/transactions", data),
  update: (id: string, data: Partial<Transaction>) => put<{ transaction: Transaction }>(`/transactions/${id}`, data),
  remove: (id: string) => del<{ message: string }>(`/transactions/${id}`),
};

export const budgetApi = {
  get: (month?: string) => get<BudgetSummary>(`/budget${month ? `?month=${month}` : ""}`),
  save: (data: { overallTotal?: number; categories?: { category: string; total: number }[]; month?: string }) =>
    put<{ budget: unknown }>("/budget", data),
};

export const goalsApi = {
  list: () => get<{ goals: Goal[] }>("/goals"),
  create: (data: Omit<Goal, "_id">) => post<{ goal: Goal }>("/goals", data),
  update: (id: string, data: Partial<Goal>) => put<{ goal: Goal }>(`/goals/${id}`, data),
  remove: (id: string) => del<{ message: string }>(`/goals/${id}`),
};

export const remindersApi = {
  list: () => get<{ reminders: Reminder[] }>("/reminders"),
  create: (data: Omit<Reminder, "_id">) => post<{ reminder: Reminder }>("/reminders", data),
  update: (id: string, data: Partial<Reminder>) => put<{ reminder: Reminder }>(`/reminders/${id}`, data),
  remove: (id: string) => del<{ message: string }>(`/reminders/${id}`),
};

export const statsApi = {
  summary: (month?: string) => get<StatsSummary>(`/stats/summary${month ? `?month=${month}` : ""}`),
  breakdown: (month?: string) => get<Breakdown>(`/stats/breakdown${month ? `?month=${month}` : ""}`),
  dailyTrend: (month?: string) => get<DailyTrend>(`/stats/daily-trend${month ? `?month=${month}` : ""}`),
  weekly: (month?: string) => get<WeeklySeries>(`/stats/weekly${month ? `?month=${month}` : ""}`),
  topExpenses: (month?: string, limit?: number) =>
    get<TopExpenses>(`/stats/top-expenses?${month ? `month=${month}&` : ""}${limit ? `limit=${limit}` : ""}`),
};
