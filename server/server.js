const express = require('express');
const { createServer } = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer);

app.use(express.static(path.join(__dirname, '../client')));

const rooms = new Map();

const getRoomInfo = (roomName) => rooms.get(roomName) || { users: [], maxUsers: 2 };
const isRoomFull = (roomName) => getRoomInfo(roomName).users.length >= 2;
const getOtherUser = (roomName, socketId) => getRoomInfo(roomName).users.find(id => id !== socketId);

function addUserToRoom(roomName, socketId) {
  if (!rooms.has(roomName)) rooms.set(roomName, { users: [], maxUsers: 2 });
  const room = rooms.get(roomName);
  if (!room.users.includes(socketId)) room.users.push(socketId);
  return room;
}

function removeUserFromRoom(roomName, socketId) {
  const room = rooms.get(roomName);
  if (room) {
    room.users = room.users.filter(id => id !== socketId);
    if (room.users.length === 0) rooms.delete(roomName);
  }
}

io.on('connection', (socket) => {
  console.log(`Connected: ${socket.id}`);

  socket.on('join-room', (roomName) => {
    if (!roomName?.trim()) return socket.emit('error', { message: 'Ungültiger Raumname' });
    if (isRoomFull(roomName)) return socket.emit('room-full', { roomName });

    const room = addUserToRoom(roomName, socket.id);
    socket.join(roomName);
    socket.roomName = roomName;

    if (room.users.length === 2) {
      const otherUser = getOtherUser(roomName, socket.id);
      socket.emit('ready-to-connect', { initiator: true });
      io.to(otherUser).emit('ready-to-connect', { initiator: false });
    } else {
      socket.emit('room-joined', { roomName, waiting: true });
    }
  });

  socket.on('offer', (data) => {
    const otherUser = getOtherUser(socket.roomName, socket.id);
    if (otherUser) io.to(otherUser).emit('offer', { offer: data.offer });
  });

  socket.on('answer', (data) => {
    const otherUser = getOtherUser(socket.roomName, socket.id);
    if (otherUser) io.to(otherUser).emit('answer', { answer: data.answer });
  });

  socket.on('ice-candidate', (data) => {
    const otherUser = getOtherUser(socket.roomName, socket.id);
    if (otherUser) io.to(otherUser).emit('ice-candidate', { candidate: data.candidate });
  });

  socket.on('disconnect', () => {
    if (socket.roomName) {
      const otherUser = getOtherUser(socket.roomName, socket.id);
      if (otherUser) io.to(otherUser).emit('peer-disconnected');
      removeUserFromRoom(socket.roomName, socket.id);
    }
  });
});

httpServer.listen(3000, () => console.log('Server: http://localhost:3000'));