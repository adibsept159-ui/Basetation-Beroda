/* eslint-disable no-unused-vars */
import { FiChevronRight } from "react-icons/fi";
import { TbKeyboard, TbKeyboardOff } from "react-icons/tb";
import { useState, useRef, useEffect } from "react";
import RobotCard from "/src/Components/RobotCard";
import Log from "/src/Components/Log";
import Field from "../Components/Field";
import Command from "../Components/Command";

import RobotList from "../Components/RobotList";
import RobotData from "../Components/RobotData";
import Connection from "../Components/Connection";
import DummyPicker from "../Components/DummyPicker";
import { dataRobot } from "../constant/dataRobot";

export default function Regional() {
    let nRobot;
    let keysPressed = {};

    const ip = localStorage.getItem("multicast_ip") || "239.1.1.1";
    const port = localStorage.getItem("multicast_port") || "6666";

    const swapRef = useRef();
    const [keyMode, setKeyMode] = useState(false);
    // Mode dari pemilih di panel Command ("regional" | "nasional" | ...).
    const [mode, setMode] = useState(
        () => localStorage.getItem("mode") || "regional"
    );

    const fieldBoxRef = useRef();
    const [fieldSize, setFieldState] = useState("");

    const [robots, setRobots] = useState([
        { id: dataRobot.ipRobot1, name: "Robot A", ip, port, isConnect: false },
        { id: dataRobot.ipRobot2, name: "Robot B", ip, port, isConnect: false },
        { id: dataRobot.ipRobot3, name: "Kiper (Robot C)", ip, port, isConnect: false },
    ]);

    useEffect(() => {
        setFieldState(fieldBoxRef.current);
    }, []);

    useEffect(() => {
        const handleKeyDown = (e) => {
            keysPressed[e.key] = true;

            if (
                keysPressed["Control"] &&
                keysPressed["Alt"] &&
                keysPressed["c"]
            ) {
                setKeyMode((prevMode) => !prevMode);
            }
        };

        const handleKeyUp = (e) => {
            delete keysPressed[e.key];
        };

        window.addEventListener("keydown", handleKeyDown);
        window.addEventListener("keyup", handleKeyUp);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
            window.removeEventListener("keyup", handleKeyUp);
        };
    }, []);

    return (
        <div className="flex h-screen p-4 font-quicksand">
            <div className="flex flex-col w-1/5 h-full">
                <img
                    src="./src/assets/bs-logo.png"
                    alt="bs-logo"
                    className="self-center w-44 hover:scale-105"
                />

                <div className="w-full p-4 pl-0 mt-12 -ml-4 rounded-r-lg bg-bg-medium h-fit">
                    <DummyPicker />
                </div>
                <RobotData />
            </div>
            <div className="flex flex-col w-full h-full">
                <div className="flex items-center justify-between w-full p-2 pt-0 pl-0">
                    <div className="flex items-center gap-2 text-semibold ">
                        {" "}
                        <p className="text-xs opacity-30 hover:cursor-pointer hover:opacity-100 hover:scale-105">
                            Bratasena
                        </p>
                        <FiChevronRight className="stroke-bg-bold size-3" />
                        <p className="text-xs opacity-60 hover:cursor-pointer hover:opacity-100 hover:scale-105">
                            Basestation
                        </p>
                        <FiChevronRight className="stroke-bg-bold size-3" />
                        <p className="text-xs opacity-90 hover:cursor-pointer hover:opacity-100 hover:scale-105">
                            Regional
                        </p>
                    </div>
                    <button onClick={() => setKeyMode((prev) => !prev)}>
                        {keyMode ? (
                            <TbKeyboard className="size-7" />
                        ) : (
                            <TbKeyboardOff className="size-7" />
                        )}
                    </button>
                </div>

                <div className="p-4 bg-bg-medium w-full h-full rounded-lg grid grid-cols-[minmax(0,_1fr)_minmax(0,_1fr)_minmax(0,_1fr)_25%] grid-rows-[minmax(0,_1fr)_auto] gap-4">
                    <div
                        ref={fieldBoxRef}
                        className="flex items-center justify-center h-full col-span-3 px-6 rounded-md bg-bg-light"
                    >
                        {fieldSize && <Field size={fieldSize} mode={mode} />}
                    </div>
                    <div className="flex flex-col w-full h-full gap-4 bg-bg-medium">
                        <Connection />
                        <Command keyMode={keyMode} mode={mode} setMode={setMode} />
                        <Log />
                    </div>
                    <div className="col-span-3 w-full">
                        <RobotList robots={robots} setRobots={setRobots} />
                    </div>
                    <div className="w-full p-4 bg-bg-light border-spacing-2 rounded-md text-md">
                        <h4 className="mb-4 text-xl font-bold">Status</h4>
                        <p>Robot active : {robots.length ?? 0}</p>
                        <p>Robot active : {robots.length ?? 0}</p>
                        <p>Robot active : {robots.length ?? 0}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
