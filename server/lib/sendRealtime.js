import { udpServer } from "../utils/UdpServer.js";
export function startRealtimeSend(getDataFn, target, interval = 500) {
  const intervalId = setInterval(() => {
    const dataToSend = getDataFn(); // ambil data terbaru dari fungsi
    const msgBuffer = Buffer.from(JSON.stringify(dataToSend));

    // console.log(dataToSend);
    udpServer.send(msgBuffer, target.port, target.ip);
  }, interval);

  return intervalId; // Bisa dipakai buat stop
}

export function stopRealtimeSend(intervalId) {
  clearInterval(intervalId);
}
