const { getPool } = require('../config/database');

const createMessage = async ({ roomId, senderId, body }) => {
  const result = await getPool().query(
    `
      INSERT INTO messages (room_id, sender_id, body)
      VALUES ($1, $2, $3)
      RETURNING id, room_id, sender_id, body, created_at
    `,
    [roomId, senderId, body]
  );

  return result.rows[0];
};

const listMessagesByRoom = async ({ roomId, limit, offset }) => {
  const result = await getPool().query(
    `
      SELECT
        m.id,
        m.room_id,
        m.sender_id,
        m.body,
        m.created_at,
        u.name AS sender_name,
        u.email AS sender_email
      FROM messages m
      INNER JOIN users u ON u.id = m.sender_id
      WHERE m.room_id = $1
      ORDER BY m.created_at DESC
      LIMIT $2 OFFSET $3
    `,
    [roomId, limit, offset]
  );

  return result.rows;
};

const countMessagesByRoom = async (roomId) => {
  const result = await getPool().query('SELECT COUNT(*)::INTEGER AS count FROM messages WHERE room_id = $1', [roomId]);
  return result.rows[0].count;
};

module.exports = {
  createMessage,
  listMessagesByRoom,
  countMessagesByRoom
};
