const dgram = require("dgram");
const { Server } = require("socket.io");
const generateRandomPositions = require("../utils.js");
require("dotenv").config();

// Alamat multicast dan port multicast
let multicastAddress = "239.255.255.250";
let multicastPort = 6666;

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
udpServer.bind(multicastAddress);

// receive msg from robot
udpServer.on("message", (msg) => {
  console.log(msg.toString());
});

// Sockets Events ===========================================================
io.on("connection", (socket) => {
  console.log(socket.id);

  socket.on("send", (msg, callback) => {
    console.log("send");
    console.log(msg);
    callback({ data: msg, status: "OK" });
  });

  socket.emit("active_status", true);

  socket.on("connectRobot", async (msg) => {
    const dataconnect = {
      user: msg.to,
    };
    const msgBuffer = Buffer.from(JSON.stringify(dataconnect));
    // Kirim pesan pertama kali
    console.log(1);
    udpServer.send(msgBuffer, msg.port, msg.ip);
    // Gunakan Promise untuk menunggu respons dari udpServer
    const listenForResponse = new Promise((resolve, reject) => {
      console.log("aa");
      udpServer.on("message", (responseMsg) => {
        console.log(responseMsg.toString());
        console.log("tes");
        // const response = JSON.parse(responseMsg.toString());
        console.log(responseMsg.message);

        // Jika sudah terkoneksi, keluar dari loop
        if (responseMsg.message === dataconnect.user) {
          console.log("connected");
          socket.emit("resConnectRobot", "test");
          resolve("Robotconnected");
        } else {
          console.log("error");
          // Kirim pesan lagi jika belum terkoneksi
          udpServer.send(msgBuffer, msg.port, msg.ip);
        }
      });
      console.log("zz");
    });
    console.log(2);

    try {
      console.log("we");
      const result = await listenForResponse;
      console.log("bb");
      console.log(result); // "Robot connected"
    } catch (error) {
      console.error("Error:", error);
    }
  });

  socket.on("get_pos", (r_id, callback) => {
    callback(generateRandomPositions());
  });
});
