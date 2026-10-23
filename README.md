# Head2Head

Blank networking setup for the 1v1 browser shooter: a signalling server plus a host page and a join page that connect over WebRTC.

## The signalling server

`index.js` is a small Node.js HTTPS server (Express + Socket.IO). It does two things:

1. Serves the static files in `public/`.
2. Relays WebRTC signals between two browsers.

Before two browsers can talk directly, they have to exchange connection info (the WebRTC offer and answer). They can't do that on their own, so each browser connects to the server over a socket and gets a unique socket id. The server keeps no game state. When a browser emits `signal` with a target id, the server forwards the payload to that target, tagged with the sender's id.

Once the exchange is done, the players are connected peer-to-peer through a WebRTC DataChannel (via SimplePeer) and the server is no longer involved in gameplay.

### Flow

The joiner sends the first offer.

1. **Host opens `/`.** `host.js` connects to the server and gets a socket id. It shows a link, `/join.html?id=<hostSocketId>`, and waits.
2. **Joiner opens that link.** `join.js` connects to the server and reads the host's id from `?id=`. It creates `new SimplePeer({ initiator: true })`, which generates an offer.
3. **The offer goes through the server.** The joiner emits `signal` with the host's id and the offer. The server forwards it to the host.
4. **Host receives the offer.** Its `signal` handler creates `new SimplePeer({ initiator: false })` and calls `peer.signal(offer)`. SimplePeer generates an answer.
5. **The answer goes back through the server.** The host emits `signal` with the joiner's id and the answer. The server forwards it, and the joiner calls `peer.signal(answer)`.
6. **Connected.** The `connect` event fires on both sides and they talk directly over the DataChannel. Both sides exchange a `hello` message; replace this with game messages.

The host never needs to know the joiner's id in advance. It arrives with the first signal, and the host replies to it. Because `trickle: false`, each side sends one complete signal, so there is exactly one offer and one answer.

```mermaid
sequenceDiagram
    participant H as Host (index.html)
    participant S as Signalling server
    participant J as Joiner (join.html)

    H->>S: connect
    S-->>H: socket id (hostId)
    Note over H: shows link /join.html?id=hostId

    J->>S: connect (opened the link)
    Note over J: reads hostId from ?id=<br/>SimplePeer initiator: true
    J->>S: signal(hostId, OFFER)
    S->>H: signal(joinerId, OFFER)
    Note over H: SimplePeer initiator: false<br/>peer.signal(OFFER)
    H->>S: signal(joinerId, ANSWER)
    S->>J: signal(hostId, ANSWER)
    Note over J: peer.signal(ANSWER)

    H<<->>J: WebRTC DataChannel (direct, server no longer involved)
```

Plain-text version:

```
 Host                    Server                   Joiner
  |-- connect ------------->|                         |
  |<-- socket id (hostId) --|                         |
  |  (shows link ?id=hostId)|<------- connect --------|
  |                         |   (reads hostId, initiator: true)
  |                         |<-- signal(hostId, OFFER)|
  |<-- signal(OFFER) -------|                         |
  |-- signal(joinerId, ANSWER) ->|                    |
  |                         |-- signal(ANSWER) ------>|
  |<=========== direct WebRTC DataChannel ===========>|
```

HTTPS is required, so the server needs a local certificate. STUN (Google's public server) is configured by default; a TURN server may be needed on some networks.

## Setup

- Run `npm i` in the project folder.
- Generate certificates in the project folder:
  ```
  openssl req -x509 -out localhost.crt -keyout localhost.key \
  -newkey rsa:2048 -nodes -sha256 \
  -subj '/CN=localhost' -extensions EXT -config <( \
   printf "[dn]\nCN=localhost\n[req]\ndistinguished_name = dn\n[EXT]\nsubjectAltName=DNS:localhost\nkeyUsage=digitalSignature\nextendedKeyUsage=serverAuth")
  ```
- Copy `.env.example` to `.env`.
- Run `npm run start` and open the printed link on the host device.
