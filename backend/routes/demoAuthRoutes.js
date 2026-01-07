const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// POST /api/auth/demo-login
router.post('/demo-login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, error: 'Email and password required' });

    const user = await User.findOne({ email }).lean();
    if (!user) return res.status(401).json({ success: false, error: 'Invalid credentials' });

    // NOTE: This demo route assumes passwords stored in plain text only for fallback
    // If your User model hashes passwords, replace with actual compare (bcrypt)
    if (user.password !== password) return res.status(401).json({ success: false, error: 'Invalid credentials' });

    const token = jwt.sign({ id: user._id, role: user.role, email: user.email }, process.env.JWT_SECRET, { expiresIn: '12h' });
    return res.json({ success: true, token, user: { id: user._id, name: user.name, email: user.email, department: user.department, role: user.role } });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

module.exports = router;