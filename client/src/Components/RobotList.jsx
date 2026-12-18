import { useEffect } from "react";
import RobotCard from "./RobotCard";
import { socket } from "../utils/utils.js";

const RobotList = ({ robots, setRobots }) => {
    useEffect(() => {
        // Event dari server saat robot disconnect
        socket.on("robotTimeout", (robotId) => {
            console.log(`Robot ${robotId} disconnected`);

            setRobots((prevRobots) =>
                prevRobots.map((robot) =>
                    robot.id === robotId
                        ? { ...robot, isConnect: false }
                        : robot
                )
            );
        });

        // Event dari server saat robot berhasil connect
        socket.on("connected", (robotId) => {
            console.log(`Robot ${robotId} connected`);

            setRobots((prevRobots) =>
                prevRobots.map((robot) =>
                    robot.id === robotId ? { ...robot, isConnect: true } : robot
                )
            );
        });
    }, []);

    console.log(robots);

    return (
        <div className="w-full h-full">
            {/* <h2 className="text-2xl font-bold">Robot List</h2> */}
            <div className="grid w-full h-full grid-cols-3 gap-3">
                {robots.map((robot) => (
                    <RobotCard key={robot.id} {...robot} />
                ))}
            </div>
        </div>
    );
};

export default RobotList;
