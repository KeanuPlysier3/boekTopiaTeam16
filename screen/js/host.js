//IMPORTS
import { io } from 'socket.io-client';
import QRCode from 'qrcode';
import { init as initThree } from './three.js';
import { castSpell, setWizards, resetScene, setFlapListener, setJumpListener, setRoarListener, setExplodeListener, failSpell } from './three.js';
import { SCREEN_JOIN, BOOTHS_CONNECTED, UPDATE_GAME_STATE, GAME_STATE, PLAYERS_READY, CAST_SPELL, TIMER_COUNT, LEADERBOARD, RESET_GAME, VIDEO_ENDED, QUEUE_STATUS, BOOK_SAVED, FAIL_SPELL } from '../../shared/events.js';
import { BOOKS_TO_SAVE } from '../../shared/game.js';

//GLOBALS
const MAX_BOOTHS = 4;
const ROWS = 10; // leaderboard rows
let player1 = null;
let roundResult = null;
let inGame = false;
let socket;
let three;
const GAME_OVER_TIME = 10000;

let gameOverTimeout = null;

const introDropTime = 800;

const SOUNDS = {
    spell: { files: ['/audio/spells/spell.mp3'], volume: .6 },
    wee: { files: ['/audio/spells/wee1.mp3', '/audio/spells/wee2.mp3', '/audio/spells/wee3.mp3', '/audio/spells/wee4.mp3'], volume: 0.15, random: true },
    uiMusic: { files: ['/audio/music/uiMusic.mp3'], volume: 0.1, loop: true },
    battleMusic: { files: ['/audio/music/battleMusic.mp3'], volume: 0.1, loop: true },
    victory: { files: ['/audio/results/victory.mp3'], volume: 0.4 },
    defeat: { files: ['/audio/results/defeat.mp3'], volume: 0.25 },
    explosion: { files: ['/audio/spells/failedspell.mp3'], volume: 0.15 },
    jump: { files: [
        '/audio/wizards/bijna.mp3', '/audio/wizards/hmph1.mp3', '/audio/wizards/hmph2.mp3', '/audio/wizards/hmph3.mp3',
        '/audio/wizards/komOp.mp3', '/audio/wizards/komaan.mp3', '/audio/wizards/wee.mp3',
        '/audio/wizards/hihi.mp3', '/audio/wizards/jaaa.mp3', '/audio/wizards/jaaaa.mp3', '/audio/wizards/ohYeah.mp3',
        '/audio/wizards/weee.mp3', '/audio/wizards/yay.mp3',
    ], volume: .07, random: true },
    roar: { files: [
        '/audio/dragon/roars/roar1.mp3', '/audio/dragon/roars/roar2.mp3', '/audio/dragon/roars/roar3.mp3',
        '/audio/dragon/roars/roar4.mp3', '/audio/dragon/roars/hmph.mp3',
    ], volume: 0.2, random: true },
    dragonFlap: { files: [
        '/audio/dragon/dragonFlap1.mp3', '/audio/dragon/dragonFlap2.mp3', '/audio/dragon/dragonFlap3.mp3', '/audio/dragon/dragonFlap4.mp3',
        '/audio/dragon/dragonFlap5.mp3', '/audio/dragon/dragonFlap6.mp3', '/audio/dragon/dragonFlap7.mp3', '/audio/dragon/dragonFlap8.mp3',
    ], volume: 0.25 },
};

const soundIndex = {};
const fadeTimers = {};
const fadeTargets = {};
const FADE_STEP = 100; // ms
const UI_FADE_TIME = 1500; // ms

const audio = {};

let introTimeout = null;

const wizards = [
    { image: '/images/characters/characterTriangle.avif', centre: [0.55, 0.545], alt: 'De driehoek', shape: '<polygon points="50,12 90,86 10,86" />' },
    { image: '/images/characters/characterCircle.avif', centre: [0.534, 0.534], alt: 'De cirkel', shape: '<circle cx="50" cy="50" r="38" />' },
    { image: '/images/characters/characterSquare.avif', centre: [0.434, 0.481], alt: 'Het vierkant', shape: '<rect x="14" y="14" width="72" height="72" />' },
    { image: '/images/characters/characterDiamond.avif', centre: [0.412, 0.521], alt: 'De ruit', shape: '<polygon points="50,8 92,50 50,92 8,50" />' },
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
    setJumpListener(playJump);
    setRoarListener(playRoar);
    setExplodeListener(playExplosion);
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

        //END TEXT
        const place = latest ? leaderboard.indexOf(latest) + 1 : 0;
        document.querySelector('.end__badge').hidden = !latest;
        document.querySelector('#endTeam').textContent = latest ? latest.teamName : '';
        document.querySelector('#endPlace').textContent = latest ? `${place}e plaats` : '';
        document.querySelector('#endMessage').textContent = win === null ? '' : `Jullie redden ${booksSaved} boeken!`;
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
            li.innerHTML = `<span class="leaderboard__position">${position}</span> <span class="leaderboard__group">${entry.teamName}</span> <span class="leaderboard__books">${entry.booksSaved}</span> <span class="leaderboard__time">${formatTime(entry.time)}</span>`;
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


    //SPELLCAST
    socket.on(CAST_SPELL, ({ boothNumber }) => {
        playSound('spell');
        playSound('wee');
        castSpell(boothNumber, sendBookSaved);
    });

    //FAILED SPELL
    socket.on(FAIL_SPELL, ({ boothNumber }) => {
        failSpell(boothNumber);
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
        playSound('jump');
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
    fadeSound('uiMusic', state === GAME_STATE.GAME || state === GAME_STATE.VIDEO ? 0 : 1, UI_FADE_TIME);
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
    if (!audio[name]) return;
    cancelFade(name);
    if (SOUNDS[name].loop && !audio[name][0].paused) return; // already looping
    if (SOUNDS[name].random) soundIndex[name] = Math.floor(Math.random() * audio[name].length);
    const sound = audio[name][soundIndex[name]];
    if (!SOUNDS[name].random) soundIndex[name] = (soundIndex[name] + 1) % audio[name].length; // next variation
    sound.currentTime = 0;
    sound.play().catch(() => {});
};

//FADE
const fadeOutSound = (name) => fadeSound(name, 0, GAME_OVER_TIME);

//FADE TO
const fadeSound = (name, target, time) => {
    const sound = audio[name][0];
    if (fadeTargets[name] === target) return; // already fading there
    if (sound.paused && target === 0) return;
    if (!sound.paused && target === 1 && fadeTargets[name] === undefined) return; // already at full volume
    clearInterval(fadeTimers[name]);
    fadeTargets[name] = target;
    if (sound.paused) {
        sound.volume = 0;
        sound.play().catch(() => {});
    }
    const step = SOUNDS[name].volume * FADE_STEP / time * (target === 1 ? 1 : -1);
    fadeTimers[name] = setInterval(fadeStep, FADE_STEP, name, step, target);
};

//STEP
const fadeStep = (name, step, target) => {
    const sound = audio[name][0];
    sound.volume = Math.min(SOUNDS[name].volume, Math.max(0, sound.volume + step));
    if (target === 0 && sound.volume === 0) stopSound(name);
    if (target === 1 && sound.volume === SOUNDS[name].volume) {
        clearInterval(fadeTimers[name]);
        fadeTimers[name] = null;
        fadeTargets[name] = undefined;
    }
};

//CANCEL
const cancelFade = (name) => {
    clearInterval(fadeTimers[name]);
    fadeTimers[name] = null;
    fadeTargets[name] = undefined;
    for (const sound of audio[name]) sound.volume = SOUNDS[name].volume;
};

//FLAP
const playFlap = () => {
    if (inGame) playSound('dragonFlap');
};

//JUMP
const playJump = () => {
    if (inGame) playSound('jump');
};

//EXPLOSION
const playExplosion = () => {
    if (inGame) playSound('explosion');
};

//ROAR
const playRoar = () => {
    if (inGame) playSound('roar');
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
    document.querySelector('#gameOverImage').src = win ? '/images/results/win.avif' : '/images/results/loss.avif';
    document.querySelector('#gameOverKicker').textContent = win ? 'Goed gedaan!' : 'Helaas,';
    document.querySelector('#gameOverTitle').textContent = win ? 'Alle boeken gered' : 'De tijd is om!';
    document.querySelector('#gameOverText').textContent = win
        ? 'De draak heeft geen enkel boek meer.'
        : `Jullie redden ${booksSaved} van de ${BOOKS_TO_SAVE} boeken.`;
    document.querySelector('#gameOver').hidden = false;
    playSound(win ? 'victory' : 'defeat');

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
    stopSound('victory');
    stopSound('defeat');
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
                <img class="player__crown" src="/images/decor/crown.avif" alt="Speler 1" />
                <div class="player__art">
                    <span class="player__sparkle player__sparkle--1" aria-hidden="true">✦</span>
                    <span class="player__sparkle player__sparkle--2" aria-hidden="true">✦</span>
                    <div class="player__stack">
                        <img class="player__glow" src="/images/decor/glow.avif" alt="" />
                        <img class="player__image" src="${wizard.image}" alt="${wizard.alt}" style="transform: translate(${-wizard.centre[0] * 100}%, ${-wizard.centre[1] * 100}%)" />
                    </div>
                </div>
                <p class="player__name">Podium ${number}</p>
                <p class="player__hint"><span class="player__waiting">Stap op een podium</span><span class="player__ready"><img class="player__check" src="/images/icons/check.svg" alt="" />Klaar!</span></p>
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
