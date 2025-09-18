const express = require("express");
const bodyParser = require("body-parser");
const { Server } = require("socket.io");

const io = new Server({
  cors: true,
});
const app = express();

const PORT = process.env.PORT || 8000;
const SOCKET_PORT = 8001;

app.use(bodyParser.json());

const emailToSocketMapping = new Map();
const socketToEmailMapping = new Map();

// SOCKET SERVER
io.on("connection", (socket) => {
  console.log("====== New Connection =====");
  socket.on("join-room", (data) => {
    const { roomId, emailId } = data;
    console.log(`User - ${emailId}, joined room - ${roomId}`);
    emailToSocketMapping.set(emailId, socket.id);
    socketToEmailMapping.set(socket.id, emailId);
    socket.join(roomId);

    // Once joined than inform the Frontend
    socket.emit("joined-room", { roomId });
    socket.broadcast.to(roomId).emit("user-joined", { emailId });
  });

  socket.on("call-user", (data) => {
    const { emailId, offer } = data;
    const fromEmail = socketToEmailMapping.get(socket.id);
    const socketId = emailToSocketMapping.get(emailId);
    console.log('check on the email id of the joined user - ', emailId)
    console.log('Check on the call-user and email and offer - ', fromEmail, offer)
    console.log('Check on the socketId - ', socketId)
    socket.to(socketId).emit("incoming-call", { from: fromEmail, offer });
  });

  socket.on("call-accepted", (data) => {
    const { emailId, ans } = data;
    const socketId = emailToSocketMapping.get(emailId);
    socket.to(socketId).emit("call-accepted", { ans });
  });

  // 🔹 Handle ICE candidates
  socket.on("ice-candidate", (data) => {
    const { candidate, emailId } = data; // send both from frontend
    const socketId = emailToSocketMapping.get(emailId);

    console.log("ice-candidate:", { to: emailId });

    socket.to(socketId).emit("ice-candidate", candidate);
  });

  // Cleanup on disconnect
  socket.on("disconnect", () => {
    const emailId = socketToEmailMapping.get(socket.id);
    if (emailId) {
      emailToSocketMapping.delete(emailId);
      socketToEmailMapping.delete(socket.id);
      console.log(`User ${emailId} disconnected`);
    }
  });
});

app.listen(PORT, () => console.log(`Server started at PORT ${PORT}`));
io.listen(SOCKET_PORT);
