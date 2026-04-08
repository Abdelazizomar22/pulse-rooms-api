# PulseRooms API

Real-time chat backend for multi-room messaging with Express, WebSockets, PostgreSQL, JWT authentication, and persistent message history.

## Features
- Register, login, logout, and refresh-token flow with `JWT`
- `bcryptjs` password hashing with 12 rounds or higher
- Role-based room creation and protected room membership
- HTTP APIs for rooms and paginated message history
- WebSocket support for joining rooms and sending live messages
- PostgreSQL schema auto-initialization on startup

## Stack
- Node.js
- JavaScript
- Express.js
- ws
- PostgreSQL
- JWT

## Environment
- `NODE_ENV`
- `PORT`
- `DATABASE_URL`
- `JWT_ACCESS_SECRET`
- `JWT_REFRESH_SECRET`
- `JWT_ACCESS_EXPIRES_IN`
- `JWT_REFRESH_EXPIRES_IN`
- `BCRYPT_SALT_ROUNDS`
- `APP_NAME`
- `CLIENT_URL`

## Main HTTP Endpoints
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/refresh-token`
- `GET /api/v1/auth/me`
- `GET /api/v1/rooms`
- `POST /api/v1/rooms`
- `POST /api/v1/rooms/:roomId/join`
- `GET /api/v1/rooms/:roomId/messages`
- `POST /api/v1/rooms/:roomId/messages`

## WebSocket
- Connect to `/ws?token=ACCESS_TOKEN`
- Send `{"type":"join_room","roomId":1}`
- Send `{"type":"send_message","roomId":1,"body":"hello"}`
