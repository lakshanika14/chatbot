/*const User = require('../models/User');
const jwt = require('jsonwebtoken');
const AuditLog = require('../models/AuditLog');

// Helper function to generate JWT token
const generateToken = (faculty_id) => {
  return jwt.sign({ faculty_id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE
  });
};

// @desc    Register new faculty
// @route   POST /api/auth/register
// @access  Public
 exports.register = async (req, res) => {
  try {
    const { faculty_id, name, email, phone, department, password, role } = req.body;

    // Check if all required fields are provided
    if (!name || !email || !phone || !department || !password) {
      return res.status(400).json({
        success: false,
        error: 'Please provide all required fields'
      });
    }

    // Auto-generate faculty_id if not provided
    const finalFacultyId = faculty_id || `${department}${Date.now().toString().slice(-4)}`;

    // Check if email already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: 'Email already registered'
      });
    }

    // Create user
    const user = await User.create({
      faculty_id: finalFacultyId,
      name,
      email: email.toLowerCase(),
      phone,
      department,
      password,
      role: role || 'faculty'
    });

    // Generate token
    const token = jwt.sign(
      { faculty_id: user.faculty_id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE }
    );

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: {
        faculty_id: user.faculty_id,
        name: user.name,
        email: user.email,
        department: user.department,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      error: 'Error in registration',
      details: error.message
    });
  }
};

// @desc    Login faculty
// @route   POST /api/auth/login
// @access  Public
 exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Please provide email and password'
      });
    }

    // Check if user exists
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    // Check if password matches
    const isPasswordMatch = await user.comparePassword(password);

    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    // Check if user is active
    if (!user.is_active) {
      return res.status(401).json({
        success: false,
        error: 'Account is deactivated. Please contact admin.'
      });
    }

    // Update last login
    user.last_login = Date.now();
    await user.save();

    // Log the login
    await AuditLog.create({
      faculty_id: user.faculty_id,
      action: 'login',
      details: 'User logged in',
      ip_address: req.ip
    });

    // Generate token
    const token = generateToken(user.faculty_id);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        faculty_id: user.faculty_id,
        name: user.name,
        email: user.email,
        department: user.department,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      error: 'Error in login',
      details: error.message
    });
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    const user = await User.findOne({ faculty_id: req.user.faculty_id });

    res.status(200).json({
      success: true,
      user: {
        faculty_id: user.faculty_id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        department: user.department,
        role: user.role,
        last_login: user.last_login
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Error fetching user data'
    });
  }
};

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
exports.logout = async (req, res) => {
  try {
    // Log the logout
    await AuditLog.create({
      faculty_id: req.user.faculty_id,
      action: 'logout',
      details: 'User logged out',
      ip_address: req.ip
    });

    res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Error in logout'
    });
  }
};*/
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const AuditLog = require('../models/AuditLog');

// Helper function to generate JWT token
const generateToken = (faculty_id) => {
  return jwt.sign(
    { faculty_id },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '24h' }
  );
};

// @desc    Register new faculty
// @route   POST /api/auth/register
// @access  Public
/*exports.register = async (req, res) => {
  try {
    const { name, email, phone, department, password, role } = req.body;

    console.log('📝 Registration attempt:', { name, email, department });

    // Validate required fields
    if (!name || !email || !phone || !department || !password) {
      return res.status(400).json({
        success: false,
        error: 'Please provide all required fields'
      });
    }

    // Auto-generate faculty_id
    const faculty_id = `${department}${Date.now().toString().slice(-4)}`;*/
    exports.register = async (req, res) => {
  try {
    const { name, email, phone, department, password, role } = req.body;

    console.log('📝 Registration attempt:', { name, email, department });

    // Validate required fields
    if (!name || !email || !phone || !department || !password) {
      return res.status(400).json({
        success: false,
        error: 'Please provide all required fields'
      });
    }

    // ✅ NEW: Validate email domain
    if (!email.toLowerCase().endsWith('@citchennai.net')) {
      return res.status(400).json({
        success: false,
        error: 'Please use your official CIT Chennai email (@citchennai.net)'
      });
    }

    // Auto-generate faculty_id
    const faculty_id = `${department}${Date.now().toString().slice(-4)}`;

    // ... rest of the code stays same

    // Check if email already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: 'Email already registered'
      });
    }

    // Create user
    const user = await User.create({
      faculty_id,
      name,
      email: email.toLowerCase(),
      phone,
      department,
      password,
      role: role || 'faculty'
    });

    console.log('✅ User created:', user.email);

    // Generate token
    const token = generateToken(user.faculty_id);

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: {
        faculty_id: user.faculty_id,
        name: user.name,
        email: user.email,
        department: user.department,
        role: user.role
      }
    });

  } catch (error) {
    console.error('❌ Registration error:', error);
    res.status(500).json({
      success: false,
      error: 'Error in registration',
      message: error.message
    });
  }
};

// @desc    Login faculty
// @route   POST /api/auth/login
// @access  Public
/*exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log('🔐 Login attempt:', email);

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Please provide email and password'
      });
    }*/
   exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log('🔐 Login attempt:', email);

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Please provide email and password'
      });
    }

    // ✅ NEW: Validate email domain
    if (!email.toLowerCase().endsWith('@citchennai.net')) {
      return res.status(400).json({
        success: false,
        error: 'Please use your official CIT Chennai email (@citchennai.net)'
      });
    }

    // ... rest of the code stays same

    // Find user by email (include password for comparison)
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    if (!user) {
      console.log('❌ User not found:', email);
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    // Check password
    const isPasswordMatch = await user.comparePassword(password);

    if (!isPasswordMatch) {
      console.log('❌ Password mismatch for:', email);
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    // Check if user is active
    if (!user.is_active) {
      return res.status(401).json({
        success: false,
        error: 'Account is deactivated'
      });
    }

    // Update last login
    user.last_login = Date.now();
    await user.save();

    // Log the login
    await AuditLog.create({
      faculty_id: user.faculty_id,
      action: 'login',
      details: 'User logged in',
      ip_address: req.ip
    });

    console.log('✅ Login successful:', email);

    // Generate token
    const token = generateToken(user.faculty_id);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        faculty_id: user.faculty_id,
        name: user.name,
        email: user.email,
        department: user.department,
        role: user.role
      }
    });

  } catch (error) {
    console.error('❌ Login error:', error);
    res.status(500).json({
      success: false,
      error: 'Error in login',
      message: error.message
    });
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    const user = await User.findOne({ faculty_id: req.user.faculty_id });

    res.status(200).json({
      success: true,
      user: {
        faculty_id: user.faculty_id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        department: user.department,
        role: user.role,
        last_login: user.last_login
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Error fetching user data'
    });
  }
};

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
exports.logout = async (req, res) => {
  try {
    await AuditLog.create({
      faculty_id: req.user.faculty_id,
      action: 'logout',
      details: 'User logged out',
      ip_address: req.ip
    });

    res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Error in logout'
    });
  }
};