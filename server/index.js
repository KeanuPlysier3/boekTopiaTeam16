//IMPORTS
import 'dotenv/config';
import os from 'os';
import fs from 'fs';
import https from 'https';
import express from 'express';
import { WebSocketServer } from 'ws';
import { Server } from 'socket.io';
import { SCREEN_JOIN, BOOTH_JOIN, BOOTHS_CONNECTED, UPDATE_GAME_STATE, GAME_STATE, PLAYER1, PLAYER_READY, PLAYERS_READY, CAST_SPELL, RIDDLE_ANSWER, SEND_RIDDLE, TIMER_COUNT, ANSWER_FEEDBACK, LEADERBOARD, SEND_QR_DATA, AGE_SELECTED, RESET_GAME, VIDEO_ENDED, PLAYERS_NUMBER, QUEUE_STATUS, PASSWORD_SET, PASSWORD_CORRECT, BOOK_SAVED, TEAM_CHECK, FAIL_SPELL } from '../shared/events.js';
import Riddles from '../shared/riddles.json' with { type: 'json' };
import { BOOKS_TO_SAVE } from '../shared/game.js';

//GLOBALS
const MAX_BOOTHS = 4;
let MAX_TIME = 180;
const SKIP_TIME = 180000; // ms to come to the podium
const SPELL_DELAY = 3000; // ms, until the feedback card leaves the iPad
const ESP_PORT = 3001;

const serverSettings = {
  espUsed: false, // physical buttons
  queueUsed: true,
};
const queue = serverSettings.queueUsed ? await import('./queue.js') : null;

const options = {
  key: fs.readFileSync('./localhost.key'),
  cert: fs.readFileSync('./localhost.crt')
};
let app = express();
const server = https.createServer(options, app);
const port = process.env.PORT || 443;
const io = new Server(server);

let screenId = null;
let booths = {};
const clients = {};
const esps = {};
let players = [];
let selectedAges = {}; // booth number to age group, until the button is pressed

let gameState = 0;
let timer = null;
let timerCount = null;
let spellsCast = 0;
let booksSaved = 0;
let popup = false;
let leaderboard = [];

let queueStatus = null; // null until Firestore answers
let skip = null;
let calledNumber = null;
let roundNumber = null; // null for walk-ins
let password = null;
const passwords = [
  'abracadabra',
  'hocuspocus',
  'simsalabim',
  'drakenvuur',
  'toverstaf',
  'sterrenstof',
  'maneschijn',
  'vuurvogel',
  'zilverdraak',
];

//GROUP: QUEUE AND PASSWORD

//CALLED
const getCalledNumber = () => {
  if (!queueStatus) return null;
  const { nowServing, lastNumber } = queueStatus;
  return nowServing <= lastNumber ? nowServing : null;
};

//SKIP
const startSkipTimer = () => {
  if (!serverSettings.queueUsed) return;
  clearTimeout(skip);
  calledNumber = getCalledNumber();
  queue.setSkipAt(calledNumber === null ? null : Date.now() + SKIP_TIME);
  if (calledNumber === null) return clearPassword();
  setPasswordLogic()
  skip = setTimeout(() => {
    const nobodyCame = gameState === GAME_STATE.END
      || (gameState === GAME_STATE.LOBBY && players.length === 0);
    if (nobodyCame) queue.skipNumber(calledNumber);
  }, SKIP_TIME);
};

//PASSWORD
const setPasswordLogic = () => {
  password = passwords[Math.floor(Math.random() * passwords.length)];
  queue.setPassword(password);
  io.emit(PASSWORD_SET, {password, calledNumber});
}

//CLEAR
const clearPassword = () => {
  password = null;
  queue.setPassword(null);
  io.emit(PASSWORD_SET, { password, calledNumber: null });
};

//STATUS
const sendQueueStatus = () => {
  if (!serverSettings.queueUsed || !screenId || !queueStatus) return;
  io.to(screenId).emit(QUEUE_STATUS, queueStatus);
};

//GROUP: PLAYERS

//AGE
const getAgeCategory = (age) => {
  if (typeof age !== 'number' || Number.isNaN(age) || age < 0) return null; // not a real age
  if (age <= 10) return '8-10';
  if (age <= 13) return '11-13';
  if (age <= 16) return '14-16';
  return '17+';
};

//JOIN
const addPlayer = (boothNumber, age) => {
  if (!players.some(player => player.boothNumber === boothNumber)) { //NO DUPLICATES
    players.push({ boothNumber, age, seen: [], current: null, wrongAnswers: [], correctAnswers: [] });
    if (serverSettings.queueUsed) {
      if (players.length === 1) roundNumber = getCalledNumber();
      clearTimeout(skip);
      queue.setSkipAt(null);
    }
  }
  io.to(booths[boothNumber]).emit(PLAYER_READY);
  io.to(booths[players[0].boothNumber]).emit(PLAYER1);
  sendPlayersNumber();
  sendPlayersReady();
};

//CHECK
const isTaken = (number) => io.sockets.sockets.has(booths[number]); // an iPad is on this booth right now

//CONNECTED
const getConnectedBooths = () => Object.values(booths).filter(id => io.sockets.sockets.has(id)).length;

//BUTTON
const physicalButtonPressed = (boothNumber) => {
  if (!serverSettings.espUsed || !booths[boothNumber]) return;

  const alreadyJoined = players.some(player => player.boothNumber === boothNumber);
  const isPlayer1 = players[0]?.boothNumber === boothNumber;

  // LOBBY
  if (gameState === GAME_STATE.LOBBY) {
    if (alreadyJoined) {
      if (isPlayer1) {
        if (!popup) {
          popup = true;
          io.to(booths[boothNumber]).emit(TEAM_CHECK);
        } else {
          setGameState(GAME_STATE.VIDEO);
        }
      }
      return;
    }
    const age = selectedAges[boothNumber];
    if (!age) return;
    addPlayer(boothNumber, age);
    return;
  }

  // EXPLANATION
  if (gameState === GAME_STATE.EXPLANATION && isPlayer1) {
    startGame();
  }

};

//GROUP: GAME FLOW

//STATE
const setGameState = (state) => {
  gameState = state;
  io.emit(UPDATE_GAME_STATE, {
    gameState,
    playingBooths: players.map(player => player.boothNumber),
  });
};

//START
const startGame = () => {
  if (timer) clearInterval(timer);
  timerCount = MAX_TIME;
  spellsCast = 0;
  booksSaved = 0;
  timer = setInterval(() => {
    if (timerCount > 0) {
      timerCount--;
      io.emit(TIMER_COUNT, { timerCount });
    } else {
      clearInterval(timer);
      endGame(false); // time is up
    }
  }, 1000);

  setGameState(GAME_STATE.GAME);
  for (const player of players) sendRiddle(player);
};

//END
const endGame = (win) => {
  if (gameState !== GAME_STATE.GAME) return;
  clearInterval(timer);

  const groupId = leaderboard.length + 1;

  leaderboard.push({
    groupId: groupId,
    teamName: !serverSettings.queueUsed ? `Team ${groupId}` : roundNumber ? `Team ${roundNumber}` : 'Gasten', // same number as their ticket
    booksSaved,
    time: MAX_TIME - timerCount,
    players: players.length,
  });

  leaderboard.sort((a, b) => b.booksSaved - a.booksSaved || a.time - b.time);

  let qrCodeData = [];

  players.forEach(player => {
    qrCodeData.push({
      boothNumber: player.boothNumber,
      correctAnswers: player.correctAnswers,
      wrongAnswers: player.wrongAnswers,
    });
  });

  sendQRdata(qrCodeData, win);
  sendLeaderboard(groupId, win);
  setGameState(GAME_STATE.END);
  if (serverSettings.queueUsed) queue.signalRoundEnded(roundNumber);

  if (roundNumber !== getCalledNumber()) startSkipTimer();

};

//GROUP: RIDDLES AND SPELLS

//RIDDLE
const sendRiddle = (player) => {
  const riddles = Riddles[player.age];
  if (!riddles) return;

  const unseen = riddles.filter(riddle => !player.seen.includes(riddle.id));
  const options = unseen.length ? unseen : riddles;
  const riddle = options[Math.floor(Math.random() * options.length)];

  player.current = riddle.id;
  player.seen.push(riddle.id);
  io.to(booths[player.boothNumber]).emit(SEND_RIDDLE, { riddleId: riddle.id });
};

//CAST
const castSpell = (boothNumber) => {
  if (!players.some(player => player.boothNumber === boothNumber)) return;
  if (!boothNumber || gameState !== GAME_STATE.GAME) return;
  spellsCast++;
  setTimeout(shootSpell, SPELL_DELAY, boothNumber);
}

//FAILED SPELL
const failSpell = (boothNumber) => {
  if (!players.some(player => player.boothNumber === boothNumber)) return;
  if (!boothNumber || gameState !== GAME_STATE.GAME) return;
  io.to(screenId).emit(FAIL_SPELL, { boothNumber });
};

//SHOOT
const shootSpell = (boothNumber) => {
  if(gameState !== GAME_STATE.GAME) return;
  sendToEsp(boothNumber, 'castSpell');
  io.to(screenId).emit(CAST_SPELL, { boothNumber });
}

//SAVED
const bookSaved = () => {
  if (gameState !== GAME_STATE.GAME) return;
  if (booksSaved >= spellsCast) return;
  booksSaved++;
  io.to(screenId).emit(BOOK_SAVED, { booksSaved });
  if (booksSaved >= BOOKS_TO_SAVE) endGame(true); // all books saved
};

//GROUP: MESSAGES

//FEEDBACK
const sendAnswerFeedback = (correct, riddleId, socketId) => {
  io.to(socketId).emit(ANSWER_FEEDBACK, { correct, riddleId })
}

//BOOTHS
const sendBoothsConnected = () => {
  if (!screenId) return;
  io.to(screenId).emit(BOOTHS_CONNECTED, getConnectedBooths());
};

//NUMBERS
const sendPlayersNumber = () => {
  io.emit(PLAYERS_NUMBER, players.map(player => player.boothNumber));
};

//READY
const sendPlayersReady = () => {
  if (!screenId) return;
  io.to(screenId).emit(PLAYERS_READY, players.map(player => player.boothNumber));
};

//QR
const sendQRdata = (data, win) => {
  io.emit(SEND_QR_DATA, { data, win });
};

//LEADERBOARD
const sendLeaderboard = (groupId = null, win = null) => {
  if (!screenId) return;
  io.to(screenId).emit(LEADERBOARD, { leaderboard, groupId, win, booksSaved });
};

//ESP
const sendToEsp = (boothNumber, message) => {
  const esp = esps[boothNumber];
  if (esp && esp.readyState === 1) esp.send(message);
};

//GROUP: FIRESTORE QUEUE

//START
const startQueue = () => {
  if (serverSettings.queueUsed) {
    queue.watchRequests();

    queue.watchStatus((numbers) => {
      queueStatus = numbers;
      sendQueueStatus();
      const playersBusy = players.length > 0 && gameState !== GAME_STATE.END; // joined or playing
      if (!playersBusy && getCalledNumber() !== calledNumber) startSkipTimer();
    });
  }
};

//GROUP: EXPRESS

//START
const startExpress = () => {
  app.use('/booth', express.static('../booth/dist'));
  app.use('/', express.static('../screen/dist'));
  app.use('/vendor', express.static('node_modules'));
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
};

//GROUP: SOCKET.IO

//START
const startSocket = () => {
  io.on('connection', socket => {
    clients[socket.id] = { id: socket.id };

    //DISCONNECT
    socket.on('disconnect', () => {
      delete clients[socket.id];
      io.emit('clients', clients);
      sendBoothsConnected();
    });

    //PASSWORD
    socket.on(PASSWORD_CORRECT, () => {
       password = null; // the phone keeps it, an empty one there means: wait
       io.emit(PASSWORD_CORRECT, {});
    });

    //TEAM
    socket.on(TEAM_CHECK, () => {
      const boothNumber = Number(Object.keys(booths).find(key => booths[key] === socket.id));
      const isPlayer1 = players[0]?.boothNumber === boothNumber;
      if (!boothNumber || !isPlayer1 || gameState !== GAME_STATE.LOBBY) return;
      popup = false;
    });

    //SCREEN
    socket.on(SCREEN_JOIN, () => {
      screenId = socket.id;
      socket.emit(UPDATE_GAME_STATE, { gameState, playingBooths: players.map(player => player.boothNumber), serverSettings });
      sendBoothsConnected();
      sendPlayersReady();
      socket.emit(BOOK_SAVED, { booksSaved });
      sendLeaderboard();
      sendQueueStatus();
    });

    //BOOTH
    socket.on(BOOTH_JOIN, ({ booth }, reply) => {
      let number = booth;

      if (!number || isTaken(number)) {
        number = 1;
        while (isTaken(number)) number++;
        if (number > MAX_BOOTHS) return reply({ number: null }); // full
      }

      booths[number] = socket.id;
      
      if (players[0]?.boothNumber === number) popup = false;
      const player = players.find(player => player.boothNumber === number);
      const riddleId = gameState === GAME_STATE.GAME ? player?.current : null; // in case the booth missed it
      reply({ number, riddleId, gameState, player1:players[0]?.boothNumber === number, playingBooths: players.map(player => player.boothNumber), joined: players.some(player => player.boothNumber === number), playerNumber: players.findIndex(player => player.boothNumber === number) + 1 || null, serverSettings });
      socket.emit(PASSWORD_SET, { password, calledNumber });

      console.log(`Booth ${number} joined: ${socket.id}`);
      sendPlayersNumber();
      sendBoothsConnected();
    });

    //STATE
    socket.on(UPDATE_GAME_STATE, (state) => {
      if (state === GAME_STATE.VIDEO) {
        const boothNumber = Number(Object.keys(booths).find(key => booths[key] === socket.id));
        if (gameState !== GAME_STATE.LOBBY || players[0]?.boothNumber !== boothNumber) return;
      }

      if (state === GAME_STATE.GAME) {
        const boothNumber = Number(Object.keys(booths).find(key => booths[key] === socket.id));
        if (gameState !== GAME_STATE.EXPLANATION || players[0]?.boothNumber !== boothNumber) return;
        startGame();
        return;
      }

      setGameState(state);
    });

    //AGE
    socket.on(AGE_SELECTED, ({ age }) => {
      const boothNumber = Number(Object.keys(booths).find(key => booths[key] === socket.id));
      if (!boothNumber || gameState !== GAME_STATE.LOBBY) return;
      const ageCategory = getAgeCategory(age);
      if (!ageCategory) return; // only real ages
      selectedAges[boothNumber] = ageCategory;
    });

    //VIDEO
    socket.on(VIDEO_ENDED, () => {
      if (socket.id !== screenId || gameState !== GAME_STATE.VIDEO) return;
      setGameState(GAME_STATE.EXPLANATION);
    });

    //RESET
    socket.on(RESET_GAME, () => {
      if (gameState !== GAME_STATE.END) return;

      io.emit(RESET_GAME);
      spellsCast = 0;
      booksSaved = 0;
      popup = false;
      players = [];
      sendPlayersReady();
      selectedAges = {};

      setGameState(GAME_STATE.LOBBY);
    });

    //READY
    socket.on(PLAYER_READY, ({ age }) => {
      let ageCategory = getAgeCategory(age);
      console.log(` selected age ${age} (${ageCategory})`);
      const boothNumber = Number(Object.keys(booths).find(key => booths[key] === socket.id));
      if (!ageCategory || !boothNumber || gameState !== GAME_STATE.LOBBY) return;
      addPlayer(boothNumber, ageCategory);
    });

    //SAVED
    socket.on(BOOK_SAVED, () => {
      if (socket.id !== screenId) return;
      bookSaved();
    });

    //SPELL
    socket.on(CAST_SPELL, () => { // testing only
      const boothNumber = Number(Object.keys(booths).find(key => booths[key] === socket.id));
      castSpell(boothNumber);
    });

    //ANSWER
    socket.on(RIDDLE_ANSWER, ({ riddleId, answer }) => {
      const boothNumber = Number(Object.keys(booths).find(key => booths[key] === socket.id));
      const player = players.find(player => player.boothNumber === boothNumber);

      if (!player || riddleId !== player.current) return;
      if (gameState !== GAME_STATE.GAME) return;

      const riddleCategories = Riddles[player.age];
      const riddle = riddleCategories.find(r => r.id === riddleId);

      if (!riddle) return;

      if (riddle.correct === answer) {
        player.correctAnswers.push(riddleId);
        castSpell(boothNumber); // correct answer, cast spell
        sendAnswerFeedback(true, riddleId, socket.id)
      }

      else {
        player.wrongAnswers.push(riddleId);
        failSpell(boothNumber); // wrong answer, fail spell
        sendAnswerFeedback(false, riddleId, socket.id)
      }

      sendRiddle(player);
    });

  });
};

//GROUP: ESP32 WEBSOCKET

//START
const startEsp = () => {
  if (serverSettings.espUsed) {
    const espServer = new WebSocketServer({ port: ESP_PORT });

    espServer.on('connection', esp => {
      let boothNumber = null;

      esp.on('message', data => {
        const [type, value] = data.toString().split(' ');

        if (type === 'hello') {
          boothNumber = Number(value);
          esps[boothNumber] = esp;

          console.log(`ESP32 for booth ${boothNumber} connected`);
        }

        if (type === 'pressed' && boothNumber) {
          console.log(`button pressed on booth ${boothNumber}`);
          physicalButtonPressed(boothNumber);
        }
      });

      esp.on('close', () => {
        if (esps[boothNumber] === esp) delete esps[boothNumber];
        console.log(`ESP32 for booth ${boothNumber} disconnected`);
      });
    });
  }
};

//GROUP: START
//INIT
const init = () => {
  startQueue();
  startExpress();
  startSocket();
  startEsp();
};

//STARTUP
init();
