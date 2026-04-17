const { Server } = require("socket.io");
const http = require("http");

const server = http.createServer();
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  // Initial odds
  let currentOdds = (Math.random() * 5 + 1.1).toFixed(2);
  socket.emit("odds-update", currentOdds);

  const interval = setInterval(() => {
    // Randomly fluctuate odds
    const change = (Math.random() * 0.4 - 0.2); // fluctuation between -0.2 and 0.2
    let nextOdds = (parseFloat(currentOdds) + change);
    
    // Keep it above 1.01
    if (nextOdds < 1.01) nextOdds = 1.01;
    
    currentOdds = nextOdds.toFixed(2);
    socket.emit("odds-update", currentOdds);
    console.log(`Emitted new odds for ${socket.id}: ${currentOdds}`);
  }, 3000);

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
    clearInterval(interval);
  });
});

const PORT = 3001;
server.listen(PORT, () => {
  console.log(`Socket.io server running on http://localhost:${PORT}`);
});
