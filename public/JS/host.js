import { init as initThree } from './three.js';

let socket;
let peer;
let three; // the renderer, scene, camera, playerMesh and joints

const init = async () => {
    three = await initThree();
    initSocket();
};

const initSocket = () => {
    socket = io.connect('/');
    socket.on('connect', () => {
        console.log(`Connected: ${socket.id}`);
        const url = `${new URL(`/join.html?id=${socket.id}`, window.location)}`;
        document.querySelector('.link').innerHTML = url;
        document.querySelector('.link').setAttribute('href', url);
    });

    socket.on('signal', (myID, signal, peerId) => {
        if (!peer) {
            // first signal is the joiner's offer: create the peer as receiver
            peer = new SimplePeer({ initiator: false, trickle: false });

            peer.on('signal', data => {
                socket.emit('signal', peerId, data);
            });

            peer.on('connect', () => {
                console.log('Peer connection established!');
                peer.send(JSON.stringify({ type: 'hello', data: 'hello from host' }));
            });

            peer.on('data', data => {
                const message = JSON.parse(data);

                switch (message.type) {
                    case 'hello':
                        console.log(`hello: ${message.data}`);
                        break;
                    default:
                        console.log('Unknown event:', message.type);
                }
            });
        }
        peer.signal(signal);
    });
};

init();
