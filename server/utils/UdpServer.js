import dgram from "dgram";
import os from "os";
import { eventsEmitter } from "./EventEmitter.js";
import { IPROBOT } from "../constants/robotData.js";
import { ROBOTS } from "../constants/robotData.js";

// Cari IP laptop di LAN robot (192.168.0.x). DHCP bisa ganti, jadi jangan
// di-hardcode. Override tetap bisa: env MCAST_IF=...
function lanIp() {
  const ifaces = os.networkInterfaces();
  for (const name of Object.keys(ifaces)) {
    for (const a of ifaces[name] || []) {
      if (a.family === "IPv4" && !a.internal && a.address.startsWith("192.168.0.")) {
        return a.address;
      }
    }
  }
  return null;
}
// import { socket } from "./utils.js";
// Alamat multicast dan port multicast
const multicastAddress = "239.1.1.1";
const multicastPort = 1111;

function handleRobotTimeout(robotId, msg) {
  if (robotTimeouts[msg.id]) {
    clearTimeout(robotTimeouts[msg.id]);
  }

  robotTimeouts[msg.id] = setTimeout(() => {
    // console.log("robot timeout", robotId);
    eventsEmitter.emit("robotTimeout", robotId);
  }, 8000);

  eventsEmitter.emit(robotId, msg);
}

// function handlePassingRobot(passing) {
//   eventsEmitter.emit("passing", passing);
// }

// Inisialisasi server UDP
export const udpServer = dgram.createSocket("udp4");
// Handle errors
udpServer.on("error", (err) => {
  console.error(`Server error:\n${err.stack}`);
  udpServer.close();
});

udpServer.on("listening", () => {
  const address = udpServer.address();
  console.log(`udpServer listening on ${address.address}:${address.port}`);

  // Bergabung dengan grup multicast pada NIC LAN robot. Tanpa interface ini
  // paket bisa keluar lewat docker0/lxcbr0 dan tak sampai robot.
  // Override: MCAST_IF=<IP LAN saat ini>. Kalau tak di-set, auto-detect 192.168.0.x.
  const mcastIf = process.env.MCAST_IF || lanIp() || null;
  udpServer.setBroadcast(true);
  udpServer.setMulticastTTL(128);
  try {
    if (mcastIf) udpServer.addMembership(multicastAddress, mcastIf);
    else udpServer.addMembership(multicastAddress);
    console.log(`udpServer multicast interface: ${mcastIf || "(default)"}`);
  } catch (e) {
    console.error(`addMembership(${mcastIf || "default"}) gagal: ${e.message} — coba default`);
    try { udpServer.addMembership(multicastAddress); } catch (e2) { console.error(`addMembership default gagal: ${e2.message}`); }
  }
  if (mcastIf) {
    try {
      udpServer.setMulticastInterface(mcastIf);
    } catch (e) {
      console.error(`setMulticastInterface(${mcastIf}) gagal: ${e.message}`);
    }
  }
});

// Bind server to a specific address and port
udpServer.bind(multicastPort);

let robotTimeouts = {};
// receive msg from robot and send to client
udpServer.on("message", (msg) => {
  msg = JSON.parse(msg);
  // handlePassingRobot(msg.data.ballState);
  // console.log(768676);
  // console.log("Parsed msg:", msg);

  if (ROBOTS[msg.id] && msg.data) {
    ROBOTS[msg.id].data = {
      xRobot: msg.data.xRobot ?? 0,
      yRobot: msg.data.yRobot ?? 0,
      zRobot: msg.data.zRobot ?? 0,
      dBall: msg.data.dBall ?? 0,
      zBall: msg.data.zBall ?? 0,
    };
  }

  eventsEmitter.emit(IPROBOT.ipRobot1, msg);
  eventsEmitter.emit(IPROBOT.ipRobot2, msg);
  eventsEmitter.emit(IPROBOT.ipRobot3, msg);
  let connectTarget;
  if (msg.targets && Array.isArray(msg.targets)) {
    connectTarget = msg.targets.find((t) => t.commands === "connect");
    console.log("connectTarget:", connectTarget);
    if (connectTarget) {
      const isKnownRobot =
        connectTarget.id === IPROBOT.ipRobot1 ||
        connectTarget.id === IPROBOT.ipRobot2 ||
        connectTarget.id === IPROBOT.ipRobot3;

      // console.log("compare result:", isKnownRobot);

      if (isKnownRobot) {
        msg.connectTarget = connectTarget.id;
        eventsEmitter.emit("eventConnectRobot", msg);
      }
    } else {
      console.log("No connect target found with command 'connect'");
    }
  }

  // Mengecek jika pesan langsung berisi id robot (bukan target array)
  if (msg.id === IPROBOT.ipRobot1) {
    handleRobotTimeout(IPROBOT.ipRobot1, msg);
    eventsEmitter.emit("autoConnect", msg.id);
  }
  if (msg.id === IPROBOT.ipRobot2) {
    handleRobotTimeout(IPROBOT.ipRobot2, msg);
    eventsEmitter.emit("autoConnect", msg.id);
  }
  if (msg.id === IPROBOT.ipRobot3) {
    handleRobotTimeout(IPROBOT.ipRobot3, msg);
    eventsEmitter.emit("autoConnect", msg.id);
  }
});
