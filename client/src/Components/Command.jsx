import {
  CommandFormation,
  CommandReturn,
  CommandGoal,
  CommandReset,
  CommandConnectRefereBox,
  CommandCyanMagenta,
  CommandSendData,
  CommandStopSendData,
  CommandButtonNasional,
} from "../Components/CommandButton";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { socket } from "../utils/utils";

export default function Command({ keyMode, mode: modeProp, setMode: setModeProp }) {
  const [modeLocal, setModeLocal] = useState(
    () => localStorage.getItem("mode") || "regional"
  );
  const mode = modeProp ?? modeLocal;
  const setMode = setModeProp ?? setModeLocal;
  const [targetTeam, setTargetTeam] = useState("224.16.32.1"); // default value
  const [manualActive, setManualActive] = useState(false);
  useEffect(() => {
    const onManual = (v) => setManualActive(!!v);
    socket.on("manualState", onManual);
    return () => socket.off("manualState", onManual);
  }, []);
  const sendDemo = (command) => socket.emit("demo", { command });

  const handleChange = (e) => {
    setMode(e.target.value);
    localStorage.setItem("mode", e.target.value);
  };

  // const handleTargetTeam = (e) => {
  //   setTargetTeam(e.target.value);
  //   localStorage.setItem("mode", e.target.value);
  // };
  function onKeyPress(e) {
    keyMode &&
      e.key <= 6 &&
      e.key >= 1 &&
      toast.info(`running formation ${e.key}`, { autoClose: 1500 });
  }

  useEffect(() => {
    if (keyMode) {
      window.addEventListener("keydown", onKeyPress);
    } else {
      window.removeEventListener("keydown", onKeyPress);
    }

    // Clean up the event listener on component unmount or when keyMode changes
    return () => {
      window.removeEventListener("keydown", onKeyPress);
    };
  }, [keyMode]);

  return (
    <>
      <div className="p-4 rounded-md h-fit bg-bg-light">
        <h4 className="text-xl font-bold">Mode</h4>
        <select
          name="mode"
          value={mode}
          onChange={handleChange}
          className="w-full p-1 mt-2 mb-4 rounded-sm"
        >
          <option value="regional">Regional</option>
          <option value="nasional">Nasional</option>
          <option value="demo">Demo</option>
          <option value="customCommand">Custom Command</option>
          <option value="test3">Test 3</option>
        </select>
        {mode === "regional" && (
          <div className="relative h-fit">
            <div className="grid grid-cols-1 gap-2 ">
              <CommandGoal />
              <CommandReset />
              <CommandReturn />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid grid-cols-1 gap-3 mt-2 ">
                <CommandFormation value="a" index={0} />
                <CommandFormation value="b" index={1} />
                <CommandFormation value="c" index={2} />
                <CommandFormation value="d" index={3} />
                <CommandFormation value="e" index={4} />
              </div>
              <div className="grid grid-cols-1 gap-3 mt-2">
                <CommandFormation value="f" index={5} />
                <CommandFormation value="g" index={6} />
                <CommandFormation value="h" index={7} />
                <CommandFormation value="i" index={8} />
                <CommandFormation value="j" index={9} />
              </div>
            </div>

            {/* Keyboard Mode */}
            {keyMode && (
              <div className="w-full h-full rounded-md select-none absolute z-[1] bg-[rgba(0,0,0,0.5)] top-0 left-0 text-white text-center flex justify-center items-center backdrop-blur-sm">
                On Keyboard Mode
              </div>
            )}
          </div>
        )}

        {mode === "nasional" && (
          <div className="relative h-fit">
            <div className="grid grid-cols-1 gap-2 ">
              <CommandConnectRefereBox />
              <CommandCyanMagenta setTargetTeam={setTargetTeam} />
              {/* <CommandReturn /> */}
              <div className="grid grid-cols-2 gap-3">
                <CommandButtonNasional command="START" color="bg-green-600" />
                <CommandButtonNasional command="STOP" color="bg-red-600" />
                <CommandButtonNasional
                  command="m"
                  label="Kalibrasi(m)"
                  color="bg-red-600"
                  targetTeam={targetTeam}
                />
                <CommandButtonNasional
                  command="M"
                  label="Standby(M)"
                  color="bg-red-600"
                  targetTeam={targetTeam}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid grid-cols-1 gap-3 mt-2 ">
                <CommandButtonNasional
                  command="KICKOFF"
                  targetTeam={targetTeam}
                />
                <CommandButtonNasional
                  command="FREEKICK"
                  targetTeam={targetTeam}
                />
                <CommandButtonNasional
                  command="GOALKICK"
                  targetTeam={targetTeam}
                />
                <CommandButtonNasional
                  command="THROWIN"
                  targetTeam={targetTeam}
                />
              </div>
              <div className="grid grid-cols-1 gap-3 mt-2 ">
                <CommandButtonNasional
                  command="CORNER"
                  targetTeam={targetTeam}
                />
                <CommandButtonNasional
                  command="PENALTY"
                  targetTeam={targetTeam}
                />
                <CommandButtonNasional
                  command="DROP_BALL"
                  targetTeam={targetTeam}
                />
                <CommandButtonNasional command="BACK" targetTeam={targetTeam} />
              </div>
            </div>
            {/* Keyboard Mode */}
            {keyMode && (
              <div className="w-full h-full rounded-md select-none absolute z-[1] bg-[rgba(0,0,0,0.5)] top-0 left-0 text-white text-center flex justify-center items-center backdrop-blur-sm">
                On Keyboard Mode
              </div>
            )}
          </div>
        )}

        {mode === "demo" && (
          <div className="grid grid-cols-1 gap-2">
            <button
              className="p-0 font-bold bg-blue-600 border-0 rounded-md btn min-h-6 h-9 hover:bg-gray-500 text-bg-thin"
              onClick={() => sendDemo("shot")}
            >
              Shot
            </button>
            <button
              className="p-0 font-bold bg-blue-600 border-0 rounded-md btn min-h-6 h-9 hover:bg-gray-500 text-bg-thin"
              onClick={() => sendDemo("trackball_v3")}
            >
              TrackBall V3
            </button>
            <button
              className="p-0 font-bold bg-blue-600 border-0 rounded-md btn min-h-6 h-9 hover:bg-gray-500 text-bg-thin"
              onClick={() => sendDemo("square")}
            >
              Jalan Kotak
            </button>
            <button
              className="p-0 font-bold bg-red-600 border-0 rounded-md btn min-h-6 h-9 hover:bg-gray-500 text-bg-thin"
              onClick={() => sendDemo("stop")}
            >
              Stop
            </button>
            <button
              className={`p-0 font-bold border-0 rounded-md btn min-h-6 h-9 hover:bg-gray-500 text-bg-thin ${
                manualActive ? "bg-green-600" : "bg-yellow-600"
              }`}
              onClick={() => socket.emit("manual", { enabled: !manualActive })}
            >
              {manualActive ? "Manual ON (Gamepad)" : "Manual (Gamepad)"}
            </button>
          </div>
        )}

        {mode === "customCommand" && (
          <div className="relative p-4 h-fit">
            <div className="grid grid-cols-1 gap-2 ">
              <CommandSendData />
              <CommandStopSendData />
              <CommandButtonNasional
                command="r"
                label="Reverse(r)"
                color="bg-red-600"
                targetTeam={targetTeam}
              />
            </div>
            {/* <div className="grid grid-cols-2 gap-3">
            <div className="grid grid-cols-1 gap-3 mt-2 ">
              <CommandFormation value="a" index={0} />
              <CommandFormation value="b" index={1} />
              <CommandFormation value="c" index={2} />
              <CommandFormation value="d" index={3} />
              <CommandFormation value="e" index={4} />
            </div>
            <div className="grid grid-cols-1 gap-3 mt-2">
              <CommandFormation value="f" index={5} />
              <CommandFormation value="g" index={6} />
              <CommandFormation value="h" index={7} />
              <CommandFormation value="i" index={8} />
              <CommandFormation value="j" index={9} />
            </div>
          </div> */}
            {/* Keyboard Mode */}
            {keyMode && (
              <div className="w-full h-full rounded-md select-none absolute z-[1] bg-[rgba(0,0,0,0.5)] top-0 left-0 text-white text-center flex justify-center items-center backdrop-blur-sm">
                On Keyboard Mode
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
