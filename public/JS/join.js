let socket;
let peer;

const init = () => {
    initSocket();
};

const initSocket = () => {
    socket = io.connect('/');
    socket.on('connect', () => {
        console.log(`Connected: ${socket.id}`);
        const targetSocketID = getUrlParameter('id');
        if (targetSocketID) {
            callPeer(targetSocketID);
        }
    });

    socket.on('signal', (myID, signal, peerId) => {
        console.log(`Received signal from ${peerId}`);
        peer.signal(signal);
    });
};

const callPeer = (peerId) => {
    peer = new SimplePeer({ initiator: true, trickle: false });

    peer.on('signal', data => {
        socket.emit('signal', peerId, data);
    });

    peer.on('connect', () => {
        console.log('Peer connection established!');
        peer.send(JSON.stringify({ type: 'hello', data: 'hello from joiner' }));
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
};

const getUrlParameter = name => {
    const results = new URLSearchParams(location.search).get(name);
    return results === null ? false : results;
};

init();
