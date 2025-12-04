const express = require("express");
const cors = require("cors");
const app = express();
app.use(cors());

const server = require("http").createServer(app);
const io = require("socket.io")(server, {
  cors: { origin: "*" }
});

let users = {};

io.on("connection", (socket) => {
  socket.on("setName", (name) => {
    users[socket.id] = name;
    io.emit("onlineUsers", Object.values(users));
  });

  socket.on("shareBlock", ({ to, block }) => {
    const target = Object.keys(users).find((id) => users[id] === to);
    if (target) {
      io.to(target).emit("receiveBlock", block);
    }
  });

  socket.on("disconnect", () => {
    delete users[socket.id];
    io.emit("onlineUsers", Object.values(users));
  });
});

app.get("/", (req, res) => res.send("BlockBlast Server Running"));
server.listen(10000);
