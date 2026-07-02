const Budget = require("../models/Budget");
const Transaction = require("../models/Transaction");

function currentMonthKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function monthRange(month) {
  const [year, mon] = month.split("-").map(Number);
  const start = new Date(year, mon - 1, 1);
  const end = new Date(year, mon, 1);
  return { start, end };
}

async function getBudget(req, res) {
  const month = req.query.month || currentMonthKey();
  let budget = await Budget.findOne({ user: req.user._id, month });
  if (!budget) {
    budget = await Budget.create({ user: req.user._id, month, overallTotal: 0, categories: [] });
  }

  const { start, end } = monthRange(month);
  const spentAgg = await Transaction.aggregate([
    { $match: { user: req.user._id, type: "expense", date: { $gte: start, $lt: end } } },
    { $group: { _id: "$category", spent: { $sum: "$amount" } } },
  ]);
  const spentMap = Object.fromEntries(spentAgg.map((s) => [s._id, s.spent]));
  const totalSpent = spentAgg.reduce((acc, s) => acc + s.spent, 0);

  res.json({
    month,
    overallTotal: budget.overallTotal,
    spent: totalSpent,
    remaining: budget.overallTotal - totalSpent,
    categories: budget.categories.map((c) => ({
      category: c.category,
      total: c.total,
      spent: spentMap[c.category] || 0,
    })),
  });
}

async function upsertBudget(req, res) {
  const month = req.body.month || currentMonthKey();
  const { overallTotal, categories } = req.body;

  const budget = await Budget.findOneAndUpdate(
    { user: req.user._id, month },
    {
      $set: {
        ...(overallTotal !== undefined && { overallTotal }),
        ...(categories !== undefined && { categories }),
      },
    },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );

  res.json({ budget });
}

module.exports = { getBudget, upsertBudget, currentMonthKey };
