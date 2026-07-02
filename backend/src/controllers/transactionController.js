const Transaction = require("../models/Transaction");

async function listTransactions(req, res) {
  const { type, category, from, to, q, limit } = req.query;
  const filter = { user: req.user._id };
  if (type) filter.type = type;
  if (category) filter.category = category;
  if (from || to) {
    filter.date = {};
    if (from) filter.date.$gte = new Date(from);
    if (to) filter.date.$lte = new Date(to);
  }
  if (q) filter.note = { $regex: q, $options: "i" };

  let query = Transaction.find(filter).sort({ date: -1 });
  if (limit) query = query.limit(Number(limit));

  const transactions = await query;
  res.json({ transactions });
}

async function createTransaction(req, res) {
  const { type, category, amount, note, method, date } = req.body;
  if (!type || !category || amount === undefined) {
    return res.status(400).json({ message: "type, category and amount are required" });
  }

  const transaction = await Transaction.create({
    user: req.user._id,
    type,
    category,
    amount,
    note,
    method,
    date: date ? new Date(date) : new Date(),
  });
  res.status(201).json({ transaction });
}

async function getTransaction(req, res) {
  const transaction = await Transaction.findOne({ _id: req.params.id, user: req.user._id });
  if (!transaction) return res.status(404).json({ message: "Transaction not found" });
  res.json({ transaction });
}

async function updateTransaction(req, res) {
  const transaction = await Transaction.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    req.body,
    { new: true, runValidators: true }
  );
  if (!transaction) return res.status(404).json({ message: "Transaction not found" });
  res.json({ transaction });
}

async function deleteTransaction(req, res) {
  const transaction = await Transaction.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!transaction) return res.status(404).json({ message: "Transaction not found" });
  res.json({ message: "Transaction deleted" });
}

module.exports = {
  listTransactions,
  createTransaction,
  getTransaction,
  updateTransaction,
  deleteTransaction,
};
