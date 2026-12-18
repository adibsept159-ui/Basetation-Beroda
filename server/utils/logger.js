import winston from "winston";
import { ioServer } from "./ioServer.js";
import moment from "moment-timezone";

// const { combine, timestamp, json } = winston.format;

let logs = [];

// Winston Logger
const { combine, timestamp, json } = winston.format;

export const logger = winston.createLogger({
  level: "silly", // Level tertinggi agar semua level bisa digunakan
  format: combine(
    winston.format.timestamp({
      format: () =>
        moment().tz("Asia/Jakarta").format("dddd, YYYY-MM-DD HH:mm:ss"),
    }),
    json()
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: "app.log" }),
  ],
});

// Override fungsi logger untuk mengirim log ke Socket.IO

["info", "warn", "error"].forEach((level) => {
  const originalFn = logger[level].bind(logger);
  logger[level] = (...args) => {
    const logData = {
      timestamp: new Date().toISOString(),
      level,
      message: args[0],
    };
    logs.push(logData); // Simpan log
    ioServer.emit("logMessage", logs); // Kirim ke client
    originalFn(...args); // Tetap log ke file/console
  };
});
