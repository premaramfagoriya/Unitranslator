require("dotenv").config();
const { createServer } = require("http");
const { parse } = require("url");
const next = require("next");
const { Server } = require("socket.io");
const dns = require("node:dns");

// Fix for Node >= 18 IPv6 fetch failures when reaching external APIs (like Google Auth)
dns.setDefaultResultOrder("ipv4first");

const dev = process.env.NODE_ENV !== "production";
const hostname = "localhost";
const port = 3000;

// Initialize the Next.js app
const app = next({ dev, hostname, port });
const handler = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer((req, res) => {
    try {
      const parsedUrl = parse(req.url, true);
      handler(req, res, parsedUrl);
    } catch (err) {
      console.error("Error occurred handling", req.url, err);
      res.statusCode = 500;
      res.end("internal server error");
    }
  });

  // Initialize Socket.io
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);

    // Join a specific chat room
    socket.on("join_room", (conversationId) => {
      socket.join(conversationId);
      console.log(`User joined room: ${conversationId}`);
    });

    // Handle incoming messages
    socket.on("send_message", (data) => {
      // broadcast the message to everyone in the room
      io.to(data.conversationId).emit("receive_message", data);
    });

    socket.on("typing", (data) => {
      socket.to(data.conversationId).emit("user_typing", data);
    });

    socket.on("stop_typing", (data) => {
      socket.to(data.conversationId).emit("user_stopped_typing", data);
    });

    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
    });
  });

  httpServer
    .once("error", (err) => {
      console.error(err);
      process.exit(1);
    })
    .listen(port, () => {
      console.log(`> Ready on http://${hostname}:${port}`);
    });
});
