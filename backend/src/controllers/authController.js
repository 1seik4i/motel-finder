const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query } = require('../config/db');
const { toUser } = require('../utils/mappers');

const createToken = (user) => {
  return jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

const sanitizeUser = (user) => {
  const mappedUser = toUser(user);
  return {
    id: mappedUser.id,
    name: mappedUser.name,
    email: mappedUser.email,
    phone: mappedUser.phone,
    role: mappedUser.role
  };
};

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, phone, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }

    const normalizedEmail = email.toLowerCase();
    const existingUser = await query('select id from app_users where email = $1 limit 1', [normalizedEmail]);

    if (existingUser.rowCount) {
      return res.status(409).json({ message: 'Email is already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const result = await query(
      `insert into app_users (name, email, password_hash, phone, role)
       values ($1, $2, $3, $4, $5)
       returning id, name, email, phone, role, created_at, updated_at`,
      [name, normalizedEmail, passwordHash, phone || null, role || 'guest']
    );

    const user = result.rows[0];
    const token = createToken(user);

    res.status(201).json({
      message: 'Register successful',
      token,
      user: sanitizeUser(user)
    });
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const result = await query(
      `select id, name, email, password_hash, phone, role, created_at, updated_at
       from app_users
       where email = $1
       limit 1`,
      [email.toLowerCase()]
    );

    const user = result.rows[0];
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = createToken(user);

    res.json({
      message: 'Login successful',
      token,
      user: sanitizeUser(user)
    });
  } catch (error) {
    next(error);
  }
};

exports.logout = (req, res) => {
  res.json({ message: 'Logout successful. Please remove the token on the client.' });
};

exports.me = (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
};
