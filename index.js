require("dotenv").config();
const express = require("express");
const app = express();
const port = 5001;
const cors = require("cors");
app.use(cors());
// cài socket.io
// socket io
const http = require("http");
const server = http.createServer(app);
const { Server } = require("socket.io");
// để lắng nghe từ phía front end
const io = new Server(server, {
  cors: {
    origin: "*", // Hoặc cụ thể http://localhost:3000
    methods: ["GET", "POST"],
  },
});
// biến global
global._io = io; // gọi biến toàn cục
// gọi đến socket
const socket = require("./socket/socket");
const router = require("./router/client/index");
const routercheck = require("./router/client/indexcheck");
const routeradmin = require("./router/admin/indexcheck");
const routeradminnotCheck = require("./router/admin/index");
const routerChuyengiannotcheck = require("./router/chuyengia/indexnotCheck");
const routerChuyengia = require("./router/chuyengia/indexChuyengia");
const database = require("./config/database");
const bodyParser = require("body-parser");
app.use(bodyParser.urlencoded({ extended: true })); // sé tự động hiểu được là req.body.usename là cái gì
app.use(bodyParser.json());
database.connect();
router(app);
routeradminnotCheck(app);
routerChuyengiannotcheck(app); // router của chuyên gia
routercheck(app);
routeradmin(app);
routerChuyengia(app);
socket(io);

server.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
