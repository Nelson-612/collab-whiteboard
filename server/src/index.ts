import { WebSocketServer, WebSocket } from "ws";

const PORT = 8080;
const wss = new WebSocketServer({ port: PORT });

wss.on("connection", (socket) => {
  console.log("A user connected. Total:", wss.clients.size);

  socket.on("message", (data) => {
    const message = data.toString();
    console.log("Received:", message);

    wss.clients.forEach((client) => {
      if (client !== socket && client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  });

  socket.on("close", () => {
    console.log("A user disconnected. Total:", wss.clients.size);
  });
});

console.log(`Server running on ws://localhost:${PORT}`);