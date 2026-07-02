async function updateMe(req, res) {
  const { name, currency } = req.body;
  if (name !== undefined) req.user.name = name;
  if (currency !== undefined) req.user.currency = currency;
  await req.user.save();
  res.json({ user: req.user });
}

module.exports = { updateMe };
