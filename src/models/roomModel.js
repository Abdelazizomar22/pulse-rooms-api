const { getPool } = require('../config/database');

const createRoom = async ({ name, slug, description, createdBy, isPrivate }) => {
  const result = await getPool().query(
    `
      INSERT INTO rooms (name, slug, description, created_by, is_private)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, name, slug, description, created_by, is_private, created_at, updated_at
    `,
    [name, slug, description, createdBy, isPrivate]
  );

  return result.rows[0];
};

const addRoomMember = async ({ roomId, userId }) => {
  await getPool().query(
    `
      INSERT INTO room_members (room_id, user_id)
      VALUES ($1, $2)
      ON CONFLICT (room_id, user_id) DO NOTHING
    `,
    [roomId, userId]
  );
};

const findRoomById = async (roomId) => {
  const result = await getPool().query(
    `
      SELECT
        r.id,
        r.name,
        r.slug,
        r.description,
        r.created_by,
        r.is_private,
        r.created_at,
        r.updated_at,
        u.name AS created_by_name
      FROM rooms r
      INNER JOIN users u ON u.id = r.created_by
      WHERE r.id = $1
      LIMIT 1
    `,
    [roomId]
  );

  return result.rows[0] || null;
};

const findRoomBySlug = async (slug) => {
  const result = await getPool().query(
    `
      SELECT id, name, slug, description, created_by, is_private, created_at, updated_at
      FROM rooms
      WHERE slug = $1
      LIMIT 1
    `,
    [slug]
  );

  return result.rows[0] || null;
};

const listRoomsForUser = async ({ userId, role }) => {
  const query = role === 'admin'
    ? `
      SELECT
        r.id,
        r.name,
        r.slug,
        r.description,
        r.created_by,
        r.is_private,
        r.created_at,
        r.updated_at,
        COUNT(rm.user_id)::INTEGER AS member_count
      FROM rooms r
      LEFT JOIN room_members rm ON rm.room_id = r.id
      GROUP BY r.id
      ORDER BY r.created_at DESC
    `
    : `
      SELECT
        r.id,
        r.name,
        r.slug,
        r.description,
        r.created_by,
        r.is_private,
        r.created_at,
        r.updated_at,
        COUNT(rm_all.user_id)::INTEGER AS member_count
      FROM rooms r
      INNER JOIN room_members rm_user ON rm_user.room_id = r.id AND rm_user.user_id = $1
      LEFT JOIN room_members rm_all ON rm_all.room_id = r.id
      GROUP BY r.id
      ORDER BY r.created_at DESC
    `;

  const result = await getPool().query(query, role === 'admin' ? [] : [userId]);
  return result.rows;
};

const isRoomMember = async ({ roomId, userId }) => {
  const result = await getPool().query(
    `
      SELECT 1
      FROM room_members
      WHERE room_id = $1 AND user_id = $2
      LIMIT 1
    `,
    [roomId, userId]
  );

  return Boolean(result.rows[0]);
};

const listRoomMembers = async (roomId) => {
  const result = await getPool().query(
    `
      SELECT u.id, u.name, u.email, u.role, rm.joined_at
      FROM room_members rm
      INNER JOIN users u ON u.id = rm.user_id
      WHERE rm.room_id = $1
      ORDER BY rm.joined_at ASC
    `,
    [roomId]
  );

  return result.rows;
};

module.exports = {
  createRoom,
  addRoomMember,
  findRoomById,
  findRoomBySlug,
  listRoomsForUser,
  isRoomMember,
  listRoomMembers
};
