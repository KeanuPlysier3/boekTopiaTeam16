import 'dotenv/config';
import os from 'os';
import fs from 'fs';
import https from 'https';
import express from 'express';
import { Server } from 'socket.io';
import { SCREEN_JOIN } from '../shared/events.js';
import { BOOTH_JOIN, BOOTHS_CONNECTED, UPDATE_GAME_STATE, GAME_STATE, PLAYER1, PLAYER_READY, PLAYERS_READY, CAST_SPELL } from '../shared/events.js';
import { Scene } from 'three/src/Three.Core.js';


//GLOBALS
let screenId = null;
let booths = {};//for setup and connection 
let players = [];//for game logic
const MAX_BOOTHS = 4;
let gameState = 0;
const clients = {};
let dragonHP = 10000;

//CERTIFICATES
const options = {
  key: fs.readFileSync('./localhost.key'),
  cert: fs.readFileSync('./localhost.crt')
};

let app = express();
const server = https.createServer(options, app);
const port = process.env.PORT || 443;

app.use('/booth', express.static('../booth/dist'));
app.use('/', express.static('../screen/dist'));

app.use('/vendor', express.static('node_modules')); // three and rapier for the import map in index.html

const io = new Server(server);

server.listen(port, () => {
  const networkInterfaces = os.networkInterfaces();
  for (const interfaceName in networkInterfaces) {
    for (const iface of networkInterfaces[interfaceName]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        console.log(`cmd+click ↓`);
        console.log(`https://${iface.address}:${port}\n`);
      }
    }
  }
});

// a booth keeps its number while offline, so only count live sockets
const getConnectedBooths = () => Object.values(booths).filter(id => io.sockets.sockets.has(id)).length;

const sendBoothsConnected = () => {
  if (!screenId) return;
  io.to(screenId).emit(BOOTHS_CONNECTED, getConnectedBooths());
};

const sendPlayersReady = () => {
  if (!screenId) return;
  io.to(screenId).emit(PLAYERS_READY, players.map(player => player.boothNumber));
};



//CONNECTIONS
io.on('connection', socket => {
  clients[socket.id] = { id: socket.id };

  //DISCONNECTIONS
  socket.on('disconnect', () => {
    delete clients[socket.id];
    io.emit('clients', clients);
    sendBoothsConnected();
  });


  //SCREEN CONNECTIONS
  socket.on(SCREEN_JOIN, () => {
    screenId = socket.id; //server knows the screen's socket id
    console.log(`Screen joined: ${screenId}`);
    socket.emit(UPDATE_GAME_STATE, { gameState }); // catch up after a refresh
    sendBoothsConnected();
    sendPlayersReady();
  });


  //BOOTH CONNECTIONS
  socket.on(BOOTH_JOIN, ({ booth }, reply) => {
    let number = booth;

    const taken = booths[number] && io.sockets.sockets.has(booths[number]); //if the booth number is already taken by a live socket
    if (!number || taken) {
      if (Object.keys(booths).length >= MAX_BOOTHS) return reply({ number: null });  // full
      number = 1;
      while (booths[number]) number++;
    }
    booths[number] = socket.id;
    reply({ number, gameState, player1: players[0]?.boothNumber === number });

    console.log(`Booth ${number} joined: ${socket.id}`);

    sendBoothsConnected();
  });


  //UPDATING GAME STATE
  socket.on(UPDATE_GAME_STATE, (state) => {

    //ONLY PLAYER 1 CAN START
    if (state === GAME_STATE.VIDEO) {
      const boothNumber = Number(Object.keys(booths).find(key => booths[key] === socket.id));
      if (gameState !== GAME_STATE.LOBBY || players[0]?.boothNumber !== boothNumber) return; // only player 1, from the lobby
    }

    //ONLY PLAYER 1 CAN START THE GAME
    if (state === GAME_STATE.GAME) {
      const boothNumber = Number(Object.keys(booths).find(key => booths[key] === socket.id));
      if (gameState !== GAME_STATE.VIDEO || players[0]?.boothNumber !== boothNumber) return; // only player 1, from the video
    }

    gameState = state;
    const connectedBooths = getConnectedBooths();
    io.emit(UPDATE_GAME_STATE, { connectedBooths, gameState });

  });


  //PLAYER1
  socket.on(PLAYER_READY, ({ age }) => {
    const boothNumber = Number(Object.keys(booths).find(key => booths[key] === socket.id));
    if (!boothNumber || gameState !== GAME_STATE.LOBBY) return; //no double presses, and only in the lobby
    if (!players.some(player => player.boothNumber === boothNumber)) {
      players.push({ boothNumber, age });
    }
    io.to(booths[players[0].boothNumber]).emit(PLAYER1);

    //NOTIFY SCREEN OF PLAYERS READY
    sendPlayersReady();
  });

  socket.on(CAST_SPELL, () => {
    const boothNumber = Number(Object.keys(booths).find(key => booths[key] === socket.id));

    if (!players.some(player => player.boothNumber === boothNumber)) return; // only booths in this round
    if (!boothNumber || gameState !== GAME_STATE.GAME) return;
    dragonHP -= 100; // reduce dragon HP by 100 for each spell cast
    io.to(screenId).emit(CAST_SPELL, { boothNumber, dragonHP });
  });

});