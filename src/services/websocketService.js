const { WebSocket, WebSocketServer } = require('ws');
const jwt = require('jsonwebtoken');
const { findUserById } = require('../models/userModel');
const { findRoomById, isRoomMember } = require('../models/roomModel');
const { createRoomMessage } = require('./messageService');

const roomConnections = new Map();

const sendJson = (socket, payload) => {
  if (socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify(payload));
  }
};

const addConnectionToRoom = (roomId, socket) => {
  const roomKey = String(roomId);

  if (!roomConnections.has(roomKey)) {
    roomConnections.set(roomKey, new Set());
  }

  roomConnections.get(roomKey).add(socket);
};

const removeConnectionFromRoom = (roomId, socket) => {
  const roomKey = String(roomId);
  const sockets = roomConnections.get(roomKey);

  if (!sockets) {
    return;
  }

  sockets.delete(socket);

  if (sockets.size === 0) {
    roomConnections.delete(roomKey);
  }
};

const broadcastToRoom = (roomId, payload) => {
  const sockets = roomConnections.get(String(roomId));

  if (!sockets) {
    return;
  }

  sockets.forEach((socket) => sendJson(socket, payload));
};

const parseAccessToken = (request) => {
  const requestUrl = new URL(request.url, 'http://localhost');
  return requestUrl.searchParams.get('token');
};

const initializeWebSocketServer = (server) => {
  const websocketServer = new WebSocketServer({ server, path: '/ws' });

  websocketServer.on('connection', async (socket, request) => {
    try {
      const token = parseAccessToken(request);

      if (!token) {
        sendJson(socket, { type: 'error', message: 'Authentication token is required.' });
        socket.close();
        return;
      }

      const decodedToken = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
      const user = await findUserById(Number(decodedToken.sub));

      if (!user) {
        sendJson(socket, { type: 'error', message: 'User no longer exists.' });
        socket.close();
        return;
      }

      socket.user = user;
      socket.joinedRooms = new Set();

      sendJson(socket, {
        type: 'connected',
        data: {
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
          }
        }
      });

      socket.on('message', async (rawMessage) => {
        try {
          const payload = JSON.parse(rawMessage.toString());

          if (payload.type === 'join_room') {
            const roomId = Number(payload.roomId);
            const room = await findRoomById(roomId);

            if (!room) {
              sendJson(socket, { type: 'error', message: 'Room not found.' });
              return;
            }

            if (socket.user.role !== 'admin' && !(await isRoomMember({ roomId, userId: socket.user.id }))) {
              sendJson(socket, { type: 'error', message: 'You are not a member of this room.' });
              return;
            }

            addConnectionToRoom(roomId, socket);
            socket.joinedRooms.add(String(roomId));

            sendJson(socket, {
              type: 'room_joined',
              data: { roomId }
            });
            return;
          }

          if (payload.type === 'send_message') {
            const roomId = Number(payload.roomId);
            const body = String(payload.body || '').trim();

            if (!body) {
              sendJson(socket, { type: 'error', message: 'Message body is required.' });
              return;
            }

            const message = await createRoomMessage({
              roomId,
              user: socket.user,
              body
            });

            broadcastToRoom(roomId, {
              type: 'message_created',
              data: {
                id: message.id,
                roomId: message.room_id,
                body: message.body,
                createdAt: message.created_at,
                sender: {
                  id: socket.user.id,
                  name: socket.user.name,
                  email: socket.user.email
                }
              }
            });
          }
        } catch (error) {
          sendJson(socket, {
            type: 'error',
            message: error.isOperational ? error.message : 'Unable to process websocket event.'
          });
        }
      });

      socket.on('close', () => {
        socket.joinedRooms.forEach((roomId) => removeConnectionFromRoom(roomId, socket));
      });
    } catch (error) {
      sendJson(socket, { type: 'error', message: 'WebSocket authentication failed.' });
      socket.close();
    }
  });

  return websocketServer;
};

module.exports = {
  initializeWebSocketServer
};
