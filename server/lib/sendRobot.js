import { udpServer } from "../utils/UdpServer.js";
import { eventsEmitter } from "../utils/EventEmitter.js";
import { logger } from "../utils/logger.js";
import { socket } from "../utils/ioServer.js";

export async function connectRobot(getDataFn, client) {
  let trainConnect = 0;
  const dataSend = getDataFn();
  // console.log(dataSend);
  const msgBuffer = Buffer.from(JSON.stringify(dataSend));
  udpServer.send(msgBuffer, client.port, client.ip);

  // console.log(11);

  const handlerFormationConnect = new Promise((resolve, reject) => {
    const messageHandlerFormation = (responseMsg) => {
      const robot = responseMsg;
      console.log("robott", robot);
      console.log("datasend", dataSend);
      // Ambil target dari robott yang memiliki command "connect"
      const readTarget = robot.targets.find((t) => t.commands === "connect");

      // Ambil target dari dataSend yang memiliki command "connect"
      const writeTarget = dataSend.targets.find(
        (t) => t.commands === "connect"
      );
      // Format string untuk event
      const dataRead = readTarget
        ? `${readTarget.commands}${robot.connectTarget}`
        : `null${robot.connectTarget}`;

      const dataWrite = writeTarget
        ? `${writeTarget.id}${writeTarget.commands}`
        : "null";
      eventsEmitter.emit("dataReadWrite", {
        dataRead,
        dataWrite,
      });

      // logger.info(
      //   `Write: ${JSON.stringify(dataSend)}, Read: ${JSON.stringify(robot)}`
      // );
      if (robot) {
        clearInterval(intervalConncet);
        console.log(11111);
        console.log(
          robot.targets.filter((data) => data.commands === "connect")[0].id
        );
        resolve({
          message: `Robot ${
            robot.targets.filter((data) => data.commands === "connect")[0].id
          } connected`,
          id: robot.targets.filter((data) => data.commands === "connect")[0].id,
          status: true,
          robot,
        });
        eventsEmitter.off("eventConnectRobot", messageHandlerFormation);
      } else {
        console.log("data not same");
        // Kirim pesan lagi jika belum terkoneksi
        logger.warn(`Robot ${robot.id} not connected`);
        udpServer.send(msgBuffer, client.port, client.ip);
      }
    };
    eventsEmitter.on("eventConnectRobot", messageHandlerFormation);

    // Interval untuk mengirim pesan berulang kali sampai terkoneksi
    const intervalConncet = setInterval(() => {
      trainConnect++;
      if (trainConnect > 5) {
        clearInterval(intervalConncet);
        eventsEmitter.off("eventConnectRobot", messageHandlerFormation);
        reject({
          message: `Robot ${dataSend.id} not connected`,
          status: false,
        });
      }
      logger.error(`Robot ${dataSend.id} not connected`);
      // eventsEmitter.emit("sendRobot", { dataSend, client });
      const msgBuffer = Buffer.from(JSON.stringify(dataSend));
      udpServer.send(msgBuffer, client.port, client.ip);
    }, 500); // Mengulangi setiap 1 detik
  });

  try {
    const result = await handlerFormationConnect;
    result.status
      ? logger.info(`Robot ${result.id} connected`)
      : logger.error(`Robot ${result.id} not connected`);
    return result;
  } catch (error) {
    logger.error("Error:", error);
    return error;
  }
}
