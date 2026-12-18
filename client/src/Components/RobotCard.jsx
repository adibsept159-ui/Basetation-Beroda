import { LuScreenShare } from "react-icons/lu";
import { useState, useEffect } from "react";
import { socket } from "../utils/utils.js";

const RobotCard = ({ id, name, ip, port, isConnect }) => {
    const [statusText, setStatusText] = useState(
        isConnect ? "Connected" : "Disconnected"
    );
    const [statusColor, setStatusColor] = useState(
        isConnect ? "text-alert-green" : "text-alert-red"
    );
    const [btnText, setBtnText] = useState(
        isConnect ? "Disconnect" : "Connect"
    );
    const [btnColor, setBtnColor] = useState(
        isConnect ? "bg-alert-red" : "bg-alert-green"
    );

    useEffect(() => {
        if (isConnect) {
            setStatusText("Connected");
            setStatusColor("text-alert-green");
            setBtnText("Disconnect");
            setBtnColor("bg-alert-red hover:bg-red-500 text-white");
        } else {
            setStatusText("Disconnected");
            setStatusColor("text-alert-red");
            setBtnText("Connect");
            setBtnColor("bg-alert-green hover:bg-gray-500 text-bg-thin");
        }
    }, [isConnect]);

    const handleConnect = () => {
        const dataConnect = { id, ip, port };

        if (isConnect) {
            socket.emit("disconnectRobot", dataConnect);
        } else {
            socket.emit("connectRobot", dataConnect, (response) => {
                console.log(response);
            });
        }
    };

    return (
        <div className="flex flex-col justify-between h-auto p-4 pb-2 rounded-md bg-bg-light">
            <div className="flex items-center justify-between">
                <h6 className="text-xl font-bold">{name}</h6>
                {/* <h4 className="text-xl font-bold">{props.name}</h4> */}
                <a
                    className="cursor-pointer"
                    // onClick={() => {
                    //   window.open(
                    //     `https://${props.ip}:6080/vnc.html?host=${props.ip}&port=6080&autoconnect=true`,
                    //     `${props.name} Remote Desktop`,
                    //     "width=768, height=432"
                    //   );
                    // }}
                >
                    <LuScreenShare className="size-6" />
                </a>
            </div>
            <p>
                Status:{" "}
                <span className={`font-bold ${statusColor}`}>{statusText}</span>
            </p>
            <div>
                <p className="mt-1">
                    Active : <span>00:00:00</span>
                </p>
            </div>
            <button
                className={`flex-1 rounded-md btn border-0 font-bold ${btnColor}`}
                onClick={handleConnect}
            >
                {btnText}
            </button>
        </div>
    );
};

export default RobotCard;
