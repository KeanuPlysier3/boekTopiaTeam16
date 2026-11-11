import 'dotenv/config';
import os from 'os';
import fs from 'fs';
import https from 'https';
import express from 'express';
import { WebSocketServer } from 'ws';
import { Server } from 'socket.io';
import { SCREEN_JOIN, BOOTH_JOIN, BOOTHS_CONNECTED, UPDATE_GAME_STATE, GAME_STATE, PLAYER1, PLAYER_READY, PLAYERS_READY, CAST_SPELL, RIDDLE_ANSWER, SEND_RIDDLE, TIMER_COUNT, ANSWER_FEEDBACK, LEADERBOARD, SEND_QR_DATA } from '../shared/events.js';
import Riddles from '../shared/riddles.json' with { type: 'json' };
import { DRAGON_MAX_HP, SPELL_DAMAGE } from '../shared/game.js';


//GLOBALS
let screenId = null;
let booths = {};//for setup and connection 
let players = [];//for game logic
const MAX_BOOTHS = 4;
let timer = null;
let MAX_TIME = 180;
let timerCount = null;
let gameState = 0;
const clients = {};
let dragonHP = DRAGON_MAX_HP;

const ESP_PORT = 3001;  
const esps = {};       


let leaderboard = [];


//CERTIFICATES
const options = {
  key: fs.readFileSync('./localhost.key'),
  cert: fs.readFileSync('./localhost.crt')
};

//EXPRESS

let app = express();
const server = https.createServer(options, app);
const port = process.env.PORT || 443;

app.use('/booth', express.static('../booth/dist'));
app.use('/', express.static('../screen/dist'));

app.use('/vendor', express.static('node_modules')); // three and rapier for the import map in index.html



//SOCKET.IO (Ipads)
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



//BOOTHS CONNECTED
const getConnectedBooths = () => Object.values(booths).filter(id => io.sockets.sockets.has(id)).length;

const sendAnswerFeedback = (correct, riddleId, socketId) => {
  io.to(socketId).emit(ANSWER_FEEDBACK, { correct, riddleId })
}

const sendBoothsConnected = () => {
  if (!screenId) return;
  io.to(screenId).emit(BOOTHS_CONNECTED, getConnectedBooths());
};

const sendPlayersReady = () => {
  if (!screenId) return;
  io.to(screenId).emit(PLAYERS_READY, players.map(player => player.boothNumber));
};

//GAME STATE
const setGameState = (state) => {
  gameState = state;
  io.emit(UPDATE_GAME_STATE, {
    gameState,
    playingBooths: players.map(player => player.boothNumber), // which booths are in this round
  });
};


const castSpell = (boothNumber) => {
  if (!players.some(player => player.boothNumber === boothNumber)) return; // only booths in this round
  if (!boothNumber || gameState !== GAME_STATE.GAME) return;
  dragonHP = Math.max(0, dragonHP - SPELL_DAMAGE); // never below 0
  io.to(screenId).emit(CAST_SPELL, { boothNumber, dragonHP });
  if (dragonHP <= 0) endGame(); // dragon defeated
}


//END GAME
const endGame = () => {
  if (gameState !== GAME_STATE.GAME) return;
  clearInterval(timer);

  const groupId = leaderboard.length + 1;

  leaderboard.push({
    groupId: groupId,
    percent: Math.round((1 - dragonHP / DRAGON_MAX_HP) * 100),
    time: MAX_TIME - timerCount,
    players: players.length,
  });

  leaderboard.sort((a, b) => b.percent - a.percent || a.time - b.time); // highest % first, same %: fastest first

  let QRCodeData = [];

  players.forEach(player => {
    QRCodeData.push({
      boothNumber: player.boothNumber,
      correctAnswers: player.correctAnswers,
      wrongAnswers: player.wrongAnswers,
    });
  });

  sendQRdata(QRCodeData);
  sendLeaderboard(groupId);
  setGameState(GAME_STATE.END);
};

const sendQRdata = (data) => {
  io.emit(SEND_QR_DATA, { data });
};

const sendLeaderboard = (groupId = null) => {
  if (!screenId) return;
  io.to(screenId).emit(LEADERBOARD, { leaderboard, groupId });
};

const sendRiddle = (player) => {
  const riddles = Riddles[player.age];
  if (!riddles) return; // unknown age, nothing to send

  const unseen = riddles.filter(riddle => !player.seen.includes(riddle.id));
  const options = unseen.length ? unseen : riddles; // seen them all: start over
  const riddle = options[Math.floor(Math.random() * options.length)];

  player.current = riddle.id;
  player.seen.push(riddle.id);
  io.to(booths[player.boothNumber]).emit(SEND_RIDDLE, { riddleId: riddle.id });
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
    socket.emit(UPDATE_GAME_STATE, { gameState, playingBooths: players.map(player => player.boothNumber) });
    sendBoothsConnected();
    sendPlayersReady();
    sendLeaderboard(); // a refreshed screen still has the list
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
    reply({ number, gameState, player1: players[0]?.boothNumber === number, playingBooths: players.map(player => player.boothNumber) });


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


    if (state === GAME_STATE.GAME) {
      const boothNumber = Number(Object.keys(booths).find(key => booths[key] === socket.id));
      if (gameState !== GAME_STATE.VIDEO || players[0]?.boothNumber !== boothNumber) return; // only player 1, from the video

      // only start the timer once the request is allowed
      if (timer) clearInterval(timer);
      timerCount = MAX_TIME;
      timer = setInterval(() => {
        if (timerCount > 0) {
          timerCount--;
          io.to(screenId).emit(TIMER_COUNT, { timerCount });
        } else {
          clearInterval(timer);
          endGame(); // time is up
        }
      }, 1000);
    }

    setGameState(state);

    if (gameState === GAME_STATE.GAME) {
      for (const player of players) {
        sendRiddle(player); // send a riddle to each player
      }
    }

  });


  //PLAYER1
  socket.on(PLAYER_READY, ({ age }) => {
    const boothNumber = Number(Object.keys(booths).find(key => booths[key] === socket.id));
    if (!boothNumber || gameState !== GAME_STATE.LOBBY) return;
    if (!players.some(player => player.boothNumber === boothNumber)) {
      players.push({ boothNumber, age, seen: [], current: null, wrongAnswers: [], correctAnswers: [] });

    }
    io.to(booths[players[0].boothNumber]).emit(PLAYER1);

    //NOTIFY SCREEN OF PLAYERS READY
    sendPlayersReady();
  });


  //CAST SPELL TESTING ONLY
  socket.on(CAST_SPELL, () => {
    const boothNumber = Number(Object.keys(booths).find(key => booths[key] === socket.id));
    castSpell(boothNumber);
  });


  //RIDDLE ANSWER LOGIC
  socket.on(RIDDLE_ANSWER, ({ riddleId, answer }) => {
    const boothNumber = Number(Object.keys(booths).find(key => booths[key] === socket.id));
    const player = players.find(player => player.boothNumber === boothNumber);

    if (!player || riddleId !== player.current) return;
    if (gameState !== GAME_STATE.GAME) return; // only accept answers during the game

    const riddleCategories = Riddles[player.age];
    const riddle = riddleCategories.find(r => r.id === riddleId);

    if (!riddle) return; // riddle not found for this age category

    if (riddle.correct === answer) {
      player.correctAnswers.push(riddleId);
      castSpell(boothNumber); // correct answer, cast spell
      sendAnswerFeedback(true, riddleId, socket.id)
    }

    else {
      player.wrongAnswers.push(riddleId); // store wrong answer for this player
      sendAnswerFeedback(false, riddleId, socket.id)
    }

    sendRiddle(player); // send a new riddle to the player
  });

});



//WEBSOCKET (ESP32)
const espServer = new WebSocketServer({ port: ESP_PORT });

espServer.on('connection', esp => {
  let boothNumber = null; 

  esp.on('message', data => {
    const [type, value] = data.toString().split(' ');

    if (type === 'hello') {
      boothNumber = Number(value);
      esps[boothNumber] = esp; // store the ESP connection for this booth
      
      console.log(`ESP32 for booth ${boothNumber} connected`);
    }

    if (type === 'pressed' && boothNumber) {
      console.log(`button pressed on booth ${boothNumber}`);
    }
  });

  esp.on('close', () => {
    if (esps[boothNumber] === esp) delete esps[boothNumber];
    console.log(`ESP32 for booth ${boothNumber} disconnected`);
  });
});




