import { useEffect, useRef, useState } from "react";
import { socket } from "../utils/utils";
const RobotData = () => {
  const [dataUpdated, setDataUpdated] = useState(false); // Pemicu render
  const [dataReadWrite, setdataReadWrite] = useState({
    dataRead: "null",
    dataWrite: "null",
  });
  const dataRobotRef = useRef({
    R1: { xRobot: 0, yRobot: 0, zRobot: 0, zBall: 0, dBall: 0 },
    R2: { xRobot: 0, yRobot: 0, zRobot: 0, zBall: 0, dBall: 0 },
    GK: { xRobot: 0, yRobot: 0, zRobot: 0, zBall: 0, dBall: 0 },
  });

  // useEffect(() => {
  //   const updateRobotData = (robot, data) => {
  //     const prevData = dataRobotRef.current[robot];
  //     const isChanged = Object.keys(data).some(
  //       (key) => prevData[key] !== data[key]
  //     );

  //     if (isChanged) {
  //       dataRobotRef.current[robot] = { ...prevData, ...data };
  //       setDataUpdated((prev) => !prev); // Trigger re-render hanya jika ada perubahan signifikan
  //       console.log("Data Updated:", dataRobotRef.current);
  //     }
  //   };

  //   socket.on("dataR1", (data) => updateRobotData("R1", data));
  //   socket.on("dataR2", (data) => updateRobotData("R2", data));
  //   socket.on("dataGK", (data) => updateRobotData("GK", data));
  //   socket.on("dataReadWrite", (data) => {
  //     // console.log(data);
  //     setdataReadWrite({
  //       dataRead: data.dataRead,
  //       dataWrite: data.dataWrite,
  //     });
  //   });

  //   return () => {
  //     socket.off("dataR1");
  //     socket.off("dataR2");
  //     socket.off("dataGK");
  //   };
  // }, []);
  useEffect(() => {
    const updateRobotData = (robot, data) => {
      const prevData = dataRobotRef.current[robot];
      const isChanged = Object.keys(data).some(
        (key) => prevData[key] !== data[key]
      );

      if (isChanged) {
        dataRobotRef.current[robot] = { ...prevData, ...data };
        setDataUpdated((prev) => !prev);
        console.log("Data Updated:", dataRobotRef.current);
      }
    };

    socket.on("dataR1", (data) => updateRobotData("R1", data));
    socket.on("dataR2", (data) => updateRobotData("R2", data));
    socket.on("dataR3", (data) => updateRobotData("GK", data)); // 👈 disesuaikan

    socket.on("dataReadWrite", (data) => {
      setdataReadWrite({
        dataRead: data.dataRead,
        dataWrite: data.dataWrite,
      });
    });

    return () => {
      socket.off("dataR1");
      socket.off("dataR2");
      socket.off("dataR3");
      socket.off("dataReadWrite");
    };
  }, []);

  return (
    <div className="w-full h-full p-4 pl-0 mt-4 -ml-4 rounded-r-lg bg-bg-medium">
      <div className="w-full h-full p-4 bg-bg-light">
        <table className="w-full h-full p-4 text-center border-spacing-2 rounded-r-md">
          <thead>
            <tr className="hover:bg-gray-400">
              <th className="text-lg text-left">Var</th>
              <th className="text-lg">R1</th>
              <th className="text-lg">R2</th>
              <th className="text-lg">GK</th>
            </tr>
          </thead>
          <tbody>
            <tr className="hover:bg-gray-400">
              <td className="text-left">X Robot</td>
              <td>{dataRobotRef.current?.R1?.xRobot ?? "0"}</td>
              <td>{dataRobotRef.current?.R2?.xRobot ?? "0"}</td>
              <td>{dataRobotRef.current?.GK?.xRobot ?? "0"}</td>
            </tr>
            <tr className="hover:bg-gray-400">
              <td className="text-left">Y Robot</td>
              <td>{dataRobotRef.current?.R1?.yRobot ?? "0"}</td>
              <td>{dataRobotRef.current?.R2?.yRobot ?? "0"}</td>
              <td>{dataRobotRef.current?.GK?.yRobot ?? "0"}</td>
            </tr>
            <tr className="hover:bg-gray-400">
              <td className="text-left">Z Robot</td>
              <td>{dataRobotRef.current?.R1?.zRobot ?? "0"}</td>
              <td>{dataRobotRef.current?.R2?.zRobot ?? "0"}</td>
              <td>{dataRobotRef.current?.GK?.zRobot ?? "0"}</td>
            </tr>
            <tr className="hover:bg-gray-400">
              <td className="text-left">Z Ball</td>
              <td>{Math.round(dataRobotRef.current?.R1?.zBall ?? 0)}</td>
              <td>{Math.round(dataRobotRef.current?.R2?.zBall ?? 0)}</td>
              <td>{Math.round(dataRobotRef.current?.GK?.zBall ?? 0)}</td>
            </tr>
            <tr className="hover:bg-gray-400">
              <td className="text-left">D Ball</td>
              <td>{dataRobotRef.current?.R1?.dBall ?? "0"}</td>
              <td>{dataRobotRef.current?.R2?.dBall ?? "0"}</td>
              <td>{dataRobotRef.current?.GK?.dBall ?? "0"}</td>
            </tr>

            <tr className="hover:bg-gray-400">
              <td className="text-left">Data Read</td>
              <td>{dataReadWrite.dataRead} </td>
            </tr>
            <tr className="hover:bg-gray-400">
              <td className="text-left">Data Write</td>
              <td>{dataReadWrite.dataWrite}</td>
            </tr>
            <tr className="hover:bg-gray-400">
              <td className="text-left">Goal</td>
              {/* {data.goal.map((x, i) => {
                return <td key={i}>{`${x[0]},${x[1]}`}</td>;
              })} */}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RobotData;
