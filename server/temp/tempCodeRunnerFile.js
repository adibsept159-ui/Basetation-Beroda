const dgram = require("dgram");
const { Server } = require("socket.io");
const msgParser = require("socket.io-msgpack-parser");
const { http } = require("winston");
require("dotenv").config();

// Alamat multicast dan port multicast
const multicastAddress = "239.255.255.250";
const multicastPort = 6666;

// Inisialisasi server UDP
const udpServer = dgram.createSocket("udp4");

// Inisialisasi socket.io server
const io = new Server(41234, {
  connectionStateRecovery: {
    maxDisconnectionDuration: 2 * 60 * 1000,
    skipMiddlewares: true,
  },
  cors: {
    origin: "http://localhost:5173",
  },
});
// UDP Events =================================================================

// Handle errors
udpServer.on("error", (err) => {
  console.error(`Server error:\n${err.stack}`);
  udpServer.close();
});

udpServer.on("listening", () => {
  const address = udpServer.address();
  console.log(`udpServer listening on ${address.address}:${address.port}`);

  // Bergabung dengan grup multicast
  udpServer.setBroadcast(true);
  udpServer.setMulticastTTL(128);
  udpServer.addMembership(multicastAddress);
});

// Bind server to a specific address and port
udpServer.bind(multicastPort);

// receive msg from robot
// udpServer.on("message", (msg) => {
//   console.log(msg.toString());
// });

// Sockets Events ===========================================================

io.on("connection", (socket) => {
  console.log(socket.id);

  socket.on("send", (msg) => {
    console.log("send");
    console.log(msg);
    socket.emit("recv", msg);
  });

  socket.emit("active_status", true);

  socket.on("connectRobot", async (msg) => {
    const dataconnect = {
      user: msg.to,
    };

    const msgBuffer = Buffer.from(JSON.stringify(dataconnect));

    // Kirim pesan pertama kali
    socket.emit("resConnectRobot", "test");
    udpServer.send(msgBuffer, msg.port, msg.ip);

    // Gunakan Promise untuk menunggu respons dari udpServer
    const listenForResponse = new Promise((resolve, reject) => {
      udpServer.on("message", (responseMsg) => {
        console.log(responseMsg.toString());

        // Parse respons jika perlu
        //const response = JSON.parse(responseMsg.toString());

        // Jika sudah terkoneksi, keluar dari loop
        if (responseMsg) {
          resolve("Robotconnected");
        } else {
          // Kirim pesan lagi jika belum terkoneksi
          udpServer.send(msgBuffer, msg.port, msg.ip);
        }
      });
    });

    try {
      const result = await listenForResponse;
      console.log(result); // "Robot connected"
    } catch (error) {
      console.error("Error:", error);
    }
  });
});
