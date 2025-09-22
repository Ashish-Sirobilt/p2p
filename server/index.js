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

const emailToSocket = new Map();
const socketToEmail = new Map();

// SOCKET SERVER
io.on("connection", (socket) => {
  console.log("====== New Connection =====");

  socket.on("join-room", ({ roomId, emailId }) => {
    console.log(`👤 User ${emailId} joined room ${roomId}`);
    emailToSocket.set(emailId, socket.id);
    socketToEmail.set(socket.id, emailId);
    socket.join(roomId);

    // Notify the joining user
    socket.emit("joined-room", { roomId });

    // Notify others in the room
    socket.broadcast.to(roomId).emit("user-joined", { emailId });
  });

  // 🔹 Send an offer to a specific user
  socket.on("call-user", ({ to, offer }) => {
    const from = socketToEmail.get(socket.id);
    const targetSocket = emailToSocket.get(to);

    if (targetSocket) {
      console.log(`📞 ${from} → ${to} (offer)`);
      socket.to(targetSocket).emit("incoming-call", { from, offer });
    }
  });

  // 🔹 Send answer back to caller
  socket.on("call-accepted", ({ to, ans }) => {
    const from = socketToEmail.get(socket.id);
    const targetSocket = emailToSocket.get(to);

    if (targetSocket) {
      console.log(`✅ ${from} → ${to} (answer)`);
      socket.to(targetSocket).emit("call-accepted", { from, ans });
    }
  });

  // 🔹 Relay ICE candidates
  socket.on("ice-candidate", ({ to, candidate }) => {
    const from = socketToEmail.get(socket.id);
    const targetSocket = emailToSocket.get(to);

    if (targetSocket) {
      console.log(`❄️ ICE candidate ${from} → ${to}`);
      socket.to(targetSocket).emit("ice-candidate", { from, candidate });
    }
  });

  // Cleanup on disconnect
  socket.on("disconnect", () => {
    const emailId = socketToEmail.get(socket.id);
    if (emailId) {
      emailToSocket.delete(emailId);
      socketToEmail.delete(socket.id);
      console.log(`❌ User ${emailId} disconnected`);
    }
  });
});

app.listen(PORT, () => console.log(`Server started at PORT ${PORT}`));
io.listen(SOCKET_PORT, () =>
  console.log(`🔌 Socket server running at PORT ${SOCKET_PORT}`)
);


// const express = require("express");
// const bodyParser = require("body-parser");
// const { Server } = require("socket.io");

// const io = new Server({
//   cors: true,
// });
// const app = express();

// const PORT = process.env.PORT || 8000;
// const SOCKET_PORT = 8001;

// app.use(bodyParser.json());

// const emailToSocketMapping = new Map();
// const socketToEmailMapping = new Map();

// // SOCKET SERVER
// io.on("connection", (socket) => {
//   console.log("====== New Connection =====");
//   socket.on("join-room", (data) => {
//     const { roomId, emailId } = data;
//     console.log(`User - ${emailId}, joined room - ${roomId}`);
//     emailToSocketMapping.set(emailId, socket.id);
//     socketToEmailMapping.set(socket.id, emailId);
//     socket.join(roomId);

//     // Once joined than inform the Frontend
//     socket.emit("joined-room", { roomId });
//     socket.broadcast.to(roomId).emit("user-joined", { emailId });
//   });

//   socket.on("call-user", (data) => {
//     const { emailId, offer } = data;
//     const fromEmail = socketToEmailMapping.get(socket.id);
//     const socketId = emailToSocketMapping.get(emailId);
//     console.log('check on the email id of the joined user - ', emailId)
//     console.log('Check on the call-user and email and offer - ', fromEmail, offer)
//     console.log('Check on the socketId - ', socketId)
//     socket.to(socketId).emit("incoming-call", { from: fromEmail, offer });
//   });

//   socket.on("call-accepted", (data) => {
//     const { emailId, ans } = data;
//     const socketId = emailToSocketMapping.get(emailId);
//     socket.to(socketId).emit("call-accepted", { ans });
//   });

//   // 🔹 Handle ICE candidates
//   socket.on("ice-candidate", (data) => {
//     const { candidate, emailId } = data; // send both from frontend
//     const socketId = emailToSocketMapping.get(emailId);

//     console.log("ice-candidate:", { to: emailId });

//     socket.to(socketId).emit("ice-candidate", candidate);
//   });

//   // Cleanup on disconnect
//   socket.on("disconnect", () => {
//     const emailId = socketToEmailMapping.get(socket.id);
//     if (emailId) {
//       emailToSocketMapping.delete(emailId);
//       socketToEmailMapping.delete(socket.id);
//       console.log(`User ${emailId} disconnected`);
//     }
//   });
// });

// app.listen(PORT, () => console.log(`Server started at PORT ${PORT}`));
// io.listen(SOCKET_PORT);
