// const express = require("express");
// const http = require("http");
// const cors = require("cors");
// const { Server } = require("socket.io");

// const app = express();
// app.use(cors());

// const server = http.createServer(app);

// const io = new Server(server, {
//   cors: {
//     origin: "http://localhost:3000",
//     methods: ["GET", "POST"],
//   },
// });

// let users = {};

// io.on("connection", (socket) => {
//   console.log("USER CONNECTED:", socket.id);

//   socket.on("register", (username) => {
//     users[username] = socket.id;

//     io.emit("online_users", Object.keys(users));

//     console.log(users);
//   });

//   socket.on("send_message", (data) => {
//     io.emit("receive_message", data);
//   });

//   socket.on("private_message", (data) => {
//     const { to, from, message } = data;

//     const receiverSocketId = users[to];

//     if (receiverSocketId) {
//       io.to(receiverSocketId).emit("notification", {
//         from,
//         message,
//       });
//     } else {
//       console.log("User not found");
//     }
//   });

//   socket.on("disconnect", () => {
//     for (let username in users) {
//       if (users[username] === socket.id) {
//         delete users[username];
//       }
//     }

//     io.emit("online_users", Object.keys(users));

//     console.log("USER DISCONNECTED");
//   });
// });

// server.listen(5000, () => {
//   console.log("SERVER RUNNING ON PORT 5000");
// });

//====================================================

const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");

const app = express();
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

let users = {};

io.on("connection", (socket) => {
  console.log("USER CONNECTED:", socket.id);

  socket.on("register", (username) => {
    users[username] = socket.id;
    io.emit("online_users", Object.keys(users));
  });

    socket.on("send_message", (data) => {
    io.emit("receive_message", data);
  });

  socket.on("typing", (username) => {
    socket.broadcast.emit("typing", username);
  });

  socket.on("stop_typing", () => {
    socket.broadcast.emit("stop_typing");
  });

  socket.on("private_message", (data) => {
    const { to, from, message } = data;

    const receiverSocketId = users[to];

    if (receiverSocketId) {
      io.to(receiverSocketId).emit("notification", {
        from,
        message
      });
    }
  });

    socket.on("disconnect", () => {
    for (let username in users) {
      if (users[username] === socket.id) {
        delete users[username];
      }
    }

    io.emit("online_users", Object.keys(users));
  });
});

server.listen(5000, () => {
  console.log("SERVER RUNNING ON PORT 5000");
});

