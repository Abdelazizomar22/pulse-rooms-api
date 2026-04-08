const { getPool } = require('../config/database');

const createRefreshTokenRecord = async ({ userId, tokenHash, expiresAt }) => {
  const result = await getPool().query(
    `
      INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
      VALUES ($1, $2, $3)
      RETURNING id, user_id, token_hash, expires_at, revoked_at, created_at
    `,
    [userId, tokenHash, expiresAt]
  );

  return result.rows[0];
};

const findValidRefreshToken = async ({ userId, tokenHash }) => {
  const result = await getPool().query(
    `
      SELECT id, user_id, token_hash, expires_at, revoked_at, created_at
      FROM refresh_tokens
      WHERE user_id = $1
        AND token_hash = $2
        AND revoked_at IS NULL
        AND expires_at > NOW()
      LIMIT 1
    `,
    [userId, tokenHash]
  );

  return result.rows[0] || null;
};

const revokeRefreshToken = async (tokenHash) => {
  await getPool().query(
    `
      UPDATE refresh_tokens
      SET revoked_at = NOW()
      WHERE token_hash = $1 AND revoked_at IS NULL
    `,
    [tokenHash]
  );
};

const deleteRefreshTokenById = async (id) => {
  await getPool().query('DELETE FROM refresh_tokens WHERE id = $1', [id]);
};

module.exports = {
  createRefreshTokenRecord,
  findValidRefreshToken,
  revokeRefreshToken,
  deleteRefreshTokenById
};
