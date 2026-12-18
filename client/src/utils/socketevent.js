import { socket } from "./utils";
import { toast } from "react-toastify";

const ip = localStorage.getItem("multicast_ip") || "239.1.1.1";
const port = localStorage.getItem("multicast_port") || "6666";

export const eventIntruction = (intruction) => {
  const dataReset = {
    intruction,
  };
  socket.emit("intruction", dataReset, (error, res) => {
    // console.log(dataReset);
    if (error) {
      setTimeout(() => {
        socket.emit("intruction", dataReset, (retryError, retryRes) => {
          // console.log("retry");
          // console.log(retryRes);
          // toast.info(`intruction ${res}`, { autoClose: 1000 });
        });
      });
    } else {
      // console.log(res);
      // toast.info(`intruction ${res}`, { autoClose: 1000 });
    }
  });
};

export const eventFormation = (formation) => {
  const dataFormation = {
    formation,
  };
  // console.log(dataFormation);
  socket.emit("formation", dataFormation, (error, res) => {
    if (error) {
      setTimeout(() => {
        socket.emit("formation", dataFormation, (retryerror, retryRes) => {
          // console.log("retry");
          // console.log(retryRes);
          // toast.info(`running formation ${res.formation}`, { autoClose: 1500 });
        });
      });
    } else {
      // toast.info(`running formation ${res.formation}`, { autoClose: 1500 });
      // console.log(res);
    }
  });
};

export const eventReturn = (isReturn) => {
  const dataReturn = {
    return: isReturn,
  };
  socket.emit("return", dataReturn, (error, res) => {
    // console.log(dataReturn);
    if (error) {
      setTimeout(() => {
        socket.emit("return", dataReturn, (retryError, retryRes) => {
          // console.log("retry");
          // console.log(retryRes);
          // toast.info(`Running formation: ${"Return"}`, { autoClose: 1500 });
        });
      });
    } else {
      // console.log(res);
      // toast.info(`Formation changed to: ${"Return"}`, { autoClose: 1500 });
    }
  });
};
export const eventControl = () => {
  const dataControl = {
    ip: ip,
    port: port,
  };
  socket.emit("controlRobot", dataControl, (error, res) => {
    // console.log(dataControl);
    if (error) {
      setTimeout(() => {
        socket.emit("controlRobot", dataControl, (retryError, retryRes) => {
          // console.log("retry");
          // console.log(retryRes);
          toast.info(`${res.robot.formation} send`, { autoClose: 1500 });
        });
      });
    } else {
      // console.log(res);
      toast.info(
        `intruction ${res.robot.intruction} formation ${res.robot.formation} send`,
        { autoClose: 1500 }
      );
    }
  });
};
