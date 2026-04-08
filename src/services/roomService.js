const AppError = require('../utils/appError');
const {
  createRoom,
  addRoomMember,
  findRoomById,
  findRoomBySlug,
  listRoomsForUser,
  isRoomMember,
  listRoomMembers
} = require('../models/roomModel');

const createSlug = (value) => {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

const createChatRoom = async ({ name, description, isPrivate, creator }) => {
  const slug = createSlug(name);
  const existingRoom = await findRoomBySlug(slug);

  if (existingRoom) {
    throw new AppError('A room with a similar name already exists.', 409);
  }

  const room = await createRoom({
    name,
    slug,
    description,
    createdBy: creator.id,
    isPrivate
  });

  await addRoomMember({ roomId: room.id, userId: creator.id });

  return room;
};

const getRooms = async (user) => {
  return listRoomsForUser({ userId: user.id, role: user.role });
};

const getRoomDetails = async ({ roomId, user }) => {
  const room = await findRoomById(roomId);

  if (!room) {
    throw new AppError('Room not found.', 404);
  }

  if (user.role !== 'admin' && !(await isRoomMember({ roomId, userId: user.id }))) {
    throw new AppError('You are not a member of this room.', 403);
  }

  const members = await listRoomMembers(roomId);

  return {
    ...room,
    members
  };
};

const joinRoom = async ({ roomId, user }) => {
  const room = await findRoomById(roomId);

  if (!room) {
    throw new AppError('Room not found.', 404);
  }

  await addRoomMember({ roomId, userId: user.id });

  return room;
};

const ensureRoomAccess = async ({ roomId, user }) => {
  const room = await findRoomById(roomId);

  if (!room) {
    throw new AppError('Room not found.', 404);
  }

  if (user.role === 'admin') {
    return room;
  }

  const member = await isRoomMember({ roomId, userId: user.id });

  if (!member) {
    throw new AppError('You are not a member of this room.', 403);
  }

  return room;
};

module.exports = {
  createChatRoom,
  getRooms,
  getRoomDetails,
  joinRoom,
  ensureRoomAccess
};
