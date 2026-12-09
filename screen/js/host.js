import { io } from 'socket.io-client';
import QRCode from 'qrcode';
import { init as initThree } from './three.js';
import { castSpell, setWizards, resetScene } from './three.js';
import { SCREEN_JOIN, BOOTHS_CONNECTED, UPDATE_GAME_STATE, GAME_STATE, PLAYERS_READY, CAST_SPELL, TIMER_COUNT, LEADERBOARD, RESET_GAME, VIDEO_ENDED, QUEUE_STATUS } from '../../shared/events.js';

const MAX_BOOTHS = 4;
const ROWS = 5; // leaderboard rows, filled with blank rows when fewer groups have played

let player1 = null; // booth number of player 1, the first booth in PLAYERS_READY

let socket;
let three;

// seconds to m:ss, e.g. 105 → 1:45
const formatTime = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

//SOCKET LOGIC
const initSocket = () => {
    socket = io();
    socket.on('connect', () => {
        console.log(`Connected: ${socket.id}`);
        socket.emit(SCREEN_JOIN);//defines screen on the server
    });

    socket.on(BOOTHS_CONNECTED, connected => {
        status.textContent = `${connected} van ${MAX_BOOTHS} booths verbonden`;
        button.disabled = connected === 0;
    });

    socket.on(QUEUE_STATUS, ({ nowServing, lastNumber }) => {
        const called = nowServing <= lastNumber; // somebody in the line has this number

        //END SCREEN
        const nextTeam = document.querySelector('#nextTeam');
        nextTeam.textContent = called
            ? `Volgende team: nummer ${nowServing}, kom naar het podium!`
            : 'De wachtrij is leeg, wie durft?';

        //LOBBY TITLE
        // the called team, or the general title when the line is empty
        document.querySelector('#lobby .lobby-eyebrow').hidden = !called;
        document.querySelector('#lobbyTitle').textContent = called ? `Team ${nowServing}` : 'De raad zoekt boektovenaars!';

        //HUD TEAM
        document.querySelector('#hudTeam').textContent = called ? `Team ${nowServing}` : 'Boektovenaars';
    });

    socket.on(LEADERBOARD, ({ leaderboard, groupId }) => {
        const leaderboardElement = document.querySelector('#leaderboard');
        leaderboardElement.innerHTML = '<ul class="leaderboard"></ul>'; // reset leaderboard

        const list = leaderboardElement.querySelector('.leaderboard');

        // HEADER
        list.innerHTML = `<li class="header"><div><img src="/images/IconPodium.svg" alt="" /> Plaats</div> <div></div> <div class="percent"><img src="/images/IconBook.svg" alt="" /> Boeken gered</div> <div class="time"><img src="/images/IconClock.svg" alt="" /> Tijd</div></li>`;
        const rows = leaderboard.slice(0, ROWS);
        if (groupId !== null && !rows.some(entry => entry.groupId === groupId)) {
            const groupStats = leaderboard.find(entry => entry.groupId === groupId);
            if (groupStats) rows[ROWS - 1] = groupStats;
        }

        rows.forEach(entry => {
            const li = document.createElement('li');
            li.classList.toggle('latest', entry.groupId === groupId);
            const position = leaderboard.findIndex(e => e.groupId === entry.groupId) + 1;
            const crown = position <= 3 ? '<img class="crown crown--dark" src="/images/crown-dark.svg" alt="" /><img class="crown crown--light" src="/images/crown-light.svg" alt="" />' : ''; // the top 3 get a crown, CSS shows the light one on your own (dark) row
            const badge = entry.groupId === groupId ? '<span class="badge">Jouw team</span>' : '';
            li.innerHTML = `<div class="position">${crown}<span>${position}</span></div> <div class="group">Team ${entry.groupId} ${badge}</div> <div class="percent">${entry.percent}%</div> <div class="time">${formatTime(entry.time)}</div>`;
            list.appendChild(li);
        });

        // BLANK ROWS
        for (let position = rows.length + 1; position <= ROWS; position++) {
            const li = document.createElement('li');
            li.classList.add('empty');
            li.innerHTML = `<div class="position"><span>${position}</span></div> <div class="group">-</div> <div class="percent">-</div> <div class="time">-</div>`;
            list.appendChild(li);
        }


    });

    socket.on(UPDATE_GAME_STATE, ({ gameState, playingBooths, serverSettings }) => {
        if (serverSettings) showInstructions(serverSettings.espUsed); // only sent when the screen joins
        showState(gameState, playingBooths);
    });

    socket.on(TIMER_COUNT, ({ timerCount }) => {
        //REFACTOR
        const minutes = Math.floor(timerCount / 60);
        const seconds = String(timerCount % 60).padStart(2, '0'); // always two digits: 2:05, not 2:5
        document.querySelector('#timer').textContent = `${minutes}:${seconds}`;
    });


    socket.on(CAST_SPELL, ({ boothNumber }) => {
        castSpell(boothNumber);
    });

    //RESET GAME 
    socket.on(RESET_GAME, () => {
        player1 = null;
        document.querySelector('#timer').textContent = '';
        document.querySelectorAll('.player').forEach(card => card.classList.remove('ready', 'player1'));
        showLeader();
        resetScene(); 
    });


    socket.on(PLAYERS_READY, boothNumbers => {
        if (!boothNumbers.length) return;
        player1 = boothNumbers[0];
        document.querySelectorAll('.player').forEach(card => {
            card.classList.toggle('player1', Number(card.dataset.booth) === player1);
            card.classList.toggle('ready', boothNumbers.includes(Number(card.dataset.booth)));//toggle's second argument is a boolean, so it will add the class if true, remove if false
        });
        showLeader();
    });
};

const updateGameState = (state) => {
    socket.emit(UPDATE_GAME_STATE, state);
}


//setup logic
const showBoothLink = () => {
    const url = import.meta.env.DEV
        ? `https://${window.location.hostname}:5173/booth/` // the booth runs over HTTPS, Safari only allows the camera then
        : `${new URL('/booth/', window.location)}`;

    link.textContent = url;
    link.setAttribute('href', url);
    QRCode.toCanvas(document.querySelector('#qr'), url, { width: 260 });
};

//the server owns the state: the screen only shows what it receives
const showState = (state, playingBooths) => {
    document.querySelector('#setup').hidden = state !== GAME_STATE.WAITING;
    document.querySelector('#lobby').hidden = state !== GAME_STATE.LOBBY;
    document.querySelector('#video').hidden = state !== GAME_STATE.VIDEO;
    document.querySelector('#explanation').hidden = state !== GAME_STATE.EXPLANATION;
    playIntro(state === GAME_STATE.VIDEO);
    document.querySelector('#hud').hidden = state !== GAME_STATE.GAME;
    document.querySelector('#end').hidden = state !== GAME_STATE.END;

    if (state === GAME_STATE.GAME) {
        if (!three) three = initThree(playingBooths); // first round: build the scene
        else setWizards(playingBooths);               // later rounds: only swap the wizards
    }
};

//intro video: plays on the big screen, so every booth stays in sync
const introDropTime = 800; // same as the drop-in transition of .video-panel in index.html
let introTimeout = null;

const playIntro = (play) => {
    const video = document.querySelector('#introVideo');
    if (play && video.paused && !introTimeout) {
        video.currentTime = 0; // a refreshed screen starts the video from the beginning
        // wait until the panel has dropped in before playing
        introTimeout = setTimeout(() => {
            introTimeout = null;
            video.play().catch(() => {
                // the browser blocks autoplay with sound until someone clicked the page: play muted instead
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

// one character per booth, the same order as on the iPads (booth 1 = triangle)
const characters = [
    { image: '/images/TriangleEnd.avif', alt: 'De driehoek', shape: '<polygon points="50,12 90,86 10,86" />' },
    { image: '/images/CircleEnd.avif', alt: 'De cirkel', shape: '<circle cx="50" cy="50" r="38" />' },
    { image: '/images/SquareEnd.avif', alt: 'Het vierkant', shape: '<rect x="14" y="14" width="72" height="72" />' },
    { image: '/images/DiamondEnd.avif', alt: 'De ruit', shape: '<polygon points="50,8 92,50 50,92 8,50" />' },
];

// the instruction for player 1: physical button (ESP32) or the button on the iPad
const instructions = {
    esp: 'Speler 1: druk op de rode knop om te starten',
    iPad: 'Speler 1: tik op "Start het spel" op je iPad',
};

const showInstructions = (espUsed) => {
    const text = espUsed ? instructions.esp : instructions.iPad;
    document.querySelectorAll('.leader-text').forEach(element => element.textContent = text); // lobby and explanation
};

// "Wachten op spelers" until there is a player 1, then the instruction for player 1
const showLeader = () => {
    document.querySelector('#lobby .waiting').hidden = player1 !== null;
    document.querySelector('#lobby .leader').hidden = player1 === null;
};

const showPlayers = () => {
    const players = document.querySelector('#players');
    for (let number = 1; number <= MAX_BOOTHS; number++) {
        const character = characters[number - 1];
        players.innerHTML += `
            <div class="player" data-booth="${number}">
                <svg class="player__shape" viewBox="0 0 100 100" aria-hidden="true">
                    <g fill="none" stroke="currentColor" stroke-width="4" stroke-dasharray="8 6">${character.shape}</g>
                </svg>
                <img class="player__crown" src="/images/crown.avif" alt="Speler 1" />
                <div class="player__art">
                    <span class="sparkle sparkle--1" aria-hidden="true">✦</span>
                    <span class="sparkle sparkle--2" aria-hidden="true">✦</span>
                    <img class="player__image" src="${character.image}" alt="${character.alt}" />
                </div>
                <p class="player__name">Podium ${number}</p>
                <p class="player__hint"><span class="player__waiting">Stap op een podium</span><span class="player__ready"><span class="player__check" aria-hidden="true">✓</span>Klaar!</span></p>
            </div>`;
    }
};

//init logic
let button;
let link;
let status;
const init = () => {
    querySelectors();
    eventListeners();
    showBoothLink();
    showPlayers();
    initSocket();
}

const querySelectors = () => {
    button = document.querySelector('#start');
    link = document.querySelector('#link');
    status = document.querySelector('#status');
}

const eventListeners = () => {
    // the server waits for this before every booth shows the explanation
    document.querySelector('#introVideo').addEventListener('ended', () => socket.emit(VIDEO_ENDED));
    button.addEventListener('click', () => updateGameState(GAME_STATE.LOBBY));
}
init();
