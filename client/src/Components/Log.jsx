import { useEffect, useRef, useState } from "react";
import { socket } from "../utils/utils";
import moment from "moment-timezone";
import { FiAlertOctagon } from "react-icons/fi";
import { MdOutlineOpenInNew } from "react-icons/md";

export default function Log() {
    const modalRef = useRef();
    const modalBoxRef = useRef();
    // const dataRef = useRef();
    const logsContainerRef = useRef(null); // ✅ Tambahkan ref untuk auto-scroll

    const [log, setLog] = useState([]);

    useEffect(() => {
        const handleLogMessage = (msgArray) => {
            if (!Array.isArray(msgArray)) return;

            const formattedLogs = msgArray.map((msg) => ({
                ...msg,
                timestamp: moment(msg.timestamp)
                    .tz("Asia/Jakarta")
                    .format("YYYY-MM-DD HH:mm:ss"),
            }));

            setLog((prevLogs) => [...prevLogs, ...formattedLogs]); // ✅ Append data, bukan replace
        };

        socket.on("logMessage", handleLogMessage);
        return () => {
            socket.off("logMessage", handleLogMessage);
        };
    }, []);

    // ✅ Auto-scroll ke bawah setiap ada log baru
    useEffect(() => {
        console.log('log', log)
        if (logsContainerRef.current) {
            logsContainerRef.current.scrollTop =
                logsContainerRef.current.scrollHeight;
        }
    }, [log]);

    return (
        <div className="flex flex-col justify-between p-4 pb-2 rounded-md bg-bg-light h-fit">
            <div className="flex items-center justify-between">
                <h4 className="text-xl font-bold">Log</h4>
                <MdOutlineOpenInNew
                    className="size-5 hover:cursor-pointer hover:scale-110"
                    onClick={() => {
                        modalRef.current.style.display = "flex";
                        modalBoxRef.current.style.scale = "1";
                    }}
                />
            </div>

            {/* Modal untuk Full Logging */}
            <div
                ref={modalRef}
                className="hidden fixed z-10 bg-[rgba(27,27,27,0.5)] h-screen w-screen left-0 top-0 justify-center items-center"
            >
                <div
                    className="relative flex flex-col w-1/2 p-10 bg-white rounded-md h-1/2 animate-popup-in"
                    ref={modalBoxRef}
                >
                    <div className="flex items-center justify-between">
                        <h4 className="text-2xl font-bold">Log</h4>
                        <button
                            className="absolute right-2 top-2 size-9 hover:bg-gray-300 hover:rounded-full"
                            onClick={() => {
                                modalRef.current.style.display = "none";
                                modalBoxRef.current.style.scale = "0";
                            }}
                        >
                            ✕
                        </button>
                    </div>

                    <div className="relative w-full h-full mt-2">
                        <div
                            className="absolute flex flex-col w-full h-full gap-3 mt-2 overflow-y-auto"
                            ref={logsContainerRef}
                        >
                            {log.length > 0 ? (
                                log.map((logItem, index) => (
                                    <div
                                        className="flex items-center gap-2 text-lg"
                                        key={index}
                                    >
                                        <FiAlertOctagon className="stroke-alert-red size-5" />
                                        <h6>
                                            <span className="font-semibold">
                                                Server : [{logItem.timestamp}]
                                            </span>{" "}
                                            [{logItem.level}] [{logItem.message}
                                            ]
                                        </h6>
                                    </div>
                                ))
                            ) : (
                                <p className="text-gray-500">
                                    Belum ada log. Kirim perintah untuk
                                    menampilkan log.
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Area untuk menampilkan log dengan auto-scroll */}
            <div
                className="mt-2 overflow-y-auto max-h-32 no-scrollbar"
                ref={logsContainerRef}
            >
                <div className="flex flex-col gap-2">
                    {log.length > 0 ? (
                        log.map((logItem, index) => (
                            <div
                                className="flex items-center gap-2 text-sm"
                                key={index}
                            >
                                <FiAlertOctagon className={`stroke-alert-${logItem.level === "info" ? "gray" : logItem.level === "warn" ? "yellow" : "red"}`} />
                                <h6>
                                    <span>[{logItem.timestamp}]</span> [
                                    {logItem.message}]
                                </h6>
                            </div>
                        ))
                    ) : (
                        <p className="text-gray-500">
                            Belum ada log. Kirim perintah untuk menampilkan log.
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}
