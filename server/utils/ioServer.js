import { Server } from "socket.io";
import { io } from "socket.io-client";
export const socket = io("http://localhost:41234");

// Inisialisasi socket.io server
export const ioServer = new Server(41234, {
  connectionStateRecovery: {
    maxDisconnectionDuration: 2 * 60 * 1000,
    skipMiddlewares: true,
  },
  cors: {
    origin: process.env.CORS_ORIGIN
      ? process.env.CORS_ORIGIN.split(",")
      : true,
  },
});
