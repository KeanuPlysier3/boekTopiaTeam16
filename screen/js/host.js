//IMPORTS
import { io } from 'socket.io-client';
import QRCode from 'qrcode';
import { init as initThree } from './three.js';
import { castSpell, setWizards, resetScene, setFlapListener } from './three.js';
import { SCREEN_JOIN, BOOTHS_CONNECTED, UPDATE_GAME_STATE, GAME_STATE, PLAYERS_READY, CAST_SPELL, TIMER_COUNT, LEADERBOARD, RESET_GAME, VIDEO_ENDED, QUEUE_STATUS, BOOK_SAVED } from '../../shared/events.js';
import { BOOKS_TO_SAVE } from '../../shared/game.js';

//GLOBALS
const MAX_BOOTHS = 4;
const ROWS = 5; // leaderboard rows
let player1 = null;
let roundResult = null;
let inGame = false;
let socket;
let three;
const GAME_OVER_TIME = 10000;

let gameOverTimeout = null;

const introDropTime = 800;

const SOUNDS = {
    spell: { files: ['/sounds/spell.mp3'], volume: .6 },
    wee: { files: ['/sounds/wee1.mp3', '/sounds/wee2.mp3', '/sounds/wee3.mp3', '/sounds/wee4.mp3'], volume: 0.15, random: true },
    battleMusic: { files: ['/sounds/battleMusic.mp3'], volume: 0.1, loop: true },
    dragonFlap: { files: [
        '/sounds/dragonFlap1.mp3', '/sounds/dragonFlap2.mp3', '/sounds/dragonFlap3.mp3', '/sounds/dragonFlap4.mp3',
        '/sounds/dragonFlap5.mp3', '/sounds/dragonFlap6.mp3', '/sounds/dragonFlap7.mp3', '/sounds/dragonFlap8.mp3',
    ], volume: 0.25 },
};

const soundIndex = {};
const fadeTimers = {};
const FADE_STEP = 100; // ms

const audio = {};

let introTimeout = null;

const wizards = [
    { image: '/images/TriangleEnd.avif', alt: 'De driehoek', shape: '<polygon points="50,12 90,86 10,86" />' },
    { image: '/images/CircleEnd.avif', alt: 'De cirkel', shape: '<circle cx="50" cy="50" r="38" />' },
    { image: '/images/SquareEnd.avif', alt: 'Het vierkant', shape: '<rect x="14" y="14" width="72" height="72" />' },
    { image: '/images/DiamondEnd.avif', alt: 'De ruit', shape: '<polygon points="50,8 92,50 50,92 8,50" />' },
];

const instructions = {
    esp: 'Speler 1: druk op de rode knop om te starten',
    iPad: 'Speler 1: tik op "Start het spel" op je iPad',
};
let button;
let link;
let status;

//GROUP: SETUP

//INIT
const init = () => {
    loadSounds();
    setFlapListener(playFlap);
    querySelectors();
    eventListeners();
    showBoothLink();
    showPlayers();
    initSocket();
}

//ELEMENTS
const querySelectors = () => {
    button = document.querySelector('#start');
    link = document.querySelector('#link');
    status = document.querySelector('#status');
}

//LISTENERS
const eventListeners = () => {
    document.querySelector('#introVideo').addEventListener('ended', () => socket.emit(VIDEO_ENDED));
    button.addEventListener('click', () => updateGameState(GAME_STATE.LOBBY));
}

//QR
const showBoothLink = () => {
    const url = import.meta.env.DEV
        ? `https://${window.location.hostname}:5173/booth/`
        : `${new URL('/booth/', window.location)}`;

    link.textContent = url;
    link.setAttribute('href', url);
    QRCode.toCanvas(document.querySelector('#qr'), url, { width: 260 });
};

//GROUP: SOCKET

//CONNECT
const initSocket = () => {
    socket = io();
    socket.on('connect', () => {
        console.log(`Connected: ${socket.id}`);
        socket.emit(SCREEN_JOIN);
    });

    socket.on(BOOTHS_CONNECTED, connected => {
        status.textContent = `${connected} van ${MAX_BOOTHS} booths verbonden`;
        button.disabled = connected === 0;
    });

    socket.on(QUEUE_STATUS, ({ nowServing, lastNumber }) => {
        const called = nowServing <= lastNumber;

        //END SCREEN
        document.querySelector('#nextTeamLabel').textContent = called ? 'Volgende aan de beurt' : 'Niemand in de wachtrij';
        document.querySelector('#nextTeam').textContent = called ? `Team ${nowServing}` : 'Kom spelen!';

        //LOBBY TITLE
        document.querySelector('#lobby .lobby-eyebrow').hidden = !called;
        document.querySelector('#lobbyTitle').textContent = called ? `Team ${nowServing}` : 'De raad zoekt boektovenaars!';

        //HUD TEAM
        document.querySelector('#hudTeam').textContent = called ? `Team ${nowServing}` : 'Boektovenaars';
    });

    socket.on(LEADERBOARD, ({ leaderboard, groupId, win, booksSaved }) => {
        roundResult = win === null ? null : { win, booksSaved };
        const latest = leaderboard.find(entry => entry.groupId === groupId); // this round

        //END MESSAGE
        document.querySelector('#end').classList.toggle('end--lost', win === false);
        document.querySelector('#endMessage').textContent = win === null ? ''
            : win ? `Proficiat, ${latest.teamName}! Jullie redden alle boeken!` : 'De tijd is op!';
        const leaderboardElement = document.querySelector('#leaderboard');
        leaderboardElement.innerHTML = '<ul class="leaderboard"></ul>'; // reset leaderboard

        const list = leaderboardElement.querySelector('.leaderboard');

        const rows = leaderboard.slice(0, ROWS);
        if (groupId !== null && !rows.some(entry => entry.groupId === groupId)) {
            if (latest) rows[ROWS - 1] = latest;
        }

        rows.forEach(entry => {
            const li = document.createElement('li');
            li.className = 'leaderboard__item';
            li.classList.toggle('leaderboard__item--latest', entry.groupId === groupId);
            const position = leaderboard.findIndex(e => e.groupId === entry.groupId) + 1;
            li.classList.toggle('leaderboard__item--top', position <= 3); // gold position number
            const badge = entry.groupId === groupId ? '<span class="leaderboard__badge">Jullie team</span>' : '';
            li.innerHTML = `<span class="leaderboard__position">${position}</span> <span class="leaderboard__group">${entry.teamName} ${badge}</span> <span class="leaderboard__books">${entry.booksSaved}</span> <span class="leaderboard__time">${formatTime(entry.time)}</span>`;
            list.appendChild(li);
        });

    });

    socket.on(UPDATE_GAME_STATE, ({ gameState, playingBooths, serverSettings }) => {
        if (serverSettings) showInstructions(serverSettings.espUsed);
        showState(gameState, playingBooths);
    });

    socket.on(TIMER_COUNT, ({ timerCount }) => {
        //REFACTOR
        const minutes = Math.floor(timerCount / 60);
        const seconds = String(timerCount % 60).padStart(2, '0');
        document.querySelector('#timer').textContent = `${minutes}:${seconds}`;
    });

    socket.on(CAST_SPELL, ({ boothNumber }) => {
        playSound('spell');
        playSound('wee');
        castSpell(boothNumber, sendBookSaved);
    });

    //BOOKS SAVED
    socket.on(BOOK_SAVED, ({ booksSaved }) => showSaved(booksSaved));

    //RESET GAME
    socket.on(RESET_GAME, () => {
        player1 = null;
        roundResult = null;
        hideGameOver();
        showSaved(0);
        document.querySelector('#timer').textContent = '';
        document.querySelectorAll('.player').forEach(card => card.classList.remove('player--ready', 'player--first'));
        showLeader();
        resetScene();
    });

    socket.on(PLAYERS_READY, boothNumbers => {
        if (!boothNumbers.length) return;
        player1 = boothNumbers[0];
        document.querySelectorAll('.player').forEach(card => {
            card.classList.toggle('player--first', Number(card.dataset.booth) === player1);
            card.classList.toggle('player--ready', boothNumbers.includes(Number(card.dataset.booth)));
        });
        showLeader();
    });
};

//UPDATE
const updateGameState = (state) => {
    socket.emit(UPDATE_GAME_STATE, state);
}

//SAVED
const sendBookSaved = () => socket.emit(BOOK_SAVED);

//GROUP: SCREENS

//SWITCH
const showState = (state, playingBooths) => {
    document.querySelector('#setup').hidden = state !== GAME_STATE.WAITING;
    document.querySelector('#lobby').hidden = state !== GAME_STATE.LOBBY;
    document.querySelector('#video').hidden = state !== GAME_STATE.VIDEO;
    document.querySelector('#explanation').hidden = state !== GAME_STATE.EXPLANATION;
    playIntro(state === GAME_STATE.VIDEO);
    inGame = state === GAME_STATE.GAME;
    if (inGame) playSound('battleMusic');
    else if (state === GAME_STATE.END) fadeOutSound('battleMusic');
    else stopSound('battleMusic');
    if (!inGame) stopSound('dragonFlap');
    document.querySelector('#hud').hidden = state !== GAME_STATE.GAME;
    showEnd(state === GAME_STATE.END);

    if (state === GAME_STATE.GAME) {
        if (!three) three = initThree(playingBooths);
        else setWizards(playingBooths);
    }
};

//COUNTER
const showSaved = (booksSaved) => {
    document.querySelector('#savedCount').textContent = `${booksSaved}/${BOOKS_TO_SAVE}`;
};

//VIDEO
const playIntro = (play) => {
    const video = document.querySelector('#introVideo');
    if (play && video.paused && !introTimeout) {
        video.currentTime = 0;

        introTimeout = setTimeout(() => {
            introTimeout = null;
            video.play().catch(() => {
                video.muted = true;
                video.play();
            });
        }, introDropTime);
    }
    if (!play) {
        clearTimeout(introTimeout);
        introTimeout = null;
        if (!video.paused) video.pause();
    }
};

//GROUP: SOUND

//LOAD
const loadSounds = () => {
    for (const name of Object.keys(SOUNDS)) {
        audio[name] = [];
        soundIndex[name] = 0;
        for (const file of SOUNDS[name].files) audio[name].push(loadSound(file, SOUNDS[name]));
    }
};

//CREATE
const loadSound = (file, { volume, loop = false }) => {
    const sound = new Audio(file);
    sound.volume = volume;
    sound.loop = loop;
    sound.load();
    return sound;
};

//PLAY
const playSound = (name) => {
    cancelFade(name);
    if (SOUNDS[name].loop && !audio[name][0].paused) return; // already looping
    if (SOUNDS[name].random) soundIndex[name] = Math.floor(Math.random() * audio[name].length);
    const sound = audio[name][soundIndex[name]];
    if (!SOUNDS[name].random) soundIndex[name] = (soundIndex[name] + 1) % audio[name].length; // next variation
    sound.currentTime = 0;
    sound.play().catch(() => {});
};

//FADE
const fadeOutSound = (name) => {
    if (audio[name][0].paused || fadeTimers[name]) return;
    fadeTimers[name] = setInterval(fadeStep, FADE_STEP, name);
};

//STEP
const fadeStep = (name) => {
    const sound = audio[name][0];
    sound.volume = Math.max(0, sound.volume - SOUNDS[name].volume * FADE_STEP / GAME_OVER_TIME);
    if (sound.volume === 0) stopSound(name);
};

//CANCEL
const cancelFade = (name) => {
    clearInterval(fadeTimers[name]);
    fadeTimers[name] = null;
    for (const sound of audio[name]) sound.volume = SOUNDS[name].volume;
};

//FLAP
const playFlap = () => {
    if (inGame) playSound('dragonFlap');
};

//STOP
const stopSound = (name) => {
    cancelFade(name);
    for (const sound of audio[name]) {
        sound.pause();
        sound.currentTime = 0;
    }
};

//GROUP: END SCREEN

//END
const showEnd = (isEnd) => {
    if (!isEnd) {
        hideGameOver();
        document.querySelector('#end').hidden = true;
        return;
    }
    if (gameOverTimeout) return; // already counting down
    if (!roundResult) {
        document.querySelector('#end').hidden = false;
        return;
    }

    const { win, booksSaved } = roundResult;
    document.querySelector('#gameOverImage').src = win ? '/images/win.avif' : '/images/loss.avif';
    document.querySelector('#gameOverKicker').textContent = win ? 'Goed gedaan!' : 'Helaas,';
    document.querySelector('#gameOverTitle').textContent = win ? 'Alle boeken gered' : 'De tijd is om!';
    document.querySelector('#gameOverText').textContent = win
        ? 'De draak heeft geen enkel boek meer.'
        : `Jullie redden ${booksSaved} van de ${BOOKS_TO_SAVE} boeken.`;
    document.querySelector('#gameOver').hidden = false;

    gameOverTimeout = setTimeout(() => {
        hideGameOver();
        document.querySelector('#end').hidden = false;
    }, GAME_OVER_TIME);
};

//HIDE
const hideGameOver = () => {
    clearTimeout(gameOverTimeout);
    gameOverTimeout = null;
    document.querySelector('#gameOver').hidden = true;
};

//TIME
const formatTime = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

//GROUP: LOBBY

//PLAYERS
const showPlayers = () => {
    const players = document.querySelector('#players');
    for (let number = 1; number <= MAX_BOOTHS; number++) {
        const wizard = wizards[number - 1];
        players.innerHTML += `
            <div class="player" data-booth="${number}">
                <svg class="player__shape" viewBox="0 0 100 100" aria-hidden="true">
                    <g fill="none" stroke="currentColor" stroke-width="4" stroke-dasharray="8 6">${wizard.shape}</g>
                </svg>
                <img class="player__crown" src="/images/crown.avif" alt="Speler 1" />
                <div class="player__art">
                    <span class="player__sparkle player__sparkle--1" aria-hidden="true">✦</span>
                    <span class="player__sparkle player__sparkle--2" aria-hidden="true">✦</span>
                    <img class="player__image" src="${wizard.image}" alt="${wizard.alt}" />
                </div>
                <p class="player__name">Podium ${number}</p>
                <p class="player__hint"><span class="player__waiting">Stap op een podium</span><span class="player__ready"><img class="player__check" src="/images/check.svg" alt="" />Klaar!</span></p>
            </div>`;
    }
};

//INSTRUCTIONS
const showInstructions = (espUsed) => {
    const text = espUsed ? instructions.esp : instructions.iPad;
    document.querySelectorAll('.leader__text').forEach(element => element.textContent = text); // lobby and explanation
};

//LEADER
const showLeader = () => {
    document.querySelector('#lobby .waiting').hidden = player1 !== null;
    document.querySelector('#lobby .leader').hidden = player1 === null;
};

//STARTUP
init();
