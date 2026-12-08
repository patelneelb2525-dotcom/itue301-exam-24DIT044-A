const router = require('express').Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

const safe = (c) => ({ id: c._id, name: c.name, email: c.email, phone: c.phone, role: c.role });

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body; // role from client is ignored
    if (!password || password.length < 6)
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    const hash = await bcrypt.hash(password, 10);
    const customer = await Customer.create({ name, email, password: hash, phone });
    res.status(201).json({ success: true, data: safe(customer) });
  } catch (err) { next(err); }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    const customer = await Customer.findOne({ email: email.toLowerCase() }).select('+password');
    if (!customer || !(await bcrypt.compare(password, customer.password)))
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    const token = jwt.sign({ id: customer._id, role: customer.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
    res.status(200).json({ success: true, data: { token, customer: safe(customer) } });
  } catch (err) { next(err); }
});

module.exports = router;
