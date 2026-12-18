import net from "net";
import { eventsEmitter } from "./EventEmitter.js";
import { customCommads, dataRefbox } from "../constants/dataRefbox.js";
import { broadcastCommands } from "../constants/dataRefbox.js";
import { targetedCommands } from "../constants/dataRefbox.js";
const myMulticastRefbox = dataRefbox.MulticastRefbox;

export const clientRefereBox = new net.Socket();

// Fungsi untuk menangani perintah Refbox/Web
export function handleCommandNasional(command, targetTeam, source = "refbox") {
  const sendRobotFormation = (charToSend) => {
    eventsEmitter.emit("formationFormRefbox", charToSend);
  };
  const sendRobotIntruction = (charToSend) => {
    eventsEmitter.emit("intructionFormRefbox", charToSend);
  };
  const sendRobotReverse = (charToSend) => {
    eventsEmitter.emit("ReverseFormRefbox", charToSend);
  };

  // Handle broadcast command
  if (broadcastCommands.has(command)) {
    eventsEmitter.emit("RefboxCommand", command);

    let charToSend;

    if (command === "START" || command === "STOP") {
      charToSend =
        command === "START"
          ? command[0].toLowerCase() // 'S'
          : command[0].toUpperCase(); // 's'
      sendRobotIntruction(charToSend);
    } else {
      charToSend = command[0].toUpperCase();
      sendRobotFormation(charToSend);
    }

    console.log(`[GLOBAL] ${command} - ${charToSend} (from ${source})`);
  }

  // Handle targeted command
  else if (targetedCommands.has(command)) {
    const isOwnTeam = targetTeam === myMulticastRefbox;
    const charToSend = isOwnTeam
      ? command[0].toUpperCase()
      : command[0].toLowerCase();

    eventsEmitter.emit("RefboxCommand", command);

    if (isOwnTeam) {
      console.log(`[TARGETED] ${command} - ${charToSend} (from ${source})`);
    } else {
      console.log(`[ENEMY] ${command} - ${charToSend} (from ${source})`);
    }

    sendRobotFormation(charToSend);
  }
  // Handle custom command
  else if (customCommads.has(command)) {
    if (command === "m") {
      charToSend = command[0].toLowerCase();
      sendRobotFormation(charToSend);
    }
    if (command === "r") {
      charToSend = command[0].toLowerCase();
      sendRobotReverse(charToSend);
    }
  }
}

// --- Listener data dari Refbox (TCP) ---
clientRefereBox.on("data", (data) => {
  try {
    const cleaned = data.toString().replace(/\u0000/g, "");
    const dataRefbox = JSON.parse(cleaned);
    console.log("[Refbox]", dataRefbox);

    const { command, targetTeam } = dataRefbox;
    handleCommandNasional(command, targetTeam, "refbox");

    // Khusus WELCOME
    if (command === "WELCOME" && targetTeam === myMulticastRefbox) {
      eventsEmitter.emit("StatusRefbox", true);
      console.log(`[WELCOME] Refbox menyambut tim ini`);
    }
  } catch (err) {
    console.error("Gagal parsing JSON dari refbox:", err.message);
  }
});

// Handle koneksi tutup
clientRefereBox.on("close", () => {
  console.log("Koneksi refbox ditutup");
  eventsEmitter.emit("StatusRefbox", false);
});

// Handle error
clientRefereBox.on("error", (err) => {
  console.error("Terjadi error pada koneksi refbox:", err.message);
});
