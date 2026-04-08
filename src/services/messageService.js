const { countMessagesByRoom, createMessage, listMessagesByRoom } = require('../models/messageModel');
const { ensureRoomAccess } = require('./roomService');

const getRoomMessages = async ({ roomId, user, page = 1, limit = 20 }) => {
  await ensureRoomAccess({ roomId, user });

  const safePage = Math.max(Number(page) || 1, 1);
  const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);
  const offset = (safePage - 1) * safeLimit;

  const [messages, total] = await Promise.all([
    listMessagesByRoom({ roomId, limit: safeLimit, offset }),
    countMessagesByRoom(roomId)
  ]);

  return {
    messages,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.ceil(total / safeLimit)
    }
  };
};

const createRoomMessage = async ({ roomId, user, body }) => {
  await ensureRoomAccess({ roomId, user });

  return createMessage({
    roomId,
    senderId: user.id,
    body
  });
};

module.exports = {
  getRoomMessages,
  createRoomMessage
};
