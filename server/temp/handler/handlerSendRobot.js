import { udpServer } from "../../utils/UdpServer.js";
// import { trainConnect } from "../sendRobot.js";
import { eventsEmitter } from "../../utils/EventEmitter.js";
// import { dataSendRobot } from "../sendRobot.js";

export const handlerConnectRobot = ({ dataSend, client, trainConnect }) => {
  // console.log("dataSend :", dataSend);
  // console.log("Client :", client);
  return new Promise((resolve, reject) => {
    const messageHandler = (responseRobot) => {
      const robot = responseRobot;
      // console.log(dataSend);
      // console.log(robot);

      if (robot.user === dataSend.user && robot.status == 1) {
        resolve({
          message: `Robot ${robot.user} connected`,
          status: robot.status,
        });
        clearInterval(intervalConncet);
        eventsEmitter.off("eventConnectRobot", messageHandler);
      } else {
        console.log("data not same");
        // Kirim ulang pesan UDP jika belum terkoneksi
        // eventsEmitter.emit("sendRobot", { dataSend, client });
        const msgBuffer = Buffer.from(JSON.stringify(dataSend));
        udpServer.send(msgBuffer, client.port, client.ip);
      }
    };

    eventsEmitter.on("eventConnectRobot", messageHandler);

    const intervalConncet = setInterval(() => {
      trainConnect.count++;
      if (trainConnect.count > 5) {
        clearInterval(intervalConncet);
        eventsEmitter.off("eventConnectRobot", messageHandler);
        reject({
          message: `Robot not connect`,
          status: 0,
        });
      }
      console.log("Retry connecting...");
      // eventsEmitter.emit("sendRobot", { dataSend, client });
      const msgBuffer = Buffer.from(JSON.stringify(dataSend));
      udpServer.send(msgBuffer, client.port, client.ip);
    }, 500); // Mengulangi setiap 1 detik
  });
};

// export const handlerFormationRobot = ({ dataSend, client }) => {
//   // console.log("dataSend :", dataSend);
//   // console.log("Client :", client);
//   return new Promise((resolve, reject) => {
//     const messageHandler = (responseRobot) => {
//       const robot = responseRobot;
//       console.log(dataSend);
//       console.log(robot);

//       // const isMatching = Object.entries(dataSend).every(
//       //   ([key, value]) => key === "status" || robot[key] === value
//       // );
//       // console.log(isMatching);
//       if (
//         // dataSend.intruction === robot.intruction &&
//         dataSend.formation === robot.formation &&
//         // dataSend.return === robot.return &&
//         robot.status == 1
//       ) {
//         resolve({
//           message: `Intruction ${robot.intruction} Formation ${robot.formation} send`,
//           status: robot.status,
//         });
//         clearInterval(intervalConncet);
//         eventsEmitter.off("eventFormation", messageHandler);
//       } else {
//         console.log("data not same");
//         // Kirim ulang pesan UDP jika belum terkoneksi
//         // eventsEmitter.emit("sendRobot", { dataSend, client });
//         const msgBuffer = Buffer.from(JSON.stringify(dataSend));
//         udpServer.send(msgBuffer, client.port, client.ip);
//       }
//     };

//     eventsEmitter.on("eventFormation", messageHandler);

//     const intervalConncet = setInterval(() => {
//       // console.log("Retry send formation");
//       // eventsEmitter.emit("sendRobot", { dataSend, client });
//       const msgBuffer = Buffer.from(JSON.stringify(dataSend));
//       udpServer.send(msgBuffer, client.port, client.ip);
//     }, 1000); // Mengulangi setiap 1 detik
//   });
// };
