const asyncHandler = require('../middleware/asyncHandler');
const roomService = require('../services/roomService');

const getRooms = asyncHandler(async (request, response) => {
  const rooms = await roomService.getRooms(request.user);

  response.status(200).json({
    success: true,
    data: { rooms }
  });
});

const createRoom = asyncHandler(async (request, response) => {
  const room = await roomService.createChatRoom({
    ...request.body,
    creator: request.user
  });

  response.status(201).json({
    success: true,
    message: 'Room created successfully.',
    data: { room }
  });
});

const joinRoom = asyncHandler(async (request, response) => {
  const room = await roomService.joinRoom({
    roomId: Number(request.params.roomId),
    user: request.user
  });

  response.status(200).json({
    success: true,
    message: 'Joined room successfully.',
    data: { room }
  });
});

const getRoomById = asyncHandler(async (request, response) => {
  const room = await roomService.getRoomDetails({
    roomId: Number(request.params.roomId),
    user: request.user
  });

  response.status(200).json({
    success: true,
    data: { room }
  });
});

module.exports = {
  getRooms,
  createRoom,
  joinRoom,
  getRoomById
};
