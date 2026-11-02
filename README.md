# Wizards vs. the Dragon (Boektopia)

An interactive installation for the Boektopia book fair. Families team up as wizards and defeat a dragon on a big screen by answering "Wie ben ik?" riddles about characters from Flemish and Dutch-language books and comics.

Each player has their own booth with an iPad and a button. A correct answer casts a spell: an LED strip lights up from the booth to the screen and the dragon takes damage. If the family wins within 3 minutes, their time goes on the scoreboard of the day. At the end, the iPad shows the characters the player met and a QR code to a website with their books.

**Status:** in development. The booth connection, lobby and player join flow are in place. The riddles, the dragon fight, the LED strips and the scoreboard are still to come.

## Project structure

- `server/`: Express and Socket.io, the single source of truth for the game
- `booth/`: Vue 3 app that runs on each iPad
- `screen/`: three.js app for the big screen
- `shared/`: socket event names used by all three

The game runs on a local network, with no internet needed.

## Generating HTTPS certificates

Run the command for your system from the folder that should hold `localhost.crt` and `localhost.key`.

### macOS / Linux (bash)

```bash
openssl req -x509 -out localhost.crt -keyout localhost.key \
  -newkey rsa:2048 -nodes -sha256 -days 365 \
  -subj '/CN=localhost' -extensions EXT -config <( \
  printf "[dn]\nCN=localhost\n[req]\ndistinguished_name = dn\n[EXT]\nsubjectAltName=DNS:localhost\nkeyUsage=digitalSignature\nextendedKeyUsage=serverAuth")
```

### Windows (PowerShell)

```powershell
openssl req -x509 -out localhost.crt -keyout localhost.key -newkey rsa:2048 -nodes -sha256 -days 365 -subj "/CN=localhost" -addext "subjectAltName=DNS:localhost" -addext "keyUsage=digitalSignature" -addext "extendedKeyUsage=serverAuth"
```

If `openssl` isn't recognized, replace it with `& "C:\Program Files\Git\usr\bin\openssl.exe"`.
