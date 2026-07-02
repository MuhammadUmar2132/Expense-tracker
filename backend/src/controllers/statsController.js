const mongoose = require("mongoose");
const Transaction = require("../models/Transaction");

function resolveMonth(monthParam) {
  const now = new Date();
  const [year, mon] = (monthParam || `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`)
    .split("-")
    .map(Number);
  return { year, mon };
}

function monthRange(year, mon) {
  const start = new Date(year, mon - 1, 1);
  const end = new Date(year, mon, 1);
  return { start, end };
}

function prevMonth(year, mon) {
  return mon === 1 ? { year: year - 1, mon: 12 } : { year, mon: mon - 1 };
}

async function sumByType(userId, start, end) {
  const rows = await Transaction.aggregate([
    { $match: { user: userId, date: { $gte: start, $lt: end } } },
    { $group: { _id: "$type", total: { $sum: "$amount" } } },
  ]);
  const map = Object.fromEntries(rows.map((r) => [r._id, r.total]));
  return { income: map.income || 0, expense: map.expense || 0 };
}

function pctChange(current, previous) {
  if (!previous) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

async function getSummary(req, res) {
  const { year, mon } = resolveMonth(req.query.month);
  const { start, end } = monthRange(year, mon);
  const prev = prevMonth(year, mon);
  const prevRange = monthRange(prev.year, prev.mon);

  const userId = new mongoose.Types.ObjectId(req.user._id);
  const [current, previous, allTime] = await Promise.all([
    sumByType(userId, start, end),
    sumByType(userId, prevRange.start, prevRange.end),
    sumByType(userId, new Date(0), new Date(8640000000000000)),
  ]);

  res.json({
    totalBalance: allTime.income - allTime.expense,
    income: current.income,
    expense: current.expense,
    incomeChangePct: pctChange(current.income, previous.income),
    expenseChangePct: pctChange(current.expense, previous.expense),
  });
}

async function getBreakdown(req, res) {
  const { year, mon } = resolveMonth(req.query.month);
  const { start, end } = monthRange(year, mon);
  const userId = new mongoose.Types.ObjectId(req.user._id);

  const rows = await Transaction.aggregate([
    { $match: { user: userId, type: "expense", date: { $gte: start, $lt: end } } },
    { $group: { _id: "$category", amount: { $sum: "$amount" } } },
    { $sort: { amount: -1 } },
  ]);

  const total = rows.reduce((acc, r) => acc + r.amount, 0);
  res.json({
    total,
    categories: rows.map((r) => ({
      category: r._id,
      amount: r.amount,
      percent: total ? Math.round((r.amount / total) * 1000) / 10 : 0,
    })),
  });
}

async function getDailyTrend(req, res) {
  const { year, mon } = resolveMonth(req.query.month);
  const { start, end } = monthRange(year, mon);
  const userId = new mongoose.Types.ObjectId(req.user._id);

  const rows = await Transaction.aggregate([
    { $match: { user: userId, type: "expense", date: { $gte: start, $lt: end } } },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
        amount: { $sum: "$amount" },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.json({ days: rows.map((r) => ({ date: r._id, amount: r.amount })) });
}

async function getWeeklySeries(req, res) {
  const { year, mon } = resolveMonth(req.query.month);
  const { start, end } = monthRange(year, mon);
  const userId = new mongoose.Types.ObjectId(req.user._id);

  const rows = await Transaction.aggregate([
    { $match: { user: userId, date: { $gte: start, $lt: end } } },
    {
      $group: {
        _id: { week: { $week: "$date" }, type: "$type" },
        total: { $sum: "$amount" },
      },
    },
    { $sort: { "_id.week": 1 } },
  ]);

  const weeks = [...new Set(rows.map((r) => r._id.week))].sort((a, b) => a - b);
  const income = weeks.map((w) => rows.find((r) => r._id.week === w && r._id.type === "income")?.total || 0);
  const expense = weeks.map((w) => rows.find((r) => r._id.week === w && r._id.type === "expense")?.total || 0);
  const labels = weeks.map((_, i) => `Week ${i + 1}`);

  res.json({ labels, income, expense });
}

async function getTopExpenses(req, res) {
  const { year, mon } = resolveMonth(req.query.month);
  const { start, end } = monthRange(year, mon);
  const userId = new mongoose.Types.ObjectId(req.user._id);
  const limit = Number(req.query.limit) || 5;

  const rows = await Transaction.aggregate([
    { $match: { user: userId, type: "expense", date: { $gte: start, $lt: end } } },
    { $group: { _id: "$category", amount: { $sum: "$amount" } } },
    { $sort: { amount: -1 } },
    { $limit: limit },
  ]);

  const total = rows.reduce((acc, r) => acc + r.amount, 0);
  res.json({
    expenses: rows.map((r) => ({
      category: r._id,
      amount: r.amount,
      percent: total ? Math.round((r.amount / total) * 1000) / 10 : 0,
    })),
  });
}

module.exports = { getSummary, getBreakdown, getDailyTrend, getWeeklySeries, getTopExpenses };
