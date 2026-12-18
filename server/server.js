import { ioServer } from "./utils/ioServer.js";
import { logger } from "./utils/logger.js";
import dotenv from "dotenv";
import { eventsEmitter } from "./utils/EventEmitter.js";
import { udpServer } from "./utils/UdpServer.js";
dotenv.config(); // Jalankan setelah import dotenv
import { connectRobot } from "./lib/sendRobot.js";
import { clientRefereBox, handleCommandNasional } from "./utils/refbox.js";
import { ROBOTS } from "./constants/robotData.js";
import { startRealtimeSend, stopRealtimeSend } from "./lib/sendRealtime.js";
import { IPROBOT } from "./constants/robotData.js";

// connecttion Events ===========================================================

let intruction = "s";
let isReturn = "e";
let formation = "a";
let demoCmd = "";
let manual = false;
// Target multicast default: perintah tetap terkirim walau UI reconnect/restart
// dan belum klik Connect/Send Data lagi.
let sendTarget = { ip: "239.1.1.1", port: 6666 };
ioServer.on("connection", (socket) => {
  // console.log(socket.id);

  const getData = () => {
    return {
      broadcast: {
        intruction,
        formation,
        return: isReturn,
        demo: demoCmd,
        manual,
      },
      targets: Object.entries(ROBOTS).map(([id, data]) => ({
        id,
        commands: data.commands,
        data: data.data,
      })),
    };
  };

  const updateCommand = (ip, command) => {
    if (ROBOTS[ip]) {
      ROBOTS[ip].commands = command;
    }
  };

  // Target multicast robot (default 239.1.1.1:6666, di-set saat connect/startRealtime).
  // Tiap perubahan formation/intruction/return/demo/manual dikirim langsung ke robot.
  const broadcastNow = () => {
    if (!sendTarget) return;
    const buf = Buffer.from(JSON.stringify(getData()));
    udpServer.send(buf, sendTarget.port, sendTarget.ip);
  };
  const emitManual = () => ioServer.emit("manualState", manual);
  socket.emit("manualState", manual);

  socket.on("demo", (msg, callback) => {
    const command = msg && msg.command;
    console.log(`[WEB] demo - ${command}`);
    if (!command) {
      callback && callback({ message: "command required", status: false });
      return;
    }
    manual = false;
    emitManual();
    if (command === "stop") {
      demoCmd = "";
      intruction = "s";
      broadcastNow();
      callback && callback({ message: "demo stop", status: true });
      return;
    }
    intruction = "S";
    isReturn = "r";
    demoCmd = command;
    broadcastNow();
    setTimeout(() => {
      if (demoCmd === command) {
        demoCmd = "";
        broadcastNow();
      }
    }, 300);
    callback && callback({ message: `demo ${command}`, status: true });
  });

  socket.on("manual", (msg, callback) => {
    manual = !!(msg && msg.enabled);
    console.log(`[WEB] manual - ${manual}`);
    demoCmd = "";
    if (manual) {
      // 's' menghentikan aksi/demo yang sedang blok (pcStop) supaya manual segera ambil alih.
      intruction = "s";
      isReturn = "r";
    } else {
      intruction = "s";
    }
    broadcastNow();
    emitManual();
    callback && callback({ message: `manual ${manual}`, status: true });
  });

  socket.on("connectRobot", async (msg, callback) => {
    console.log(msg);
    if (!msg || !msg.ip || !msg.port) {
      console.warn("[connectRobot] ip/port kosong, diabaikan");
      callback({ message: "ip/port required", status: false });
      return;
    }
    updateCommand(msg.id, "connect");
    sendTarget = { ip: msg.ip, port: msg.port };

    const connect = await connectRobot(getData, {
      ip: msg.ip,
      port: msg.port,
    });

    if (connect.status) {
      socket.emit("connected", connect.id);
      callback({
        message: connect.message,
        status: connect.status,
      });
    } else {
      callback({
        message: connect.message,
        status: connect.status,
      });
    }
    updateCommand(msg.id, "");
  });

  socket.on("disconnectRobot", async (msg, callback) => {
    if (!msg || !msg.ip || !msg.port) {
      callback(null, { message: "ip/port required", status: false });
      return;
    }
    const dataSend = {
      user: msg.to,
      disconnect: true,
      status: "0",
    };
    console.log(`robot ${msg.to} disconnect`);
    const msgBuffer = Buffer.from(JSON.stringify(dataSend));
    udpServer.send(msgBuffer, msg.port, msg.ip);
    callback(null, { message: "robot disconnect", status: true });
  });

  // Formation Events ============================================================

  socket.on("intruction", (msg, callback) => {
    intruction = msg.intruction;
    if (intruction === "s") {
      manual = false;
      emitManual();
    }
    console.log(`[WEB] intruction - ${intruction} `);
    broadcastNow();
    callback(null, {
      message: msg,
    });
  });

  // eventsEmitter.on("passing", (charToSend) => {
  //   ballState = charToSend;
  // });

  socket.on("return", (msg, callback) => {
    isReturn = msg.return;
    if (isReturn === "R") {
      manual = false;
      emitManual();
    }
    console.log(`[WEB] return - ${isReturn} `);
    broadcastNow();
    callback(null, {
      message: msg,
    });
  });

  socket.on("reset", (msg, callback) => {
    intruction = msg.reset;
    isReturn = "r";
    console.log(`[WEB] reset - ${intruction} `);
    broadcastNow();
    callback(null, {
      message: msg,
    });
  });

  socket.on("formation", (msg, callback) => {
    formation = msg.formation;
    manual = false;
    emitManual();
    console.log(`[WEB] formation - ${formation} `);
    broadcastNow();
    callback(null, {
      message: msg,
    });
  });

  let realtimeInterval = null;

  socket.on("startRealtime", (msg, callback) => {
    const target = { ip: msg.ip, port: msg.port };
    sendTarget = target;

    if (!realtimeInterval) {
      realtimeInterval = startRealtimeSend(getData, target, 500);
      console.log(`Mulai kirim realtime ke ${target.ip}:${target.port}`);
    }

    callback({ message: "Realtime sending started", status: true });
  });

  socket.on("stopRealtime", (msg, callback) => {
    if (realtimeInterval) {
      stopRealtimeSend(realtimeInterval);
      realtimeInterval = null;
      console.log("Realtime sending stopped");
      callback({ message: "Realtime sending stopped", status: true });
    } else {
      callback({
        message: "No realtime sending was active",
        status: false,
      });
    }
  });

  socket.on("disconnect", () => {
    if (realtimeInterval) {
      stopRealtimeSend(realtimeInterval);
      realtimeInterval = null;
    }
  });

  socket.on("connectRefbox", (msg) => {
    clientRefereBox.connect(msg.port, msg.ip, () => {
      console.log(`Terhubung ke ${msg.ip}:${msg.port}`);
    });
  });

  socket.on("NasionalIntruction", (data) => {
    try {
      const { command, targetTeam } = data;

      if (!command) {
        console.warn("[NasionalIntruction] Command kosong atau tidak valid");
        return;
      }
      handleCommandNasional(command, targetTeam, "web");
    } catch (err) {
      console.error("Error saat terima NasionalIntruction:", err.message);
    }
  });
});

// Refbox / robot events registered once, broadcast to all connected web clients
eventsEmitter.on("intructionFormRefbox", (charToSend) => {
  intruction = charToSend;
});

eventsEmitter.on("ReverseFormRefbox", (charToSend) => {
  isReturn = charToSend;
});

eventsEmitter.on("formationFormRefbox", (charToSend) => {
  formation = charToSend;
});

eventsEmitter.on("dataReadWrite", (data) => {
  // console.log(data);
  ioServer.emit("dataReadWrite", data);
});

eventsEmitter.on(IPROBOT.ipRobot1, (data) => {
  // console.log(data);
  if (ROBOTS[data.id]) {
    ROBOTS[data.id].data.ballState = data.data.ballState;
  }
  ioServer.emit("dataR1", data);
});

eventsEmitter.on(IPROBOT.ipRobot2, (data) => {
  if (ROBOTS[data.id]) {
    ROBOTS[data.id].data.ballState = data.data.ballState;
    // console.log(data);
  }
  ioServer.emit("dataR2", data);
});

eventsEmitter.on(IPROBOT.ipRobot3, (data) => {
  ioServer.emit("dataR3", data);
});

eventsEmitter.on("robotTimeout", (msg) => {
  ioServer.emit("robotTimeout", msg);
});

eventsEmitter.on("autoConnect", (robotId) => {
  ioServer.emit("connected", robotId);
});

eventsEmitter.on("updateConnect", (msg) => {
  ioServer.emit("updateConnect", msg);
});

eventsEmitter.on("StatusRefbox", (status) => {
  console.log("connect");
  ioServer.emit("StatusRefbox", status);
});
