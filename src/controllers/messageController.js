const asyncHandler = require('../middleware/asyncHandler');
const messageService = require('../services/messageService');

const getRoomMessages = asyncHandler(async (request, response) => {
  const result = await messageService.getRoomMessages({
    roomId: Number(request.params.roomId),
    user: request.user,
    page: request.query.page,
    limit: request.query.limit
  });

  response.status(200).json({
    success: true,
    data: result
  });
});

const createMessage = asyncHandler(async (request, response) => {
  const message = await messageService.createRoomMessage({
    roomId: Number(request.params.roomId),
    user: request.user,
    body: request.body.body
  });

  response.status(201).json({
    success: true,
    message: 'Message sent successfully.',
    data: { message }
  });
});

module.exports = {
  getRoomMessages,
  createMessage
};
