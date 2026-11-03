import { io } from 'socket.io-client';
import QRCode from 'qrcode';
import { init as initThree } from './three.js';
import { SCREEN_JOIN, BOOTHS_CONNECTED, UPDATE_GAME_STATE, GAME_STATE, PLAYERS_READY} from '../../shared/events.js';

const MAX_BOOTHS = 4;

let socket;
let three;


//socket Logic
const initSocket = () => {
    socket = io();//connect to server.
    socket.on('connect', () => {
        console.log(`Connected: ${socket.id}`);
        socket.emit(SCREEN_JOIN);//defines screen on the server
    });

    socket.on(BOOTHS_CONNECTED, connected => {
        status.textContent = `${connected} van ${MAX_BOOTHS} booths verbonden`;
        button.disabled = connected === 0;
    });

    socket.on(UPDATE_GAME_STATE, ({ gameState }) => showState(gameState));

    socket.on(PLAYERS_READY, boothNumbers => {
        document.querySelectorAll('.player').forEach(card => {
            card.classList.toggle('ready', boothNumbers.includes(Number(card.dataset.booth)));//toggle's second argument is a boolean, so it will add the class if true, remove if false
        });
    });
};

const updateGameState = (state) => {
    socket.emit(UPDATE_GAME_STATE, state);
}


//setup logic
const showBoothLink = () => {
    const url = import.meta.env.DEV
        ? `http://${window.location.hostname}:5173/booth/`
        : `${new URL('/booth/', window.location)}`;

    link.textContent = url;
    link.setAttribute('href', url);
    QRCode.toCanvas(document.querySelector('#qr'), url, { width: 260 });
};

//the server owns the state: the screen only shows what it receives
const showState = (state) => {
    document.querySelector('#setup').hidden = state !== GAME_STATE.WAITING;
    document.querySelector('#lobby').hidden = state !== GAME_STATE.LOBBY;
    document.querySelector('#video').hidden = state !== GAME_STATE.VIDEO;

    if (state === GAME_STATE.GAME && !three) {
        three = initThree();
    }
};

const showPlayers = () => {
    const players = document.querySelector('#players');
    for (let number = 1; number <= MAX_BOOTHS; number++) {
        players.innerHTML += `
            <div class="player" data-booth="${number}">
                <div class="hat"></div>
                <div class="head"></div>
                <div class="body"></div>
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
    button.addEventListener('click', () => updateGameState(GAME_STATE.LOBBY));
}
init();
