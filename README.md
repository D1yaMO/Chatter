# Chatter 💬

A real-time chat application built from scratch using React, Node.js, Express, Socket.io, and MongoDB. Join a room, pick your bubble color, and chat live with typing indicators, notifications, and a light/dark theme.

## Screenshots

| Light Mode | Dark Mode |
|---|---|
| ![Join screen light](screenshots/join-light.png) | ![Join screen dark](screenshots/join-dark.png) |
| ![Chat screen light](screenshots/chat-light.png) | ![Chat screen dark](screenshots/chat-dark.png) |

## Features

- Real-time messaging scoped to individual chat rooms via Socket.io
- Persistent chat history saved to MongoDB, last 50 messages loaded on join
- Custom bubble colors, synced across all users in a room
- Light / dark theme toggle
- Online users list with expandable dropdown
- Typing indicators
- Browser and tab title notifications for new messages
- Initials avatars, auto-generated per user
- Date separators and per-message timestamps
- Input validation on frontend and backend

## Tech Stack

**Frontend:** React, Vite, Socket.io-client
**Backend:** Node.js, Express, Socket.io, MongoDB, Mongoose

## Setup

### Backend
cd server
npm install
Create a .env file based on .env.example
npm run dev

### Frontend
cd client
npm install
Create a .env file based on .env.example
npm run dev

## Socket Events

| Event | Direction | Description |
|---|---|---|
| joinRoom | Client to Server | Join a room with username, room name, and bubble color |
| sendMessage | Client to Server | Send a message to the current room |
| typing / stopTyping | Client to Server | Notify others of typing status |
| leaveRoom | Client to Server | Leave the current room |
| chatHistory | Server to Client | Last 50 messages sent on join |
| receiveMessage | Server to Client | New message broadcast to the room |
| onlineUsers | Server to Client | Updated list of users in the room |
| typingUpdate | Server to Client | Updated list of users currently typing |
| systemMessage | Server to Client | Join/leave notifications |

## Known Limitations

- No authentication, anyone can join as any username
- No file attachments

## Future Improvements

- User authentication (JWT-based login/signup)
- File and image sharing
- Message editing and deletion
- Room switching without a full page refresh

