// import { socket } from "../utils/utils";
import { useEffect, useState } from "react";
import {
  eventControl,
  eventFormation,
  eventIntruction,
  eventReturn,
} from "../utils/socketevent";

import { socket } from "../utils/utils";
import { cyanMagenta } from "../constant/dataRobot";

const FORMATION = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"];
let indexFormation = 0;

const CommandFormation = (props) => {
  function formationCommand() {
    indexFormation = props.index;
    // console.log(indexFormation);

    eventIntruction("Z");
    eventFormation(FORMATION[indexFormation]);
    eventControl();
    setTimeout(() => {
      eventIntruction("S");
      eventReturn("r");
      eventControl();
    }, 1000); // millisecond
  }

  return (
    <>
      <button
        className="h-8 p-0 font-bold bg-blue-500 border-0 rounded-md btn min-h-6 hover:bg-gray-500 text-bg-thin disabled:text-bg-thin"
        onClick={formationCommand}
      >
        {`Formasi ${props.value}`}
      </button>
    </>
  );
};

export const CommandButtonNasional = ({
  command,
  targetTeam,
  color = "bg-blue-600",
  label,
}) => {
  const handleClick = () => {
    socket.emit("NasionalIntruction", {
      command,
      targetTeam,
    });
    console.log(`[Web] Mengirim command ${command} untuk tim ${targetTeam}`);
  };

  return (
    <button
      onClick={handleClick}
      className={`h-10 px-4 font-bold text-white ${color} rounded-md hover:bg-blue-800`}
    >
      {label || command}
    </button>
  );
};

const CommandReturn = () => {
  function formationCommandReturn() {
    eventReturn("R");
    eventControl();
  }
  return (
    <>
      <button
        className="p-0 font-bold bg-red-500 border-0 rounded-md btn min-h-6 h-9 hover:bg-gray-500 text-bg-thin disabled:text-bg-thin"
        onClick={formationCommandReturn}
      >
        Return
      </button>
    </>
  );
};

const CommandStart = () => {
  const [value, setValue] = useState("s");

  function formationCommand() {
    const newValue = value === "s" ? "S" : "s"; // Toggle antara "s" dan "S"
    setValue(newValue);
    eventIntruction(newValue);
  }

  return (
    <>
      <button
        className="p-0 font-bold bg-red-500 border-0 rounded-md btn min-h-6 h-9 hover:bg-gray-500 text-bg-thin disabled:text-bg-thin"
        onClick={formationCommand}
      >
        {`${value === "s" ? "Stop" : "Start"}`}
      </button>
    </>
  );
};

const CommandGoal = () => {
  function formationCommand() {
    indexFormation++;

    if (indexFormation > FORMATION.length - 1) indexFormation = 0;

    eventFormation(FORMATION[indexFormation]);
    eventIntruction("Z");
    eventControl();
    setTimeout(() => {
      eventIntruction("S");
      eventReturn("r");
      eventControl();
    }, 500);
  }
  return (
    <>
      <button
        className="p-0 font-bold bg-green-500 border-0 rounded-md btn min-h-6 h-9 hover:bg-gray-500 text-bg-thin disabled:text-bg-thin"
        onClick={formationCommand}
      >
        Goal
      </button>
    </>
  );
};

const CommandReset = () => {
  function formationCommand() {
    eventIntruction("Z");
    eventControl();

    setTimeout(() => {
      eventIntruction("s");
      eventReturn("z");
      eventControl();
    }, 500);
  }
  return (
    <>
      <button
        className="p-0 font-bold bg-blue-700 border-0 rounded-md btn min-h-6 h-9 hover:bg-gray-500 text-bg-thin disabled:text-bg-thin"
        onClick={formationCommand}
      >
        Reset
      </button>
    </>
  );
};

const CommandConnectRefereBox = () => {
  const [isConnected, setIsConnected] = useState(false);

  function formationCommand() {
    const ip = localStorage.getItem("refbox_ip");
    const port = localStorage.getItem("refbox_port");
    socket.emit("connectRefbox", { ip, port });
  }

  useEffect(() => {
    // Menerima status koneksi dari server
    socket.on("StatusRefbox", (status) => {
      setIsConnected(status); // status: true/false
    });

    // Cleanup listener saat komponen di-unmount
    return () => {
      socket.off("StatusRefbox");
    };
  }, []);

  return (
    <>
      <button
        onClick={formationCommand}
        className={`p-0 font-bold border-0 rounded-md btn min-h-6 h-9 text-bg-thin ${
          isConnected
            ? "bg-green-600 hover:bg-green-700"
            : "bg-red-600 hover:bg-red-700"
        }`}
      >
        {isConnected ? "Connected to Refere Box" : "Connect Refere Box"}
      </button>
    </>
  );
};

export default CommandConnectRefereBox;

const CommandCyanMagenta = ({ setTargetTeam }) => {
  const [activeColor, setActiveColor] = useState(null);

  // Mapping tim ke IP atau ID
  const teamMap = {
    cyan: cyanMagenta.ipCyan, // IP Refbox tim Cyan
    magenta: cyanMagenta.ipMagenta, // IP Refbox tim Magenta
  };

  const handleSelectTeam = (color) => {
    const targetIP = teamMap[color];
    setActiveColor(color);
    setTargetTeam(targetIP); // mengirim IP tim ke komponen lain
    console.log(`Target tim di-set ke ${color} (${targetIP})`);
  };

  return (
    <div className="flex justify-between gap-4">
      <button
        className={`p-0 font-bold border-4 rounded-md btn min-h-6 h-9 flex-1 hover:bg-gray-500 text-bg-thin ${
          activeColor === "cyan"
            ? "border-cyan-800 bg-cyan-500"
            : "border-transparent bg-cyan-500"
        }`}
        onClick={() => handleSelectTeam("cyan")}
      >
        Cyan
      </button>
      <button
        className={`p-0 font-bold border-4 rounded-md btn min-h-6 h-9 flex-1 hover:bg-gray-500 text-bg-thin ${
          activeColor === "magenta"
            ? "border-fuchsia-800 bg-[#FF00FF]"
            : "border-transparent bg-[#FF00FF]"
        }`}
        onClick={() => handleSelectTeam("magenta")}
      >
        Magenta
      </button>
    </div>
  );
};

const CommandSendData = () => {
  const ip = localStorage.getItem("multicast_ip") || "239.1.1.1";
  const port = localStorage.getItem("multicast_port") || "6666";
  function formationCommand() {
    socket.emit("startRealtime", { ip, port }, (response) => {
      console.log(response.message);
    });
  }
  return (
    <>
      <button
        className="p-0 font-bold bg-blue-700 border-0 rounded-md btn min-h-6 h-9 hover:bg-gray-500 text-bg-thin disabled:text-bg-thin"
        onClick={formationCommand}
      >
        Send Data
      </button>
    </>
  );
};

const CommandStopSendData = () => {
  function formationCommand() {
    socket.emit("stopRealtime", {}, (response) => {
      console.log(response.message);
    });
  }
  return (
    <>
      <button
        className="p-0 font-bold bg-red-700 border-0 rounded-md btn min-h-6 h-9 hover:bg-gray-500 text-bg-thin disabled:text-bg-thin"
        onClick={formationCommand}
      >
        Stop Send Data
      </button>
    </>
  );
};

export {
  CommandFormation,
  CommandStart,
  CommandReturn,
  CommandGoal,
  CommandReset,
  CommandConnectRefereBox,
  CommandCyanMagenta,
  CommandSendData,
  CommandStopSendData,
};
