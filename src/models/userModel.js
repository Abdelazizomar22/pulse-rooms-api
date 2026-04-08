const { getPool } = require('../config/database');

const createUser = async ({ name, email, passwordHash, role = 'member' }) => {
  const result = await getPool().query(
    `
      INSERT INTO users (name, email, password_hash, role)
      VALUES ($1, $2, $3, $4)
      RETURNING id, name, email, role, created_at, updated_at
    `,
    [name, email, passwordHash, role]
  );

  return result.rows[0];
};

const countUsers = async () => {
  const result = await getPool().query('SELECT COUNT(*)::INTEGER AS count FROM users');
  return result.rows[0].count;
};

const findUserByEmail = async (email) => {
  const result = await getPool().query(
    `
      SELECT id, name, email, password_hash, role, created_at, updated_at
      FROM users
      WHERE email = $1
      LIMIT 1
    `,
    [email]
  );

  return result.rows[0] || null;
};

const findUserById = async (id) => {
  const result = await getPool().query(
    `
      SELECT id, name, email, role, created_at, updated_at
      FROM users
      WHERE id = $1
      LIMIT 1
    `,
    [id]
  );

  return result.rows[0] || null;
};

module.exports = {
  createUser,
  countUsers,
  findUserByEmail,
  findUserById
};
