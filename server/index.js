import 'dotenv/config';
import os from 'os';
import fs from 'fs';
import https from 'https';
import express from 'express';
import { WebSocketServer } from 'ws';
import { Server } from 'socket.io';
import { SCREEN_JOIN, BOOTH_JOIN, BOOTHS_CONNECTED, UPDATE_GAME_STATE, GAME_STATE, PLAYER1, PLAYER_READY, PLAYERS_READY, CAST_SPELL, RIDDLE_ANSWER, SEND_RIDDLE, TIMER_COUNT, ANSWER_FEEDBACK, LEADERBOARD, SEND_QR_DATA, AGE_SELECTED, RESET_GAME, VIDEO_ENDED, PLAYERS_NUMBER, QUEUE_STATUS, PASSWORD_SET, PASSWORD_CORRECT, BOOK_SAVED, TEAM_CHECK } from '../shared/events.js';
import Riddles from '../shared/riddles.json' with { type: 'json' };
import { BOOKS_TO_SAVE } from '../shared/game.js';




//GLOBALS
let screenId = null;
let booths = {};//for setup and connection 
let players = [];//for game logic
let selectedAges = {}; // booth number → chosen age group, until the physical button is pressed
const MAX_BOOTHS = 4;
let timer = null;
let MAX_TIME = 1800000000;
let timerCount = null;
let gameState = 0;
const clients = {};
let spellsCast = 0; // spells sent to the screen this round
let booksSaved = 0; // books that actually landed in a bookcase this round
let password = null; // the password for the current round, null if nobody is called yet
let popup = false; // whether the popup is currently shown on the screen

//MAGIC PASSWORDS 
const passwords = [
  'abracadabra',
  'hocuspocus',
  'simsalabim',
  'drakenvuur',
  'toverstaf',
  'sterrenstof',
  'maneschijn',
  'vuurvogel',
  'tovenaarshoed',
  'zilverdraak',
];


const SKIP_TIME = 180000; // 3 minutes to come to the podium
let skip = null;          // you already have this one
let calledNumber = null;  // the number the timer is running for
let roundNumber = null;   // the number that was called when this round started, null for walk-ins

const ESP_PORT = 3001;
const SPELL_DELAY = 3000; // ms, until the feedback card flies off the iPad (FeedbackToast.vue)
const esps = {};       

const serverSettings = {
  espUsed: true, // set to true if u want physical buttons
  queueUsed: true, // set to true if u want the queue system
};

//QUEUE -> when queueUsed is true 
const queue = serverSettings.queueUsed ? await import('./queue.js') : null;

let leaderboard = [];


//CERTIFICATES
const options = {
  key: fs.readFileSync('./localhost.key'),
  cert: fs.readFileSync('./localhost.crt')
};

//FIRESTORE
let queueStatus = null; // the latest numbers, null until Firestore answers

if (serverSettings.queueUsed) {
  queue.watchRequests();

  queue.watchStatus((numbers) => {
    queueStatus = numbers;
    sendQueueStatus();
    if (getCalledNumber() !== calledNumber) startSkipTimer(); //after a round ends the getCalledNumber() changes, so the timer should start for the next number
  });
}

const getCalledNumber = () => {
  if (!queueStatus) return null;
  const { nowServing, lastNumber } = queueStatus;
  return nowServing <= lastNumber ? nowServing : null;
};

const clearPassword = () => {
  password = null;
  queue.setPassword(null);
  io.emit(PASSWORD_SET, { password, calledNumber: null });
};

const startSkipTimer = () => {
  if (!serverSettings.queueUsed) return; 
  clearTimeout(skip);
  calledNumber = getCalledNumber();
  queue.setSkipAt(calledNumber === null ? null : Date.now() + SKIP_TIME); // the phones count down to this
  if (calledNumber === null) return clearPassword();
  setPasswordLogic()
  skip = setTimeout(() => {
    const nobodyCame = gameState === GAME_STATE.END
      || (gameState === GAME_STATE.LOBBY && players.length === 0);
    if (nobodyCame) queue.skipNumber(calledNumber);
  }, SKIP_TIME);
};

const setPasswordLogic = () => {
  password = passwords[Math.floor(Math.random() * passwords.length)]; // a new password is set for the next group, so the previous group can't join anymore
  queue.setPassword(password); // a new password is set for the next group, so the previous group can't join anymore
  io.emit(PASSWORD_SET, {password, calledNumber}); // the booths can show the password for the current group
}

const sendQueueStatus = () => {  // next to sendLeaderboard
  if (!serverSettings.queueUsed || !screenId || !queueStatus) return;
  io.to(screenId).emit(QUEUE_STATUS, queueStatus);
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

//GRAB AGE CATEGORY
const getAgeCategory = (age) => {
  if (typeof age !== 'number' || Number.isNaN(age) || age < 0) return null; // not a real age
  if (age <= 10) return '8-10';
  if (age <= 13) return '11-13';
  if (age <= 16) return '14-16';
  return '17+';
};

//BOOTHS CONNECTED
const getConnectedBooths = () => Object.values(booths).filter(id => io.sockets.sockets.has(id)).length;

//ESP32 BUTTON PRESSED
const physicalButtonPressed = (boothNumber) => {
  if (!serverSettings.espUsed || !booths[boothNumber]) return; // only with the ESP, only known booths

  const alreadyJoined = players.some(player => player.boothNumber === boothNumber);
  const isPlayer1 = players[0]?.boothNumber === boothNumber;

  // LOBBY
  if (gameState === GAME_STATE.LOBBY) {
    if (alreadyJoined) {
      if (isPlayer1){
        if(!popup){
          popup = true;
          io.to(booths[boothNumber]).emit(TEAM_CHECK); // only player 1 sees the team check
        }
      else{
         setGameState(GAME_STATE.VIDEO);
      }
    }
      return;
    }
    const age = selectedAges[boothNumber];
    if (!age) return; // NO AGE -> IGNORE
    addPlayer(boothNumber, age);
    return;
  }

  // EXPLANATION
  if (gameState === GAME_STATE.EXPLANATION && isPlayer1) {
    startGame();
  }

};

//ONE WAY TO START THE GAME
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
  for (const player of players) sendRiddle(player); // a riddle for each player
};


//ONE WAY TO ADD A PLAYER
const addPlayer = (boothNumber, age) => {
  if (!players.some(player => player.boothNumber === boothNumber)) { //NO DUPLICATES
    players.push({ boothNumber, age, seen: [], current: null, wrongAnswers: [], correctAnswers: [] });
    if (serverSettings.queueUsed) {
      if (players.length === 1) roundNumber = getCalledNumber(); // the first player starts the round: remember who it is for
      clearTimeout(skip); // somebody came, so the called number is not skipped
      queue.setSkipAt(null); // the phones stop counting down
    }
  }
  io.to(booths[boothNumber]).emit(PLAYER_READY);       
  io.to(booths[players[0].boothNumber]).emit(PLAYER1);
  sendPlayersNumber();
  sendPlayersReady();                                 
};

const sendAnswerFeedback = (correct, riddleId, socketId) => {
  io.to(socketId).emit(ANSWER_FEEDBACK, { correct, riddleId })
}

const sendBoothsConnected = () => {
  if (!screenId) return;
  io.to(screenId).emit(BOOTHS_CONNECTED, getConnectedBooths());
};

const sendPlayersNumber = () => {
  io.emit(PLAYERS_NUMBER, players.map(player => player.boothNumber));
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


//SEND TO ESP
const sendToEsp = (boothNumber, message) => {
  const esp = esps[boothNumber];
  if (esp && esp.readyState === 1) esp.send(message); // 1 = open; nothing happens if the ESP is not connected
};

const castSpell = (boothNumber) => {
  if (!players.some(player => player.boothNumber === boothNumber)) return; // only booths in this round
  if (!boothNumber || gameState !== GAME_STATE.GAME) return;
  spellsCast++;
  setTimeout(shootSpell, SPELL_DELAY, boothNumber);
}

const shootSpell = (boothNumber) => {
  if(gameState !== GAME_STATE.GAME) return; 
  sendToEsp(boothNumber, 'castSpell'); // the LED strip of this booth lights up
  io.to(screenId).emit(CAST_SPELL, { boothNumber });
}

//BOOK SAVED
// the screen reports a book that landed in a bookcase; the server counts it and decides when the round is won
const bookSaved = () => {
  if (gameState !== GAME_STATE.GAME) return; // time ran out while the book was flying
  if (booksSaved >= spellsCast) return;      // never more books than spells cast
  booksSaved++;
  io.to(screenId).emit(BOOK_SAVED, { booksSaved });
  if (booksSaved >= BOOKS_TO_SAVE) endGame(true); // all books saved
};


//END GAME
const endGame = (win) => {
  if (gameState !== GAME_STATE.GAME) return;
  clearInterval(timer);

  const groupId = leaderboard.length + 1;

  leaderboard.push({
    groupId: groupId,
    booksSaved,
    time: MAX_TIME - timerCount,
    players: players.length,
  });

  leaderboard.sort((a, b) => b.booksSaved - a.booksSaved || a.time - b.time); // most books first, same books: fastest first

  let QRCodeData = [];

  players.forEach(player => {
    QRCodeData.push({
      boothNumber: player.boothNumber,
      correctAnswers: player.correctAnswers,
      wrongAnswers: player.wrongAnswers,
    });
  });

  sendQRdata(QRCodeData);
  sendLeaderboard(groupId, win);
  setGameState(GAME_STATE.END);
  if (serverSettings.queueUsed) queue.signalRoundEnded(roundNumber);
  
  if (roundNumber !== getCalledNumber()) startSkipTimer();

};

const sendQRdata = (data) => {
  io.emit(SEND_QR_DATA, { data });
};

const sendLeaderboard = (groupId = null, win = null) => {
  if (!screenId) return;
  io.to(screenId).emit(LEADERBOARD, { leaderboard, groupId, win, booksSaved }); // win is null when no round just ended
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

  
  //update the password screens
  socket.on(PASSWORD_CORRECT, () => {
     password = null; // reset the password after a correct entry
     queue.setPassword(null); // reset the password in the queue system
     io.emit(PASSWORD_CORRECT, {});
  });

  // booth 1 pressed "ga terug"
  socket.on(TEAM_CHECK, () => {
    const boothNumber = Number(Object.keys(booths).find(key => booths[key] === socket.id));
    const isPlayer1 = players[0]?.boothNumber === boothNumber;
    if (!boothNumber || !isPlayer1 || gameState !== GAME_STATE.LOBBY) return; // only player 1, only in the lobby
    popup = false; // reset the popup state on the server
  });



  //SCREEN CONNECTIONS
  socket.on(SCREEN_JOIN, () => {
    screenId = socket.id; //server knows the screen's socket id
    socket.emit(UPDATE_GAME_STATE, { gameState, playingBooths: players.map(player => player.boothNumber), serverSettings }); // settings once, so the lobby shows the right instructions
    sendBoothsConnected();
    sendPlayersReady();
    socket.emit(BOOK_SAVED, { booksSaved }); // a refreshed screen shows the right count and bookcases
    sendLeaderboard(); // a refreshed screen still has the list
    sendQueueStatus();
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
    if (players[0]?.boothNumber === number) popup = false; // a refreshed player 1 has no popup open, so the next press opens it again
    reply({ number, gameState, player1: players[0]?.boothNumber === number, playingBooths: players.map(player => player.boothNumber), joined: players.some(player => player.boothNumber === number), playerNumber: players.findIndex(player => player.boothNumber === number) + 1 || null, serverSettings }); // settings on every (re)connect; joined so a refreshed booth stays past the age screen
    socket.emit(PASSWORD_SET, { password, calledNumber }); // a reloaded booth gets the password screen back


    console.log(`Booth ${number} joined: ${socket.id}`);
    sendPlayersNumber();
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
      if (gameState !== GAME_STATE.EXPLANATION || players[0]?.boothNumber !== boothNumber) return; // only player 1, from the explanation
      startGame();
      return; // startGame already switched the state and sent the riddles
    }

    setGameState(state);

  });


  //PLAYER1
  //AGE SELECTED (for the physical button: the ESP32 only says "pressed", not the age)
  socket.on(AGE_SELECTED, ({ age }) => {
    const boothNumber = Number(Object.keys(booths).find(key => booths[key] === socket.id));
    if (!boothNumber || gameState !== GAME_STATE.LOBBY) return; // only while choosing, in the lobby
    const ageCategory = getAgeCategory(age);
    if (!ageCategory) return;                                      // only real ages
    selectedAges[boothNumber] = ageCategory;
  });

  //VIDEO ENDED (the intro plays on the big screen; when it ends, every booth shows the explanation)
  socket.on(VIDEO_ENDED, () => {
    if (socket.id !== screenId || gameState !== GAME_STATE.VIDEO) return; // only the screen, only during the video
    setGameState(GAME_STATE.EXPLANATION);
  });

  socket.on(RESET_GAME, () => {
    if (gameState !== GAME_STATE.END) return;
    
    io.emit(RESET_GAME); // notify all clients to reset
    spellsCast = 0;
    booksSaved = 0;
    popup = false;
    players = [];
    sendPlayersReady();
    selectedAges = {};

    setGameState(GAME_STATE.LOBBY);
  });

  socket.on(PLAYER_READY, ({ age }) => {
    let ageCategory = getAgeCategory(age);
    console.log(` selected age ${age} (${ageCategory})`);
    const boothNumber = Number(Object.keys(booths).find(key => booths[key] === socket.id));
    if (!ageCategory || !boothNumber || gameState !== GAME_STATE.LOBBY) return;
    addPlayer(boothNumber, ageCategory);
  });


  //BOOK SAVED (only the screen knows when a book has landed)
  socket.on(BOOK_SAVED, () => {
    if (socket.id !== screenId) return;
    bookSaved();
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
if (serverSettings.espUsed) {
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
      physicalButtonPressed(boothNumber); 
    }
  });

  esp.on('close', () => {
    if (esps[boothNumber] === esp) delete esps[boothNumber];
    console.log(`ESP32 for booth ${boothNumber} disconnected`);
  });
});
}


