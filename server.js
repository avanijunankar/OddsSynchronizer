const { Server } = require("socket.io");
const http = require("http");

const server = http.createServer();
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Global state for synchronization
let currentOdds = (Math.random() * 5 + 1.1).toFixed(2);

// Single global interval for all clients
setInterval(() => {
  const change = (Math.random() * 0.4 - 0.2);
  let nextOdds = (parseFloat(currentOdds) + change);
  
  if (nextOdds < 1.01) nextOdds = 1.01;
  
  currentOdds = nextOdds.toFixed(2);
  
  // Broadcast to EVERYONE at the same time
  io.emit("odds-update", currentOdds);
  console.log(`[GLOBAL] Broadcasted odds: ${currentOdds}`);
}, 3000);

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  // Send the current global state immediately to the new client
  socket.emit("odds-update", currentOdds);

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

const PORT = 3001;
server.listen(PORT, () => {
  console.log(`Socket.io server running on http://localhost:${PORT}`);
});
