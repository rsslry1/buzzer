// server.js

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

let buzzingAllowed = true;
let firstBuzzer = null;
let players = {}; 

app.use(express.static('public')); 

io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  socket.on('join', (name) => {
    if (name && !Object.values(players).includes(name)) {
      players[socket.id] = name;
      socket.emit('joined', name);
      io.emit('playerList', Object.values(players));
    } else {
      socket.emit('error', 'Name already taken or invalid');
    }
  });

  socket.on('buzz', () => {
    if (buzzingAllowed && players[socket.id] && !firstBuzzer) {
      firstBuzzer = players[socket.id];
      buzzingAllowed = false;
      io.emit('winner', firstBuzzer);
    }
  });

  socket.on('reset', () => {
    
    buzzingAllowed = true;
    firstBuzzer = null;
    io.emit('reset');
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    delete players[socket.id];
    io.emit('playerList', Object.values(players)); 
  });
});

server.listen(3000, () => {
  console.log('Server listening on port 3000');
});