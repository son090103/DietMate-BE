// socket.js
const jwt = require("jsonwebtoken");
const roomchat = require("./../models/room-chat");
const chat = require("./../models/chats");
const uploadToCloud = require("./../helper/uploadtocloud");
module.exports = (io) => {
  io.on("connection", (socket) => {
    const token = socket.handshake.auth.token;
    let user = null;

    try {
      user = jwt.verify(token, process.env.JWT_SECRET);
      console.log("user trong socket là : ", user);
    } catch (err) {
      console.error("Invalid token");
      socket.disconnect();
      return;
    }
    // console.log("New client:", socket.id);
    socket.on("send_message", async (data) => {
      console.log("Message received:", data);
      let images = [];
      for (const imageBuff of data.images) {
        const link = await uploadToCloud(imageBuff);
        images.push(link);
      }
      console.log("ảnh được gửi qua là ", images);
      const roomchats = await roomchat.findOne({
        deleted: false,
        users: {
          $all: [
            { $elemMatch: { user_id: data.user_id } }, // đây là id người gửi tin nhắn
            { $elemMatch: { user_id: user.userId } }, // đây là id của người nhận tin nhắn
          ],
        },
      });
      console.log("room chat của 2 người là : ", roomchats);
      if (roomchats) {
        const chats = new chat({
          user_id: data.user_id,
          room_chat_id: roomchats.id,
          content: data.content,
          images: images,
        });
        await chats.save();
      }
      io.emit("receive_message", {
        user_id: user.userId,
        content: data.content,
        images: images,
      });
    });
  });
};
