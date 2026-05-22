const jwt = require('jsonwebtoken');
const { query } = require('../config/db');
const { toUser } = require('../utils/mappers');

exports.protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authentication token is required' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const result = await query(
      `select id, name, email, phone, role, created_at, updated_at
       from app_users
       where id = $1
       limit 1`,
      [decoded.id]
    );

    const user = result.rows[0];
    if (!user) {
      return res.status(401).json({ message: 'User no longer exists' });
    }

    req.user = toUser(user);
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'You do not have permission to access this resource' });
    }

    next();
  };
};
