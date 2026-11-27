// Serves the two pages, makes the QR code and passes every drawing result on to the laptop page.
import express from 'express';
import http from 'http';
import os from 'os';
import open from 'open';
import QRCode from 'qrcode';
import { Server } from 'socket.io';

const PORT = 3000;

// the laptop's address on the Wi-Fi (not localhost, the phone can't reach that)
const getLocalIp = () => {
  let found = 'localhost';
  Object.values(os.networkInterfaces()).forEach(ifaces => {
    ifaces.forEach(iface => {
      if (iface.family === 'IPv4' && !iface.internal && found === 'localhost') found = iface.address;
    });
  });
  return found;
};

const ip = getLocalIp();
const drawUrl = `http://${ip}:${PORT}/draw`;
const laptopUrl = `http://localhost:${PORT}`;

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static('public'));
app.get('/draw', (req, res) => res.sendFile('draw.html', { root: 'public' }));

// the laptop page asks for the phone link and its QR code
app.get('/info', async (req, res) => {
  const qr = await QRCode.toDataURL(drawUrl, { width: 400, margin: 1 });
  res.json({ url: drawUrl, qr });
});

// a phone sends a result: pass it on to every open page (the laptop shows it in the feed)
io.on('connection', socket => {
  socket.on('result', result => io.emit('result', result));
});

server.listen(PORT, () => {
  console.log(`Laptop page: ${laptopUrl}`);
  console.log(`Phone page:  ${drawUrl}  (scan the QR code, same Wi-Fi)`);
  open(laptopUrl);
});
